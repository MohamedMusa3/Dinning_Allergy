import { ALLOWED_EMAIL_DOMAINS } from '../data/constants';

export const validateRegistrationStep1 = (formData) => {
  const errors = {};

  if (!formData.firstName?.trim()) {
    errors.firstName = 'First name is required';
  } else if (formData.firstName.trim().length < 2) {
    errors.firstName = 'Must be at least 2 characters';
  } else if (!/^[a-zA-Z\s'-]+$/.test(formData.firstName.trim())) {
    errors.firstName = 'Letters only';
  }

  if (!formData.lastName?.trim()) {
    errors.lastName = 'Last name is required';
  } else if (formData.lastName.trim().length < 2) {
    errors.lastName = 'Must be at least 2 characters';
  } else if (!/^[a-zA-Z\s'-]+$/.test(formData.lastName.trim())) {
    errors.lastName = 'Letters only';
  }

  if (!formData.email?.trim()) {
    errors.email = 'Email is required';
  } else if (
    !/^[^\s@]+@[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/.test(
      formData.email
    )
  ) {
    errors.email = 'Invalid email format';
  } else {
    const domain = formData.email.trim().split('@')[1]?.toLowerCase();
    if (!ALLOWED_EMAIL_DOMAINS.includes(domain)) {
      errors.email =
        'Email domain not accepted. Please use a valid provider (e.g. gmail.com, outlook.com)';
    }
  }

  if (!formData.password) {
    errors.password = 'Password is required';
  } else if (formData.password.length < 8) {
    errors.password = 'Must be at least 8 characters';
  }

  if (!formData.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  if (!formData.country) {
    errors.country = 'Please select your country';
  }

  return errors;
};

export const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: 'bg-accent-gray' };

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const levels = [
    { score: 0, label: '', color: 'bg-accent-gray' },
    { score: 1, label: 'Weak', color: 'bg-risk-high' },
    { score: 2, label: 'Fair', color: 'bg-risk-medium' },
    { score: 3, label: 'Good', color: 'bg-primary-gold' },
    { score: 4, label: 'Strong', color: 'bg-primary-orange' },
    { score: 5, label: 'Excellent', color: 'bg-primary-green' },
  ];

  return levels[Math.min(score, 5)];
};
