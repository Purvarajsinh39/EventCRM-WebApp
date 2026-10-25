import { resolveDateRange, getKolkataDayBounds, getCurrentKolkataDateParts } from './utils/dateTimeUtils.js';
import { matchIntentAndParameters } from './services/ai/eventAssistantPrompts.js';
import { generateDeterministicFallbackAnswer } from './services/ai/eventAssistantService.js';

console.log('====================================================');
console.log('Running AI Event Assistant Unit & Regression Tests');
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

// 1. Timezone & Date Bounds Test (Asia/Kolkata +05:30)
console.log('--- 1. Testing Kolkata Date & Boundary Resolution ---');
const dayBounds = getKolkataDayBounds(2026, 10, 24);
// 00:00:00 IST on 2026-10-24 should be 2026-10-23T18:30:00.000Z
assert(dayBounds.start.toISOString() === '2026-10-23T18:30:00.000Z', 'Start of 2026-10-24 IST is 2026-10-23T18:30:00.000Z UTC');
assert(dayBounds.end.toISOString() === '2026-10-24T18:29:59.999Z', 'End of 2026-10-24 IST is 2026-10-24T18:29:59.999Z UTC');

// Reference date: 2026-10-24T05:00:00.000Z (which is 10:30 AM IST on 2026-10-24)
const refDate = new Date('2026-10-24T05:00:00.000Z');
const todayRange = resolveDateRange('today', refDate);
assert(todayRange.label === '2026-10-24', 'resolveDateRange("today") returns 2026-10-24');
assert(todayRange.isFuture === false, 'today is not future');

const yesterdayRange = resolveDateRange('yesterday', refDate);
assert(yesterdayRange.label === '2026-10-23', 'resolveDateRange("yesterday") returns 2026-10-23');
assert(yesterdayRange.isFuture === false, 'yesterday is not future');

const tomorrowRange = resolveDateRange('tomorrow', refDate);
assert(tomorrowRange.label === '2026-10-25', 'resolveDateRange("tomorrow") returns 2026-10-25');
assert(tomorrowRange.isFuture === true, 'tomorrow is marked as future');

// 2. Intent Matching & Parameter Extraction
console.log('\n--- 2. Testing Intent Matching & Parameter Resolution ---');
const t1 = matchIntentAndParameters('Which events are live right now?');
assert(t1.intent === 'event_summary' && t1.params.filter === 'live', 'Matches live events query');

const t2 = matchIntentAndParameters('Show today ticket sales');
assert(t2.intent === 'ticket_sales' && t2.dateKeyword === 'today', 'Matches today ticket sales');

const t3 = matchIntentAndParameters('How many VIP tickets were sold?');
assert(t3.intent === 'ticket_category_sales' && t3.categoryName === 'vip', 'Matches VIP ticket sales');

const t4 = matchIntentAndParameters('How many attendees have checked in?');
assert(t4.intent === 'checkin_summary', 'Matches attendee check-in summary');

const t5 = matchIntentAndParameters('Show my scanner count for each event');
assert(t5.intent === 'scanner_summary', 'Matches scanner summary');

const t6 = matchIntentAndParameters('How much revenue did I generate this month?');
assert(t6.intent === 'revenue_summary' && t6.dateKeyword === 'this_month', 'Matches revenue summary for this month');

const t7 = matchIntentAndParameters('Compare today sales with yesterday sales');
assert(t7.intent === 'sales_comparison', 'Matches sales comparison between today and yesterday');

const t8 = matchIntentAndParameters('What events are happening tomorrow?');
assert(t8.intent === 'event_summary' && t8.dateKeyword === 'tomorrow', 'Matches events happening tomorrow');

const t9 = matchIntentAndParameters('give me the name of the all the events that i have created');
assert(t9.intent === 'event_summary' && t9.params.filter === 'all', 'Matches "give me the name of the all the events that i have created"');

const t10 = matchIntentAndParameters('show all events created by me');
assert(t10.intent === 'event_summary' && t10.params.filter === 'all', 'Matches "show all events created by me"');

// 3. Fallback Generation & Future Date Safety
console.log('\n--- 3. Testing Future Date Notice & Fallback Output ---');
const futureMetrics = {
  isFutureNotice: true,
  futureDateLabel: '2026-10-25',
  futureEventsScheduled: [{ title: 'Tech Expo 2026' }]
};
const futureAnswer = generateDeterministicFallbackAnswer({
  metrics: futureMetrics,
  intent: 'ticket_sales',
  context: {}
});
assert(futureAnswer.includes('Future Sales Notice') && futureAnswer.includes('Tech Expo 2026'), 'Future date notice clarifies sales cannot be known in advance');

console.log(`\n====================================================`);
console.log(`Tests Finished: ${passed} passed, ${failed} failed`);
console.log(`====================================================\n`);

if (failed > 0) {
  process.exit(1);
}
