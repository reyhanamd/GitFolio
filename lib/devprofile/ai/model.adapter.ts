import { DeveloperProfile, ReadmeCustomization, ReadmeSectionKey } from '../schemas';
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

export class NvidiaModelAdapter implements AiModelAdapter {
  readonly providerName = 'NVIDIA NIM';
  private client = new NvidiaNimClient();

  isConfigured(): boolean {
    return getNvidiaNimConfigStatus().configured;
  }

  async generateProfileContent(params: {
    profile: DeveloperProfile;
    customization: ReadmeCustomization;
    instruction?: string;
    signal?: AbortSignal;
  }) {
    const messages = buildProfileReadmePrompt(params);
    const completion = await this.client.createChatCompletion({
      messages,
      temperature: 0.25,
      maxTokens: 2200,
      signal: params.signal,
    });

    const { output, validation } = validateAndGroundAiOutput(
      completion.content,
      params.profile
    );

    return {
      output,
      validation,
      modelId: completion.model,
    };
  }

  async regenerateSectionMarkdown(params: {
    profile: DeveloperProfile;
    section: ReadmeSectionKey;
    currentSectionMarkdown: string;
    instruction?: string;
    signal?: AbortSignal;
  }) {
    const messages = buildSectionRegenerationPrompt(params);
    const completion = await this.client.createChatCompletion({
      messages,
      temperature: 0.25,
      maxTokens: 900,
      signal: params.signal,
    });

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
