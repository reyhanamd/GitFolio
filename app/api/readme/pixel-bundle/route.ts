import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildGitHubAutoUpdateFiles } from '@/lib/devprofile/auto-update.generator';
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

    const { profile, aiOutput, customization } = parsed.data;
    const isVisual = isVisualShowcaseTemplate(customization.templateId);
    const includeSvgs = isVisual && customization.pixelDeliveryMode !== 'inline-code';

    const markdown = compileMarkdownReadme({
      profile,
      aiOutput,
      customization,
    });

    const svgAssets = includeSvgs
      ? await generatePixelStudioSvgAssets({
          profile,
          aiOutput,
          customization,
        })
      : [];

    const autoUpdateFiles = buildGitHubAutoUpdateFiles({
      profile,
      aiOutput,
      customization,
    });

    const allBundleAssets = [...svgAssets, ...autoUpdateFiles];
    const username = profile.profile.login;
    const assetDir = isVisualShowcaseTemplate(customization.templateId)
      ? getVisualAssetDir(customization.templateId)
      : 'pixel-studio';
    const themeName =
      README_TEMPLATES.find((t) => t.id === customization.templateId)?.name || 'GitFolio';

    const usesSingleWorkflow = customization.autoUpdateMethod !== 'svg-script';
    const instructions = [
      `GitFolio ${themeName} Auto-Updating Bundle for @${username}`,
      '====================================================================',
      '',
      'Included files:',
      '- README.md',
      ...(includeSvgs ? [`- ${assetDir}/*.svg (custom generated SVG cards)`] : []),
      ...(usesSingleWorkflow
        ? [
            '- .github/workflows/update-readme.yml (single-file GraphQL auto-updater running every 30 minutes via GitHub Actions — zero extra .mjs script)',
          ]
        : [
            '- .github/workflows/update-readme.yml (runs every 30 minutes via GitHub Actions)',
            '- .github/scripts/update-readme.mjs (compact <20KB GraphQL + SVG regenerator script)',
          ]),
      '',
      'How to publish & enable automatic updates on GitHub:',
      `1. Open https://github.com/${username}/${username}`,
      '2. Commit README.md, SVG assets (if included), and .github/workflows/update-readme.yml',
      '3. Ensure Settings -> Actions -> General -> Workflow permissions is set to "Read and write permissions"',
      '4. Open Actions -> Run "Update GitFolio Profile README" (or wait for the 30-minute schedule)',
      '',
    ].join('\n');

    if (req.nextUrl.searchParams.get('format') === 'json') {
      return NextResponse.json({
        markdown,
        assets: allBundleAssets,
      });
    }

    const zipBuffer = buildZipArchive([
      { path: 'README.md', content: markdown },
      { path: 'HOW_TO_UPLOAD.txt', content: instructions },
      ...allBundleAssets,
    ]);

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${username}-${customization.templateId}.zip"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to build README bundle.' },
      { status: 500 }
    );
  }
}
