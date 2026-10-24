import { generateEventDescription } from '../services/ai/aiService.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

/**
 * Controller to handle AI description generation requests.
 * Only authenticated organizers can access.
 */
export const handleGenerateDescription = async (req, res) => {
  const reqId = crypto.randomUUID();
  const userId = req.user?.id || req.user?._id;
  const role = req.user?.role;

  logger.info('Generate event description endpoint invoked', {
    module: 'AI',
    operation: 'GENERATE_DESC_REQ',
    reqId,
    userId,
    role
  });

  if (role !== 'organizer') {
    logger.warn('Unauthorized role attempted to access AI generation', {
      module: 'AI',
      operation: 'AUTH_FORBIDDEN',
      reqId,
      userId,
      role
    });
    return res.status(403).json({
      success: false,
      message: 'Access denied: Only organizers can generate event descriptions with AI.'
    });
  }

  const {
    eventName,
    category,
    venueName,
    venueAddress,
    startDate,
    endDate,
    startTime,
    endTime,
    targetAudience,
    ticketTypes
  } = req.body || {};

  // Basic validation
  if (!eventName || typeof eventName !== 'string' || eventName.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid event name (minimum 2 characters) before generating description.'
    });
  }

  // Prevent excessively long inputs
  const sanitizedDetails = {
    eventName: eventName.slice(0, 150),
    category: typeof category === 'string' ? category.slice(0, 50) : '',
    venueName: typeof venueName === 'string' ? venueName.slice(0, 100) : '',
    venueAddress: typeof venueAddress === 'string' ? venueAddress.slice(0, 200) : '',
    startDate: typeof startDate === 'string' ? startDate.slice(0, 30) : '',
    endDate: typeof endDate === 'string' ? endDate.slice(0, 30) : '',
    startTime: typeof startTime === 'string' ? startTime.slice(0, 20) : '',
    endTime: typeof endTime === 'string' ? endTime.slice(0, 20) : '',
    targetAudience: typeof targetAudience === 'string' ? targetAudience.slice(0, 100) : '',
    ticketTypes: Array.isArray(ticketTypes)
      ? ticketTypes.slice(0, 10).map(t => ({
          name: typeof t?.name === 'string' ? t.name.slice(0, 50) : '',
          price: t?.price !== undefined ? Number(t.price) : undefined
        }))
      : []
  };

  try {
    const description = await generateEventDescription(sanitizedDetails);

    logger.info('Event description generated successfully', {
      module: 'AI',
      operation: 'GENERATE_DESC_SUCCESS',
      reqId,
      userId
    });

    return res.status(200).json({
      success: true,
      data: {
        description
      }
    });
  } catch (error) {
    logger.error('Failed to generate description', {
      module: 'AI',
      operation: 'GENERATE_DESC_FAIL',
      reqId,
      userId,
      errorMessage: error.message
    });

    const statusCode = error.status || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to generate event description.'
    });
  }
};

/**
 * Controller to handle AI announcement generation requests.
 * Only authenticated organizers can access.
 */
export const handleGenerateAnnouncement = async (req, res) => {
  const reqId = crypto.randomUUID();
  const userId = req.user?.id || req.user?._id;
  const role = req.user?.role;

  logger.info('Generate announcement endpoint invoked', {
    module: 'AI',
    operation: 'GENERATE_ANNOUNCEMENT_REQ',
    reqId,
    userId,
    role
  });

  if (role !== 'organizer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Only organizers can generate announcements with AI.'
    });
  }

  const { eventName, targetAudience, category, topic, priority, tone } = req.body || {};

  if (!eventName || typeof eventName !== 'string' || eventName.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Event name is required to generate announcement.'
    });
  }

  const sanitized = {
    eventName: eventName.slice(0, 150),
    targetAudience: targetAudience === 'scanners' ? 'scanners' : 'attendees',
    category: typeof category === 'string' ? category.slice(0, 50) : '',
    topic: typeof topic === 'string' ? topic.slice(0, 150) : '',
    priority: typeof priority === 'string' ? priority.slice(0, 20) : 'medium',
    tone: typeof tone === 'string' ? tone.slice(0, 30) : 'professional'
  };

  try {
    const { generateAnnouncementContent } = await import('../services/ai/aiService.js');
    const result = await generateAnnouncementContent(sanitized);

    logger.info('Announcement generated successfully with AI', {
      module: 'AI',
      operation: 'GENERATE_ANNOUNCEMENT_SUCCESS',
      reqId,
      userId
    });

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Failed to generate announcement', {
      module: 'AI',
      operation: 'GENERATE_ANNOUNCEMENT_FAIL',
      reqId,
      userId,
      errorMessage: error.message
    });

    const statusCode = error.status || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to generate announcement with AI.'
    });
  }
};

/**
 * Controller to return the current active AI provider status from backend (DB first, then .env)
 */
export const handleGetAiStatus = async (req, res) => {
  try {
    const { getAiStatusSummary } = await import('../services/ai/providerConfig.js');
    const summary = await getAiStatusSummary();
    return res.status(200).json(summary);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch AI environment status.'
    });
  }
};

/**
 * Controller to update AI provider configuration dynamically in MongoDB.
 * Only authenticated organizers can update.
 */
export const handleUpdateAiConfig = async (req, res) => {
  const userId = req.user?.id || req.user?._id;
  const role = req.user?.role;

  // If a user token is provided, verify they are an organizer
  if (role && role !== 'organizer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Only organizers can change AI configurations.'
    });
  }

  const { provider, ngrokBaseUrl, localBaseUrl, model } = req.body || {};

  const validProviders = ['gemini', 'ngrok', 'local', 'nvidia', 'disabled'];
  if (!provider || !validProviders.includes(provider)) {
    return res.status(400).json({
      success: false,
      message: `Invalid provider. Must be one of: ${validProviders.join(', ')}`
    });
  }

  // If ngrok is chosen, validate or warn if URL is missing
  if (provider === 'ngrok' && !ngrokBaseUrl && !process.env.NGROK_LLM_BASE_URL) {
    return res.status(400).json({
      success: false,
      message: 'A valid ngrok tunnel base URL (e.g., https://xxxx.ngrok-free.app/v1) is required for ngrok provider.'
    });
  }

  try {
    const { SystemConfig } = await import('../model/SystemConfig.js');

    const updateData = {
      provider,
      updatedBy: userId
    };

    if (ngrokBaseUrl !== undefined) {
      updateData.ngrokBaseUrl = String(ngrokBaseUrl).trim();
    }
    if (localBaseUrl !== undefined) {
      updateData.localBaseUrl = String(localBaseUrl).trim();
    }
    if (model !== undefined) {
      updateData.model = String(model).trim();
    }

    const config = await SystemConfig.findOneAndUpdate(
      { key: 'ai_provider' },
      { $set: updateData },
      { upsert: true, new: true }
    );

    logger.info('AI configuration updated successfully', {
      module: 'AI',
      operation: 'UPDATE_CONFIG_SUCCESS',
      provider,
      userId
    });

    const { getAiStatusSummary } = await import('../services/ai/providerConfig.js');
    const summary = await getAiStatusSummary();

    return res.status(200).json({
      success: true,
      message: `AI provider successfully switched to [${provider}].`,
      data: summary.data
    });
  } catch (error) {
    logger.error('Failed to update AI configuration', {
      module: 'AI',
      operation: 'UPDATE_CONFIG_FAIL',
      userId,
      errorMessage: error.message
    });

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update AI configuration.'
    });
  }
};

/**
 * Controller for AI Event Assistant Chatbot
 * Accessible ONLY by authenticated organizers.
 * Scoped strictly to the authenticated organizer's database records.
 */
export const handleEventAssistantChat = async (req, res) => {
  const reqId = crypto.randomUUID();
  const userId = req.user?.id || req.user?._id;
  const role = req.user?.role;

  logger.info('Event Assistant Chat invoked', {
    module: 'AI_ASSISTANT',
    operation: 'CHAT_REQ',
    reqId,
    userId,
    role
  });

  if (role !== 'organizer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied: Only organizers can use the AI Event Assistant.'
    });
  }

  const { message, eventId, context = {} } = req.body || {};

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a non-empty message.'
    });
  }

  // Prevent giant messages (rate & token guard)
  const trimmedMessage = message.trim().slice(0, 500);

  try {
    const { 
      verifyEventOwnership,
      findEventByNameOrCode,
      queryEventSummary,
      queryTicketSales,
      queryAttendanceStats,
      queryScannerStats,
      queryRevenueStats,
      querySalesComparison
    } = await import('../services/ai/eventAssistantDataService.js');

    const { matchIntentAndParameters } = await import('../services/ai/eventAssistantPrompts.js');
    const { synthesizeAssistantResponse } = await import('../services/ai/eventAssistantService.js');
    const { resolveDateRange } = await import('../utils/dateTimeUtils.js');

    // 1. Resolve event context safely
    let targetEvent = null;
    if (eventId) {
      targetEvent = await verifyEventOwnership(eventId, userId);
      if (!targetEvent) {
        return res.status(404).json({
          success: false,
          message: 'The requested event was not found or does not belong to your organization.'
        });
      }
    } else if (context?.eventId) {
      targetEvent = await verifyEventOwnership(context.eventId, userId);
    }

    // Check if the user mentioned a specific event name in their message
    const eventNameMatch = trimmedMessage.match(/(?:for|about|of|in)\s+([a-zA-Z0-9\s_-]+?)(?:\s+event|\s+fest|\?|$)/i);
    if (!targetEvent && eventNameMatch && eventNameMatch[1]) {
      const detected = await findEventByNameOrCode(eventNameMatch[1], userId);
      if (detected) {
        targetEvent = detected;
      }
    }

    // 2. Classify intent and parameters deterministically
    const { intent, dateKeyword, categoryName, params } = matchIntentAndParameters(trimmedMessage, context);

    // 3. Resolve date boundaries
    const dateRange = resolveDateRange(dateKeyword);

    // 4. Compute verified metrics strictly scoped to this organizer
    let metrics = {};
    const queryParams = {
      organizerId: userId,
      eventId: targetEvent?._id?.toString() || null,
      dateRange,
      categoryName,
      ...params
    };

    switch (intent) {
      case 'event_summary':
        metrics = await queryEventSummary(queryParams);
        break;

      case 'top_event_sales':
      case 'ticket_category_sales':
      case 'ticket_sales':
        metrics = await queryTicketSales(queryParams);
        break;

      case 'checkin_summary':
      case 'attendance_summary':
        metrics = await queryAttendanceStats(queryParams);
        break;

      case 'scanner_summary':
      case 'scanner_activity':
        metrics = await queryScannerStats(queryParams);
        break;

      case 'revenue_summary':
        metrics = await queryRevenueStats(queryParams);
        break;

      case 'sales_comparison':
        metrics = await querySalesComparison({
          organizerId: userId,
          eventId: targetEvent?._id?.toString() || null,
          date1: params.date1 || 'today',
          date2: params.date2 || 'yesterday'
        });
        break;

      case 'greeting':
        metrics = {
          greeting: true,
          suggestions: [
            "Which events are live right now?",
            "Show today's ticket sales.",
            "How many attendees have checked in?",
            "Which events are happening tomorrow?",
            "Show my scanner count for each event.",
            "How much revenue did I generate today?"
          ]
        };
        break;

      case 'identity':
        metrics = {
          identity: true,
          suggestions: [
            "Which events are live right now?",
            "Show today's ticket sales.",
            "How many attendees have checked in?",
            "Which events are happening tomorrow?",
            "Show my scanner count for each event.",
            "How much revenue did I generate today?"
          ]
        };
        break;

      case 'help_capabilities':
        metrics = {
          help: true,
          suggestions: [
            "Which events are live right now?",
            "Show today's ticket sales.",
            "How many attendees have checked in?",
            "Which events are happening tomorrow?",
            "Show my scanner count for each event?",
            "Which event has the highest ticket sales?"
          ]
        };
        break;

      default:
        // Ambiguous or FAQ query: return helpful prompt & suggestions
        metrics = {
          unrecognizedQuery: true,
          suggestions: [
            "Which events are live right now?",
            "Show today's ticket sales.",
            "How many attendees have checked in?",
            "Which events are happening tomorrow?",
            "Show my scanner count for each event.",
            "How much revenue did I generate today?"
          ]
        };
        break;
    }

    // 5. Synthesize natural-language answer grounded in verified DB metrics
    let answer = '';
    if (metrics.greeting) {
      answer = "Hello! I'm your **EventCRM AI Assistant**. You can ask me any question about your events, ticket sales, attendee check-ins, assigned scanners, or revenue.\n\nHere are some questions you can try:";
    } else if (metrics.identity) {
      answer = "I am the **EventCRM AI Assistant**, your dedicated intelligence and analytics companion for EventCRM. I can help you monitor live events, track ticket sales and revenue, view attendee check-in stats, and supervise gate scanners.\n\nHere are some questions you can try:";
    } else if (metrics.help) {
      answer = "Here is what I can help you with in EventCRM:\n\n- **Live & Upcoming Events:** Check event statuses, upcoming schedules, and active venues.\n- **Ticket Sales & Revenue:** View tickets sold, gross collections, and inventory breakdown by category.\n- **Attendee Check-in & Turnout:** Check verified attendee entry counts, remaining tickets, and duplicate/invalid scan attempts.\n- **Scanners & Gate Management:** Review registered scanners, active assignments, and per-scanner check-in activity.\n- **Top Performing Events:** Identify which events generated the most ticket sales and revenue.\n\nTry asking one of the suggested questions below:";
    } else {
      answer = await synthesizeAssistantResponse({
        question: trimmedMessage,
        metrics,
        intent,
        context: {
          eventId: targetEvent?._id?.toString(),
          eventTitle: targetEvent?.title,
          dateKeyword
        }
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        answer,
        intent,
        metrics,
        context: {
          eventId: targetEvent?._id?.toString() || null,
          eventTitle: targetEvent?.title || null,
          dateKeyword: dateKeyword || null,
          categoryName: categoryName || null,
          intent: (intent === 'greeting' || intent === 'general_faq_or_ambiguous') ? null : intent
        }
      }
    });

  } catch (error) {
    logger.error('Failed to process assistant request', {
      module: 'AI_ASSISTANT',
      operation: 'CHAT_FAIL',
      reqId,
      userId,
      errorMessage: error.message
    });

    return res.status(500).json({
      success: false,
      message: 'Failed to process your assistant request. Please try again.'
    });
  }
};


