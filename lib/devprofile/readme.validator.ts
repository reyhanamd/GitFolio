import { DeveloperProfile, ReadmeSectionKey } from './schemas';

export interface ParsedMarkdownSection {
  key: ReadmeSectionKey;
  heading: string;
  lineNumber: number;
  content: string;
}

export interface MarkdownValidationResult {
  valid: boolean;
  warnings: string[];
  errors: string[];
  sections: ParsedMarkdownSection[];
}

function classifyHeadingKey(heading: string): ReadmeSectionKey {
  const lower = heading.toLowerCase();
  if (lower.includes('about') || lower.includes('cat about')) return 'about';
  if (lower.includes('focus') || lower.includes('interest')) return 'focus';
  if (lower.includes('tech') || lower.includes('skill') || lower.includes('stack')) return 'skills';
  if (lower.includes('project') || lower.includes('build')) return 'projects';
  if (
    lower.includes('metric') ||
    lower.includes('activity') ||
    lower.includes('stat') ||
    lower.includes('snapshot')
  ) {
    return 'statistics';
  }
  if (lower.includes('organization') || lower.includes('org')) return 'organizations';
  if (lower.includes('connect') || lower.includes('link')) return 'links';
  return 'introduction';
}

export function extractMarkdownSections(markdown: string): ParsedMarkdownSection[] {
  const lines = markdown.split('\n');
  const headingIndices: Array<{ lineIndex: number; heading: string }> = [];

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^#{1,3}\s+(.+)$/);
    if (match) {
      headingIndices.push({ lineIndex: i, heading: match[1].trim() });
    }
  }

  const sections: ParsedMarkdownSection[] = [];
  for (let idx = 0; idx < headingIndices.length; idx++) {
    const start = headingIndices[idx].lineIndex;
    const end = idx + 1 < headingIndices.length ? headingIndices[idx + 1].lineIndex : lines.length;
    sections.push({
      key: classifyHeadingKey(headingIndices[idx].heading),
      heading: headingIndices[idx].heading,
      lineNumber: start + 1,
      content: lines.slice(start, end).join('\n').trim(),
    });
  }

  return sections;
}

export function replaceMarkdownSection(params: {
  fullMarkdown: string;
  targetLineNumber: number;
  newSectionMarkdown: string;
}): string {
  const lines = params.fullMarkdown.split('\n');
  const startIdx = Math.max(0, params.targetLineNumber - 1);
  let endIdx = lines.length;

  for (let i = startIdx + 1; i < lines.length; i++) {
    if (/^#{1,3}\s+/.test(lines[i])) {
      endIdx = i;
      break;
    }
  }

  const before = lines.slice(0, startIdx);
  const after = lines.slice(endIdx);
  const replacementLines = params.newSectionMarkdown.trim().split('\n');

  return [...before, ...replacementLines, '', ...after].join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

export function validateCompiledMarkdown(
  markdown: string,
  profile?: DeveloperProfile | null
): MarkdownValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!markdown.trim()) {
    errors.push('Markdown document is empty.');
  }

  if (
    /<script[\s>]/i.test(markdown) ||
    /javascript:/i.test(markdown) ||
    /<[^>]*\son[a-z]+\s*=/i.test(markdown)
  ) {
    errors.push('Unsafe HTML or script syntax detected; GitHub Markdown disallows executable scripts.');
  }

  const fenceCount = (markdown.match(/```/g) || []).length;
  if (fenceCount % 2 !== 0) {
    warnings.push('Unclosed Markdown code fence (```) detected.');
  }

  if (/undefined|null\b/i.test(markdown.replace(/`[^`]+`/g, ''))) {
    warnings.push('Literal "undefined" or "null" text found outside code blocks.');
  }

  if (profile && profile.organizations.length === 0 && /## Public Organizations/i.test(markdown)) {
    warnings.push('Organizations section present despite zero public organizations found.');
  }

  const sections = extractMarkdownSections(markdown);

  return {
    valid: errors.length === 0,
    warnings,
    errors,
    sections,
  };
}
