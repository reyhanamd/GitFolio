import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { compileMarkdownReadme } from '@/lib/devprofile/readme.compiler';
import { validateCompiledMarkdown } from '@/lib/devprofile/readme.validator';
import {
  AiReadmeOutputSchema,
  DeveloperProfileSchema,
  ReadmeCustomizationSchema,
} from '@/lib/devprofile/schemas';

const CompileRequestSchema = z.object({
  profile: DeveloperProfileSchema,
  aiOutput: AiReadmeOutputSchema,
  customization: ReadmeCustomizationSchema,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CompileRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid compile request.' },
        { status: 400 }
      );
    }

    const markdown = compileMarkdownReadme(parsed.data);
    const validation = validateCompiledMarkdown(markdown, parsed.data.profile);

    return NextResponse.json({
      markdown,
      validation,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Compilation failed.' },
      { status: 500 }
    );
  }
}
