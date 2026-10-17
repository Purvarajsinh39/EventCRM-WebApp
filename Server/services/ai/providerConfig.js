/**
 * Helper to safely parse string boolean values from process.env.
 * @param {string|undefined} val 
 * @returns {boolean}
 */
export const parseEnvBool = (val) => {
  if (typeof val !== 'string') return false;
  const normalized = val.trim().toLowerCase();
  return normalized === 'true' || normalized === '1';
};

/**
 * Validates the AI provider configuration flags across the three providers:
 * - Local Qwen3: USE_LOCAL_LLM
 * - ngrok Qwen3: USE_NGROK_LLM
 * - Gemini API: USE_AI_API
 *
 * Rules:
 * - If more than one flag is true => Configuration Error (HTTP 500)
 * - If all three flags are false => AI Disabled (HTTP 503)
 * - If exactly one flag is true => Returns provider name and validated configuration
 *
 * @returns {{ provider: 'local' | 'ngrok' | 'gemini', config: object }}
 */
export const getActiveAiProviderConfig = () => {
  const useLocal = parseEnvBool(process.env.USE_LOCAL_LLM);
  const useNgrok = parseEnvBool(process.env.USE_NGROK_LLM);
  const useGemini = parseEnvBool(process.env.USE_AI_API);

  const activeProviders = [];
  if (useLocal) activeProviders.push('USE_LOCAL_LLM');
  if (useNgrok) activeProviders.push('USE_NGROK_LLM');
  if (useGemini) activeProviders.push('USE_AI_API');

  // Case: Multiple providers enabled
  if (activeProviders.length > 1) {
    const error = new Error(
      `Invalid AI configuration: Multiple providers enabled (${activeProviders.join(', ')}). Exactly one provider flag must be true.`
    );
    error.status = 500;
    error.code = 'AI_CONFIG_CONFLICT';
    throw error;
  }

  // Case: All disabled
  if (activeProviders.length === 0) {
    const error = new Error('AI features are currently disabled. Please contact the administrator or enable a provider.');
    error.status = 503;
    error.code = 'AI_DISABLED';
    throw error;
  }

  // Case 1: Local Qwen3
  if (useLocal) {
    const baseUrl = process.env.LOCAL_LLM_BASE_URL || 'http://127.0.0.1:8080/v1';
    const model = process.env.LOCAL_LLM_MODEL?.trim() || 'default';

    return {
      provider: 'local',
      config: {
        baseUrl: baseUrl.replace(/\/+$/, ''), // strip trailing slash safely
        model
      }
    };
  }

  // Case 2: ngrok Qwen3
  if (useNgrok) {
    const baseUrl = process.env.NGROK_LLM_BASE_URL?.trim();
    const model = process.env.NGROK_LLM_MODEL?.trim() || 'default';

    if (!baseUrl) {
      const error = new Error('AI configuration error: NGROK_LLM_BASE_URL is missing or empty.');
      error.status = 500;
      error.code = 'NGROK_URL_MISSING';
      throw error;
    }

    return {
      provider: 'ngrok',
      config: {
        baseUrl: baseUrl.replace(/\/+$/, ''), // strip trailing slash safely
        model
      }
    };
  }



  // Case 3: Gemini
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-1.5-flash';

  if (!apiKey) {
    const error = new Error('AI configuration error: GEMINI_API_KEY is missing.');
    error.status = 500;
    error.code = 'GEMINI_KEY_MISSING';
    throw error;
  }

  return {
    provider: 'gemini',
    config: {
      apiKey,
      model
    }
  };
};
