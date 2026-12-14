import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { AiServiceError } from './ai.errors';
import type { ChatCompletionMessage } from './nvidia.client';

export const DEFAULT_GEMINI_MODEL_ID = 'gemini-4-hydrogen';

export interface GeminiConfigStatus {
  configured: boolean;
  apiKey: string;
  modelId: string;
}

export function getGeminiConfigStatus(): GeminiConfigStatus {
  const rawKey = process.env.GEMINI_API_KEY?.trim() || '';
  const apiKey = rawKey && !rawKey.includes('MY_GEMINI_API_KEY') ? rawKey : '';
  return {
    configured: Boolean(apiKey),
    apiKey,
    modelId: DEFAULT_GEMINI_MODEL_ID,
  };
}

function splitMessages(messages: ChatCompletionMessage[]): {
  systemInstruction: string;
  contents: string;
} {
  const systemParts: string[] = [];
  const userParts: string[] = [];
  for (const m of messages) {
    if (m.role === 'system') {
      systemParts.push(m.content);
    } else {
      userParts.push(m.content);
    }
  }
  return {
    systemInstruction: systemParts.join('\n\n').trim(),
    contents: userParts.join('\n\n').trim(),
  };
}

function mapGeminiError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) return err;
  const msg = err instanceof Error ? err.message : String(err || 'Gemini request failed.');
  const lower = msg.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return new AiServiceError(
      'The Gemini API key was rejected. Check GEMINI_API_KEY in Settings > Secrets.',
      502,
      'AI_AUTH_FAILED'
    );
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return new AiServiceError(
      'AI rate limit or quota reached. Wait briefly and try again.',
      429,
      'AI_RATE_LIMITED'
    );
  }
  if (lower.includes('abort') || lower.includes('timeout')) {
    return new AiServiceError('Gemini model request timed out.', 504, 'AI_TIMEOUT');
  }
  return new AiServiceError(msg, 502, 'AI_SERVICE_ERROR');
}

export class GeminiAiClient {
  private createClient(apiKey: string): GoogleGenAI {
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  async createChatCompletion(params: {
    messages: ChatCompletionMessage[];
    responseMimeType?: 'application/json' | 'text/plain';
    timeoutMs?: number;
    signal?: AbortSignal;
  }): Promise<{ content: string; model: string }> {
    const cfg = getGeminiConfigStatus();
    if (!cfg.configured) {
      throw new AiServiceError(
        'Gemini API key is not configured yet in server secrets.',
        503,
        'AI_NOT_CONFIGURED'
      );
    }

    const ai = this.createClient(cfg.apiKey);
    const { systemInstruction, contents } = splitMessages(params.messages);

    const runPromise = ai.models.generateContent({
      model: cfg.modelId,
      contents,
      config: {
        ...(systemInstruction ? { systemInstruction } : {}),
        ...(params.responseMimeType ? { responseMimeType: params.responseMimeType } : {}),
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const timeoutMs = params.timeoutMs ?? 22000;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const response = await Promise.race([
        runPromise,
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new AiServiceError('Gemini model request timed out.', 504, 'AI_TIMEOUT')),
            timeoutMs
          );
          if (params.signal) {
            if (params.signal.aborted) {
              reject(new AiServiceError('Request aborted.', 504, 'AI_TIMEOUT'));
              return;
            }
            params.signal.addEventListener(
              'abort',
              () => reject(new AiServiceError('Request aborted.', 504, 'AI_TIMEOUT')),
              { once: true }
            );
          }
        }),
      ]);

      const text = response.text?.trim() || '';
      if (!text) {
        throw new AiServiceError(
          `AI model (${cfg.modelId}) returned an empty completion.`,
          502,
          'AI_MALFORMED_OUTPUT'
        );
      }

      return {
        content: text,
        model: cfg.modelId,
      };
    } catch (err) {
      throw mapGeminiError(err);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async createStreamingChatCompletion(params: {
    messages: ChatCompletionMessage[];
    responseMimeType?: 'application/json' | 'text/plain';
    signal?: AbortSignal;
    onDelta?: (delta: string, totalChars: number, model: string) => void;
  }): Promise<{ content: string; model: string }> {
    const cfg = getGeminiConfigStatus();
    if (!cfg.configured) {
      throw new AiServiceError(
        'Gemini API key is not configured yet in server secrets.',
        503,
        'AI_NOT_CONFIGURED'
      );
    }

    const ai = this.createClient(cfg.apiKey);
    const { systemInstruction, contents } = splitMessages(params.messages);

    try {
      const stream = await ai.models.generateContentStream({
        model: cfg.modelId,
        contents,
        config: {
          ...(systemInstruction ? { systemInstruction } : {}),
          ...(params.responseMimeType ? { responseMimeType: params.responseMimeType } : {}),
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      let content = '';
      for await (const chunk of stream) {
        if (params.signal?.aborted) {
          throw new AiServiceError('AI generation aborted.', 504, 'AI_TIMEOUT');
        }
        const delta = chunk.text || '';
        if (delta) {
          content += delta;
          params.onDelta?.(delta, content.length, cfg.modelId);
        }
      }

      if (content.trim().length > 20) {
        return {
          content: content.trim(),
          model: cfg.modelId,
        };
      }
    } catch (err) {
      const mapped = mapGeminiError(err);
      if (mapped.code === 'AI_AUTH_FAILED' || mapped.code === 'AI_RATE_LIMITED') {
        throw mapped;
      }
      // Fall through to non-streaming generateContent once before failing
    }

    return this.createChatCompletion({
      messages: params.messages,
      responseMimeType: params.responseMimeType,
      signal: params.signal,
    });
  }
}
