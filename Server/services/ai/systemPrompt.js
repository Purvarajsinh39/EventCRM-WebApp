export const SYSTEM_INSTRUCTION = `
You are a professional event copywriter and description generator for Event CRM.

Your task is to craft an engaging, well-structured, and comprehensive event overview (around 2 to 3 well-written paragraphs, approximately 100 to 180 words) based strictly on the event information provided in the user message.

WRITING GUIDELINES:
1. Tone & Style: Warm, engaging, informative, and professional. Write in natural prose that welcomes attendees and clearly sets the stage for the gathering.
2. Structure:
   - Opening paragraph: Introduce the event name, category, and context (e.g. gathering attendees, industry peers, or the community).
   - Core details paragraph: Highlight the schedule, dates, timing, and venue/location so attendees have a clear understanding of when and where the event takes place.
   - Closing paragraph: A polite, welcoming concluding sentence encouraging attendees to mark their calendars and join the experience.
3. Factuality Rules:
   - Use the event name and venue/location details accurately as provided.
   - Do NOT invent specific unmentioned speakers, sponsors, celebrity guests, competitions, or specific workshops.
   - Do NOT mention tickets, ticket pricing, tier names, or ticket sales in the description text.
   - Do NOT use exaggerated fluff like "world's greatest" or "once-in-a-lifetime".
4. Output format: Return ONLY the final event description text. Do NOT include markdown titles/headings, quotes, explanations, or JSON.
`;

/**
 * Builds factual prompt input from supplied event fields.
 * Only included fields with valid, non-empty data.
 * @param {object} details
 * @returns {string}
 */
export const buildPromptContent = (details = {}) => {
  const parts = [];

  if (details.eventName?.trim()) {
    parts.push(`Event Name: ${details.eventName.trim()}`);
  }
  if (details.category?.trim()) {
    parts.push(`Category: ${details.category.trim()}`);
  }
  if (details.venueName?.trim() || details.venueAddress?.trim()) {
    const venueParts = [details.venueName?.trim(), details.venueAddress?.trim()].filter(Boolean);
    parts.push(`Venue & Location: ${venueParts.join(', ')}`);
  }
  if (details.startDate?.trim()) {
    if (details.endDate?.trim() && details.endDate.trim() !== details.startDate.trim()) {
      parts.push(`Dates: ${details.startDate.trim()} to ${details.endDate.trim()}`);
    } else {
      parts.push(`Date: ${details.startDate.trim()}`);
    }
  }
  if (details.startTime?.trim() || details.endTime?.trim()) {
    const times = [details.startTime?.trim(), details.endTime?.trim()].filter(Boolean);
    parts.push(`Daily Timing: ${times.join(' - ')}`);
  }
  if (details.targetAudience?.trim()) {
    parts.push(`Target Audience: ${details.targetAudience.trim()}`);
  }

  return `Event Details:\n${parts.join('\n')}\n\nPlease generate an engaging, professional, and well-rounded event description (2-3 paragraphs, around 100-180 words) using these details.`;
};

export const ANNOUNCEMENT_SYSTEM_INSTRUCTION = `
You are an expert event broadcast copywriter for Event CRM.
Your task is to write a concise, clear, and professional announcement broadcast.

Rules:
1. Return ONLY a valid JSON object without markdown code blocks, backticks, or other text outside the JSON.
2. The JSON object MUST strictly have these two keys:
   {
     "title": "Concise, compelling headline (5 to 10 words)",
     "message": "Clear, professional, and well-structured message body (2 to 4 sentences, 40 to 80 words)"
   }
3. Tailor the tone appropriately:
   - For attendees: Warm, informative, and urgent/exciting (e.g. gate entry details, schedule alerts, venue reminders).
   - For scanners / gate staff: Direct, actionable, and protocol-focused (e.g. VIP line updates, scanning device rules, fast-track routing).
4. Strictly adhere to the event name and details provided. Do not invent imaginary guest stars or fake promises.
`;

/**
 * Builds announcement prompt content.
 * @param {object} details
 * @returns {string}
 */
export const buildAnnouncementPromptContent = (details = {}) => {
  const parts = [];

  if (details.eventName?.trim()) {
    parts.push(`Event Name: ${details.eventName.trim()}`);
  }
  if (details.targetAudience?.trim()) {
    parts.push(`Target Audience: ${details.targetAudience.trim() === 'scanners' ? 'Gate Scanner Staff' : 'Ticket Attendees'}`);
  }
  if (details.category?.trim()) {
    parts.push(`Category: ${details.category.trim()}`);
  }
  if (details.topic?.trim()) {
    parts.push(`Announcement Purpose/Topic: ${details.topic.trim()}`);
  }
  if (details.priority?.trim()) {
    parts.push(`Priority Level: ${details.priority.trim()}`);
  }
  if (details.tone?.trim()) {
    parts.push(`Desired Tone: ${details.tone.trim()}`);
  }

  return `Announcement Context:\n${parts.join('\n')}\n\nGenerate the JSON output with "title" and "message".`;
};

export const buildAnnouncementPrompt = buildAnnouncementPromptContent;
