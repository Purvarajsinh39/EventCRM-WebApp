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
  const { provider, config } = getActiveAiProviderConfig();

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

  throw new Error(`Unsupported AI provider: ${provider}`);
};

