/** ISO timestamp `days` days in the past (fixtures use this to stay current). */
export function daysAgo(days: number, hour = 9): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 0, 0, 0)
  return date.toISOString()
}

export function daysFromNow(days: number, hour = 9): string {
  return daysAgo(-days, hour)
}

export function todayISO(): string {
  return new Date().toISOString()
}
