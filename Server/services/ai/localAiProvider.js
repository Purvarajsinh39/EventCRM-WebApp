import { SYSTEM_INSTRUCTION, buildPromptContent } from './systemPrompt.js';
import { logger } from '../../utils/logger.js';

const DEFAULT_TIMEOUT_MS = Number(process.env.AI_REQUEST_TIMEOUT_MS) || 60000;


/**
 * Executes an OpenAI-compatible chat completion request.
 * Shared by both Local Qwen3 and ngrok Qwen3 providers.
 *
 * @param {object} eventDetails
 * @param {{ baseUrl: string, model: string, apiKey?: string }} config
 * @param {'local' | 'ngrok'} providerType
 * @returns {Promise<string>} Normalized generated description
 */
export const executeOpenAiCompatibleChat = async (eventDetails, config, providerType = 'local') => {
  const { baseUrl, model, apiKey } = config;
  const url = `${baseUrl}/chat/completions`;

  const userPrompt = `${buildPromptContent(eventDetails)} /no_think`;

  const body = {
    model: model,
    messages: [
      {
        role: 'system',
        content: SYSTEM_INSTRUCTION
      },
      {
        role: 'user',
        content: userPrompt
      }
    ],
    temperature: 0.3,
    top_p: 0.8,
    max_tokens: 250,
    stream: false
  };

  const headers = {
    'Content-Type': 'application/json'
  };

  // Bypass ngrok free tier browser warning interstitial page
  if (providerType === 'ngrok') {
    headers['ngrok-skip-browser-warning'] = 'true';
  }

  const logLabel = providerType === 'ngrok' ? 'NGROK' : 'LOCAL';


  logger.info(`Calling ${logLabel} LLM endpoint`, {
    module: 'AI',
    operation: `${logLabel}_GENERATE`,
    model
  });

  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS)
    });
  } catch (err) {
    logger.error(`${logLabel} LLM request failed`, {
      module: 'AI',
      operation: `${logLabel}_GENERATE_ERROR`,
      error: err.message
    });

    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      const timeoutErr = new Error(
        providerType === 'ngrok'
          ? 'The remote AI tunnel timed out. Please check if your ngrok tunnel and model server are active.'
          : 'The local AI model timed out. Please verify that your local model server is running and responsive.'
      );
      timeoutErr.status = 504;
      throw timeoutErr;
    }

    const netErr = new Error(
      providerType === 'ngrok'
        ? 'Unable to connect to the AI model via ngrok. The tunnel may be offline, expired, or the URL may be incorrect.'
        : 'Unable to connect to local AI service. Ensure your local LLM server is running.'
    );
    netErr.status = 503;
    throw netErr;
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    logger.error(`${logLabel} LLM returned non-OK status`, {
      module: 'AI',
      operation: `${logLabel}_GENERATE_STATUS`,
      status: response.status,
      errorText: errorText.slice(0, 300)
    });

    let message = `${logLabel} AI service returned error (${response.status}).`;
    if (providerType === 'ngrok') {
      if (response.status === 404 || response.status === 502 || response.status === 504) {
        message = 'The ngrok AI tunnel endpoint was not found or the upstream local server is unreachable.';
      } else if (response.status === 401 || response.status === 403) {
        message = 'Authentication failed when connecting to the ngrok AI tunnel.';
      }
    }

    const err = new Error(message);
    err.status = 502;
    throw err;
  }

  let data;
  try {
    data = await response.json();
  } catch (err) {
    logger.error(`Failed to parse JSON response from ${logLabel} LLM`, {
      module: 'AI',
      operation: `${logLabel}_GENERATE_PARSE_ERR`
    });
    const parseErr = new Error(`Invalid response received from ${logLabel.toLowerCase()} AI service.`);
    parseErr.status = 502;
    throw parseErr;
  }

  const generatedContent = data?.choices?.[0]?.message?.content;
  if (!generatedContent || typeof generatedContent !== 'string' || !generatedContent.trim()) {
    logger.warn(`${logLabel} LLM returned empty message content`, {
      module: 'AI',
      operation: `${logLabel}_GENERATE_EMPTY`
    });
    const emptyErr = new Error('The AI model returned an empty description. Please try again or provide more event details.');
    emptyErr.status = 502;
    throw emptyErr;
  }

  // Clean any leading/trailing whitespace or accidental thought tokens
  let cleaned = generatedContent.trim();
  // Strip <think>...</think> if present in model output
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  return cleaned;
};

/**
 * Generate description using local LLM.
 */
export const generateWithLocalAi = async (eventDetails, config) => {
  return executeOpenAiCompatibleChat(eventDetails, config, 'local');
};

/**
 * Generate description using ngrok tunnel LLM.
 */
export const generateWithNgrokAi = async (eventDetails, config) => {
  return executeOpenAiCompatibleChat(eventDetails, config, 'ngrok');
};

/**
 * Generates an announcement using OpenAI-compatible local/ngrok LLM.
 */
export const generateAnnouncementWithOpenAiCompatible = async (details, config, providerType = 'local') => {
  const { baseUrl, model } = config;
  const url = `${baseUrl}/chat/completions`;

  const { ANNOUNCEMENT_SYSTEM_INSTRUCTION, buildAnnouncementPromptContent } = await import('./systemPrompt.js');
  const userPrompt = `${buildAnnouncementPromptContent(details)} /no_think`;

  const body = {
    model: model,
    messages: [
      { role: 'system', content: ANNOUNCEMENT_SYSTEM_INSTRUCTION },
      { role: 'user', content: userPrompt }
    ],
    temperature: 0.4,
    top_p: 0.85,
    max_tokens: 300,
    stream: false
  };

  const headers = { 'Content-Type': 'application/json' };
  if (providerType === 'ngrok') headers['ngrok-skip-browser-warning'] = 'true';

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS)
  });

  if (!response.ok) {
    throw new Error(`AI service responded with status ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.choices?.[0]?.message?.content || '';
  const cleanedText = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();

  try {
    const jsonStr = cleanedText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(jsonStr);
    return {
      title: parsed.title || 'Important Announcement',
      message: parsed.message || cleanedText
    };
  } catch (err) {
    return {
      title: 'Important Announcement',
      message: cleanedText
    };
  }
};

export const generateAnnouncementWithLocalAi = (details, config) =>
  generateAnnouncementWithOpenAiCompatible(details, config, 'local');

export const generateAnnouncementWithNgrokAi = (details, config) =>
  generateAnnouncementWithOpenAiCompatible(details, config, 'ngrok');
