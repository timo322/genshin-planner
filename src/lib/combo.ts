// Parses a written combo into steps, e.g.
// "yae compétence x3 > odette compétence1 + compétence2 > mitya compétence chargée + attaque chargée x5 + ultime"
// Segments are split by ">" (or "→", ";", new lines); each starts with a
// character name, then actions joined by "+" or ",". "x3" / "3x" repeat.
import type { ActionId } from './kit'

/** `rot`: rotation index (0-based) the step belongs to. */
export type ComboStep = { key: string; action: ActionId; rot?: number }
export type ComboCandidate = { key: string; names: string[]; actions: Set<ActionId>; words?: Record<string, ActionId>; chain: number; team: boolean }
export type ComboResult = {
  /** Number of written rotations (lines). */
  rotations: number
  steps: ComboStep[]; errors: { text: string; kind: 'name' | 'action' }[] }

export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, ' ').replace(/\s+/g, ' ').trim()

// Lowercase, accent-free words for each generic action.
const WORDS: [string, ActionId][] = [
  ['competence chargee', 'Ehold'], ['competence charge', 'Ehold'], ['competence maintenue', 'Ehold'], ['competence longue', 'Ehold'], ['e maintenu', 'Ehold'],
  ['e long', 'Ehold'], ['hold e', 'Ehold'], ['he', 'Ehold'], ['ehold', 'Ehold'], ['e hold', 'Ehold'], ['held skill', 'Ehold'], ['hold skill', 'Ehold'], ['e hold', 'Ehold'], ['charged skill', 'Ehold'],
  ['competence courte', 'E'], ['competence', 'E'], ['comp', 'E'], ['skill', 'E'], ['tap e', 'E'], ['e', 'E'],
  ['dechainement', 'Q'], ['ultime', 'Q'], ['ult', 'Q'], ['burst', 'Q'], ['q', 'Q'],
  ['attaque chargee', 'CA'], ['attaque charge', 'CA'], ['charged attack', 'CA'], ['tir vise', 'CA'], ['aimed shot', 'CA'], ['chargee', 'CA'], ['ca', 'CA'], ['c', 'CA'],
  ['attaque plongeante', 'P'], ['plongee', 'P'], ['plunge', 'P'],
  ['attaque normale', 'N+'], ['attaque', 'N+'], ['normal attack', 'N+'], ['normale', 'N+'], ['na', 'N+'], ['aa', 'N+'], ['n', 'N+'],
]

/** "competence1", "competence 2", "e2" -> ["competence", 2]. */
const numbered = (s: string): [string, number] | null => {
  const m = /^(.*?)\s*([1-9])$/.exec(s)
  return m && m[1] ? [m[1], Number(m[2])] : null
}

function actionOf(raw: string, c: ComboCandidate): ActionId[] | null {
  let text = norm(raw)
  let times = 1
  const rep = /^(?:(\d+)\s*x\s+|x\s*(\d+)\s+)(.+)$/.exec(text) ?? null
  const repEnd = /^(.+?)\s*(?:x\s*(\d+)|(\d+)\s*x|\*\s*(\d+))$/.exec(text)
  if (rep) { times = Number(rep[1] ?? rep[2]); text = rep[3] } else if (repEnd) { times = Number(repEnd[2] ?? repEnd[3] ?? repEnd[4]); text = repEnd[1] }
  times = Math.max(1, Math.min(30, times))
  const one = resolveAction(text, c)
  return one && Array(times).fill(one).flat()
}

function resolveAction(text: string, c: ComboCandidate): ActionId[] | null {
  if (c.words?.[text]) return [c.words[text]]
  // "N3": the chain up to the 3rd hit.
  const chain = /^n\s*([1-9])$/.exec(text)
  if (chain) return Array.from({ length: Number(chain[1]) }, (_, i) => `N${i + 1}`)
  for (const [w, id] of WORDS) if (text === w) return [id]
  const num = numbered(text)
  if (num) {
    for (const [w, id] of WORDS) {
      if (num[0] !== w) continue
      const special = `${id}${num[1]}`
      if (c.actions.has(special)) return [special]
      return [id]
    }
  }
  return null
}

/** Character named at the start of a chunk, and the rest of the chunk. */
function nameOf(chunk: string, cands: ComboCandidate[]): { c: ComboCandidate; rest: string } | null {
  const words = norm(chunk).split(' ')
  for (let n = Math.min(4, words.length); n >= 1; n--) {
    const head = words.slice(0, n).join(' ')
    const hits = cands.filter((c) => c.names.some((name) => name === head || (head.length >= 3 && name.split(' ').includes(head))))
    if (hits.length) {
      const pick = hits.find((c) => c.team) ?? hits[0]
      return { c: pick, rest: words.slice(n).join(' ') }
    }
  }
  return null
}

/** Each non-empty line is one rotation; steps carry their line as `rot`. */
export function parseCombo(text: string, cands: ComboCandidate[]): ComboResult {
  const steps: ComboStep[] = []
  const errors: ComboResult['errors'] = []
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  lines.forEach((line, rot) => {
  const segments = line.split(/>|→|;/).map((s) => s.trim()).filter(Boolean)
  let current: ComboCandidate | null = null
  for (const seg of segments) {
    const chunks = seg.split(/\+|,/).map((s) => s.trim()).filter(Boolean)
    if (!chunks.length) continue
    const named = nameOf(chunks[0], cands)
    if (named) { current = named.c; chunks[0] = named.rest }
    else if (!current) { errors.push({ text: chunks[0], kind: 'name' }); continue }
    const c: ComboCandidate = current
    let n = 0
    for (const chunk of chunks) {
      if (!chunk) continue
      const ids = actionOf(chunk, c)
      if (!ids) { errors.push({ text: chunk, kind: 'action' }); continue }
      for (const id of ids) {
        if (id === 'N+') {
          n = (n % Math.max(1, c.chain)) + 1
          steps.push({ key: c.key, action: `N${n}`, rot })
        } else {
          if (!/^N\d$/.test(id)) n = 0
          steps.push({ key: c.key, action: id, rot })
        }
      }
    }
  }
  })
  return { steps, errors, rotations: lines.length }
}
