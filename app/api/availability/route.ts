import { apiError, apiOk } from '@/lib/api'
import { getSettings } from '@/lib/data'
import { ensureSeeded, getDb } from '@/lib/db'
import { isOpenDay, parseDateStr, slotsForDate, todayStr } from '@/lib/slots'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get('date') || ''
  if (!parseDateStr(date)) return apiError('Choose a valid date.')

  await ensureSeeded()
  const settings = await getSettings()

  if (date < todayStr() || !isOpenDay(date, settings.booking)) {
    return apiOk({ date, open: false, slots: [] })
  }

  const docs = await getDb()
    .collection('appointment')
    .find({ date, status: { $nin: ['cancelled'] } }, { projection: { time: 1 } })
    .toArray()

  const counts: Record<string, number> = {}
  for (const doc of docs) {
    const time = String(doc.time)
    counts[time] = (counts[time] ?? 0) + 1
  }

  const slots = slotsForDate(date, settings.booking, counts)
  return apiOk({ date, open: slots.length > 0, slots })
}
