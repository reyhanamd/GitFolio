import { DeveloperProfile, ReadmeCustomization, ReadmeSectionKey } from '../schemas';
import { GeminiAiClient, getGeminiConfigStatus } from './gemini.client';
import { getNvidiaNimConfigStatus, NvidiaNimClient } from './nvidia.client';
import { buildProfileReadmePrompt, buildSectionRegenerationPrompt } from './prompt.builder';
import { GroundedValidationResult, validateAndGroundAiOutput } from './response.parser';
import { AiReadmeOutput } from '../schemas';

export interface AiModelAdapter {
  readonly providerName: string;
  isConfigured(): boolean;
  generateProfileContent(params: {
    profile: DeveloperProfile;
    customization: ReadmeCustomization;
    instruction?: string;
    signal?: AbortSignal;
  }): Promise<{
    output: AiReadmeOutput;
    validation: GroundedValidationResult;
    modelId: string;
  }>;
  regenerateSectionMarkdown(params: {
    profile: DeveloperProfile;
    section: ReadmeSectionKey;
    currentSectionMarkdown: string;
    instruction?: string;
    signal?: AbortSignal;
  }): Promise<{ markdown: string; modelId: string }>;
}

interface CachedAiGeneration {
  output: AiReadmeOutput;
  validation: GroundedValidationResult;
  modelId: string;
  expiresAt: number;
}

const gCache = globalThis as unknown as {
  __devprofile_ai_lru_cache__?: Map<string, CachedAiGeneration>;
};

function getAiLruCache(): Map<string, CachedAiGeneration> {
  if (!gCache.__devprofile_ai_lru_cache__) {
    gCache.__devprofile_ai_lru_cache__ = new Map();
  }
  return gCache.__devprofile_ai_lru_cache__;
}

function buildAiCacheKey(params: {
  profile: DeveloperProfile;
  customization: ReadmeCustomization;
  instruction?: string;
}): string {
  const { profile, customization, instruction } = params;
  return [
    profile.profile.login.toLowerCase(),
    customization.templateId,
    customization.tone,
    customization.maxFeaturedProjects,
    (customization.selectedProjectNames ?? []).join(',').toLowerCase(),
    (instruction || '').trim().toLowerCase(),
    profile.statistics.original_repos_count,
    profile.statistics.total_stars,
  ].join('|');
}

export class NvidiaModelAdapter implements AiModelAdapter {
  readonly providerName = 'Gemini & NVIDIA NIM';
  private geminiClient = new GeminiAiClient();
  private client = new NvidiaNimClient();

  isConfigured(): boolean {
    return getGeminiConfigStatus().configured || getNvidiaNimConfigStatus().configured;
  }

  private getCached(key: string): CachedAiGeneration | null {
    const cache = getAiLruCache();
    const hit = cache.get(key);
    if (!hit) return null;
    if (hit.expiresAt <= Date.now()) {
      cache.delete(key);
      return null;
    }
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }

  private setCached(key: string, value: Omit<CachedAiGeneration, 'expiresAt'>): void {
    const cache = getAiLruCache();
    cache.set(key, { ...value, expiresAt: Date.now() + 10 * 60 * 1000 });
    while (cache.size > 80) {
      const oldest = cache.keys().next().value;
      if (!oldest) break;
      cache.delete(oldest);
    }
  }

  async generateProfileContent(params: {
    profile: DeveloperProfile;
    customization: ReadmeCustomization;
    instruction?: string;
    signal?: AbortSignal;
  }) {
    const cacheKey = buildAiCacheKey(params);
    const cached = this.getCached(cacheKey);
    if (cached) {
      return {
        output: cached.output,
        validation: cached.validation,
        modelId: cached.modelId,
      };
    }

    const messages = buildProfileReadmePrompt(params);
    let completion: { content: string; model: string };
    if (getGeminiConfigStatus().configured) {
      try {
        completion = await this.geminiClient.createChatCompletion({
          messages,
          responseMimeType: 'application/json',
          signal: params.signal,
        });
      } catch (err) {
        if (getNvidiaNimConfigStatus().configured) {
          completion = await this.client.createChatCompletion({
            messages,
            temperature: 0.25,
            maxTokens: 1350,
            signal: params.signal,
          });
        } else {
          throw err;
        }
      }
    } else {
      completion = await this.client.createChatCompletion({
        messages,
        temperature: 0.25,
        maxTokens: 1350,
        signal: params.signal,
      });
    }

    const { output, validation } = validateAndGroundAiOutput(
      completion.content,
      params.profile
    );

    const res = {
      output,
      validation,
      modelId: completion.model,
    };
    this.setCached(cacheKey, res);
    return res;
  }

  async generateProfileContentStream(params: {
    profile: DeveloperProfile;
    customization: ReadmeCustomization;
    instruction?: string;
    signal?: AbortSignal;
    onDelta?: (delta: string, totalChars: number, modelId: string) => void;
  }) {
    const cacheKey = buildAiCacheKey(params);
    const cached = this.getCached(cacheKey);
    if (cached) {
      return {
        output: cached.output,
        validation: cached.validation,
        modelId: cached.modelId,
        cached: true,
      };
    }

    const messages = buildProfileReadmePrompt(params);
    let completion: { content: string; model: string };
    if (getGeminiConfigStatus().configured) {
      try {
        completion = await this.geminiClient.createStreamingChatCompletion({
          messages,
          responseMimeType: 'application/json',
          signal: params.signal,
          onDelta: params.onDelta,
        });
      } catch (err) {
        if (getNvidiaNimConfigStatus().configured) {
          completion = await this.client.createStreamingChatCompletion({
            messages,
            temperature: 0.25,
            maxTokens: 1350,
            signal: params.signal,
            onDelta: params.onDelta,
          });
        } else {
          throw err;
        }
      }
    } else {
      completion = await this.client.createStreamingChatCompletion({
        messages,
        temperature: 0.25,
        maxTokens: 1350,
        signal: params.signal,
        onDelta: params.onDelta,
      });
    }

    const { output, validation } = validateAndGroundAiOutput(
      completion.content,
      params.profile
    );

    const res = {
      output,
      validation,
      modelId: completion.model,
    };
    this.setCached(cacheKey, res);
    return { ...res, cached: false };
  }

  async regenerateSectionMarkdown(params: {
    profile: DeveloperProfile;
    section: ReadmeSectionKey;
    currentSectionMarkdown: string;
    instruction?: string;
    signal?: AbortSignal;
  }) {
    const messages = buildSectionRegenerationPrompt(params);
    let completion: { content: string; model: string };
    if (getGeminiConfigStatus().configured) {
      try {
        completion = await this.geminiClient.createChatCompletion({
          messages,
          responseMimeType: 'text/plain',
          signal: params.signal,
        });
      } catch (err) {
        if (getNvidiaNimConfigStatus().configured) {
          completion = await this.client.createChatCompletion({
            messages,
            temperature: 0.25,
            maxTokens: 800,
            signal: params.signal,
          });
        } else {
          throw err;
        }
      }
    } else {
      completion = await this.client.createChatCompletion({
        messages,
        temperature: 0.25,
        maxTokens: 800,
        signal: params.signal,
      });
    }

    const sanitized = completion.content
      .trim()
      .replace(/^```(?:markdown|md)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .trim();

    return {
      markdown: sanitized,
      modelId: completion.model,
    };
  }
}
