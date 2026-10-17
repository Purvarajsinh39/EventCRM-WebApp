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

/**
 * Returns a safe, non-sensitive summary of which provider is currently active in .env
 * @returns {object}
 */
export const getAiStatusSummary = () => {
  const useLocal = parseEnvBool(process.env.USE_LOCAL_LLM);
  const useNgrok = parseEnvBool(process.env.USE_NGROK_LLM);
  const useGemini = parseEnvBool(process.env.USE_AI_API);

  const activeFlags = [];
  if (useLocal) activeFlags.push('USE_LOCAL_LLM');
  if (useNgrok) activeFlags.push('USE_NGROK_LLM');
  if (useGemini) activeFlags.push('USE_AI_API');

  let activeProvider = 'None (AI Disabled)';
  let status = 'disabled';
  let details = {};

  if (activeFlags.length > 1) {
    status = 'conflict';
    activeProvider = `Conflict (${activeFlags.join(', ')})`;
    details = { error: 'Multiple providers enabled. Only one may be active.' };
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
      flags: {
        USE_LOCAL_LLM: useLocal,
        USE_NGROK_LLM: useNgrok,
        USE_AI_API: useGemini
      },
      details,
      serverEnv
    }
  };
};

