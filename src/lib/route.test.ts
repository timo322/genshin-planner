import { describe, expect, it } from 'vitest'
import { parseRoute, profilePath } from './route'

describe('parseRoute', () => {
  it('reads a character key, Traveler depot included', () => {
    expect(parseRoute('/perso/10000073')).toEqual({ name: 'profile', key: '10000073' })
    expect(parseRoute('/perso/10000005-506/')).toEqual({ name: 'profile', key: '10000005-506' })
  })
  it('reads the roster page', () => {
    expect(parseRoute('/persos')).toEqual({ name: 'roster' })
    expect(parseRoute('/persos/')).toEqual({ name: 'roster' })
  })
  it('falls back to Today for anything else', () => {
    expect(parseRoute('/')).toEqual({ name: 'today' })
    expect(parseRoute('/perso/abc')).toEqual({ name: 'today' })
    expect(parseRoute('/perso/1/2')).toEqual({ name: 'today' })
  })
  it('round-trips with profilePath', () => {
    expect(parseRoute(profilePath('10000007-704'))).toEqual({ name: 'profile', key: '10000007-704' })
  })
})
