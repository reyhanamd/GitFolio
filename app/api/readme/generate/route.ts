import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AiServiceError } from '@/lib/devprofile/ai/ai.errors';
import { generateProfileReadmeContent } from '@/lib/devprofile/ai/readme.generator';
import { saveReadmeGeneration } from '@/lib/devprofile/db';
import { compileMarkdownReadme } from '@/lib/devprofile/readme.compiler';
import { validateCompiledMarkdown } from '@/lib/devprofile/readme.validator';
import { DeveloperProfileSchema, ReadmeCustomizationSchema } from '@/lib/devprofile/schemas';

const GenerateRequestSchema = z.object({
  profile: DeveloperProfileSchema,
  customization: ReadmeCustomizationSchema.optional(),
  mode: z.enum(['nvidia-ai', 'evidence-draft']).default('nvidia-ai'),
  instruction: z.string().max(400).optional(),
});

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = GenerateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request payload.' },
        { status: 400 }
      );
    }

    const { profile, mode, instruction } = parsed.data;
    const customization = parsed.data.customization ?? ReadmeCustomizationSchema.parse({});

    const generated = await generateProfileReadmeContent({
      profile,
      customization,
      mode,
      instruction,
      signal: req.signal,
    });

    const markdown = compileMarkdownReadme({
      profile,
      aiOutput: generated.output,
      customization,
    });

    const markdownValidation = validateCompiledMarkdown(markdown, profile);

    const saved = saveReadmeGeneration({
      username: profile.profile.login,
      customization,
      sourceMode: generated.sourceMode,
      modelId: generated.modelId,
      markdown,
      aiOutput: generated.output,
    });

    return NextResponse.json({
      recordId: saved.id,
      markdown,
      aiOutput: generated.output,
      sourceMode: generated.sourceMode,
      modelId: generated.modelId,
      validationReport: {
        aiWarnings: generated.validation.aiWarnings,
        strippedUnsupportedItems: generated.validation.strippedUnsupportedItems,
        markdownWarnings: markdownValidation.warnings,
        markdownErrors: markdownValidation.errors,
      },
    });
  } catch (err) {
    if (err instanceof AiServiceError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to generate README.' },
      { status: 500 }
    );
  }
}
