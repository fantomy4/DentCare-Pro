import { format, parse, addMinutes, isBefore } from 'date-fns'

export function generateTimeSlots(start: string, end: string, durationMinutes: number): string[] {
  const base = new Date(2000, 0, 1)
  const slots: string[] = []
  let current = parse(start, 'HH:mm', base)
  const endTime = parse(end, 'HH:mm', base)
  while (isBefore(current, endTime)) {
    const slotEnd = addMinutes(current, durationMinutes)
    if (!isBefore(endTime, slotEnd)) slots.push(format(current, 'HH:mm'))
    current = addMinutes(current, durationMinutes)
  }
  return slots
}

export function toDateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}

export function formatDateDisplay(dateStr: string | undefined): string {
  if (!dateStr || typeof dateStr !== 'string') return '—'
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr
  const [y, m, d] = parts
  return new Date(y, m-1, d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

export function formatDateShort(dateStr: string | undefined): string {
  if (!dateStr || typeof dateStr !== 'string') return '—'
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return dateStr
  const [y, m, d] = parts
  return new Date(y, m-1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function getTodayString(): string {
  return toDateString(new Date())
}
