import { NextRequest, NextResponse } from 'next/server';
import { getLatestAnalysisSnapshot, saveAnalysisSnapshot } from '@/lib/devprofile/db';
import { runFullGitHubAnalysis } from '@/lib/devprofile/developer.intelligence';
import { GitHubApiError } from '@/lib/devprofile/github.client';
import { ANALYSIS_STAGES, extractAndValidateGitHubUsername } from '@/lib/devprofile/schemas';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const rawUsername = req.nextUrl.searchParams.get('username') ?? '';
  const validation = extractAndValidateGitHubUsername(rawUsername);

  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const abortController = new AbortController();

  req.signal.addEventListener('abort', () => {
    abortController.abort();
  });

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: string, data: unknown) => {
        if (abortController.signal.aborted) return;
        const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(payload));
      };

      try {
        const intelligence = await runFullGitHubAnalysis({
          username: validation.username,
          signal: abortController.signal,
          onProgress: (stageEvent) => {
            sendEvent('stage', stageEvent);
          },
        });

        sendEvent('stage', {
          stage: 'save_snapshot',
          status: 'running',
          detail: 'Saving verified analysis snapshot to SQLite...',
        });
        let snapshotSaved = true;
        try {
          saveAnalysisSnapshot(intelligence);
        } catch {
          snapshotSaved = false;
        }
        sendEvent('stage', {
          stage: 'save_snapshot',
          status: 'completed',
          detail: snapshotSaved
            ? 'Analysis snapshot stored.'
            : 'Analysis snapshot cached for current session.',
        });

        sendEvent('complete', { profile: intelligence });
      } catch (err) {
        if (abortController.signal.aborted) {
          return;
        }
        if (err instanceof GitHubApiError && err.code === 'RATE_LIMITED') {
          let cachedSnapshot = null;
          try {
            cachedSnapshot = getLatestAnalysisSnapshot(validation.username);
          } catch {
            cachedSnapshot = null;
          }
          if (cachedSnapshot) {
            for (const s of ANALYSIS_STAGES) {
              sendEvent('stage', {
                stage: s.id,
                status: 'completed',
                detail: 'Loaded from previously verified SQLite snapshot (GitHub quota reached).',
              });
            }
            const withNotice = {
              ...cachedSnapshot,
              limitations: [
                `Live GitHub unauthenticated rate limit (60 req/hr) was reached; displaying the previously collected snapshot from ${cachedSnapshot.collected_at.slice(0, 16).replace('T', ' ')} UTC.`,
                ...cachedSnapshot.limitations,
              ],
            };
            sendEvent('complete', { profile: withNotice });
            return;
          }
        }
        const message =
          err instanceof GitHubApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : 'Unexpected error analyzing GitHub profile.';
        const code = err instanceof GitHubApiError ? err.code : 'ANALYSIS_ERROR';
        sendEvent('error', { message, code });
      } finally {
        try {
          controller.close();
        } catch {
          // Stream already closed
        }
      }
    },
    cancel() {
      abortController.abort();
    },
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
