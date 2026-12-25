import type { BookingSettings } from './types'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function toDateStr(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayStr() {
  return toDateStr(new Date())
}

export function parseDateStr(value: string): Date | null {
  if (!DATE_PATTERN.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

function toMinutes(value: string) {
  const [h, m] = value.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return 0
  return h * 60 + m
}

function toTimeLabel(total: number) {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function generateSlots(booking: BookingSettings): string[] {
  const step = Math.max(15, booking.slotMinutes || 60)
  const start = toMinutes(booking.openTime || '08:00')
  const end = toMinutes(booking.closeTime || '18:00')
  const slots: string[] = []
  for (let cursor = start; cursor + step <= end; cursor += step) {
    slots.push(toTimeLabel(cursor))
  }
  return slots
}

export function isOpenDay(dateStr: string, booking: BookingSettings) {
  const date = parseDateStr(dateStr)
  if (!date) return false
  return booking.openDays.includes(date.getDay())
}

export interface SlotAvailability {
  time: string
  available: boolean
}

export function slotsForDate(
  dateStr: string,
  booking: BookingSettings,
  bookedByTime: Record<string, number>,
  now = new Date(),
): SlotAvailability[] {
  const date = parseDateStr(dateStr)
  if (!date || !booking.openDays.includes(date.getDay())) return []
  const today = toDateStr(now)
  if (dateStr < today) return []

  const leadCutoff = new Date(now.getTime() + Math.max(0, booking.leadHours || 0) * 60 * 60 * 1000)
  const isToday = dateStr === today
  const capacity = Math.max(1, booking.capacity || 1)

  return generateSlots(booking).map((time) => {
    let available = (bookedByTime[time] ?? 0) < capacity
    if (available && isToday) {
      const [h, m] = time.split(':').map(Number)
      const slotDate = new Date(date)
      slotDate.setHours(h, m, 0, 0)
      if (slotDate.getTime() < leadCutoff.getTime()) available = false
    }
    return { time, available }
  })
}

export function nextOpenDates(booking: BookingSettings, count = 14, from = new Date()) {
  const results: string[] = []
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  for (let i = 0; i < 120 && results.length < count; i += 1) {
    const candidate = toDateStr(cursor)
    if (parseDateStr(candidate) && booking.openDays.includes(cursor.getDay())) {
      results.push(candidate)
    }
    cursor.setDate(cursor.getDate() + 1)
  }
  return results
}
