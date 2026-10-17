import { getActiveAiProviderConfig } from './services/ai/providerConfig.js';
import { buildPromptContent } from './services/ai/systemPrompt.js';

console.log('====================================================');
console.log('Testing All 8 Combinations of the 3 Provider Flags');
console.log('Providers: USE_LOCAL_LLM, USE_NGROK_LLM, USE_AI_API');
console.log('====================================================\n');

// Standard credentials for mock test
process.env.LOCAL_LLM_BASE_URL = 'http://127.0.0.1:8080/v1';
delete process.env.LOCAL_LLM_MODEL;

process.env.NGROK_LLM_BASE_URL = 'https://demo-tunnel.ngrok-free.app/v1/';
delete process.env.NGROK_LLM_MODEL;


process.env.GEMINI_API_KEY = 'valid-gemini-key';

process.env.GEMINI_MODEL = 'gemini-1.5-flash';

const combinations = [
  // [local, ngrok, gemini, expectedOutcome]
  [false, false, false, 'DISABLED'],
  [true,  false, false, 'LOCAL'],
  [false, true,  false, 'NGROK'],
  [false, false, true,  'GEMINI'],
  [true,  true,  false, 'CONFLICT'],
  [true,  false, true,  'CONFLICT'],
  [false, true,  true,  'CONFLICT'],
  [true,  true,  true,  'CONFLICT']
];

let passedCount = 0;

combinations.forEach(([local, ngrok, gemini, expected], index) => {
  const caseNum = index + 1;
  process.env.USE_LOCAL_LLM = String(local);
  process.env.USE_NGROK_LLM = String(ngrok);
  process.env.USE_AI_API = String(gemini);

  const flagStr = `local=${local}, ngrok=${ngrok}, gemini=${gemini}`;

  try {
    const result = getActiveAiProviderConfig();
    if (expected === 'LOCAL' && result.provider === 'local') {
      console.log(`[PASS] Case ${caseNum} (${flagStr}) => Activated Local Qwen3: ${result.config.baseUrl}`);
      passedCount++;
    } else if (expected === 'NGROK' && result.provider === 'ngrok') {
      // Check trailing slash normalization
      if (result.config.baseUrl === 'https://demo-tunnel.ngrok-free.app/v1') {
        console.log(`[PASS] Case ${caseNum} (${flagStr}) => Activated ngrok Qwen3 (trailing slash safely stripped): ${result.config.baseUrl}`);
        passedCount++;
      } else {
        console.error(`[FAIL] Case ${caseNum} (${flagStr}) => Trailing slash was not stripped: ${result.config.baseUrl}`);
      }
    } else if (expected === 'GEMINI' && result.provider === 'gemini') {
      console.log(`[PASS] Case ${caseNum} (${flagStr}) => Activated Gemini API: model=${result.config.model}`);
      passedCount++;
    } else {
      console.error(`[FAIL] Case ${caseNum} (${flagStr}) => Unexpected success outcome: ${result.provider}, expected: ${expected}`);
    }
  } catch (err) {
    if (expected === 'DISABLED' && err.code === 'AI_DISABLED' && err.status === 503) {
      console.log(`[PASS] Case ${caseNum} (${flagStr}) => Disabled as expected (HTTP 503): "${err.message}"`);
      passedCount++;
    } else if (expected === 'CONFLICT' && err.code === 'AI_CONFIG_CONFLICT' && err.status === 500) {
      console.log(`[PASS] Case ${caseNum} (${flagStr}) => Rejected multiple providers as expected (HTTP 500): "${err.message}"`);
      passedCount++;
    } else {
      console.error(`[FAIL] Case ${caseNum} (${flagStr}) => Unexpected error:`, err);
    }
  }
});

console.log(`\nResults: ${passedCount} of ${combinations.length} combinations PASSED.\n`);

console.log('Testing ngrok missing URL validation:');
process.env.USE_LOCAL_LLM = 'false';
process.env.USE_NGROK_LLM = 'true';
process.env.USE_AI_API = 'false';
process.env.NGROK_LLM_BASE_URL = '';
try {
  getActiveAiProviderConfig();
  console.error('[FAIL] Should have thrown NGROK_URL_MISSING');
} catch (err) {
  if (err.code === 'NGROK_URL_MISSING') {
    console.log('[PASS] Caught missing NGROK_LLM_BASE_URL correctly:', err.message);
  } else {
    console.error('[FAIL] Unexpected error code:', err);
  }
}
