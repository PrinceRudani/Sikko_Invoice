// Phone number validation utilities
export const MAX_PHONE_LENGTH = 10;

/**
 * Validates and formats phone input to allow only digits up to 10 characters
 * @param {string} value - The input value
 * @returns {string} - The validated phone number (digits only, max 10)
 */
export const validatePhoneInput = (value) => {
  if (!value) return "";
  
  // Remove all non-digit characters
  const digitsOnly = value.replace(/\D/g, "");
  
  // Limit to 10 digits
  return digitsOnly.slice(0, MAX_PHONE_LENGTH);
};

/**
 * Check if phone number is complete (10 digits)
 * @param {string} phone - The phone number to check
 * @returns {boolean} - True if phone has exactly 10 digits
 */
export const isPhoneComplete = (phone) => {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length === MAX_PHONE_LENGTH;
};

/**
 * Check if phone number exceeds the maximum length
 * @param {string} phone - The phone number to check
 * @returns {boolean} - True if phone exceeds 10 digits
 */
export const phoneExceedsLimit = (phone) => {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length > MAX_PHONE_LENGTH;
};
