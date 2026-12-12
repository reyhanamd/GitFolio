import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AiServiceError } from '@/lib/devprofile/ai/ai.errors';
import { regenerateSectionWithAi } from '@/lib/devprofile/ai/readme.generator';
import {
  extractMarkdownSections,
  replaceMarkdownSection,
  validateCompiledMarkdown,
} from '@/lib/devprofile/readme.validator';
import { DeveloperProfileSchema } from '@/lib/devprofile/schemas';

const SectionRequestSchema = z.object({
  profile: DeveloperProfileSchema,
  section: z.enum([
    'introduction',
    'about',
    'focus',
    'skills',
    'projects',
    'statistics',
    'organizations',
    'links',
  ]),
  currentMarkdown: z.string().min(1),
  instruction: z.string().max(400).optional(),
});

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = SectionRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid section regeneration request.' },
        { status: 400 }
      );
    }

    const { profile, section, currentMarkdown, instruction } = parsed.data;
    const sections = extractMarkdownSections(currentMarkdown);
    const target = sections.find((s) => s.key === section);

    if (!target) {
      return NextResponse.json(
        { error: `Section "${section}" was not found in the current Markdown document.` },
        { status: 404 }
      );
    }

    const regenerated = await regenerateSectionWithAi({
      profile,
      section,
      currentSectionMarkdown: target.content,
      instruction,
      signal: req.signal,
    });

    const updatedMarkdown = replaceMarkdownSection({
      fullMarkdown: currentMarkdown,
      targetLineNumber: target.lineNumber,
      newSectionMarkdown: regenerated.markdown,
    });

    const validation = validateCompiledMarkdown(updatedMarkdown, profile);

    return NextResponse.json({
      markdown: updatedMarkdown,
      modelId: regenerated.modelId,
      validation,
    });
  } catch (err) {
    if (err instanceof AiServiceError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Section regeneration failed.' },
      { status: 500 }
    );
  }
}
