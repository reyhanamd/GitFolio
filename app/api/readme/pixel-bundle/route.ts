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

    const instructions = [
      `GitFolio ${themeName} Auto-Updating Bundle for @${username}`,
      '====================================================================',
      '',
      'Included files:',
      '- README.md',
      ...(includeSvgs ? [`- ${assetDir}/*.svg (custom generated SVG cards)`] : []),
      '- .github/workflows/update-readme.yml (runs every 6 hours via GitHub Actions)',
      '- .github/scripts/update-readme.mjs (fetches live stars, repos, commits, languages & contribution calendar)',
      '',
      'How to publish & enable automatic updates on GitHub:',
      `1. Open https://github.com/${username}/${username}`,
      '2. Upload or commit ALL files (keeping .github/ and folder paths intact)',
      '3. Open the "Actions" tab in your repo -> enable workflows if prompted -> Run "Update GitFolio Profile README"',
      '4. Your GitHub activity, streaks, stars, repositories, languages & weather will now update automatically every 6 hours.',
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
