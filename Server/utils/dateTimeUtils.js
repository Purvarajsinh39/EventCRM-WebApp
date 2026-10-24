/**
 * Timezone & Date Resolution Utility for EventCRM AI Assistant
 * Standard Timezone: Asia/Kolkata (+05:30)
 */

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

/**
 * Format a Date object into 'YYYY-MM-DD' in Asia/Kolkata
 * @param {Date} date
 * @returns {string}
 */
export const formatDateInKolkata = (date) => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: DEFAULT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
};

/**
 * Given a year, month (1-12), and day, compute the UTC Date corresponding to
 * 00:00:00.000 in Asia/Kolkata (+05:30)
 * Note: Asia/Kolkata does not observe DST and is strictly UTC+5:30.
 * 00:00:00 IST = previous day 18:30:00 UTC.
 *
 * @param {number} year 
 * @param {number} month 1-12
 * @param {number} day 1-31
 * @returns {{ start: Date, end: Date, label: string }}
 */
export const getKolkataDayBounds = (year, month, day) => {
  // Start of day in IST (00:00:00 IST) -> UTC is (year, month - 1, day, 0 - 5, 0 - 30) = -330 minutes
  const start = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0) - (5.5 * 60 * 60 * 1000));
  // End of day in IST (23:59:59.999 IST) -> start + 24 hours - 1 ms
  const end = new Date(start.getTime() + (24 * 60 * 60 * 1000) - 1);
  const pad = (n) => String(n).padStart(2, '0');
  const label = `${year}-${pad(month)}-${pad(day)}`;

  return { start, end, label, timezone: DEFAULT_TIMEZONE };
};

/**
 * Get the current Kolkata date parts (year, month 1-12, day 1-31)
 * @param {Date} [referenceDate=new Date()]
 * @returns {{ year: number, month: number, day: number, label: string }}
 */
export const getCurrentKolkataDateParts = (referenceDate = new Date()) => {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: DEFAULT_TIMEZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false
  });

  const parts = formatter.formatToParts(referenceDate);
  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  const year = parseInt(map.year, 10);
  const month = parseInt(map.month, 10);
  const day = parseInt(map.day, 10);
  const pad = (n) => String(n).padStart(2, '0');

  return {
    year,
    month,
    day,
    label: `${year}-${pad(month)}-${pad(day)}`
  };
};

/**
 * Resolves a date query into exact UTC boundaries in Asia/Kolkata.
 * Supports: 'today', 'yesterday', 'tomorrow', 'this_month', 'last_7_days', specific date string 'YYYY-MM-DD', etc.
 *
 * @param {string} dateKeyword 
 * @param {Date} [referenceDate=new Date()]
 * @returns {{ start: Date, end: Date, label: string, isFuture: boolean, timezone: string }}
 */
export const resolveDateRange = (dateKeyword = 'all', referenceDate = new Date()) => {
  const current = getCurrentKolkataDateParts(referenceDate);
  const normalized = String(dateKeyword || '').toLowerCase().trim();

  if (normalized === 'today') {
    const bounds = getKolkataDayBounds(current.year, current.month, current.day);
    return { ...bounds, isFuture: false };
  }

  if (normalized === 'yesterday') {
    const yesterdayDate = new Date(Date.UTC(current.year, current.month - 1, current.day - 1));
    const bounds = getKolkataDayBounds(
      yesterdayDate.getUTCFullYear(),
      yesterdayDate.getUTCMonth() + 1,
      yesterdayDate.getUTCDate()
    );
    return { ...bounds, isFuture: false };
  }

  if (normalized === 'tomorrow') {
    const tomorrowDate = new Date(Date.UTC(current.year, current.month - 1, current.day + 1));
    const bounds = getKolkataDayBounds(
      tomorrowDate.getUTCFullYear(),
      tomorrowDate.getUTCMonth() + 1,
      tomorrowDate.getUTCDate()
    );
    return { ...bounds, isFuture: true };
  }

  if (normalized === 'this_month' || normalized === 'month') {
    const startBounds = getKolkataDayBounds(current.year, current.month, 1);
    // Find last day of current month
    const nextMonth = new Date(Date.UTC(current.year, current.month, 1));
    const lastDayOfMonth = new Date(nextMonth.getTime() - (24 * 60 * 60 * 1000)).getUTCDate();
    const endBounds = getKolkataDayBounds(current.year, current.month, lastDayOfMonth);

    return {
      start: startBounds.start,
      end: endBounds.end,
      label: `${current.year}-${String(current.month).padStart(2, '0')}`,
      isFuture: false,
      timezone: DEFAULT_TIMEZONE
    };
  }

  if (normalized === 'last_7_days') {
    const endBounds = getKolkataDayBounds(current.year, current.month, current.day);
    const startDate = new Date(Date.UTC(current.year, current.month - 1, current.day - 6));
    const startBounds = getKolkataDayBounds(
      startDate.getUTCFullYear(),
      startDate.getUTCMonth() + 1,
      startDate.getUTCDate()
    );
    return {
      start: startBounds.start,
      end: endBounds.end,
      label: `last_7_days (${startBounds.label} to ${endBounds.label})`,
      isFuture: false,
      timezone: DEFAULT_TIMEZONE
    };
  }

  // Check if explicit YYYY-MM-DD was provided
  const isoMatch = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10);
    const d = parseInt(isoMatch[3], 10);
    const bounds = getKolkataDayBounds(y, m, d);
    const todayBounds = getKolkataDayBounds(current.year, current.month, current.day);
    const isFuture = bounds.start.getTime() > todayBounds.end.getTime();
    return { ...bounds, isFuture };
  }

  // Default: no date filter (all time)
  return {
    start: null,
    end: null,
    label: 'all_time',
    isFuture: false,
    timezone: DEFAULT_TIMEZONE
  };
};
