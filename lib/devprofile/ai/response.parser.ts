import { AiReadmeOutput, AiReadmeOutputSchema, DeveloperProfile } from '../schemas';
import { AiServiceError } from './ai.errors';

export interface GroundedValidationResult {
  valid: boolean;
  aiWarnings: string[];
  strippedUnsupportedItems: string[];
}

function stripDangerousMarkup(text: string): string {
  return text
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

function extractJsonObject(raw: string): unknown {
  const withoutThinking = raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const cleaned = withoutThinking.trim();
  const fencedMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : cleaned;

  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new AiServiceError(
      'AI response did not contain a valid JSON object.',
      502,
      'AI_MALFORMED_OUTPUT'
    );
  }

  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  } catch {
    throw new AiServiceError(
      'AI response JSON could not be parsed cleanly.',
      502,
      'AI_MALFORMED_OUTPUT'
    );
  }
}

function isSafeHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateAndGroundAiOutput(
  rawContent: string,
  profile: DeveloperProfile
): { output: AiReadmeOutput; validation: GroundedValidationResult } {
  const parsedJson = extractJsonObject(rawContent);
  const zodParsed = AiReadmeOutputSchema.safeParse(parsedJson);
  if (!zodParsed.success) {
    throw new AiServiceError(
      `AI output failed schema validation: ${zodParsed.error.issues[0]?.message ?? 'Invalid structure'}`,
      502,
      'AI_MALFORMED_OUTPUT'
    );
  }

  const draft = zodParsed.data;
  const warnings: string[] = [];
  const stripped: string[] = [];

  // Build allow-lists directly from verified GitHub intelligence
  const allowedLangs = new Set(profile.languages.map((l) => l.name.toLowerCase()));
  for (const r of profile.featured_projects) {
    if (r.primary_language) allowedLangs.add(r.primary_language.toLowerCase());
  }

  const allowedTechs = new Set<string>([
    ...profile.technologies.map((t) => t.name.toLowerCase()),
    ...Array.from(allowedLangs),
  ]);

  const filterVerifiedList = (items: string[], allowSet: Set<string>, label: string): string[] => {
    const kept: string[] = [];
    for (const item of items) {
      const clean = stripDangerousMarkup(item);
      if (!clean) continue;
      if (allowSet.has(clean.toLowerCase())) {
        if (!kept.some((k) => k.toLowerCase() === clean.toLowerCase())) {
          kept.push(clean);
        }
      } else {
        stripped.push(`${label}: "${clean}"`);
      }
    }
    return kept;
  };

  const repoLookup = new Map(
    profile.featured_projects.map((p) => [p.name.toLowerCase(), p])
  );
  const summaryLookup = new Map(
    profile.all_repositories_summary.map((r) => [r.name.toLowerCase(), r])
  );

  const verifiedProjects: AiReadmeOutput['featured_project_descriptions'] = [];
  for (const proj of draft.featured_project_descriptions) {
    const matched = repoLookup.get(proj.name.toLowerCase());
    const summaryMatch = matched ? null : summaryLookup.get(proj.name.toLowerCase());
    if (!matched && !summaryMatch) {
      stripped.push(`Unverified project: "${proj.name}"`);
      continue;
    }
    const safeTechs = proj.tech_highlights
      .map((t) => stripDangerousMarkup(t))
      .filter((t) => t && allowedTechs.has(t.toLowerCase()));

    if (matched) {
      verifiedProjects.push({
        name: matched.name,
        html_url: matched.html_url, // Always pin to verified GitHub URL
        summary:
          stripDangerousMarkup(proj.summary) ||
          matched.description ||
          matched.readme_summary ||
          matched.category,
        tech_highlights:
          safeTechs.length > 0
            ? safeTechs
            : matched.detected_technologies.slice(0, 4).map((t) => t.name),
      });
    } else if (summaryMatch) {
      verifiedProjects.push({
        name: summaryMatch.name,
        html_url: summaryMatch.html_url,
        summary:
          stripDangerousMarkup(proj.summary) ||
          summaryMatch.description ||
          `${summaryMatch.category} repository (${summaryMatch.language || 'multi-language'}).`,
        tech_highlights:
          safeTechs.length > 0
            ? safeTechs
            : summaryMatch.language
            ? [summaryMatch.language]
            : [],
      });
    }
  }

  // Allowed social URLs strictly from GitHub profile + blog
  const allowedUrls = new Set<string>([profile.profile.html_url.toLowerCase()]);
  if (profile.profile.blog) {
    const blogUrl = /^https?:\/\//i.test(profile.profile.blog)
      ? profile.profile.blog
      : `https://${profile.profile.blog}`;
    if (isSafeHttpsUrl(blogUrl)) allowedUrls.add(blogUrl.toLowerCase());
  }

  const verifiedLinks: AiReadmeOutput['social_links'] = [];
  for (const link of draft.social_links) {
    const cleanUrl = link.url.trim();
    if (isSafeHttpsUrl(cleanUrl) && allowedUrls.has(cleanUrl.toLowerCase())) {
      verifiedLinks.push({
        label: stripDangerousMarkup(link.label) || 'Link',
        url: cleanUrl,
      });
    } else if (cleanUrl) {
      stripped.push(`Unverified link: "${cleanUrl}"`);
    }
  }

  if (verifiedLinks.length === 0) {
    verifiedLinks.push({ label: 'GitHub', url: profile.profile.html_url });
  }

  if (stripped.length > 0) {
    warnings.push(
      `Removed ${stripped.length} unsupported item(s) not backed by inspected GitHub evidence.`
    );
  }

  const DEFAULT_SECTION_ORDER: NonNullable<AiReadmeOutput['section_order']> = [
    'about',
    'focus',
    'skills',
    'projects',
    'statistics',
    'organizations',
    'links',
  ];
  const rawOrder = draft.section_order ?? [];
  const normalizedOrder: NonNullable<AiReadmeOutput['section_order']> = [];
  for (const key of rawOrder) {
    if (!normalizedOrder.includes(key)) {
      normalizedOrder.push(key);
    }
  }
  for (const key of DEFAULT_SECTION_ORDER) {
    if (!normalizedOrder.includes(key)) {
      normalizedOrder.push(key);
    }
  }

  const grounded: AiReadmeOutput = {
    readme_title: stripDangerousMarkup(draft.readme_title) || profile.profile.name || profile.profile.login,
    developer_introduction: stripDangerousMarkup(draft.developer_introduction),
    about_section: stripDangerousMarkup(draft.about_section),
    current_focus_notes: draft.current_focus_notes
      .map((n) => stripDangerousMarkup(n))
      .filter(Boolean),
    technical_skills_section: {
      primary_languages: filterVerifiedList(
        draft.technical_skills_section.primary_languages,
        allowedLangs,
        'Primary language'
      ),
      secondary_languages: filterVerifiedList(
        draft.technical_skills_section.secondary_languages,
        allowedLangs,
        'Secondary language'
      ),
      frameworks_and_libraries: filterVerifiedList(
        draft.technical_skills_section.frameworks_and_libraries,
        allowedTechs,
        'Framework/Library'
      ),
      tools_and_platforms: filterVerifiedList(
        draft.technical_skills_section.tools_and_platforms,
        allowedTechs,
        'Tool/Platform'
      ),
      summary_note: stripDangerousMarkup(draft.technical_skills_section.summary_note),
    },
    featured_project_descriptions: verifiedProjects,
    statistics_section_config: {
      include_repo_summary: draft.statistics_section_config.include_repo_summary,
      include_language_breakdown: draft.statistics_section_config.include_language_breakdown,
      caption: stripDangerousMarkup(draft.statistics_section_config.caption),
    },
    social_links: verifiedLinks,
    footer: stripDangerousMarkup(draft.footer),
    section_order: normalizedOrder,
    optional_user_confirmation_claims: (draft.optional_user_confirmation_claims ?? [])
      .map((c) => stripDangerousMarkup(c))
      .filter(Boolean),
  };

  return {
    output: grounded,
    validation: {
      valid: true,
      aiWarnings: warnings,
      strippedUnsupportedItems: stripped,
    },
  };
}
