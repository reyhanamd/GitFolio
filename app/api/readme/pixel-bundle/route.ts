import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { compileMarkdownReadme } from '@/lib/devprofile/readme.compiler';
import { getVisualAssetDir } from '@/lib/devprofile/pixel-studio.assets';
import { generatePixelStudioSvgAssets } from '@/lib/devprofile/pixel-studio.server';
import {
  AiReadmeOutputSchema,
  DeveloperProfileSchema,
  README_TEMPLATES,
  ReadmeCustomizationSchema,
  isVisualShowcaseTemplate,
} from '@/lib/devprofile/schemas';
import { buildZipArchive } from '@/lib/devprofile/zip.builder';

export const dynamic = 'force-dynamic';

const BundleRequestSchema = z.object({
  profile: DeveloperProfileSchema,
  aiOutput: AiReadmeOutputSchema,
  customization: ReadmeCustomizationSchema,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = BundleRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid bundle request.' },
        { status: 400 }
      );
    }

    const { profile, aiOutput } = parsed.data;
    const selectedTheme = isVisualShowcaseTemplate(parsed.data.customization.templateId)
      ? parsed.data.customization.templateId
      : ('pixel-studio' as const);

    const bundleCustomization = {
      ...parsed.data.customization,
      templateId: selectedTheme,
      pixelDeliveryMode: 'svg-bundle' as const,
    };

    const markdown = compileMarkdownReadme({
      profile,
      aiOutput,
      customization: bundleCustomization,
    });

    const svgAssets = await generatePixelStudioSvgAssets({
      profile,
      aiOutput,
      customization: bundleCustomization,
    });

    const username = profile.profile.login;
    const assetDir = getVisualAssetDir(selectedTheme);
    const themeName =
      README_TEMPLATES.find((t) => t.id === selectedTheme)?.name || 'Visual Studio';

    const instructions = [
      `GitFolio ${themeName} Bundle for @${username}`,
      '====================================================',
      '',
      `How to publish your custom ${themeName} SVG graphics on GitHub:`,
      `1. Open https://github.com/${username}/${username}`,
      '2. Click "Add file" -> "Upload files"',
      `3. Drag & drop BOTH README.md and the entire ${assetDir}/ folder into the repository root`,
      '4. Click "Commit changes"',
      '',
      `All SVG graphics use relative paths (./${assetDir}/*.svg) so GitHub renders them directly with zero external dependencies.`,
      '',
    ].join('\n');

    if (req.nextUrl.searchParams.get('format') === 'json') {
      return NextResponse.json({
        markdown,
        assets: svgAssets,
      });
    }

    const zipBuffer = buildZipArchive([
      { path: 'README.md', content: markdown },
      { path: 'HOW_TO_UPLOAD.txt', content: instructions },
      ...svgAssets,
    ]);

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${username}-${selectedTheme}.zip"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to build Visual Showcase bundle.' },
      { status: 500 }
    );
  }
}
