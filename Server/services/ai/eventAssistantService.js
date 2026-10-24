import { getActiveAiProviderConfig } from './providerConfig.js';
import { ASSISTANT_SYSTEM_PROMPT, buildAssistantPrompt } from './eventAssistantPrompts.js';
import { logger } from '../../utils/logger.js';

const DEFAULT_TIMEOUT_MS = Number(process.env.AI_REQUEST_TIMEOUT_MS) || 60000;

/**
 * Generates natural language answer using Gemini
 */
const generateAssistantGemini = async ({ promptText, config }) => {
  const { apiKey, model } = config;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    system_instruction: {
      parts: [{ text: ASSISTANT_SYSTEM_PROMPT }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: promptText }]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      topP: 0.8,
      maxOutputTokens: 600
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS)
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`Gemini assistant call failed (${response.status}): ${errorText.slice(0, 150)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }
  return text.trim();
};

/**
 * Generates natural language answer using Local or ngrok OpenAI-compatible LLM
 */
const generateAssistantOpenAiCompatible = async ({ promptText, config, providerType = 'local' }) => {
  const { baseUrl, model } = config;
  const url = `${baseUrl}/chat/completions`;

  const body = {
    model: model || 'default',
    messages: [
      { role: 'system', content: ASSISTANT_SYSTEM_PROMPT },
      { role: 'user', content: `${promptText} /no_think` }
    ],
    temperature: 0.2,
    top_p: 0.8,
    max_tokens: 600,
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
    throw new Error(`${providerType} LLM assistant call failed with status ${response.status}`);
  }

  const data = await response.json();
  const rawText = data?.choices?.[0]?.message?.content || '';
  const cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  if (!cleaned) {
    throw new Error(`${providerType} LLM returned an empty response.`);
  }
  return cleaned;
};

/**
 * Core synthesis function: calls the configured AI provider, falling back to deterministic template
 * if AI provider is unavailable or fails.
 *
 * @param {object} params
 * @returns {Promise<string>}
 */
export const synthesizeAssistantResponse = async ({ question, metrics, intent, context }) => {
  const promptText = buildAssistantPrompt({ question, metrics, intent, context });

  try {
    const { provider, config } = await getActiveAiProviderConfig();

    logger.info(`AI Event Assistant synthesizing with provider [${provider}]`, {
      module: 'AI_ASSISTANT',
      provider,
      intent
    });

    if (provider === 'local') {
      return await generateAssistantOpenAiCompatible({ promptText, config, providerType: 'local' });
    }
    if (provider === 'ngrok') {
      return await generateAssistantOpenAiCompatible({ promptText, config, providerType: 'ngrok' });
    }
    if (provider === 'gemini') {
      return await generateAssistantGemini({ promptText, config });
    }
    if (provider === 'nvidia') {
      const { executeNvidiaChatCompletion } = await import('./nvidiaProvider.js');
      return await executeNvidiaChatCompletion({
        messages: [
          { role: 'system', content: ASSISTANT_SYSTEM_PROMPT },
          { role: 'user', content: promptText }
        ],
        config,
        maxTokens: 600,
        temperature: 0.2
      });
    }
  } catch (err) {
    logger.warn('AI Provider failed in Event Assistant synthesis, using fallback explanation', {
      module: 'AI_ASSISTANT',
      error: err.message
    });

    // High quality deterministic fallback formatter if LLM is offline
    return generateDeterministicFallbackAnswer({ question, metrics, intent, context });
  }

  return generateDeterministicFallbackAnswer({ question, metrics, intent, context });
};

/**
 * Deterministic formatted response if LLM is unavailable or disabled
 */
export const generateDeterministicFallbackAnswer = ({ metrics, intent, context }) => {
  if (metrics.isFutureNotice) {
    let msg = `**Future Sales Notice (${metrics.futureDateLabel}):**\n\nActual ticket sales cannot be known in advance for future dates.`;
    if (metrics.futureEventsScheduled?.length > 0) {
      msg += `\n\nYou have ${metrics.futureEventsScheduled.length} event(s) scheduled for that day:\n`;
      metrics.futureEventsScheduled.forEach(e => {
        msg += `- **${e.title}**\n`;
      });
    } else {
      msg += `\nNo events are currently scheduled for that date.`;
    }
    return msg;
  }

  if (intent === 'event_summary') {
    if (!metrics.events || metrics.events.length === 0) {
      return `You currently have 0 events matching this criteria.`;
    }
    let res = `Here are your events (${metrics.matchedCount} found):\n\n`;
    metrics.events.forEach(e => {
      const liveBadge = e.operationalStatus === 'live' ? 'Live Now' : e.operationalStatus === 'upcoming' ? 'Upcoming' : 'Completed';
      res += `- **${e.title}** (${e.eventCode}) — ${liveBadge}\n  • Venue: ${e.venue?.name || 'N/A'}\n  • Booking Open: ${e.bookingOpen ? 'Yes' : 'No'}\n  • Lifecycle: ${e.dbStatus}\n\n`;
    });
    return res.trim();
  }

  if (intent === 'top_event_sales') {
    if (metrics.eventBreakdown && metrics.eventBreakdown.length > 0) {
      const topEvent = metrics.eventBreakdown[0];
      let res = `**Event with Highest Ticket Sales:**\n\n`;
      res += `- **Event:** ${topEvent.eventTitle}\n`;
      res += `- **Tickets Sold:** ${topEvent.ticketsSold}\n`;
      res += `- **Revenue Generated:** ₹${(topEvent.revenue || 0).toLocaleString('en-IN')}\n`;

      if (metrics.eventBreakdown.length > 1) {
        res += `\n**Other Events Breakdown:**\n`;
        metrics.eventBreakdown.slice(1, 5).forEach(e => {
          res += `- **${e.eventTitle}:** ${e.ticketsSold} tickets sold (₹${(e.revenue || 0).toLocaleString('en-IN')})\n`;
        });
      }
      return res.trim();
    }
  }

  if (intent === 'ticket_sales' || intent === 'ticket_category_sales') {
    let res = `**Ticket Sales (${metrics.dateLabel}):**\n`;
    res += `- **Total Tickets Sold:** ${metrics.totalTicketsSold || 0}\n`;
    res += `- **Total Confirmed Bookings:** ${metrics.totalBookings || 0}\n`;
    if (metrics.totalGrossRevenue !== undefined) {
      res += `- **Gross Revenue:** ₹${metrics.totalGrossRevenue.toLocaleString('en-IN')}\n`;
    }
    if (metrics.totalRemainingTickets !== undefined) {
      res += `- **Remaining Tickets in Inventory:** ${metrics.totalRemainingTickets}\n`;
    }

    if (metrics.eventBreakdown && metrics.eventBreakdown.length > 0) {
      res += `\n**Top Events by Sales:**\n`;
      metrics.eventBreakdown.slice(0, 3).forEach(e => {
        res += `- **${e.eventTitle}:** ${e.ticketsSold} tickets sold (₹${(e.revenue || 0).toLocaleString('en-IN')})\n`;
      });
    }

    if (metrics.categoryBreakdown && metrics.categoryBreakdown.length > 0) {
      res += `\n**Category Breakdown:**\n`;
      metrics.categoryBreakdown.forEach(c => {
        res += `- **${c.category}:** ${c.ticketsSold} tickets sold (₹${c.revenue || 0})\n`;
      });
    }
    return res.trim();
  }

  if (intent === 'checkin_summary') {
    let res = `**Attendee Check-In Statistics (${metrics.dateLabel}):**\n`;
    res += `- **Total Valid Tickets Issued:** ${metrics.totalValidTicketsIssued || 0}\n`;
    res += `- **Unique Attendees Checked In:** ${metrics.uniqueAttendeesCheckedIn || 0}\n`;
    res += `- **Tickets Pending Entry:** ${metrics.ticketsNotYetCheckedIn || 0}\n`;
    res += `- **Attendance Rate:** ${metrics.attendanceRatePercent || 0}%\n`;
    if (metrics.scanAttempts) {
      res += `\n**Scan Activity:**\n`;
      res += `- Successful validations: ${metrics.scanAttempts.successfulValidations}\n`;
      res += `- Duplicate attempts: ${metrics.scanAttempts.duplicateAttempts}\n`;
      res += `- Invalid / unauthorized scans: ${metrics.scanAttempts.rejectedOrInvalidAttempts}\n`;
    }
    return res.trim();
  }

  if (intent === 'scanner_summary' || intent === 'scanner_activity') {
    let res = `**Scanner Overview (${metrics.dateLabel}):**\n`;
    res += `- **Registered Scanners:** ${metrics.totalRegisteredScanners || 0}\n`;
    res += `- **Approved Scanners:** ${metrics.approvedScannersCount || 0}\n`;
    res += `- **Pending Approval:** ${metrics.pendingApprovalCount || 0}\n`;
    res += `- **Active Event Assignments:** ${metrics.activeAssignmentsCount || 0}\n`;

    if (metrics.activityByScanner && metrics.activityByScanner.length > 0) {
      res += `\n**Check-Ins Processed by Scanner:**\n`;
      metrics.activityByScanner.forEach(s => {
        res += `- **${s.scannerName}:** ${s.validCheckIns} valid check-ins\n`;
      });
    }
    return res.trim();
  }

  if (intent === 'revenue_summary') {
    let res = `**Revenue Summary (${metrics.dateLabel}):**\n`;
    res += `- **Gross Confirmed Revenue:** ₹${(metrics.grossConfirmedRevenue || 0).toLocaleString('en-IN')}\n`;
    res += `- **Total Tickets Sold:** ${metrics.totalTicketsSold || 0}\n`;
    res += `- **Average Revenue per Ticket:** ₹${metrics.averageRevenuePerTicket || 0}\n`;

    if (metrics.categoryRevenue && metrics.categoryRevenue.length > 0) {
      res += `\n**Revenue by Category:**\n`;
      metrics.categoryRevenue.forEach(c => {
        res += `- **${c.category}:** ₹${(c.revenue || 0).toLocaleString('en-IN')} (${c.ticketsSold} tickets)\n`;
      });
    }
    return res.trim();
  }

  if (intent === 'sales_comparison' && metrics.comparison) {
    const { period1, period2, difference } = metrics.comparison;
    let res = `**Sales Comparison (${period1.label} vs ${period2.label}):**\n\n`;
    res += `- **${period1.label} (${period1.date}):** ${period1.ticketsSold} tickets sold, ₹${period1.revenue.toLocaleString('en-IN')}\n`;
    res += `- **${period2.label} (${period2.date}):** ${period2.ticketsSold} tickets sold, ₹${period2.revenue.toLocaleString('en-IN')}\n\n`;
    res += `**Difference:**\n`;
    res += `- Ticket Difference: ${difference.ticketDifference >= 0 ? '+' : ''}${difference.ticketDifference} tickets\n`;
    res += `- Revenue Difference: ${difference.revenueDifference >= 0 ? '+₹' : '-₹'}${Math.abs(difference.revenueDifference).toLocaleString('en-IN')}\n`;
    return res.trim();
  }

  if (metrics?.unrecognizedQuery) {
    return "I'm your EventCRM Assistant! I can help you check your live events, ticket sales, attendee check-ins, scanners, and revenue. You can try asking one of the suggested questions below.";
  }

  return `Here is your requested EventCRM data:\n\n\`\`\`json\n${JSON.stringify(metrics, null, 2)}\n\`\`\``;
};
