import { NextRequest } from 'next/server';
import { z } from 'zod';
import { AiServiceError } from '@/lib/devprofile/ai/ai.errors';
import { getGeminiConfigStatus } from '@/lib/devprofile/ai/gemini.client';
import { getNvidiaNimConfigStatus } from '@/lib/devprofile/ai/nvidia.client';
import {
  buildEvidenceOnlyAiShape,
  generateProfileReadmeContentStream,
} from '@/lib/devprofile/ai/readme.generator';
import { saveReadmeGeneration } from '@/lib/devprofile/db';
import { compileMarkdownReadme } from '@/lib/devprofile/readme.compiler';
import { validateCompiledMarkdown } from '@/lib/devprofile/readme.validator';
import { DeveloperProfileSchema, ReadmeCustomizationSchema } from '@/lib/devprofile/schemas';

const StreamGenerateRequestSchema = z.object({
  profile: DeveloperProfileSchema,
  customization: ReadmeCustomizationSchema.optional(),
  mode: z.enum(['nvidia-ai', 'evidence-draft']).default('nvidia-ai'),
  instruction: z.string().max(400).optional(),
});

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  let parsedBody: z.infer<typeof StreamGenerateRequestSchema>;
  try {
    const raw = await req.json();
    const parsed = StreamGenerateRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid request payload.' },
        { status: 400 }
      );
    }
    parsedBody = parsed.data;
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const { profile, mode, instruction } = parsedBody;
  const customization = parsedBody.customization ?? ReadmeCustomizationSchema.parse({});
  const encoder = new TextEncoder();
  const startedAt = Date.now();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          // Ignore write to closed stream
        }
      };

      try {
        // 1. Instant <50ms grounded draft so UI has live preview immediately
        const draftAiOutput = buildEvidenceOnlyAiShape(
          profile,
          customization.maxFeaturedProjects,
          customization.selectedProjectNames ?? []
        );
        const draftMarkdown = compileMarkdownReadme({
          profile,
          aiOutput: draftAiOutput,
          customization,
        });

        send('draft', {
          markdown: draftMarkdown,
          aiOutput: draftAiOutput,
          sourceMode: 'evidence-draft',
          elapsedMs: Date.now() - startedAt,
        });

        if (mode === 'evidence-draft') {
          const markdownValidation = validateCompiledMarkdown(draftMarkdown, profile);
          const saved = saveReadmeGeneration({
            username: profile.profile.login,
            customization,
            sourceMode: 'evidence-draft',
            modelId: null,
            markdown: draftMarkdown,
            aiOutput: draftAiOutput,
          });
          send('complete', {
            recordId: saved.id,
            markdown: draftMarkdown,
            aiOutput: draftAiOutput,
            sourceMode: 'evidence-draft',
            modelId: null,
            elapsedMs: Date.now() - startedAt,
            validationReport: {
              aiWarnings: [],
              strippedUnsupportedItems: [],
              markdownWarnings: markdownValidation.warnings,
              markdownErrors: markdownValidation.errors,
            },
          });
          controller.close();
          return;
        }

        if (!getGeminiConfigStatus().configured && !getNvidiaNimConfigStatus().configured) {
          send('error', {
            error:
              'AI README generation is not configured yet. Add your API key in server secrets.',
            code: 'AI_NOT_CONFIGURED',
          });
          controller.close();
          return;
        }

        send('stage', {
          stage: 'ai_streaming',
          message: 'Streaming personalized sections from fast AI model...',
          elapsedMs: Date.now() - startedAt,
        });

        let lastEmitAt = 0;
        const generated = await generateProfileReadmeContentStream({
          profile,
          customization,
          mode: 'nvidia-ai',
          instruction,
          signal: req.signal,
          onDelta: (_delta, totalChars, modelId) => {
            const now = Date.now();
            if (now - lastEmitAt >= 120 || totalChars < 60) {
              lastEmitAt = now;
              send('token', {
                chars: totalChars,
                modelId,
                elapsedMs: now - startedAt,
              });
            }
          },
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

        send('complete', {
          recordId: saved.id,
          markdown,
          aiOutput: generated.output,
          sourceMode: generated.sourceMode,
          modelId: generated.modelId,
          cached: Boolean(generated.cached),
          elapsedMs: Date.now() - startedAt,
          validationReport: {
            aiWarnings: generated.validation.aiWarnings,
            strippedUnsupportedItems: generated.validation.strippedUnsupportedItems,
            markdownWarnings: markdownValidation.warnings,
            markdownErrors: markdownValidation.errors,
          },
        });
      } catch (err) {
        if (err instanceof AiServiceError) {
          send('error', {
            error: err.message,
            code: err.code,
          });
        } else {
          send('error', {
            error: err instanceof Error ? err.message : 'Failed to generate README.',
            code: 'GENERATION_FAILED',
          });
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Ignore double close
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
