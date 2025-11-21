import validator from 'validator';

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {Object} Validation result
 */
export function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return { valid: false, error: 'Email is required' };
  }

  if (!validator.isEmail(email)) {
    return { valid: false, error: 'Invalid email format' };
  }

  // Check for consumer email domains
  const consumerDomains = [
    'gmail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'aol.com',
    'icloud.com',
  ];

  const domain = email.split('@')[1]?.toLowerCase();
  if (consumerDomains.includes(domain)) {
    return {
      valid: true,
      warning: 'Please use your work email if possible for prize eligibility',
    };
  }

  return { valid: true };
}

/**
 * Validate player input
 * @param {Object} data - Player data
 * @returns {Object} Validation result
 */
export function validatePlayerInput(data) {
  const { name, email, company } = data;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return { valid: false, error: 'Name is required' };
  }

  if (name.trim().length > 255) {
    return { valid: false, error: 'Name is too long (max 255 characters)' };
  }

  const emailValidation = validateEmail(email);
  if (!emailValidation.valid) {
    return emailValidation;
  }

  if (company && typeof company === 'string' && company.length > 255) {
    return { valid: false, error: 'Company name is too long (max 255 characters)' };
  }

  return { valid: true, warning: emailValidation.warning };
}
