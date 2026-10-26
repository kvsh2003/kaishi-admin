/**
 * Shared validation utilities for Kaishi Admin Portal
 * Provides strict, user-friendly input validation for both client and server.
 */

// Email regex pattern (RFC 5322 compatible simplified)
export const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// Old Sri Lankan NIC (9 digits + V/v or X/x) or New Sri Lankan NIC (12 digits)
export const NIC_OLD_REGEX = /^[0-9]{9}[vVxX]$/;
export const NIC_NEW_REGEX = /^[0-9]{12}$/;

// Phone regex (Supports Sri Lankan formats like +94 7X XXX XXXX, 07XXXXXXXX, or international 9-15 digits)
export const PHONE_REGEX = /^(?:\+94|0094|0)?(?:7[0-8]|11|21|23|24|25|26|27|31|32|33|34|35|36|37|38|41|45|47|51|52|54|55|57|63|65|66|67|81|91)[0-9]{7}$/;
export const GENERAL_PHONE_REGEX = /^\+?[0-9\s\-()]{9,18}$/;

/**
 * Validates an email address.
 * Returns null if valid, or an error string if invalid.
 */
export function validateEmail(email: string | undefined | null, fieldName = "Email"): string | null {
  if (!email || typeof email !== "string" || !email.trim()) {
    return `${fieldName} is required.`;
  }
  const clean = email.trim();
  if (clean.length > 254) {
    return `${fieldName} must be less than 255 characters.`;
  }
  if (!EMAIL_REGEX.test(clean)) {
    return `Please enter a valid ${fieldName.toLowerCase()} (e.g. name@domain.com).`;
  }
  return null;
}

/**
 * Validates a person's full name.
 */
export function validateName(name: string | undefined | null, fieldName = "Full Name", minLength = 2): string | null {
  if (!name || typeof name !== "string" || !name.trim()) {
    return `${fieldName} is required.`;
  }
  const clean = name.trim();
  if (clean.length < minLength) {
    return `${fieldName} must be at least ${minLength} characters long.`;
  }
  if (clean.length > 100) {
    return `${fieldName} cannot exceed 100 characters.`;
  }
  // Check for invalid special characters in names
  if (!/^[\p{L}\s.'\-,]+$/u.test(clean)) {
    return `${fieldName} can only contain letters, spaces, dots, hyphens, and apostrophes.`;
  }
  return null;
}

/**
 * Validates passwords.
 */
export function validatePassword(
  password: string | undefined | null,
  isRequired = true,
  minLength = 6
): string | null {
  if (!password || password.trim() === "") {
    if (isRequired) {
      return `Password is required.`;
    }
    return null; // Optional password when blank
  }
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters long.`;
  }
  if (password.length > 128) {
    return `Password cannot exceed 128 characters.`;
  }
  return null;
}

/**
 * Validates National Identity Card (NIC) number (Old 9+V/X or New 12-digit format).
 */
export function validateNIC(nic: string | undefined | null, isRequired = true): string | null {
  if (!nic || typeof nic !== "string" || !nic.trim()) {
    if (isRequired) {
      return "National Identity Card (NIC) number is required.";
    }
    return null;
  }
  const clean = nic.trim().toUpperCase();
  if (NIC_OLD_REGEX.test(clean)) {
    return null;
  }
  if (NIC_NEW_REGEX.test(clean)) {
    return null;
  }
  return "Invalid NIC number. Use 9 digits with 'V'/'X' (e.g. 981234567V) or 12 digits (e.g. 199812345678).";
}

/**
 * Validates a mobile or contact phone number.
 */
export function validatePhone(phone: string | undefined | null, isRequired = true): string | null {
  if (!phone || typeof phone !== "string" || !phone.trim()) {
    if (isRequired) {
      return "Contact phone number is required.";
    }
    return null;
  }
  const digitsOnly = phone.replace(/[\s\-()]/g, "");
  if (!GENERAL_PHONE_REGEX.test(phone) || digitsOnly.length < 9 || digitsOnly.length > 15) {
    return "Please enter a valid phone number (e.g. +94 77 123 4567 or 0771234567).";
  }
  return null;
}

/**
 * Validates age (e.g. employee age between 18 and 100).
 */
export function validateAge(age: number | string | undefined | null): string | null {
  if (age === undefined || age === null || String(age).trim() === "") {
    return "Age is required.";
  }
  const num = Number(age);
  if (isNaN(num) || !Number.isInteger(num)) {
    return "Age must be a valid whole number.";
  }
  if (num < 18) {
    return "Employee must be at least 18 years of age.";
  }
  if (num > 100) {
    return "Age must be 100 or below.";
  }
  return null;
}

/**
 * Validates a URL (e.g., website, project link, GitHub repository).
 */
export function validateUrl(url: string | undefined | null, isRequired = false, fieldName = "URL"): string | null {
  if (!url || typeof url !== "string" || !url.trim()) {
    if (isRequired) {
      return `${fieldName} is required.`;
    }
    return null;
  }
  const clean = url.trim();
  if (clean === "#") return null;

  try {
    const withProto = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
    const parsed = new URL(withProto);
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) {
      return `Please enter a valid web ${fieldName.toLowerCase()} (e.g. https://example.com).`;
    }
    return null;
  } catch {
    return `Please enter a valid web ${fieldName.toLowerCase()} (e.g. https://example.com).`;
  }
}

/**
 * Validates required non-empty text fields with minimum length.
 */
export function validateRequiredText(
  value: string | undefined | null,
  fieldName: string,
  minLength = 1,
  maxLength = 5000
): string | null {
  if (!value || typeof value !== "string" || !value.trim()) {
    return `${fieldName} is required.`;
  }
  const clean = value.trim();
  if (clean.length < minLength) {
    return `${fieldName} must be at least ${minLength} characters long.`;
  }
  if (clean.length > maxLength) {
    return `${fieldName} cannot exceed ${maxLength} characters.`;
  }
  return null;
}

/**
 * Validates a date string (YYYY-MM-DD format).
 */
export function validateDate(dateStr: string | undefined | null, fieldName = "Date", isRequired = true): string | null {
  if (!dateStr || typeof dateStr !== "string" || !dateStr.trim()) {
    if (isRequired) {
      return `${fieldName} is required.`;
    }
    return null;
  }
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) {
    return `Please enter a valid ${fieldName.toLowerCase()}.`;
  }
  return null;
}

/**
 * Validates 6-digit numeric OTP.
 */
export function validateOTP(otp: string | undefined | null): string | null {
  if (!otp || typeof otp !== "string" || !otp.trim()) {
    return "Verification code is required.";
  }
  const clean = otp.trim();
  if (!/^[0-9]{6}$/.test(clean)) {
    return "Verification code must be exactly 6 numeric digits.";
  }
  return null;
}
