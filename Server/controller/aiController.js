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

  const validProviders = ['gemini', 'ngrok', 'local', 'disabled'];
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

