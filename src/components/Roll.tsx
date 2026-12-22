import { useState } from 'react'

/**
 * A number that rolls to its new value like an odometer: up when it grows,
 * down when it shrinks. Static on first render.
 */
export function Roll({ value }: { value: number }) {
  const [state, setState] = useState({ cur: value, prev: null as number | null, dir: 1 })
  if (state.cur !== value) {
    setState({ cur: value, prev: state.cur, dir: value > state.cur ? 1 : -1 })
  }
  const rolling = state.prev !== null

  return (
    <span className="roll" style={{ '--dir': state.dir } as React.CSSProperties}>
      {rolling && (
        <span key={`out-${state.prev}-${state.cur}`} className="roll__out" aria-hidden="true"
          onAnimationEnd={() => setState((s) => ({ ...s, prev: null }))}>
          {state.prev}
        </span>
      )}
      <span key={`in-${state.cur}`} className={rolling ? 'roll__in' : undefined}>{state.cur}</span>
    </span>
  )
}
