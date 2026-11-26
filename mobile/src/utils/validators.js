// Simple, reusable validation helpers for authentication and forms.

export function isValidEmail(email) {
  const trimmed = String(email || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function isValidPhone(phone) {
  const digitsOnly = String(phone || '').replace(/\D/g, '');
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
}

export function validateLoginForm({ email, password }) {
  const errors = {};

  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export function validateSignupForm({
  role,
  name,
  email,
  phone,
  address,
  organizationName,
  password,
  confirmPassword,
}) {
  const errors = {};

  if (role === 'ngo' && !String(organizationName || '').trim()) {
    errors.organizationName = 'Organization name is required for NGO accounts.';
  }

  if (!String(name || '').trim()) {
    errors.name =
      role === 'ngo' ? 'Contact person name is required.' : 'Full name is required.';
  }

  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!String(phone || '').trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidPhone(phone)) {
    errors.phone = 'Enter a valid 10 to 15 digit phone number.';
  }

  if (!String(address || '').trim()) {
    errors.address = 'Address is required.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
