/** WebGL 2 is there and the user has not asked for less motion: the 3D extras can run. */
export function canUse3D(): boolean {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}
