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

import { SystemConfig } from '../../model/SystemConfig.js';

/**
 * Validates the AI provider configuration flags across providers.
 * Priority:
 * 1. MongoDB dynamic SystemConfig (key: 'ai_provider')
 * 2. Fallback to process.env flags (USE_LOCAL_LLM, USE_NGROK_LLM, USE_AI_API)
 *
 * @returns {Promise<{ provider: 'local' | 'ngrok' | 'gemini', config: object }>}
 */
export const getActiveAiProviderConfig = async () => {
  // Check if there is dynamic runtime configuration in MongoDB
  try {
    const dbConfig = await SystemConfig.findOne({ key: 'ai_provider' }).lean();
    if (dbConfig && dbConfig.provider) {
      if (dbConfig.provider === 'disabled') {
        const error = new Error('AI features are currently disabled in dynamic configuration.');
        error.status = 503;
        error.code = 'AI_DISABLED';
        throw error;
      }

      if (dbConfig.provider === 'gemini') {
        const apiKey = process.env.GEMINI_API_KEY?.trim();
        const model = dbConfig.model || process.env.GEMINI_MODEL?.trim() || 'gemini-1.5-flash';

        if (!apiKey) {
          const error = new Error('AI configuration error: GEMINI_API_KEY is missing from environment.');
          error.status = 500;
          error.code = 'GEMINI_KEY_MISSING';
          throw error;
        }

        return {
          provider: 'gemini',
          config: { apiKey, model }
        };
      }

      if (dbConfig.provider === 'ngrok') {
        const baseUrl = (dbConfig.ngrokBaseUrl || process.env.NGROK_LLM_BASE_URL || '').trim();
        const model = dbConfig.model || process.env.NGROK_LLM_MODEL?.trim() || 'default';

        if (!baseUrl) {
          const error = new Error('AI configuration error: ngrok tunnel base URL is missing. Please enter your ngrok URL.');
          error.status = 500;
          error.code = 'NGROK_URL_MISSING';
          throw error;
        }

        return {
          provider: 'ngrok',
          config: {
            baseUrl: baseUrl.replace(/\/+$/, ''),
            model
          }
        };
      }

      if (dbConfig.provider === 'local') {
        const baseUrl = (dbConfig.localBaseUrl || process.env.LOCAL_LLM_BASE_URL || 'http://127.0.0.1:8080/v1').trim();
        const model = dbConfig.model || process.env.LOCAL_LLM_MODEL?.trim() || 'default';

        return {
          provider: 'local',
          config: {
            baseUrl: baseUrl.replace(/\/+$/, ''),
            model
          }
        };
      }

      if (dbConfig.provider === 'nvidia') {
        const apiKey = (process.env.NVIDIA_API_KEY || '').trim();
        const baseUrl = (process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1').trim();
        const model = dbConfig.model || (process.env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-bolt-e4b').trim();

        if (!apiKey) {
          const error = new Error('AI configuration error: NVIDIA_API_KEY is missing from environment.');
          error.status = 500;
          error.code = 'NVIDIA_KEY_MISSING';
          throw error;
        }

        return {
          provider: 'nvidia',
          config: {
            apiKey,
            baseUrl: baseUrl.replace(/\/+$/, ''),
            model
          }
        };
      }
    }
  } catch (err) {
    if (err.status) throw err;
    // If DB is unreachable or errored, log and seamlessly fall back to env flags
    console.warn('SystemConfig query failed, falling back to process.env AI config:', err.message);
  }

  // Fallback to process.env flags
  const useLocal = parseEnvBool(process.env.USE_LOCAL_LLM);
  const useNgrok = parseEnvBool(process.env.USE_NGROK_LLM);
  const useGemini = parseEnvBool(process.env.USE_AI_API);
  const useNvidia = parseEnvBool(process.env.USE_NVIDIA_LLM);

  const activeProviders = [];
  if (useLocal) activeProviders.push('USE_LOCAL_LLM');
  if (useNgrok) activeProviders.push('USE_NGROK_LLM');
  if (useGemini) activeProviders.push('USE_AI_API');
  if (useNvidia) activeProviders.push('USE_NVIDIA_LLM');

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
  if (useGemini) {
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
  }

  // Case 4: NVIDIA Nemotron
  if (useNvidia) {
    const apiKey = process.env.NVIDIA_API_KEY?.trim();
    const baseUrl = (process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1').trim();
    const model = process.env.NVIDIA_MODEL?.trim() || 'nvidia/nemotron-3.5-bolt-e4b';

    if (!apiKey) {
      const error = new Error('AI configuration error: NVIDIA_API_KEY is missing.');
      error.status = 500;
      error.code = 'NVIDIA_KEY_MISSING';
      throw error;
    }

    return {
      provider: 'nvidia',
      config: {
        apiKey,
        baseUrl: baseUrl.replace(/\/+$/, ''),
        model
      }
    };
  }
};

/**
 * Returns a safe, non-sensitive summary of which provider is currently active.
 * Checks MongoDB SystemConfig first, falling back to process.env.
 * @returns {Promise<object>}
 */
export const getAiStatusSummary = async () => {
  let dbConfig = null;
  try {
    dbConfig = await SystemConfig.findOne({ key: 'ai_provider' }).lean();
  } catch (err) {
    console.warn('SystemConfig query in status check failed:', err.message);
  }

  const useLocal = parseEnvBool(process.env.USE_LOCAL_LLM);
  const useNgrok = parseEnvBool(process.env.USE_NGROK_LLM);
  const useGemini = parseEnvBool(process.env.USE_AI_API);
  const useNvidia = parseEnvBool(process.env.USE_NVIDIA_LLM);

  const activeFlags = [];
  if (useLocal) activeFlags.push('USE_LOCAL_LLM');
  if (useNgrok) activeFlags.push('USE_NGROK_LLM');
  if (useGemini) activeFlags.push('USE_AI_API');
  if (useNvidia) activeFlags.push('USE_NVIDIA_LLM');

  let activeProvider = 'None (AI Disabled)';
  let status = 'disabled';
  let details = {};
  let source = dbConfig ? 'database' : 'environment';

  if (dbConfig && dbConfig.provider) {
    if (dbConfig.provider === 'disabled') {
      status = 'disabled';
      activeProvider = 'Disabled (Database Dynamic)';
      details = { note: 'AI was disabled via Runtime Config' };
    } else if (dbConfig.provider === 'nvidia') {
      status = 'active';
      activeProvider = 'NVIDIA Nemotron';
      details = {
        model: dbConfig.model || process.env.NVIDIA_MODEL?.trim() || 'nvidia/nemotron-3.5-bolt-e4b',
        endpoint: `${(process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1').replace(/\/+$/, '')}/chat/completions`,
        apiKeyConfigured: Boolean(process.env.NVIDIA_API_KEY?.trim())
      };
    } else if (dbConfig.provider === 'gemini') {
      status = 'active';
      activeProvider = 'Gemini API';
      details = {
        model: dbConfig.model || process.env.GEMINI_MODEL?.trim() || 'gemini-1.5-flash',
        apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim())
      };
    } else if (dbConfig.provider === 'ngrok') {
      status = 'active';
      activeProvider = 'ngrok Qwen3';
      const ngrokUrl = dbConfig.ngrokBaseUrl || process.env.NGROK_LLM_BASE_URL || '';
      details = {
        model: dbConfig.model || process.env.NGROK_LLM_MODEL?.trim() || 'default',
        tunnelConfigured: Boolean(ngrokUrl.trim()),
        endpoint: ngrokUrl.trim() ? `${ngrokUrl.trim().replace(/\/+$/, '')}/chat/completions` : 'Missing URL',
        baseUrl: ngrokUrl
      };
    } else if (dbConfig.provider === 'local') {
      status = 'active';
      activeProvider = 'Local Qwen3';
      const localUrl = dbConfig.localBaseUrl || process.env.LOCAL_LLM_BASE_URL || 'http://127.0.0.1:8080/v1';
      details = {
        model: dbConfig.model || process.env.LOCAL_LLM_MODEL?.trim() || 'default',
        endpoint: `${localUrl.replace(/\/+$/, '')}/chat/completions`,
        baseUrl: localUrl
      };
    }
  } else {
    // Fallback to process.env flags
    if (activeFlags.length > 1) {
      status = 'conflict';
      activeProvider = `Conflict (${activeFlags.join(', ')})`;
      details = { error: 'Multiple providers enabled. Only one may be active.' };
    } else if (useNvidia) {
      status = 'active';
      activeProvider = 'NVIDIA Nemotron';
      details = {
        model: process.env.NVIDIA_MODEL?.trim() || 'nvidia/nemotron-3.5-bolt-e4b',
        endpoint: `${(process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1').replace(/\/+$/, '')}/chat/completions`,
        apiKeyConfigured: Boolean(process.env.NVIDIA_API_KEY?.trim())
      };
    } else if (useLocal) {
      status = 'active';
      activeProvider = 'Local Qwen3';
      details = {
        model: process.env.LOCAL_LLM_MODEL?.trim() || 'default',
        endpoint: `${(process.env.LOCAL_LLM_BASE_URL || 'http://127.0.0.1:8080/v1').replace(/\/+$/, '')}/chat/completions`,
        baseUrl: process.env.LOCAL_LLM_BASE_URL || 'http://127.0.0.1:8080/v1'
      };
    } else if (useNgrok) {
      status = 'active';
      activeProvider = 'ngrok Qwen3';
      details = {
        model: process.env.NGROK_LLM_MODEL?.trim() || 'default',
        tunnelConfigured: Boolean(process.env.NGROK_LLM_BASE_URL?.trim()),
        endpoint: process.env.NGROK_LLM_BASE_URL ? `${process.env.NGROK_LLM_BASE_URL.replace(/\/+$/, '')}/chat/completions` : 'Missing URL',
        baseUrl: process.env.NGROK_LLM_BASE_URL || ''
      };
    } else if (useGemini) {
      status = 'active';
      activeProvider = 'Gemini API';
      details = {
        model: process.env.GEMINI_MODEL?.trim() || 'gemini-flash-lite-latest',
        apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim())
      };
    }
  }

  // General backend environment info (non-sensitive)
  const serverEnv = {
    port: process.env.PORT || '5000',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    otp: {
      random: parseEnvBool(process.env.OTP_RANDOM),
      staticOtp: process.env.STATIC_OTP || '135790',
      expiresMinutes: process.env.OTP_EXPIRES_MINUTES || '1'
    },
    subscription: {
      pricePerEvent: process.env.SUBSCRIPTION_PRICE_PER_EVENT || '10'
    },
    services: {
      emailConfigured: Boolean(process.env.BREVO_API_KEY && process.env.EMAIL_USER),
      emailUser: process.env.EMAIL_USER || 'Not set',
      cloudinaryConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY),
      razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      textbeeConfigured: Boolean(process.env.TEXTBEE_API_KEY && process.env.TEXTBEE_DEVICE_ID),
      smsDeviceId: process.env.TEXTBEE_DEVICE_ID ? `${process.env.TEXTBEE_DEVICE_ID.slice(0, 6)}...` : null
    }
  };

  return {
    success: true,
    data: {
      status,
      activeProvider,
      source,
      dynamicConfig: dbConfig ? {
        provider: dbConfig.provider,
        ngrokBaseUrl: dbConfig.ngrokBaseUrl || '',
        localBaseUrl: dbConfig.localBaseUrl || '',
        updatedAt: dbConfig.updatedAt
      } : null,
      flags: {
        USE_LOCAL_LLM: useLocal,
        USE_NGROK_LLM: useNgrok,
        USE_AI_API: useGemini,
        USE_NVIDIA_LLM: useNvidia
      },
      details,
      serverEnv
    }
  };
};

