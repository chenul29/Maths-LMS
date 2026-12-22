/**
 * Normalizes Sri Lankan mobile numbers to 10-digit format (e.g. 0771234567).
 * Accepts: 0771234567, +94771234567, 94771234567, 771234567, "077 123 4567"
 */
export function normalizeMobileNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("94") && digits.length === 11) {
    return `0${digits.slice(2)}`;
  }
  if (digits.length === 9 && digits.startsWith("7")) {
    return `0${digits}`;
  }
  return digits;
}

export function isValidSriLankanMobile(raw: string): boolean {
  const normalized = normalizeMobileNumber(raw);
  return /^07\d{8}$/.test(normalized);
}

/**
 * Supabase Auth requires email or SMS phone auth.
 * Mapping normalized mobile numbers to a deterministic synthetic email
 * lets students register and log in with ONLY mobile number + password
 * without requiring an SMS OTP gateway.
 */
export function mobileToAuthEmail(mobile: string): string {
  const normalized = normalizeMobileNumber(mobile);
  return `${normalized}@students.ganithaya.lk`;
}

/**
 * Allows admins to sign in with either an email address or a mobile number.
 */
export function identifierToAuthEmail(identifier: string): string {
  const trimmed = identifier.trim().toLowerCase();
  if (trimmed.includes("@")) {
    return trimmed;
  }
  return mobileToAuthEmail(trimmed);
}

export function formatMobileDisplay(mobile: string): string {
  const n = normalizeMobileNumber(mobile);
  if (n.length === 10) {
    return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  }
  return mobile;
}

export const OL_YEAR_OPTIONS: { value: "2026" | "2027" | "2028"; label: string }[] = [
  { value: "2026", label: "2026 O/L (11 ශ්‍රේණිය)" },
  { value: "2027", label: "2027 O/L (10 ශ්‍රේණිය)" },
  { value: "2028", label: "2028 O/L (9 ශ්‍රේණිය)" },
];

export const GRADE_OPTIONS: { value: "9" | "10" | "11"; label: string }[] = [
  { value: "11", label: "11 ශ්‍රේණිය (O/L)" },
  { value: "10", label: "10 ශ්‍රේණිය" },
  { value: "9", label: "9 ශ්‍රේණිය" },
];
