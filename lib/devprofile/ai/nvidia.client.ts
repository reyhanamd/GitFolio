import { AiServiceError } from './ai.errors';

export const DEFAULT_NVIDIA_MODEL_ID = 'nvidia/nemotron-3.5-lightning-30b-a3b';

const RETIRED_NVIDIA_MODELS = new Set([
  'nvidia/llama-3.1-nemotron-70b-instruct',
  'meta/llama-3.3-70b-instruct',
]);

const WAVE_1_MODELS = [
  'poolside/laguna-xs-2.1',
  'nvidia/nemotron-3.5-lightning-30b-a3b',
  'meta/llama-3.1-8b-instruct',
  'qwen/qwen2.5-7b-instruct',
];

const WAVE_2_MODELS = [
  'nvidia/nemotron-3.5-super-vl-120b-a12b',
  'stepfun-ai/step-5-preview',
  'thinkingmachines/inkling-2-small',
];

export interface NvidiaNimConfig {
  configured: boolean;
  apiKey: string;
  baseUrl: string;
  modelId: string;
  usingDefaultModel: boolean;
  missingVars: string[];
}

export function getNvidiaNimConfigStatus(): NvidiaNimConfig {
  const rawKey = process.env.NVIDIA_API_KEY?.trim() || '';
  const apiKey = rawKey && !rawKey.includes('YOUR_NVIDIA') ? rawKey : '';
  const baseUrl = (process.env.NVIDIA_BASE_URL?.trim() || 'https://integrate.api.nvidia.com/v1').replace(
    /\/$/,
    ''
  );
  const envModelId = process.env.NVIDIA_MODEL_ID?.trim() || '';
  const effectiveEnvModel =
    envModelId && !RETIRED_NVIDIA_MODELS.has(envModelId) ? envModelId : '';
  const modelId = effectiveEnvModel || DEFAULT_NVIDIA_MODEL_ID;

  const missingVars: string[] = [];
  if (!apiKey) missingVars.push('AI_API_KEY');

  return {
    configured: Boolean(apiKey),
    apiKey,
    baseUrl,
    modelId,
    usingDefaultModel: !effectiveEnvModel,
    missingVars,
  };
}

export interface ChatCompletionMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class NvidiaNimClient {
  private config: NvidiaNimConfig;

  constructor(config = getNvidiaNimConfigStatus()) {
    this.config = config;
  }

  private async requestModel(params: {
    model: string;
    messages: ChatCompletionMessage[];
    temperature: number;
    maxTokens: number;
    timeoutMs: number;
    signal?: AbortSignal;
  }): Promise<{ content: string; model: string }> {
    const endpoint = `${this.config.baseUrl}/chat/completions`;
    const timeoutController = new AbortController();
    const timer = setTimeout(() => timeoutController.abort(), params.timeoutMs);
    const onOuterAbort = () => timeoutController.abort();
    params.signal?.addEventListener('abort', onOuterAbort, { once: true });

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: params.model,
          messages: params.messages,
          temperature: params.temperature,
          max_tokens: params.maxTokens,
          stream: false,
        }),
        signal: timeoutController.signal,
        cache: 'no-store',
      });

      if (res.status === 401 || res.status === 403) {
        throw new AiServiceError(
          'The AI service rejected the API key. Check your configured API key in server secrets.',
          502,
          'AI_AUTH_FAILED'
        );
      }

      if (res.status === 429) {
        throw new AiServiceError(
          'AI rate limit reached. Wait briefly and try again.',
          429,
          'AI_RATE_LIMITED'
        );
      }

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new AiServiceError(
          `AI model (${params.model}) returned HTTP ${res.status}: ${text.slice(0, 120) || res.statusText}`,
          res.status === 404 || res.status === 410 ? res.status : 502,
          'AI_SERVICE_ERROR'
        );
      }

      const payload = (await res.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const content = payload.choices?.[0]?.message?.content;
      if (!content || typeof content !== 'string') {
        throw new AiServiceError(
          `AI model (${params.model}) returned an empty completion payload.`,
          502,
          'AI_MALFORMED_OUTPUT'
        );
      }

      return {
        content,
        model: payload.model || params.model,
      };
    } catch (err) {
      if (err instanceof AiServiceError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AiServiceError(`AI model ${params.model} timed out.`, 504, 'AI_TIMEOUT');
      }
      throw new AiServiceError(
        err instanceof Error ? err.message : 'Failed to reach AI inference endpoint.',
        502,
        'AI_SERVICE_ERROR'
      );
    } finally {
      clearTimeout(timer);
      params.signal?.removeEventListener('abort', onOuterAbort);
    }
  }

  private async raceModels(params: {
    models: string[];
    messages: ChatCompletionMessage[];
    temperature: number;
    maxTokens: number;
    timeoutMs: number;
    signal?: AbortSignal;
  }): Promise<{ result?: { content: string; model: string }; errors: AiServiceError[]; summary: string[] }> {
    const raceController = new AbortController();
    const onOuterAbort = () => raceController.abort();
    params.signal?.addEventListener('abort', onOuterAbort, { once: true });

    const summary: string[] = [];
    const errors: AiServiceError[] = [];

    try {
      const result = await Promise.any(
        params.models.map(async (model) => {
          const t0 = Date.now();
          try {
            const res = await this.requestModel({
              model,
              messages: params.messages,
              temperature: params.temperature,
              maxTokens: params.maxTokens,
              timeoutMs: params.timeoutMs,
              signal: raceController.signal,
            });
            raceController.abort();
            return res;
          } catch (err) {
            const ms = Date.now() - t0;
            const aiErr =
              err instanceof AiServiceError
                ? err
                : new AiServiceError(
                    err instanceof Error ? err.message : 'Unknown model error',
                    502,
                    'AI_SERVICE_ERROR'
                  );
            summary.push(`${model}(${aiErr.status},${ms}ms)`);
            errors.push(aiErr);
            throw aiErr;
          }
        })
      );
      return { result, errors, summary };
    } catch {
      return { errors, summary };
    } finally {
      params.signal?.removeEventListener('abort', onOuterAbort);
    }
  }

  async createChatCompletion(params: {
    messages: ChatCompletionMessage[];
    temperature?: number;
    maxTokens?: number;
    signal?: AbortSignal;
  }): Promise<{ content: string; model: string }> {
    if (!this.config.configured) {
      throw new AiServiceError(
        'AI README generation is not configured yet. Add your API key in server secrets.',
        503,
        'AI_NOT_CONFIGURED'
      );
    }

    const temperature = params.temperature ?? 0.25;
    const maxTokens = params.maxTokens ?? 1350;

    const wave1Models = Array.from(new Set([this.config.modelId, ...WAVE_1_MODELS]));
    const wave1 = await this.raceModels({
      models: wave1Models,
      messages: params.messages,
      temperature,
      maxTokens,
      timeoutMs: 20000,
      signal: params.signal,
    });

    if (wave1.result) return wave1.result;

    const authErr = wave1.errors.find((e) => e.code === 'AI_AUTH_FAILED');
    if (authErr) throw authErr;

    const wave2 = await this.raceModels({
      models: WAVE_2_MODELS,
      messages: params.messages,
      temperature,
      maxTokens,
      timeoutMs: 15000,
      signal: params.signal,
    });

    if (wave2.result) return wave2.result;

    const allSummary = [...wave1.summary, ...wave2.summary];
    const lastErr = wave2.errors[wave2.errors.length - 1] ?? wave1.errors[wave1.errors.length - 1];

    throw new AiServiceError(
      `AI generation failed [${allSummary.join(', ')}]: ${lastErr?.message || 'Service unavailable'}`,
      lastErr?.status || 502,
      lastErr?.code || 'AI_SERVICE_ERROR'
    );
  }

  private async openStreamModel(params: {
    model: string;
    messages: ChatCompletionMessage[];
    temperature: number;
    maxTokens: number;
    timeoutMs: number;
    raceSignal: AbortSignal;
    outerSignal?: AbortSignal;
  }): Promise<{ res: Response; model: string; clearTimer: () => void }> {
    const endpoint = `${this.config.baseUrl}/chat/completions`;
    const timeoutController = new AbortController();
    const timer = setTimeout(() => timeoutController.abort(), params.timeoutMs);
    const onRaceAbort = () => timeoutController.abort();
    const onOuterAbort = () => timeoutController.abort();
    params.raceSignal.addEventListener('abort', onRaceAbort, { once: true });
    params.outerSignal?.addEventListener('abort', onOuterAbort, { once: true });

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: params.model,
          messages: params.messages,
          temperature: params.temperature,
          max_tokens: params.maxTokens,
          stream: true,
        }),
        signal: timeoutController.signal,
        cache: 'no-store',
      });

      // Detach raceSignal immediately once headers succeed so aborting losing models never kills the winner
      params.raceSignal.removeEventListener('abort', onRaceAbort);

      if (res.status === 401 || res.status === 403) {
        clearTimeout(timer);
        params.outerSignal?.removeEventListener('abort', onOuterAbort);
        throw new AiServiceError(
          'The AI service rejected the API key. Check your configured API key in server secrets.',
          502,
          'AI_AUTH_FAILED'
        );
      }
      if (!res.ok || !res.body) {
        clearTimeout(timer);
        params.outerSignal?.removeEventListener('abort', onOuterAbort);
        const text = await res.text().catch(() => '');
        throw new AiServiceError(
          `AI stream (${params.model}) HTTP ${res.status}: ${text.slice(0, 120) || res.statusText}`,
          res.status === 429 ? 429 : 502,
          res.status === 429 ? 'AI_RATE_LIMITED' : 'AI_SERVICE_ERROR'
        );
      }

      return {
        res,
        model: params.model,
        clearTimer: () => {
          clearTimeout(timer);
          params.raceSignal.removeEventListener('abort', onRaceAbort);
          params.outerSignal?.removeEventListener('abort', onOuterAbort);
        },
      };
    } catch (err) {
      clearTimeout(timer);
      params.raceSignal.removeEventListener('abort', onRaceAbort);
      params.outerSignal?.removeEventListener('abort', onOuterAbort);
      if (err instanceof AiServiceError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AiServiceError(`AI stream ${params.model} timed out.`, 504, 'AI_TIMEOUT');
      }
      throw new AiServiceError(
        err instanceof Error ? err.message : 'Failed to stream AI response.',
        502,
        'AI_SERVICE_ERROR'
      );
    }
  }

  async createStreamingChatCompletion(params: {
    messages: ChatCompletionMessage[];
    temperature?: number;
    maxTokens?: number;
    signal?: AbortSignal;
    onDelta?: (delta: string, totalChars: number, model: string) => void;
  }): Promise<{ content: string; model: string }> {
    if (!this.config.configured) {
      throw new AiServiceError(
        'AI README generation is not configured yet. Add your API key in server secrets.',
        503,
        'AI_NOT_CONFIGURED'
      );
    }

    const temperature = params.temperature ?? 0.25;
    const maxTokens = params.maxTokens ?? 1350;
    const fastModels = Array.from(new Set([this.config.modelId, ...WAVE_1_MODELS])).slice(0, 4);
    const raceController = new AbortController();

    let won = false;
    try {
      const winner = await Promise.any(
        fastModels.map(async (model) => {
          const opened = await this.openStreamModel({
            model,
            messages: params.messages,
            temperature,
            maxTokens,
            timeoutMs: 6500,
            raceSignal: raceController.signal,
            outerSignal: params.signal,
          });
          if (won) {
            opened.clearTimer();
            opened.res.body?.cancel().catch(() => {});
            throw new AiServiceError('Lost stream race.', 499, 'AI_TIMEOUT');
          }
          won = true;
          raceController.abort();
          return opened;
        })
      );

      let content = '';
      let resolvedModel = winner.model;
      try {
        const reader = winner.res.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || !line.startsWith('data:')) continue;
            const payloadStr = line.slice(5).trim();
            if (payloadStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(payloadStr) as {
                model?: string;
                choices?: Array<{ delta?: { content?: string | null }; message?: { content?: string | null } }>;
              };
              if (parsed.model) resolvedModel = parsed.model;
              const delta =
                parsed.choices?.[0]?.delta?.content ?? parsed.choices?.[0]?.message?.content ?? '';
              if (delta) {
                content += delta;
                params.onDelta?.(delta, content.length, resolvedModel);
              }
            } catch {
              // Ignore partial chunk lines
            }
          }
        }
      } finally {
        winner.clearTimer();
      }

      if (content.trim().length > 20) {
        return { content, model: resolvedModel };
      }
    } catch (err) {
      if (err instanceof AiServiceError && err.code === 'AI_AUTH_FAILED') throw err;
    }

    // Fallback to fast non-streaming wave race if streaming stream closes empty or fails
    return this.createChatCompletion({
      messages: params.messages,
      temperature,
      maxTokens,
      signal: params.signal,
    });
  }
}
