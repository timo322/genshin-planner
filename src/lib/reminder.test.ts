import { describe, expect, it } from 'vitest'
import { resinIcs } from './reminder'

describe('resin reminder', () => {
  const ics = resinIcs({
    fullAt: Date.UTC(2026, 11, 22, 20, 42),
    now: Date.UTC(2026, 11, 22, 10, 0, 5),
    summary: 'Résine pleine, à 21:42',
    description: 'Ligne 1\nLigne 2; fin',
    url: 'https://example.test/',
  })
  const lines = ics.split('\r\n')

  it('is a valid single-event calendar with CRLF lines', () => {
    expect(lines[0]).toBe('BEGIN:VCALENDAR')
    expect(lines.at(-2)).toBe('END:VCALENDAR')
    expect(ics).not.toMatch(/[^\r]\n/)
  })

  it('starts at full resin, in UTC, with an alarm ahead of it', () => {
    expect(lines).toContain('DTSTART:20261222T204200Z')
    expect(lines).toContain('DTSTAMP:20261222T100005Z')
    expect(lines).toContain('TRIGGER:-PT15M')
  })

  it('escapes text values', () => {
    expect(lines).toContain('SUMMARY:Résine pleine\\, à 21:42')
    expect(lines).toContain('DESCRIPTION:Ligne 1\\nLigne 2\\; fin')
  })
})
