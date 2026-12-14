import {
  AiReadmeOutput,
  DeveloperProfile,
  ReadmeCustomization,
  ReadmeSectionKey,
} from '../schemas';
import { NvidiaModelAdapter } from './model.adapter';
import { GroundedValidationResult } from './response.parser';

export function buildEvidenceOnlyAiShape(
  profile: DeveloperProfile,
  maxProjects = 4,
  selectedProjectNames: string[] = []
): AiReadmeOutput {
  const displayName = profile.profile.name || `@${profile.profile.login}`;
  const topLangs = profile.languages.slice(0, 3).map((l) => l.name);
  const secondaryLangs = profile.languages.slice(3, 6).map((l) => l.name);

  const frameworks = profile.technologies
    .filter((t) => t.category === 'framework' || t.category === 'library')
    .slice(0, 10)
    .map((t) => t.name);

  const tools = profile.technologies
    .filter((t) => t.category === 'database' || t.category === 'tool' || t.category === 'platform')
    .slice(0, 10)
    .map((t) => t.name);

  const links: AiReadmeOutput['social_links'] = [
    { label: 'GitHub', url: profile.profile.html_url },
  ];
  if (profile.profile.blog) {
    const blogUrl = /^https?:\/\//i.test(profile.profile.blog)
      ? profile.profile.blog
      : `https://${profile.profile.blog}`;
    links.push({ label: 'Website', url: blogUrl });
  }

  const introParts: string[] = [];
  if (profile.profile.bio) {
    introParts.push(profile.profile.bio.trim());
  } else {
    introParts.push(
      `Software developer on GitHub with ${profile.statistics.original_repos_count} original public repositories${
        topLangs.length ? ` primarily written in ${topLangs.join(', ')}` : ''
      }.`
    );
  }
  if (profile.profile.location) {
    introParts.push(`Based in ${profile.profile.location}.`);
  }

  const aboutParts: string[] = [
    `Public GitHub records for @${profile.profile.login} span ${profile.statistics.total_accessible_repos} accessible repositories (${profile.statistics.original_repos_count} original, ${profile.statistics.forked_repos_count} forked).`,
  ];
  if (frameworks.length > 0) {
    aboutParts.push(
      `Inspected project manifests verify hands-on work with ${frameworks.slice(0, 5).join(', ')}.`
    );
  }
  if (profile.organizations.length > 0) {
    aboutParts.push(
      `Publicly affiliated with ${profile.organizations.map((o) => `@${o.login}`).join(', ')}.`
    );
  }

  return {
    readme_title: displayName,
    developer_introduction: introParts.join(' '),
    about_section: aboutParts.join(' '),
    current_focus_notes: profile.developer_interests.map((i) => i.evidence_summary),
    technical_skills_section: {
      primary_languages: topLangs,
      secondary_languages: secondaryLangs,
      frameworks_and_libraries: frameworks,
      tools_and_platforms: tools,
      summary_note:
        'Listed directly from GitHub language byte metrics and inspected repository manifests.',
    },
    featured_project_descriptions: (() => {
      if (selectedProjectNames.length > 0) {
        const featMap = new Map(profile.featured_projects.map((p) => [p.name.toLowerCase(), p]));
        const allMap = new Map(
          profile.all_repositories_summary.map((r) => [r.name.toLowerCase(), r])
        );
        const picked: AiReadmeOutput['featured_project_descriptions'] = [];
        for (const rawName of selectedProjectNames.slice(0, 6)) {
          const key = rawName.toLowerCase();
          const feat = featMap.get(key);
          if (feat) {
            picked.push({
              name: feat.name,
              html_url: feat.html_url,
              summary:
                feat.description ||
                feat.readme_summary ||
                `${feat.category} repository (${feat.primary_language || 'multi-language'}).`,
              tech_highlights: feat.detected_technologies.slice(0, 4).map((t) => t.name),
            });
            continue;
          }
          const summary = allMap.get(key);
          if (summary) {
            picked.push({
              name: summary.name,
              html_url: summary.html_url,
              summary:
                summary.description ||
                `${summary.category} repository (${summary.language || 'multi-language'}).`,
              tech_highlights: summary.language ? [summary.language] : [],
            });
          }
        }
        if (picked.length > 0) return picked;
      }

      return profile.featured_projects.slice(0, maxProjects).map((p) => ({
        name: p.name,
        html_url: p.html_url,
        summary:
          p.description ||
          p.readme_summary ||
          `${p.category} repository (${p.primary_language || 'multi-language'}).`,
        tech_highlights: p.detected_technologies.slice(0, 4).map((t) => t.name),
      }));
    })(),
    statistics_section_config: {
      include_repo_summary: true,
      include_language_breakdown: profile.languages.length > 0,
      caption: profile.statistics.language_distribution_scope_note,
    },
    social_links: links,
    footer: `Profile compiled from verified public GitHub repository data on ${profile.collected_at.slice(0, 10)}.`,
    optional_user_confirmation_claims: [],
  };
}

export async function generateProfileReadmeContent(params: {
  profile: DeveloperProfile;
  customization: ReadmeCustomization;
  mode: 'nvidia-ai' | 'evidence-draft';
  instruction?: string;
  signal?: AbortSignal;
}): Promise<{
  output: AiReadmeOutput;
  sourceMode: 'nvidia-ai' | 'evidence-draft';
  modelId: string | null;
  validation: GroundedValidationResult;
}> {
  if (params.mode === 'evidence-draft') {
    const output = buildEvidenceOnlyAiShape(
      params.profile,
      params.customization.maxFeaturedProjects,
      params.customization.selectedProjectNames ?? []
    );
    return {
      output,
      sourceMode: 'evidence-draft',
      modelId: null,
      validation: {
        valid: true,
        aiWarnings: [],
        strippedUnsupportedItems: [],
      },
    };
  }

  const adapter = new NvidiaModelAdapter();
  const res = await adapter.generateProfileContent({
    profile: params.profile,
    customization: params.customization,
    instruction: params.instruction,
    signal: params.signal,
  });

  return {
    output: res.output,
    sourceMode: 'nvidia-ai',
    modelId: res.modelId,
    validation: res.validation,
  };
}

export async function generateProfileReadmeContentStream(params: {
  profile: DeveloperProfile;
  customization: ReadmeCustomization;
  mode: 'nvidia-ai' | 'evidence-draft';
  instruction?: string;
  signal?: AbortSignal;
  onDelta?: (delta: string, totalChars: number, modelId: string) => void;
}): Promise<{
  output: AiReadmeOutput;
  sourceMode: 'nvidia-ai' | 'evidence-draft';
  modelId: string | null;
  validation: GroundedValidationResult;
  cached?: boolean;
}> {
  if (params.mode === 'evidence-draft') {
    const output = buildEvidenceOnlyAiShape(
      params.profile,
      params.customization.maxFeaturedProjects,
      params.customization.selectedProjectNames ?? []
    );
    return {
      output,
      sourceMode: 'evidence-draft',
      modelId: null,
      validation: {
        valid: true,
        aiWarnings: [],
        strippedUnsupportedItems: [],
      },
      cached: false,
    };
  }

  const adapter = new NvidiaModelAdapter();
  const res = await adapter.generateProfileContentStream({
    profile: params.profile,
    customization: params.customization,
    instruction: params.instruction,
    signal: params.signal,
    onDelta: params.onDelta,
  });

  return {
    output: res.output,
    sourceMode: 'nvidia-ai',
    modelId: res.modelId,
    validation: res.validation,
    cached: res.cached,
  };
}

export async function regenerateSectionWithAi(params: {
  profile: DeveloperProfile;
  section: ReadmeSectionKey;
  currentSectionMarkdown: string;
  instruction?: string;
  signal?: AbortSignal;
}) {
  const adapter = new NvidiaModelAdapter();
  return adapter.regenerateSectionMarkdown(params);
}
