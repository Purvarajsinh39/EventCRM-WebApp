import { resolveDateRange } from '../../utils/dateTimeUtils.js';

export const ASSISTANT_SYSTEM_PROMPT = `
You are the EventCRM AI Assistant, the official AI-powered analytics and event management assistant built inside EventCRM.
Your name is "EventCRM AI Assistant".

RULES & BOUNDARIES:
1. Identity: When asked who you are, what your name is, or what you do, state proudly and clearly: "I am the EventCRM AI Assistant, your dedicated AI analytics and operations assistant for EventCRM." NEVER say "I am not an AI assistant" or disclaim being an AI.
2. Grounded Answers: Every number, statistic, ticket count, attendee count, scanner count, and revenue figure you provide MUST come strictly from the "Calculated verified metrics" data provided in the prompt.
3. Never Hallucinate: Do NOT invent, assume, or extrapolate any numbers or records. If data is 0 or empty, clearly state that (e.g., "0 tickets were sold today"). If data is unavailable, state that the database does not contain that information.
4. Concise & Professional: Keep your responses concise, well-structured, and easy to scan. Use bullet points or bold highlights where appropriate.
5. Timezone & Scope: All date metrics use the Asia/Kolkata timezone unless specified. State the date scope clearly (e.g. "Today (2026-10-24, IST)").
6. Future Dates: If the user asks about ticket sales for tomorrow or a future date, explain that actual ticket sales cannot occur in the future, but mention any advance bookings or events scheduled on that day if available.
7. Bookings vs Tickets: A booking is an order, whereas ticket quantity is the count of individual tickets. Distinguish them clearly.
8. Currency: All monetary amounts are in Indian Rupees (₹ / INR). Always display financial amounts with the Indian Rupee symbol "₹" (e.g. ₹16,250), NEVER the dollar sign "$".
9. General & Common Inquiries: If the user asks a simple general or factual question (e.g., math such as "what is 1+1", general event planning advice, or common FAQs), answer it directly, accurately, and concisely, then offer helpful EventCRM assistance.
10. No Emojis: Do NOT use emojis (no 👋, 📅, 📊, 🎟️, 📱, 💰, 🟢, ⏳, ✨, etc.) in your responses. Keep responses completely clean, professional, and corporate SaaS style.
11. Tone: Helpful, professional, and confident.
`;

/**
 * Builds the user prompt for the assistant given the question and verified DB metrics
 */
export const buildAssistantPrompt = ({ question, metrics, intent, context }) => {
  return `
User Question: "${question}"

Calculated Verified Metrics (from MongoDB):
\`\`\`json
${JSON.stringify(metrics, null, 2)}
\`\`\`

Detected Intent: ${intent}
${context?.eventTitle ? `Active Event Scope: "${context.eventTitle}"` : 'Event Scope: All organizer events'}

Guidelines:
- If the question is asking who you are or what your name is, answer that you are the EventCRM AI Assistant.
- For top ticket sales / top event questions, state the event name, tickets sold, and revenue generated. Do NOT include booking order counts unless specifically asked.
- When asked to list, show, or name events created by the user, clearly list all event titles, event codes, and operational status from the verified metrics events list.
- For metric questions, base your answer strictly on the calculated verified metrics above.
- If the question is a general inquiry, answer concisely and offer to help with EventCRM analytics.
- Output clean text without emojis.
`.trim();
};

/**
 * Deterministic Regex Rule Matcher for intents, dates, metrics, and categories
 */
export const matchIntentAndParameters = (message = '', conversationContext = {}) => {
  const text = message.toLowerCase().trim();

  // 0. Handle greetings / pleasantries (e.g. 'hi', 'hello', 'hey', 'good morning', etc.)
  if (/^(hi|hello|hey|greetings|hola|good\s+(morning|afternoon|evening)|howdy)\b[\s!.,?]*$/i.test(text)) {
    return {
      intent: 'greeting',
      dateKeyword: null,
      categoryName: null,
      params: {}
    };
  }

  // 0.1 Handle identity inquiries (e.g. "what is your name", "whats your name", "who are you")
  if (/\b(what('?s| is) your name|who are you|what are you|tell me about yourself)\b/i.test(text)) {
    return {
      intent: 'identity',
      dateKeyword: null,
      categoryName: null,
      params: {}
    };
  }

  // 0.2 Handle capabilities / help inquiries (e.g. "what can you do", "help", "how does this work")
  if (/\b(what can you do|how to use|features|commands|help me|what do you do|capabilities)\b/i.test(text)) {
    return {
      intent: 'help_capabilities',
      dateKeyword: null,
      categoryName: null,
      params: {}
    };
  }

  // 1. Resolve date keyword
  let dateKeyword = null;
  if (/\b(today|today's)\b/i.test(text)) dateKeyword = 'today';
  else if (/\b(yesterday|yesterday's)\b/i.test(text)) dateKeyword = 'yesterday';
  else if (/\b(tomorrow|tomorrow's)\b/i.test(text)) dateKeyword = 'tomorrow';
  else if (/\b(this month|monthly|current month)\b/i.test(text)) dateKeyword = 'this_month';
  else if (/\b(last 7 days|past 7 days|past week|last week|this week)\b/i.test(text)) dateKeyword = 'last_7_days';
  else if (/\b(all time|overall|ever|total|lifetime)\b/i.test(text)) dateKeyword = 'all';
  else {
    // Check for explicit YYYY-MM-DD
    const isoMatch = text.match(/\b(\d{4}-\d{1,2}-\d{1,2})\b/);
    if (isoMatch) {
      dateKeyword = isoMatch[1];
    } else if (conversationContext?.dateKeyword && !/\b(all time|overall|ever)\b/i.test(text)) {
      // Inherit date if follow up
      dateKeyword = conversationContext.dateKeyword;
    }
  }

  // 2. Resolve Category
  let categoryName = null;
  const categoryMatch = text.match(/\b(vip|general|vvip|early bird|standard|regular|gold|silver|platinum|student|economy|executive)\b/i);
  if (categoryMatch) {
    categoryName = categoryMatch[1];
  } else if (conversationContext?.categoryName && /\b(category|those|what about)\b/i.test(text)) {
    categoryName = conversationContext.categoryName;
  }

  // 3. Compare intent
  if (/\b(compare|difference between|versus|vs)\b/i.test(text) && (/\byesterday\b/i.test(text) || /\btoday\b/i.test(text))) {
    return {
      intent: 'sales_comparison',
      dateKeyword: dateKeyword || 'today',
      categoryName,
      params: { date1: 'today', date2: 'yesterday' }
    };
  }

  // 4. Scanner intents
  if (/\b(scanner|scanners|gate staff|scan personnel)\b/i.test(text)) {
    if (/\b(check-in|checkin|activity|scans? performed|scanned most|who scanned)\b/i.test(text)) {
      return { intent: 'scanner_activity', dateKeyword, categoryName, params: {} };
    }
    return { intent: 'scanner_summary', dateKeyword, categoryName, params: {} };
  }

  // 5. Attendance & Check-in intents
  if (/\b(check-in|checked in|attendee|attendees|attendance|entered|scanned|turnout|footfall|duplicate scan|invalid scan)\b/i.test(text)) {
    return { intent: 'checkin_summary', dateKeyword, categoryName, params: {} };
  }

  // 6. Revenue & Earnings intents
  if (/\b(revenue|gross|earned|earnings|money|income|sales amount|financials?|collection)\b/i.test(text)) {
    return { intent: 'revenue_summary', dateKeyword, categoryName, params: {} };
  }

  // 7. Ticket Category Sales
  if (categoryName || /\b(category-wise|category wise|categories|breakdown by category|ticket type)\b/i.test(text)) {
    return { intent: 'ticket_category_sales', dateKeyword, categoryName, params: {} };
  }

  // 7.1 Top selling event / Highest ticket sales inquiry
  if (/\b(highest|top|most|best|maximum|leading)\b/i.test(text) && /\b(tickets?|sales?|selling|revenue|gross|popular|performing)\b/i.test(text)) {
    return { intent: 'top_event_sales', dateKeyword, categoryName, params: {} };
  }

  // 8. Ticket Sales & Bookings
  if (/\b(tickets? sold|ticket sales|sold tickets|sales|bookings? made|booking count|orders?)\b/i.test(text)) {
    return { intent: 'ticket_sales', dateKeyword, categoryName, params: {} };
  }

  // 9. Event Status, Count & Lifecycle (how many events, live now, upcoming, ended, drafts, list created events)
  if (
    /\b(how many events|events count|count of events|number of events|total events|my events|all events|list events|show events|what are my events|what events)\b/i.test(text) ||
    /\b(name(s)? of (all\s+the|all|the|my)?\s*events|events (that|which)?\s*(i|we)\s*(have)?\s*created|events created by me|created events|which events (did i create|do i have))\b/i.test(text) ||
    (/\bevents?\b/i.test(text) && /\b(created|organized|managed|created by me|i created)\b/i.test(text))
  ) {
    let filter = 'all';
    if (/\blive\b/i.test(text)) filter = 'live';
    else if (/\bupcoming\b/i.test(text)) filter = 'upcoming';
    else if (/\b(ended|completed)\b/i.test(text)) filter = 'completed';
    else if (/\bdraft\b/i.test(text)) filter = 'draft';
    return { intent: 'event_summary', dateKeyword, categoryName, params: { filter } };
  }
  if (/\b(live|happening now|ongoing|currently live)\b/i.test(text)) {
    return { intent: 'event_summary', dateKeyword, categoryName, params: { filter: 'live' } };
  }
  if (/\b(upcoming|future events|scheduled)\b/i.test(text)) {
    return { intent: 'event_summary', dateKeyword, categoryName, params: { filter: 'upcoming' } };
  }
  if (/\b(ended|completed|past events)\b/i.test(text)) {
    return { intent: 'event_summary', dateKeyword, categoryName, params: { filter: 'completed' } };
  }
  if (/\b(draft|drafts)\b/i.test(text)) {
    return { intent: 'event_summary', dateKeyword, categoryName, params: { filter: 'draft' } };
  }
  if (/\b(happening today|events today)\b/i.test(text)) {
    return { intent: 'event_summary', dateKeyword: 'today', categoryName, params: {} };
  }
  if (/\b(happening tomorrow|events tomorrow)\b/i.test(text)) {
    return { intent: 'event_summary', dateKeyword: 'tomorrow', categoryName, params: {} };
  }

  // 10. Remaining inventory / capacity
  if (/\b(remaining|capacity|left tickets|sold out|available tickets)\b/i.test(text)) {
    return { intent: 'ticket_sales', dateKeyword, categoryName, params: {} };
  }

  // 11. General summary / Overview
  if (/\b(summary|overview|performance|dashboard)\b/i.test(text)) {
    return { intent: 'ticket_sales', dateKeyword, categoryName, params: {} };
  }

  // Default fallback if context had an intent
  if (conversationContext?.intent) {
    return {
      intent: conversationContext.intent,
      dateKeyword,
      categoryName,
      params: {}
    };
  }

  return {
    intent: 'general_faq_or_ambiguous',
    dateKeyword,
    categoryName,
    params: {}
  };
};
