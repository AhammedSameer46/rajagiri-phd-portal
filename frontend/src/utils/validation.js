export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'One number', test: (value) => /\d/.test(value) },
  { label: 'One special character', test: (value) => /[^A-Za-z0-9\s]/.test(value) },
]

export function emailError(value) {
  if (!value.trim()) return 'Enter your email address.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address.'
}

// Errors for a "new password" and "confirm password" pair.
export function newPasswordErrors({ password, confirmPassword }) {
  const errors = {}
  if (!password) errors.password = 'Enter a password.'
  else if (!PASSWORD_RULES.every((rule) => rule.test(password))) {
    errors.password = 'Your password does not meet all the rules.'
  }
  if (!confirmPassword) errors.confirmPassword = 'Enter the password again.'
  else if (password !== confirmPassword) errors.confirmPassword = 'The passwords do not match.'
  return errors
}
