// utils/pipDate.ts - CORRECTED for dd/MM/yy format

const padTwo = (value: number | string) => String(value).padStart(2, '0');

const toTwoDigitYear = (value: string | number) => String(value).slice(-2);
const toFourDigitYear = (value: string | number) => {
  const yearStr = String(value);
  if (yearStr.length === 2) return `20${yearStr}`;
  return yearStr;
};

const createDate = (
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
): Date | null => {
  const parsed = new Date(year, month - 1, day, hour, minute, second);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day ||
    parsed.getHours() !== hour ||
    parsed.getMinutes() !== minute ||
    parsed.getSeconds() !== second
  ) {
    return null;
  }

  return parsed;
};

// ✅ CHANGED: Parse as dd/MM/yy (day/month/year) instead of MM/dd/yy
export const parseDisplayDate = (value: string): Date | null => {
  if (!value) return null;

  const trimmed = value.trim();

  // Match day/month/year format (dd/MM/yy or dd/MM/yyyy)
  const slashMatch = trimmed.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/
  );
  if (slashMatch) {
    const [, day, month, year, hour = '0', minute = '0', second = '0'] = slashMatch;
    const fullYear = year.length === 2 ? 2000 + Number(year) : Number(year);
    return createDate(
      fullYear,
      Number(month),  // month is now the second group
      Number(day),    // day is now the first group
      Number(hour),
      Number(minute),
      Number(second),
    );
  }

  // Match ISO format yyyy-MM-dd
  const isoMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (isoMatch) {
    const [, year, month, day, hour = '0', minute = '0', second = '0'] = isoMatch;
    return createDate(
      Number(year),
      Number(month),
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    );
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

// ✅ CHANGED: Normalize as dd/MM/yyyy
export const normalizeDisplayDate = (value: string): string => {
  if (!value) return '';

  const trimmed = value.trim();
  
  // Match day/month/year (dd/MM/yyyy or dd/MM/yy)
  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);

  if (slashMatch) {
    const [, day, month, year] = slashMatch;
    // Always return with 4-digit year for consistency
    const fullYear = toFourDigitYear(year);
    return `${padTwo(day)}/${padTwo(month)}/${fullYear}`;
  }

  // Convert ISO format yyyy-MM-dd to dd/MM/yyyy
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${day}/${month}/${year}`;
  }

  const parsed = parseDisplayDate(trimmed);
  if (parsed) {
    return `${padTwo(parsed.getDate())}/${padTwo(parsed.getMonth() + 1)}/${parsed.getFullYear()}`;
  }

  return trimmed;
};

// ✅ CHANGED: Validate dd/MM/yyyy format
export const isValidDisplayDate = (value: string): boolean => {
  const normalized = normalizeDisplayDate(value);
  // Now expects dd/MM/yyyy pattern
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(normalized)) return false;

  const [day, month, year] = normalized.split('/').map(Number);
  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
};

export const formatDateDisplay = (value: string): string => {
  if (!value) return '';
  return normalizeDisplayDate(value);
};

export const normalizeDisplayTime = (value: string): string => {
  if (!value) return '';

  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return trimmed;

  const [, hour, minute] = match;
  return `${padTwo(hour)}:${minute}`;
};

export const isValidDisplayTime = (value: string): boolean => {
  if (!value) return false;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return false;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
};

export const formatTimeDisplay = (value: string): string => {
  if (!value) return '';

  const parsed = parseDisplayDate(value);
  if (parsed) {
    return `${padTwo(parsed.getHours())}:${padTwo(parsed.getMinutes())}`;
  }

  const timeMatch = value.match(/(\d{1,2}):(\d{2})/);
  if (!timeMatch) return '';

  return `${padTwo(timeMatch[1])}:${timeMatch[2]}`;
};

export const formatDateTimeDisplay = (value: string): string => {
  const date = formatDateDisplay(value);
  const time = formatTimeDisplay(value);

  if (!date) return '';
  return time ? `${date} ${time}` : date;
};

// ✅ CHANGED: Convert display date to API format (yyyy-MM-dd)
export const toApiDate = (value: string): string => {
  if (!value) return '';
  
  const normalized = normalizeDisplayDate(value);
  if (!isValidDisplayDate(normalized)) return value.trim();
  
  // Convert from dd/MM/yyyy to dd/MM/yy for regular backend endpoints
  const [day, month, year] = normalized.split('/');
  const shortYear = year.slice(-2);
  return `${day}/${month}/${shortYear}`;
};

// NEW: For extension endpoints that need 4-digit year (yyyy)
export const toApiDateWithFullYear = (value: string): string => {
  if (!value) return '';
  
  const normalized = normalizeDisplayDate(value);
  if (!isValidDisplayDate(normalized)) return value.trim();
  
  // Convert from dd/MM/yyyy to dd/MM/yyyy (keep 4-digit year)
  const [day, month, year] = normalized.split('/');
  const fullYear = year.length === 2 ? `20${year}` : year;
  return `${day}/${month}/${fullYear}`;
};

// Convert Date object to API format (yyyy-MM-dd)
export const dateToApiFormat = (date: Date): string => {
  const year = date.getFullYear();
  const month = padTwo(date.getMonth() + 1);
  const day = padTwo(date.getDate());
  return `${year}-${month}-${day}`;
};

// Convert API date (yyyy-MM-dd) to display format (dd/MM/yyyy)
export const apiToDisplayFormat = (apiDate: string): string => {
  if (!apiDate) return '';
  
  // Convert from yyyy-MM-dd to dd/MM/yyyy
  const match = apiDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const [, year, month, day] = match;
    return `${day}/${month}/${year}`;
  }
  
  // If already in dd/MM/yyyy format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(apiDate)) {
    return apiDate;
  }
  
  return apiDate;
};

export const toApiDateTime = (date: string, time: string): string => {
  const normalizedDate = normalizeDisplayDate(date);
  const normalizedTime = normalizeDisplayTime(time);
  if (!isValidDisplayDate(normalizedDate) || !isValidDisplayTime(normalizedTime)) return '';

  // Backend expects format: dd/MM/yy HH:mm
  const [day, month, year] = normalizedDate.split('/');
  const shortYear = year.slice(-2);
  return `${day}/${month}/${shortYear} ${normalizedTime}`;
};