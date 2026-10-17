import { SYSTEM_INSTRUCTION, buildPromptContent } from './systemPrompt.js';
import { logger } from '../../utils/logger.js';

const DEFAULT_TIMEOUT_MS = Number(process.env.AI_REQUEST_TIMEOUT_MS) || 60000;


/**
 * Calls official Google Gemini REST API (v1beta) directly via fetch.
 *
 * @param {object} eventDetails
 * @param {{ apiKey: string, model: string }} config
 * @returns {Promise<string>} Normalized generated description
 */
export const generateWithGemini = async (eventDetails, config) => {
  const { apiKey, model } = config;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const promptText = buildPromptContent(eventDetails);

  const payload = {
    system_instruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: promptText }]
      }
    ],
    generationConfig: {
      temperature: 0.3,
      topP: 0.8,
      maxOutputTokens: 350
    }
  };

  logger.info('Calling Gemini API', {
    module: 'AI',
    operation: 'GEMINI_GENERATE',
    model
  });

  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS)
    });

  } catch (err) {
    logger.error('Gemini API network error', {
      module: 'AI',
      operation: 'GEMINI_GENERATE_ERROR',
      error: err.message
    });

    if (err.name === 'TimeoutError' || err.name === 'AbortError') {
      const timeoutErr = new Error('The Gemini API timed out. Please try again.');
      timeoutErr.status = 504;
      throw timeoutErr;
    }

    const netErr = new Error('Failed to connect to the Gemini service. Please check your network connection.');
    netErr.status = 503;
    throw netErr;
  }

  if (!response.ok) {
    let errorMessage = `Gemini API returned status ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        logger.error('Gemini API error details', {
          module: 'AI',
          operation: 'GEMINI_API_ERROR',
          status: response.status,
          apiMessage: errJson.error.message
        });
        if (response.status === 400 || response.status === 403) {
          errorMessage = 'Gemini authentication or model parameter error. Check your API key and model name.';
        } else if (response.status === 429) {
          errorMessage = 'Gemini rate limit exceeded. Please wait a moment and try again.';
        }
      }
    } catch {
      // Ignore body parse errors
    }

    const err = new Error(errorMessage);
    err.status = response.status >= 500 ? 502 : 400;
    throw err;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    const parseErr = new Error('Received an unparseable response from Gemini API.');
    parseErr.status = 502;
    throw parseErr;
  }

  const generatedContent = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!generatedContent || typeof generatedContent !== 'string' || !generatedContent.trim()) {
    logger.warn('Gemini returned empty or blocked content', {
      module: 'AI',
      operation: 'GEMINI_GENERATE_EMPTY',
      promptFeedback: data?.promptFeedback
    });
    const emptyErr = new Error('The AI returned an empty response. Please review your event details.');
    emptyErr.status = 502;
    throw emptyErr;
  }

  return generatedContent.trim();
};
