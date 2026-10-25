import { getActiveAiProviderConfig } from './providerConfig.js';
import { generateWithLocalAi, generateWithNgrokAi } from './localAiProvider.js';
import { generateWithGemini } from './geminiProvider.js';
import { logger } from '../../utils/logger.js';

/**
 * Shared AI Service:
 * 1. Reads and validates provider configuration flags.
 * 2. Selects the appropriate provider.
 * 3. Invokes the provider.
 * 4. Returns normalized description.
 *
 * @param {object} eventDetails
 * @returns {Promise<string>}
 */
export const generateEventDescription = async (eventDetails) => {
  const { provider, config } = await getActiveAiProviderConfig();

  logger.info(`AI Description generation requested using [${provider}] provider`, {
    module: 'AI',
    operation: 'GENERATE_DESC',
    provider
  });

  if (provider === 'local') {
    return await generateWithLocalAi(eventDetails, config);
  }

  if (provider === 'ngrok') {
    return await generateWithNgrokAi(eventDetails, config);
  }

  if (provider === 'gemini') {
    return await generateWithGemini(eventDetails, config);
  }

  if (provider === 'nvidia') {
    const { executeNvidiaChatCompletion } = await import('./nvidiaProvider.js');
    const { SYSTEM_INSTRUCTION, buildPromptContent } = await import('./systemPrompt.js');
    return await executeNvidiaChatCompletion({
      messages: [
        { role: 'system', content: SYSTEM_INSTRUCTION },
        { role: 'user', content: buildPromptContent(eventDetails) }
      ],
      config,
      maxTokens: 250,
      temperature: 0.3
    });
  }

  throw new Error(`Unsupported AI provider: ${provider}`);
};

/**
 * Generates an announcement { title, message } based on target audience, topic, and event details.
 *
 * @param {object} announcementDetails
 * @returns {Promise<{ title: string, message: string }>}
 */
export const generateAnnouncementContent = async (announcementDetails) => {
  const { provider, config } = await getActiveAiProviderConfig();

  logger.info(`AI Announcement generation requested using [${provider}] provider`, {
    module: 'AI',
    operation: 'GENERATE_ANNOUNCEMENT',
    provider
  });

  if (provider === 'local') {
    const { generateAnnouncementWithLocalAi } = await import('./localAiProvider.js');
    return await generateAnnouncementWithLocalAi(announcementDetails, config);
  }

  if (provider === 'ngrok') {
    const { generateAnnouncementWithNgrokAi } = await import('./localAiProvider.js');
    return await generateAnnouncementWithNgrokAi(announcementDetails, config);
  }

  if (provider === 'gemini') {
    const { generateAnnouncementWithGemini } = await import('./geminiProvider.js');
    return await generateAnnouncementWithGemini(announcementDetails, config);
  }

  if (provider === 'nvidia') {
    const { executeNvidiaChatCompletion } = await import('./nvidiaProvider.js');
    const { ANNOUNCEMENT_SYSTEM_INSTRUCTION, buildAnnouncementPromptContent } = await import('./systemPrompt.js');
    const raw = await executeNvidiaChatCompletion({
      messages: [
        { role: 'system', content: ANNOUNCEMENT_SYSTEM_INSTRUCTION },
        { role: 'user', content: buildAnnouncementPromptContent(announcementDetails) }
      ],
      config,
      maxTokens: 300,
      temperature: 0.3
    });
    try {
      const parsed = JSON.parse(raw);
      if (parsed.title && parsed.message) return parsed;
    } catch {}
    return { title: 'Announcement', message: raw };
  }

  throw new Error(`Unsupported AI provider: ${provider}`);
};

