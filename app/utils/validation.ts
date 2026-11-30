/** Validator returns true when valid, or an error message string. */
export type ValidationRule = (value: string) => boolean | string

export const isEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim())

export const isUsername = (value: string): boolean => /^[a-z0-9_.]{3,20}$/i.test(value.trim())

export function passwordStrength(value: string): { score: number; label: string; hints: string[] } {
  const hints: string[] = []
  let score = 0
  if (value.length >= 8) score += 1
  else hints.push('At least 8 characters')
  if (/[A-Z]/.test(value)) score += 1
  else hints.push('One uppercase letter')
  if (/[0-9]/.test(value)) score += 1
  else hints.push('One number')
  if (/[^A-Za-z0-9]/.test(value)) score += 1
  else hints.push('One symbol')

  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong']
  return { score, label: labels[score] ?? 'Very weak', hints }
}

export const required =
  (message = 'This field is required'): ValidationRule =>
  (value) =>
    String(value ?? '').trim().length > 0 || message

export const email = (): ValidationRule => (value) => isEmail(String(value)) || 'Enter a valid email address'

export const minLength =
  (length: number): ValidationRule =>
  (value) =>
    String(value).length >= length || `Must be at least ${length} characters`

export const strongPassword = (): ValidationRule => (value) => {
  const strength = passwordStrength(String(value))
  return strength.score >= 3 || `Use ${strength.hints[0]?.toLowerCase() ?? 'a stronger password'}`
}

export const matches =
  (getOther: () => string, message = 'Passwords do not match'): ValidationRule =>
  (value) =>
    String(value) === getOther() || message

export const username = (): ValidationRule => (value) => {
  if (!String(value).trim()) return 'Choose a username'
  return isUsername(String(value)) || '3–20 characters, letters, numbers, dots or underscores'
}

export const numericRange =
  (min: number, max: number, label = 'Value'): ValidationRule =>
  (value) => {
    if (String(value).trim() === '') return true
    const num = Number(value)
    return (Number.isFinite(num) && num >= min && num <= max) || `${label} must be between ${min} and ${max}`
  }

/** Runs a list of rules and returns the first error message, if any. */
export function runRules(value: string, rules: ValidationRule[]): string | null {
  for (const rule of rules) {
    const result = rule(value)
    if (result === true) continue
    if (result === false) return 'Invalid value'
    return result
  }
  return null
}
