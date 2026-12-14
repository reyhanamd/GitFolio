import {
  DeveloperProfile,
  ReadmeCustomization,
  ReadmeSectionKey,
  isVisualShowcaseTemplate,
} from '../schemas';
import { ChatCompletionMessage } from './nvidia.client';

const SYSTEM_GROUNDING_PROMPT = `You are DevProfile AI, a strict evidence-grounded developer profile writer.
CRITICAL ANTI-HALLUCINATION RULES:
1. Rely ONLY on the structured GitHub Evidence Packet provided in the user message.
2. NEVER invent skills, frameworks, tools, degrees, certifications, job titles, employers, private projects, or fake statistics.
3. NEVER present inferred interests as verified facts; frame inferred domains carefully (e.g. "Public repositories suggest an interest in...").
4. NEVER fabricate URLs or social links not explicitly present in the evidence packet.
5. Output ONLY valid JSON matching the exact requested schema. Do not include markdown fences or commentary outside JSON.`;

export function buildProfileReadmePrompt(params: {
  profile: DeveloperProfile;
  customization: ReadmeCustomization;
  instruction?: string;
}): ChatCompletionMessage[] {
  const { profile, customization, instruction } = params;

  const evidencePacket = {
    identity: {
      login: profile.profile.login,
      name: profile.profile.name,
      bio: profile.profile.bio,
      company: profile.profile.company,
      location: profile.profile.location,
      blog: profile.profile.blog,
      html_url: profile.profile.html_url,
      followers: profile.profile.followers,
      public_repos: profile.profile.public_repos,
    },
    statistics: profile.statistics,
    languages: profile.languages.slice(0, 8),
    verified_technologies: profile.technologies.slice(0, 18).map((t) => ({
      name: t.name,
      category: t.category,
      evidence_type: t.evidence_type,
      source_file: t.source_file,
    })),
    inferred_interests: profile.developer_interests,
    featured_projects: (() => {
      const selectedNames = customization.selectedProjectNames ?? [];
      if (selectedNames.length > 0) {
        const featMap = new Map(profile.featured_projects.map((p) => [p.name.toLowerCase(), p]));
        const allMap = new Map(
          profile.all_repositories_summary.map((r) => [r.name.toLowerCase(), r])
        );
        const picked = selectedNames
          .slice(0, 6)
          .map((rawName) => {
            const key = rawName.toLowerCase();
            const p = featMap.get(key);
            if (p) {
              return {
                name: p.name,
                html_url: p.html_url,
                homepage: p.homepage,
                description: p.description,
                readme_summary: p.readme_summary,
                category: p.category,
                primary_language: p.primary_language,
                stars: p.stargazers_count,
                forks: p.forks_count,
                fork: p.fork,
                archived: p.archived,
                license: p.license,
                technologies: p.detected_technologies.map((t) => t.name),
              };
            }
            const s = allMap.get(key);
            if (!s) return null;
            return {
              name: s.name,
              html_url: s.html_url,
              homepage: null,
              description: s.description ?? null,
              readme_summary: null,
              category: s.category,
              primary_language: s.language,
              stars: s.stars,
              forks: s.forks,
              fork: s.fork,
              archived: s.archived,
              license: null,
              technologies: s.language ? [s.language] : [],
            };
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item));
        if (picked.length > 0) return picked;
      }

      return profile.featured_projects.slice(0, customization.maxFeaturedProjects).map((p) => ({
        name: p.name,
        html_url: p.html_url,
        homepage: p.homepage,
        description: p.description,
        readme_summary: p.readme_summary,
        category: p.category,
        primary_language: p.primary_language,
        stars: p.stargazers_count,
        forks: p.forks_count,
        fork: p.fork,
        archived: p.archived,
        license: p.license,
        technologies: p.detected_technologies.map((t) => t.name),
      }));
    })(),
    organizations: profile.organizations.map((o) => ({
      login: o.login,
      html_url: o.html_url,
      description: o.description,
    })),
    limitations: profile.limitations,
  };

  const visualShowcaseHint = isVisualShowcaseTemplate(customization.templateId)
    ? `\nVISUAL SHOWCASE FORMAT RULES:\n- Keep "about_section" crisp (1-2 concise sentences, <= 180 characters) so it fits cleanly inside the visual About card.\n- Keep each featured project "summary" crisp (<= 115 characters) so it renders cleanly inside the 2-column project showcase cards.\n`
    : '';

  const userPrompt = `Generate and cleanly arrange a personalized GitHub Profile README JSON payload for @${profile.profile.login}.
Requested template style: "${customization.templateId}"
Requested tone: "${customization.tone}"
Featured projects to include: ${customization.maxFeaturedProjects} (include all ${customization.maxFeaturedProjects} verified repositories when at least ${customization.maxFeaturedProjects} are present in the evidence packet so the 2x2 showcase renders 2 projects per row across 2 rows)
${instruction ? `Additional user guidance (must still remain strictly factual): ${instruction}` : ''}${visualShowcaseHint}

Arrange all sections and items thoughtfully so the developer's strongest work reads clearly from top to bottom:
- Order featured projects by impact, originality, and relevance.
- Group and order languages, frameworks, and tools cleanly by actual prevalence.
- Choose the optimal section sequence in "section_order" from: ["about", "focus", "skills", "projects", "statistics", "organizations", "links"].

Return a single JSON object with keys:
- readme_title: string
- developer_introduction: string (concise, grounded intro)
- about_section: string (2-4 factual sentences summarizing observable public work)
- current_focus_notes: string[] (phrased cautiously as observable patterns)
- technical_skills_section: {
    primary_languages: string[],
    secondary_languages: string[],
    frameworks_and_libraries: string[],
    tools_and_platforms: string[],
    summary_note: string
  }
- featured_project_descriptions: Array<{ name: string, html_url: string, summary: string, tech_highlights: string[] }>
- statistics_section_config: { include_repo_summary: boolean, include_language_breakdown: boolean, caption: string }
- social_links: Array<{ label: string, url: string }>
- footer: string
- section_order: Array<"about" | "focus" | "skills" | "projects" | "statistics" | "organizations" | "links">
- optional_user_confirmation_claims: string[] (things the developer might choose to confirm manually, if any)

EVIDENCE PACKET:
${JSON.stringify(evidencePacket)}`;

  return [
    { role: 'system', content: SYSTEM_GROUNDING_PROMPT },
    { role: 'user', content: userPrompt },
  ];
}

export function buildSectionRegenerationPrompt(params: {
  profile: DeveloperProfile;
  section: ReadmeSectionKey;
  currentSectionMarkdown: string;
  instruction?: string;
}): ChatCompletionMessage[] {
  const { profile, section, currentSectionMarkdown, instruction } = params;

  const compactEvidence = {
    login: profile.profile.login,
    name: profile.profile.name,
    bio: profile.profile.bio,
    company: profile.profile.company,
    location: profile.profile.location,
    blog: profile.profile.blog,
    html_url: profile.profile.html_url,
    statistics: profile.statistics,
    languages: profile.languages.slice(0, 8),
    technologies: profile.technologies.slice(0, 18).map((t) => `${t.name} (${t.source_file})`),
    inferred_interests: profile.developer_interests,
    featured_projects: profile.featured_projects.slice(0, 6).map((p) => ({
      name: p.name,
      html_url: p.html_url,
      description: p.description,
      readme_summary: p.readme_summary,
      stars: p.stargazers_count,
      forks: p.forks_count,
      technologies: p.detected_technologies.map((t) => t.name),
    })),
    organizations: profile.organizations.map((o) => ({ login: o.login, html_url: o.html_url })),
  };

  return [
    {
      role: 'system',
      content: `You are DevProfile AI. Rewrite ONLY the requested GitHub Profile README Markdown section ("${section}") using strictly verified facts from the evidence packet. Never fabricate skills, stats, or links. Output valid GitHub-compatible Markdown starting with the section heading (e.g. "## ..."), with NO surrounding code fences.`,
    },
    {
      role: 'user',
      content: `Rewrite section "${section}" for @${profile.profile.login}.
Current section Markdown:
${currentSectionMarkdown}

${instruction ? `User instruction: ${instruction}` : 'Improve clarity and specificity while preserving factual grounding.'}

Evidence Packet:
${JSON.stringify(compactEvidence)}`,
    },
  ];
}
