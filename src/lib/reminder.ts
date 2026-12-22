// Calendar reminder for full resin: an .ics event the phone's calendar keeps
// and rings, even with the app closed. No server and no push subscription.

/** Minutes before full resin that the calendar alarm rings. */
export const REMINDER_LEAD_MIN = 15

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
/** RFC 5545 text: escape backslash, comma, semicolon and newlines. */
const text = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n')

export function resinIcs(opts: { fullAt: number; now: number; summary: string; description: string; url: string }): string {
  const { fullAt, now, summary, description, url } = opts
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//genshin-planner//resin//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    // One reminder per full-resin time: importing it again replaces it.
    `UID:resin-${fullAt}@genshin-planner`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(fullAt)}`,
    `DTEND:${stamp(fullAt + 15 * 60_000)}`,
    `SUMMARY:${text(summary)}`,
    `DESCRIPTION:${text(description)}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${text(summary)}`,
    `TRIGGER:-PT${REMINDER_LEAD_MIN}M`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

/** Hand the event to the system: iOS offers "Add to Calendar", Android and desktop download it. */
export function downloadIcs(ics: string, filename: string) {
  const href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href, download: filename })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}
