// Every hand-coded kit, by character key. Characters without one use their
// talents' damage rows (genericActions) and no passive or constellation.
import type { Kit } from '../kit'
import { KITS as EXAMPLE } from './combo-example'

export const KITS: Record<string, Kit> = { ...EXAMPLE }
