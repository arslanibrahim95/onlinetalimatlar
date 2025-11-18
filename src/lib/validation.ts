// TC Kimlik No validation function
export function validateTCKimlikNo(tc: string): boolean {
  // Remove spaces and check if it's 11 digits
  const cleanedTC = tc.replace(/\s/g, '');
  
  if (cleanedTC.length !== 11) {
    return false;
  }
  
  // Check if all characters are digits
  if (!/^\d{11}$/.test(cleanedTC)) {
    return false;
  }
  
  // Convert to array of numbers
  const digits = cleanedTC.split('').map(Number);
  
  // First digit cannot be 0
  if (digits[0] === 0) {
    return false;
  }
  
  // 10th digit calculation
  const sum10 = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
  const sum11 = digits[1] + digits[3] + digits[5] + digits[7];
  
  if ((sum10 * 7 - sum11) % 10 !== digits[9]) {
    return false;
  }
  
  // 11th digit calculation
  const sumAll = digits.slice(0, 10).reduce((a, b) => a + b, 0);
  
  if (sumAll % 10 !== digits[10]) {
    return false;
  }
  
  return true;
}

// Phone number formatting function
export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Handle phone numbers with or without leading 0
  let normalizedPhone = cleaned;
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    normalizedPhone = cleaned.substring(1); // Remove leading 0
  }
  
  // Check if it's a valid Turkish phone number (must be 10 digits after normalization)
  if (normalizedPhone.length !== 10) {
    return cleaned; // Return as-is if not 10 digits
  }
  
  // Format as 0532 123 45 67 (with leading 0)
  const withZero = '0' + normalizedPhone;
  return withZero.replace(/(\d{4})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
}

// Remove formatting from phone number
export function unformatPhoneNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

// Format TC Kimlik No for display
export function formatTCKimlikNo(tc: string): string {
  const cleaned = tc.replace(/\D/g, '');
  
  if (cleaned.length !== 11) {
    return cleaned;
  }
  
  // Format as 12345678901 (no spaces for TC)
  return cleaned;
}