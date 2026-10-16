import { logger } from '../utils/logger.js';

/**
 * Normalizes and validates phone numbers.
 * Supports Indian mobile numbers (10 digits starting with 6-9, optionally prefixed with +91 or 0 or 91)
 * as well as general international E.164 phone numbers.
 * Returns formatted E.164 string (e.g. +919876543210) or null if invalid.
 */
export const formatPhoneNumberToE164 = (rawPhone, defaultCountryCode = '+91') => {
  if (!rawPhone || typeof rawPhone !== 'string') return null;

  // Strip all whitespace, dashes, parentheses, dots
  let cleaned = rawPhone.trim().replace(/[\s\-\(\)\.]/g, '');

  // Check for Indian mobile number patterns
  // 1. If starting with '+', ensure valid digits
  if (cleaned.startsWith('+')) {
    const digitsOnly = cleaned.slice(1);
    if (/^\d{10,15}$/.test(digitsOnly)) {
      return cleaned;
    }
    return null;
  }

  // 2. If starts with 00 (international call prefix)
  if (cleaned.startsWith('00')) {
    const digitsOnly = cleaned.slice(2);
    if (/^\d{10,15}$/.test(digitsOnly)) {
      return `+${digitsOnly}`;
    }
    return null;
  }

  // 3. Indian number with leading 0 (e.g. 09876543210 -> 11 digits)
  if (cleaned.startsWith('0') && cleaned.length === 11 && /^[6-9]\d{9}$/.test(cleaned.slice(1))) {
    return `+91${cleaned.slice(1)}`;
  }

  // 4. Indian number with leading 91 (e.g. 919876543210 -> 12 digits)
  if (cleaned.startsWith('91') && cleaned.length === 12 && /^[6-9]\d{9}$/.test(cleaned.slice(2))) {
    return `+${cleaned}`;
  }

  // 5. Standard 10-digit Indian number (starts with 6, 7, 8, or 9)
  if (cleaned.length === 10 && /^[6-9]\d{9}$/.test(cleaned)) {
    return `${defaultCountryCode}${cleaned}`;
  }

  // 6. Generic fallback if 10 to 15 digits
  if (/^\d{10,15}$/.test(cleaned)) {
    return `+${cleaned}`;
  }

  return null;
};

/**
 * Sends SMS through Textbee Gateway API (https://api.textbee.dev/api/v1/gateway/send-sms)
 * Handles:
 * - Credentials validation
 * - Phone number formatting and deduplication
 * - Controlled batching (chunks of up to 50 recipients per request)
 * - Provider errors, quotas, offline device diagnostics
 * - Does not claim delivery upon mere acceptance
 * 
 * @param {Array<string>} rawPhoneNumbers Array of unformatted/formatted phone numbers
 * @param {string} message Text message body
 * @param {Object} options Optional configurations (e.g. deviceId override)
 * @returns {Promise<Object>} Aggregated dispatch summary
 */
export const sendTextbeeSMS = async (rawPhoneNumbers, message, options = {}) => {
  const logCtx = { module: 'SMS_SERVICE', operation: 'TEXTBEE_SEND' };

  const apiKey = process.env.TEXTBEE_API_KEY;
  const configuredDeviceId = options.deviceId || process.env.TEXTBEE_DEVICE_ID;

  if (!apiKey) {
    logger.warn('Textbee API Key (TEXTBEE_API_KEY) is not configured in environment', logCtx);
    return {
      success: false,
      status: 'not_configured',
      message: 'Textbee API key is not configured on the server.',
      acceptedCount: 0,
      failedCount: rawPhoneNumbers ? rawPhoneNumbers.length : 0,
      skippedCount: 0,
      totalRequested: rawPhoneNumbers ? rawPhoneNumbers.length : 0,
      details: []
    };
  }

  if (!rawPhoneNumbers || rawPhoneNumbers.length === 0) {
    return {
      success: true,
      status: 'no_recipients',
      message: 'No recipients provided for SMS dispatch.',
      acceptedCount: 0,
      failedCount: 0,
      skippedCount: 0,
      totalRequested: 0,
      details: []
    };
  }

  // Normalize, validate, and deduplicate numbers
  const validRecipientsSet = new Set();
  const invalidNumbers = [];

  for (const raw of rawPhoneNumbers) {
    const formatted = formatPhoneNumberToE164(raw);
    if (formatted) {
      validRecipientsSet.add(formatted);
    } else {
      invalidNumbers.push(raw);
    }
  }

  const validRecipients = Array.from(validRecipientsSet);
  const skippedCount = invalidNumbers.length;

  if (validRecipients.length === 0) {
    logger.warn('No valid phone numbers found among recipients after E.164 normalization', {
      ...logCtx,
      skippedCount,
      sampleInvalid: invalidNumbers.slice(0, 3)
    });
    return {
      success: false,
      status: 'all_invalid_numbers',
      message: 'All recipient phone numbers were missing or had an invalid format.',
      acceptedCount: 0,
      failedCount: 0,
      skippedCount,
      totalRequested: rawPhoneNumbers.length,
      details: []
    };
  }

  logger.info(`Dispatching SMS via Textbee to ${validRecipients.length} valid recipient(s)`, {
    ...logCtx,
    validCount: validRecipients.length,
    skippedCount
  });

  // Batch into chunks of up to 50 recipients per request (to avoid HTTP timeout/payload limits)
  const BATCH_SIZE = 50;
  const batches = [];
  for (let i = 0; i < validRecipients.length; i += BATCH_SIZE) {
    batches.push(validRecipients.slice(i, i + BATCH_SIZE));
  }

  let totalAccepted = 0;
  let totalFailed = 0;
  const batchDetails = [];

  for (let bIndex = 0; bIndex < batches.length; bIndex++) {
    const batchRecipients = batches[bIndex];

    const payload = {
      recipients: batchRecipients,
      message: message
    };

    if (configuredDeviceId && configuredDeviceId.trim()) {
      payload.deviceId = configuredDeviceId.trim();
    }

    try {
      const response = await fetch('https://api.textbee.dev/api/v1/gateway/send-sms', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey.trim(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const responseText = await response.text();
      let responseJson = null;
      try {
        responseJson = JSON.parse(responseText);
      } catch (parseErr) {
        // Non-JSON response
      }

      if (response.ok) {
        totalAccepted += batchRecipients.length;
        batchDetails.push({
          batch: bIndex + 1,
          count: batchRecipients.length,
          status: 'accepted',
          providerResponse: responseJson || responseText
        });
        logger.info(`Textbee accepted SMS batch ${bIndex + 1}/${batches.length}`, {
          ...logCtx,
          batchCount: batchRecipients.length
        });
      } else {
        totalFailed += batchRecipients.length;
        const errMessage = responseJson?.message || responseJson?.error || responseText || `HTTP ${response.status}`;
        batchDetails.push({
          batch: bIndex + 1,
          count: batchRecipients.length,
          status: 'rejected',
          httpStatus: response.status,
          error: errMessage
        });
        logger.error(`Textbee API returned error for batch ${bIndex + 1}`, {
          ...logCtx,
          status: response.status,
          error: errMessage
        });
      }
    } catch (networkErr) {
      totalFailed += batchRecipients.length;
      batchDetails.push({
        batch: bIndex + 1,
        count: batchRecipients.length,
        status: 'network_failure',
        error: networkErr.message
      });
      logger.error(`Network failure contacting Textbee API for batch ${bIndex + 1}`, {
        ...logCtx,
        error: networkErr.message
      });
    }
  }

  const overallSuccess = totalAccepted > 0;
  const status = totalAccepted === validRecipients.length 
    ? 'queued' 
    : (totalAccepted > 0 ? 'partially_queued' : 'failed');

  return {
    success: overallSuccess,
    status, // 'queued' | 'partially_queued' | 'failed'
    acceptedCount: totalAccepted,
    failedCount: totalFailed,
    skippedCount,
    totalRequested: rawPhoneNumbers.length,
    validRecipientsCount: validRecipients.length,
    details: batchDetails
  };
};
