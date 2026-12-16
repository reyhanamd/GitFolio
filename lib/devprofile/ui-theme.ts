import type { CSSProperties } from 'react';
import { ReadmeTemplateId, isVisualShowcaseTemplate } from './schemas';
import { ThemeEnvironmentSpec, getVisualThemeSpec } from './visual-themes.catalog';

export interface ThemeUiProfile {
  templateId: ReadmeTemplateId;
  isVisual: boolean;
  isAnime: boolean;
  family: string;
  name: string;
  tag: string;
  description: string;
  env: ThemeEnvironmentSpec;
  uiVars: CSSProperties;
}

const CLASSIC_MARKDOWN_ENV: ThemeEnvironmentSpec = {
  worldLabel: 'Classic GitHub Markdown',
  heroSubtitle: 'Clean Evidence-Grounded README',
  aboutLabel: 'ABOUT',
  stackLabel: 'TECHNICAL STACK',
  projectsLabel: 'FEATURED PROJECTS',
  activityLabel: 'GITHUB ACTIVITY',
  focusLabel: 'FOCUS & TECHNICAL INTERESTS',
  footerSignoff: 'Generated with GitFolio Studio',
  uiMode: 'light',
  uiBg: '#fbf8f5',
  uiSurface: '#ffffff',
  uiSurfaceAlt: '#f4f1ed',
  uiInk: '#181526',
  uiMuted: '#524c69',
  uiBorder: '#181526',
  uiAccent: '#e11d48',
  uiAccentHover: '#be123c',
  uiAccentFg: '#ffffff',
  uiShadow: '#181526',
  uiDot: 'rgba(24, 21, 38, 0.065)',
  uiLink: '#0969da',
};

export function getThemeUiProfile(templateId: ReadmeTemplateId): ThemeUiProfile {
  const isVisual = isVisualShowcaseTemplate(templateId);

  if (isVisual) {
    const spec = getVisualThemeSpec(templateId);
    const env = spec.environment;
    const isCreativeUniverse =
      spec.family === 'anime-studio' ||
      spec.family === 'anime-fights' ||
      spec.family === 'cartoon-studio' ||
      spec.family === 'marvel-studio';
    const mdBg = isCreativeUniverse ? spec.palette.cardBg : '#0d1117';
    const mdSurface = isCreativeUniverse ? spec.heroColors.bg1 : '#11161f';
    const mdBorder = spec.palette.cardBorder;
    const mdAccent = spec.palette.accent;
    const mdSecondary = spec.heroColors.secondaryAccent;
    const mdText = spec.palette.textPrimary;
    const mdMuted = spec.palette.textSecondary;

    const uiVars = {
      '--studio-bg': env.uiBg,
      '--studio-surface': env.uiSurface,
      '--studio-surface-alt': env.uiSurfaceAlt,
      '--studio-ink': env.uiInk,
      '--studio-muted': env.uiMuted,
      '--studio-border': env.uiBorder,
      '--studio-border-soft':
        env.uiMode === 'dark' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(24, 21, 38, 0.14)',
      '--studio-accent': env.uiAccent,
      '--studio-accent-hover': env.uiAccentHover,
      '--studio-accent-fg': env.uiAccentFg,
      '--studio-shadow': env.uiShadow,
      '--studio-dot': env.uiDot,
      '--studio-link': env.uiLink,
      '--md-bg': mdBg,
      '--md-surface': mdSurface,
      '--md-border': mdBorder,
      '--md-accent': mdAccent,
      '--md-secondary': mdSecondary,
      '--md-text': mdText,
      '--md-muted': mdMuted,
    } as CSSProperties;

    return {
      templateId,
      isVisual: true,
      isAnime: spec.family === 'anime-studio' || spec.family === 'anime-fights',
      family: spec.family,
      name: spec.name,
      tag: spec.tag,
      description: spec.description,
      env,
      uiVars,
    };
  }

  const isTerminal = templateId === 'terminal-inspired';
  const env: ThemeEnvironmentSpec = isTerminal
    ? {
        ...CLASSIC_MARKDOWN_ENV,
        worldLabel: 'Terminal Shell · Unix Monospace',
        heroSubtitle: 'Command-Line Markdown Layout',
        uiMode: 'dark',
        uiBg: '#090d11',
        uiSurface: '#10161d',
        uiSurfaceAlt: '#161f29',
        uiInk: '#e6edf3',
        uiMuted: '#8b949e',
        uiBorder: '#30363d',
        uiAccent: '#22c55e',
        uiAccentHover: '#16a34a',
        uiAccentFg: '#051409',
        uiShadow: '#15803d',
        uiDot: 'rgba(34, 197, 94, 0.09)',
        uiLink: '#4ade80',
      }
    : CLASSIC_MARKDOWN_ENV;

  const uiVars = {
    '--studio-bg': env.uiBg,
    '--studio-surface': env.uiSurface,
    '--studio-surface-alt': env.uiSurfaceAlt,
    '--studio-ink': env.uiInk,
    '--studio-muted': env.uiMuted,
    '--studio-border': env.uiBorder,
    '--studio-border-soft':
      env.uiMode === 'dark' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(24, 21, 38, 0.14)',
    '--studio-accent': env.uiAccent,
    '--studio-accent-hover': env.uiAccentHover,
    '--studio-accent-fg': env.uiAccentFg,
    '--studio-shadow': env.uiShadow,
    '--studio-dot': env.uiDot,
    '--studio-link': env.uiLink,
    '--md-bg': isTerminal ? '#0d1117' : '#ffffff',
    '--md-surface': isTerminal ? '#161b22' : '#f6f8fa',
    '--md-border': isTerminal ? '#30363d' : '#d1d9e0',
    '--md-accent': env.uiAccent,
    '--md-secondary': env.uiLink,
    '--md-text': isTerminal ? '#e6edf3' : '#1f2328',
    '--md-muted': isTerminal ? '#8b949e' : '#59636e',
  } as CSSProperties;

  return {
    templateId,
    isVisual: false,
    isAnime: false,
    family: 'classic-markdown',
    name: templateId,
    tag: 'Markdown',
    description: 'Clean single-file GitHub Markdown profile.',
    env,
    uiVars,
  };
}
