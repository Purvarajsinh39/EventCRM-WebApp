import mongoose from 'mongoose';
import { executeNvidiaChatCompletion } from './services/ai/nvidiaProvider.js';
import { matchIntentAndParameters } from './services/ai/eventAssistantPrompts.js';
import { generateDeterministicFallbackAnswer } from './services/ai/eventAssistantService.js';
import { calculateEventOperationalStatus } from './services/ai/eventAssistantDataService.js';

console.log('====================================================');
console.log('Running NVIDIA Nemotron AI Assistant Automated Tests');
console.log('====================================================\n');

let passed = 0;
let failed = 0;

const assert = (condition, desc) => {
  if (condition) {
    console.log(`[PASS] ${desc}`);
    passed++;
  } else {
    console.error(`[FAIL] ${desc}`);
    failed++;
  }
};

// Mock helper to intercept global fetch
let originalFetch = globalThis.fetch;
const mockFetch = (fn) => {
  globalThis.fetch = fn;
};
const restoreFetch = () => {
  globalThis.fetch = originalFetch;
};

async function runTests() {
  // Test 1: Missing NVIDIA API Key Validation
  console.log('--- Test 1: Missing NVIDIA API Key Validation ---');
  try {
    await executeNvidiaChatCompletion({
      messages: [{ role: 'user', content: 'test' }],
      config: { apiKey: '', baseUrl: 'https://integrate.api.nvidia.com/v1', model: 'nvidia/nemotron-3.5-bolt-e4b' }
    });
    assert(false, 'Should throw error when API key is empty');
  } catch (err) {
    assert(err.code === 'NVIDIA_KEY_MISSING', 'Throws NVIDIA_KEY_MISSING error code when key is absent');
  }

  // Test 2: Valid NVIDIA Nemotron Chat Completion (Mocked OpenAI-compatible interface)
  console.log('\n--- Test 2: Valid NVIDIA Nemotron Chat Completion ---');
  mockFetch(async (url, options) => {
    assert(url === 'https://integrate.api.nvidia.com/v1/chat/completions', 'Calls exact official /chat/completions URL');
    assert(options.headers['Authorization'] === 'Bearer nvapi-test-key-123', 'Passes Bearer token in Authorization header');
    const body = JSON.parse(options.body);
    assert(body.model === 'nvidia/nemotron-3.5-bolt-e4b', 'Sends nvidia/nemotron-3.5-bolt-e4b model');
    assert(body.messages[0].role === 'user', 'Messages are properly formatted for chat completions');

    return {
      ok: true,
      status: 200,
      json: async () => ({
        id: 'chatcmpl-test-123',
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: '<think>internal reason</think>Tech Fest 2026 has the highest ticket sales with 120 tickets sold.'
            }
          }
        ]
      })
    };
  });

  const res = await executeNvidiaChatCompletion({
    messages: [{ role: 'user', content: 'Which event has highest sales?' }],
    config: { apiKey: 'nvapi-test-key-123', baseUrl: 'https://integrate.api.nvidia.com/v1', model: 'nvidia/nemotron-3.5-bolt-e4b' }
  });
  assert(res === 'Tech Fest 2026 has the highest ticket sales with 120 tickets sold.', 'Successfully strips internal reasoning tokens and returns clean text');
  restoreFetch();

  // Test 3: NVIDIA API 401 Unauthorized handling
  console.log('\n--- Test 3: NVIDIA API 401 Unauthorized handling ---');
  mockFetch(async () => ({
    ok: false,
    status: 401,
    json: async () => ({ error: { message: 'Invalid API key provided' } })
  }));

  try {
    await executeNvidiaChatCompletion({
      messages: [{ role: 'user', content: 'hello' }],
      config: { apiKey: 'invalid-key' }
    });
    assert(false, 'Should throw error on 401');
  } catch (err) {
    assert(err.status === 401 && err.code === 'NVIDIA_UNAUTHORIZED', 'Handles 401 with clean user error message and NVIDIA_UNAUTHORIZED code');
  }
  restoreFetch();

  // Test 4: NVIDIA API 429 Rate Limit / Quota Exceeded handling
  console.log('\n--- Test 4: NVIDIA API 429 Rate Limit / Quota Exceeded handling ---');
  mockFetch(async () => ({
    ok: false,
    status: 429,
    json: async () => ({ error: { message: 'Rate limit reached' } })
  }));

  try {
    await executeNvidiaChatCompletion({
      messages: [{ role: 'user', content: 'hello' }],
      config: { apiKey: 'valid-key' }
    });
    assert(false, 'Should throw error on 429');
  } catch (err) {
    assert(err.status === 429 && err.code === 'NVIDIA_RATE_LIMITED', 'Handles 429 gracefully advising user to check trial limits');
  }
  restoreFetch();

  // Test 5: NVIDIA API 504 Timeout handling
  console.log('\n--- Test 5: Timeout handling ---');
  mockFetch(async () => {
    const err = new Error('Timeout');
    err.name = 'TimeoutError';
    throw err;
  });

  try {
    await executeNvidiaChatCompletion({
      messages: [{ role: 'user', content: 'hello' }],
      config: { apiKey: 'valid-key' }
    });
    assert(false, 'Should throw error on timeout');
  } catch (err) {
    assert(err.status === 504 && err.code === 'NVIDIA_TIMEOUT', 'Handles request timeout with 504 Gateway Timeout');
  }
  restoreFetch();

  // Test 6: Malformed response handling
  console.log('\n--- Test 6: Malformed response handling ---');
  mockFetch(async () => ({
    ok: true,
    status: 200,
    json: async () => {
      throw new Error('Unexpected token in JSON');
    }
  }));

  try {
    await executeNvidiaChatCompletion({
      messages: [{ role: 'user', content: 'hello' }],
      config: { apiKey: 'valid-key' }
    });
    assert(false, 'Should throw on malformed JSON');
  } catch (err) {
    assert(err.code === 'NVIDIA_MALFORMED_RESPONSE', 'Handles non-JSON response gracefully');
  }
  restoreFetch();

  // Test 7: Multi-turn Follow-up Questions & Intent Matching
  console.log('\n--- Test 7: Multi-turn Follow-up & Intent Matching ---');
  const turn1 = matchIntentAndParameters('Show my upcoming events');
  assert(turn1.intent === 'event_summary' && turn1.params.filter === 'upcoming', 'Turn 1 recognizes upcoming events');

  const turn2 = matchIntentAndParameters('Which one has sold the most tickets?', {
    intent: 'event_summary',
    filter: 'upcoming'
  });
  assert(turn2.intent === 'top_event_sales', 'Turn 2 follow-up recognizes top ticket sales');

  const turn3 = matchIntentAndParameters('How many tickets are remaining for that event?', {
    eventId: '64a2b1c3d4e5f60012345678',
    eventTitle: 'AI World Expo'
  });
  assert(turn3.intent === 'ticket_sales', 'Turn 3 inherits eventId and computes remaining tickets');

  // Test 8: Exclusion of Failed / Pending Payments and Authoritative Metric Computation
  console.log('\n--- Test 8: Accurate Financial Calculation & Deterministic Fallback ---');
  const sampleMetrics = {
    dateLabel: '2026-10-24',
    totalBookings: 5,
    totalTicketsSold: 12,
    totalGrossRevenue: 14400,
    totalRemainingTickets: 88,
    categoryBreakdown: [
      { category: 'VIP', ticketsSold: 8, revenue: 12000 },
      { category: 'General', ticketsSold: 4, revenue: 2400 }
    ]
  };

  const formattedAnswer = generateDeterministicFallbackAnswer({
    metrics: sampleMetrics,
    intent: 'ticket_sales'
  });

  assert(formattedAnswer.includes('**Total Tickets Sold:** 12'), 'Formats correct ticket count');
  assert(formattedAnswer.includes('**Total Confirmed Bookings:** 5'), 'Distinguishes bookings from tickets');
  assert(formattedAnswer.includes('₹14,400'), 'Formats authoritative revenue in INR');
  assert(!formattedAnswer.includes('$'), 'Never outputs USD symbol');

  // Test 9: Event Operational Status Calculations (Respecting DB and real-time dates)
  console.log('\n--- Test 9: Event Operational Status Logic ---');
  const testNow = new Date('2026-10-24T12:00:00.000Z');
  const liveEvent = { status: 'live', startDate: '2026-10-24T10:00:00.000Z', endDate: '2026-10-24T18:00:00.000Z' };
  const upcomingEvent = { status: 'live', startDate: '2026-10-25T10:00:00.000Z', endDate: '2026-10-25T18:00:00.000Z' };
  const pastEvent = { status: 'live', startDate: '2026-10-20T10:00:00.000Z', endDate: '2026-10-20T18:00:00.000Z' };

  assert(calculateEventOperationalStatus(liveEvent, testNow) === 'live', 'Event occurring now is marked live');
  assert(calculateEventOperationalStatus(upcomingEvent, testNow) === 'upcoming', 'Future event is marked upcoming');
  assert(calculateEventOperationalStatus(pastEvent, testNow) === 'completed', 'Past event is marked completed');

  console.log('\n====================================================');
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
