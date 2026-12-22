// The constellation sky on the profile page: C1 to C6 as stars on a slowly
// turning sphere, joined in order by a line that draws itself. Decoration on
// top of the constellation list, which stays the accessible content: the
// canvas is aria-hidden, a click on a star only points at its list item.

import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group,
  Line, LineBasicMaterial, PerspectiveCamera, Points, Raycaster, Scene, ShaderMaterial,
  SRGBColorSpace, Sprite, SpriteMaterial, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three'

/** color: a CSS hex colour for the star's glow, or '' for the element colour. */
export type SkyStar = { iconUrl: string | null; color: string }

export type SkyOptions = {
  canvas: HTMLCanvasElement
  /** Seeds the star layout, so each character keeps its own shape. */
  seed: string
  stars: SkyStar[]
  elementColor: string
  onPick: (index: number) => void
  onHover: (index: number | null) => void
}

export type SkyHandle = { setActive: (index: number | null) => void; dispose: () => void }

const RADIUS = 2.2
const FOV = 38

/** Small deterministic PRNG (mulberry32) from a string seed. */
function rng(seed: string) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Six points on the front of the sphere, walking left to right so the C1-C6
 * line reads as a path, with a seeded wobble so no two characters match.
 */
function layout(seed: string, n: number): Vector3[] {
  const r = rng(seed)
  // Even steps on screen (asin of a linear x), not on the sphere: near the
  // edges equal angles would squeeze the last stars together.
  const lats: number[] = []
  const lons: number[] = []
  for (let i = 0; i < n; i++) {
    const x = -0.8 + (1.6 * i) / (n - 1) + (r() - 0.5) * 0.08
    lons.push(Math.asin(Math.max(-0.95, Math.min(0.95, x))))
    lats.push((r() - 0.5) * 0.7 + (i % 2 ? 0.16 : -0.16))
  }
  // Centre the figure vertically in the frame.
  const mid = (Math.max(...lats) + Math.min(...lats)) / 2
  return lats.map((lat, i) => {
    const la = lat - mid, lo = lons[i]
    return new Vector3(Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)).multiplyScalar(RADIUS)
  })
}

/** Soft round glow, used for the star halos. */
function glowTexture(): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.18, 'rgba(255,255,255,.75)')
  grad.addColorStop(0.45, 'rgba(255,255,255,.18)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return new CanvasTexture(c)
}

/** "C1".."C6" label, drawn once per star. */
function labelTexture(text: string): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128; c.height = 64
  const g = c.getContext('2d')!
  g.font = '900 40px Nunito, system-ui, sans-serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.lineWidth = 8; g.strokeStyle = 'rgba(10,8,16,.85)'
  g.strokeText(text, 64, 34)
  g.fillStyle = '#fff'
  g.fillText(text, 64, 34)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

export async function createSky(o: SkyOptions): Promise<SkyHandle> {
  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = SRGBColorSpace
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 2, 0.1, 40)
  camera.position.set(0, 0, 7.4)

  const disposables: { dispose: () => void }[] = [renderer]
  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x }
  const el = new Color(o.elementColor)

  // Far background: a shell of faint stars that turns with the sky.
  const sky = new Group()
  scene.add(sky)
  const r = rng(o.seed + ':bg')
  const N = 700
  const pos = new Float32Array(N * 3)
  const size = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const u = r() * 2 - 1, a = r() * Math.PI * 2, d = 6 + r() * 6
    const s = Math.sqrt(1 - u * u)
    pos.set([Math.cos(a) * s * d, u * d, Math.sin(a) * s * d], i * 3)
    size[i] = 0.4 + r() * r() * 2.2
  }
  const bgGeo = track(new BufferGeometry())
  bgGeo.setAttribute('position', new BufferAttribute(pos, 3))
  bgGeo.setAttribute('aSize', new BufferAttribute(size, 1))
  const time = { value: 0 }
  const bg = new Points(bgGeo, track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: time, uEl: { value: el }, uScale: { value: renderer.getPixelRatio() } },
    vertexShader: /* glsl */ `
      attribute float aSize; uniform float uTime; uniform float uScale;
      varying float vTw; varying float vS;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vTw = 0.55 + 0.45 * sin(uTime * (0.6 + aSize) + position.x * 3.1 + position.y * 1.7);
        vS = aSize;
        gl_PointSize = aSize * uScale * (9.0 / -mv.z) * 2.0;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uEl; varying float vTw; varying float vS;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vTw * 0.75;
        vec3 col = mix(vec3(0.85, 0.88, 1.0), uEl, clamp(vS * 0.25, 0.0, 0.6));
        gl_FragColor = vec4(col * a, a);
      }`,
  })))
  sky.add(bg)

  // The constellation itself.
  const pts = layout(o.seed, o.stars.length)
  const glowTex = track(glowTexture())
  const loader = new TextureLoader()
  loader.setCrossOrigin('anonymous')
  const icons = await Promise.all(o.stars.map((s) =>
    s.iconUrl ? loader.loadAsync(s.iconUrl).then((t) => { t.colorSpace = SRGBColorSpace; return track(t) }).catch(() => null) : Promise.resolve(null)))

  type Star = { halo: Sprite; core: Sprite; label: Sprite; color: Color; pulse: number; lit: number }
  const stars: Star[] = []
  o.stars.forEach((s, i) => {
    const color = s.color ? new Color(s.color) : el.clone().lerp(new Color('#ffffff'), 0.25)
    const halo = new Sprite(track(new SpriteMaterial({ map: glowTex, color, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })))
    halo.position.copy(pts[i])
    halo.scale.setScalar(1.3)
    const icon: Texture | null = icons[i]
    const core = new Sprite(track(new SpriteMaterial({
      map: icon ?? glowTex, color: icon ? new Color('#ffffff') : color, depthWrite: false, transparent: true, opacity: 0,
    })))
    core.position.copy(pts[i])
    core.scale.setScalar(icon ? 0.5 : 0.32)
    core.userData.index = i
    const label = new Sprite(track(new SpriteMaterial({ map: track(labelTexture(`C${i + 1}`)), depthWrite: false, transparent: true, opacity: 0 })))
    label.position.copy(pts[i]).add(new Vector3(0, -0.42, 0))
    label.scale.set(0.5, 0.25, 1)
    sky.add(halo, core, label)
    stars.push({ halo, core, label, color, pulse: 0, lit: 0 })
  })

  // C1 to C6 line, drawn progressively; sampled along a gentle arc on the sphere.
  const SEG = 24
  const linePts: Vector3[] = []
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < SEG; k++) {
      const p = pts[i].clone().lerp(pts[i + 1], k / SEG)
      linePts.push(p.setLength(RADIUS * (1 + 0.03 * Math.sin((Math.PI * k) / SEG))))
    }
  }
  linePts.push(pts[pts.length - 1].clone())
  const lineGeo = track(new BufferGeometry().setFromPoints(linePts))
  lineGeo.setDrawRange(0, 0)
  const lineMat = track(new LineBasicMaterial({ color: el.clone().lerp(new Color('#ffffff'), 0.45), transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }))
  sky.add(new Line(lineGeo, lineMat))

  // Sizing.
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = o.canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Keep the whole constellation in view on narrow screens.
    // Narrow frame: back off so the six stars fit. Wide frame: come closer so the figure fills it.
    const aspect = w / h
    camera.position.z = aspect < 1.4 ? 7.4 * (1.4 / aspect) ** 0.75 : Math.max(6.3, 7.4 - (aspect - 1.4) * 0.6)
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(o.canvas)
  resize()

  // Pointer: hover picks a star, drag turns the sky (with inertia), click selects.
  const ray = new Raycaster()
  const ndc = new Vector2()
  let hover: number | null = null
  let active: number | null = null
  let drag: { x: number; y: number; moved: boolean } | null = null
  const spin = new Vector2() // user offset (yaw, pitch)
  const spinVel = new Vector2()
  const pick = (e: PointerEvent): number | null => {
    const b = o.canvas.getBoundingClientRect()
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(stars.map((s) => s.core), false)[0]
    return hit ? (hit.object.userData.index as number) : null
  }
  const setHover = (i: number | null) => {
    if (i === hover) return
    hover = i
    o.canvas.style.cursor = i === null ? (drag ? 'grabbing' : 'grab') : 'pointer'
    o.onHover(i)
  }
  const onDown = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY, moved: false }
    o.canvas.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true
      drag.x = e.clientX; drag.y = e.clientY
      const k = 0.006
      spin.x += dx * k; spin.y += dy * k
      spinVel.set(dx * k * 60, dy * k * 60)
      spin.y = Math.max(-0.6, Math.min(0.6, spin.y))
    }
    if (e.pointerType !== 'touch') setHover(pick(e))
  }
  const onUp = (e: PointerEvent) => {
    const wasDrag = drag?.moved
    drag = null
    if (!wasDrag) { const i = pick(e); if (i !== null) o.onPick(i) }
    if (e.pointerType !== 'touch') setHover(pick(e))
  }
  const onLeave = () => { if (!drag) setHover(null) }
  o.canvas.style.cursor = 'grab'
  o.canvas.addEventListener('pointerdown', onDown)
  o.canvas.addEventListener('pointermove', onMove)
  o.canvas.addEventListener('pointerup', onUp)
  o.canvas.addEventListener('pointercancel', () => { drag = null })
  o.canvas.addEventListener('pointerleave', onLeave)

  // Loop: runs only while on screen and the tab is visible.
  let visible = true, raf = 0, last = performance.now(), born = -1
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop() })
  io.observe(o.canvas)
  const onVis = () => { if (!document.hidden) loop() }
  document.addEventListener('visibilitychange', onVis)

  function step(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time.value += dt
    if (born < 0) born = now
    const age = (now - born) / 1000

    // Slow sway (not a full turn, so the shape stays readable) plus the user's spin.
    if (!drag) {
      spin.addScaledVector(spinVel, dt)
      spinVel.multiplyScalar(Math.exp(-dt * 3.2))
      // Pitch eases back to level.
      spin.y += (0 - spin.y) * Math.min(1, dt * 1.5)
    }
    sky.rotation.y = Math.sin(time.value * 0.12) * 0.38 + spin.x
    sky.rotation.x = Math.sin(time.value * 0.09) * 0.08 + spin.y

    // Entrance: stars light up one after another, the line follows them.
    const draw = Math.max(0, Math.min(1, (age - 0.25) / 2.2))
    lineGeo.setDrawRange(0, Math.floor(draw * linePts.length))
    stars.forEach((s, i) => {
      const on = Math.max(0, Math.min(1, (age - 0.15 - i * 0.37) / 0.45))
      const focus = i === hover || i === active ? 1 : 0
      s.lit += (focus - s.lit) * Math.min(1, dt * 8)
      s.pulse = 0.5 + 0.5 * Math.sin(time.value * 1.6 + i * 1.3)
      ;(s.core.material as SpriteMaterial).opacity = on
      ;(s.label.material as SpriteMaterial).opacity = on * (0.55 + 0.45 * s.lit)
      ;(s.halo.material as SpriteMaterial).opacity = on * (0.45 + 0.15 * s.pulse + 0.4 * s.lit)
      const pop = on < 1 ? 0.6 + 0.4 * on + Math.sin(on * Math.PI) * 0.25 : 1
      s.halo.scale.setScalar((1.25 + 0.15 * s.pulse + 0.55 * s.lit) * pop)
      const base = s.core.material.map === glowTex ? 0.32 : 0.5
      s.core.scale.setScalar(base * (1 + 0.22 * s.lit) * pop)
    })
    lineMat.opacity = 0.4 + 0.2 * Math.sin(time.value * 0.8) ** 2

    renderer.render(scene, camera)
  }
  function loop() {
    cancelAnimationFrame(raf)
    if (!visible || document.hidden) return
    raf = requestAnimationFrame((now) => { step(now); loop() })
  }
  step(performance.now())
  loop()

  return {
    setActive(i) { active = i },
    dispose() {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      o.canvas.removeEventListener('pointerdown', onDown)
      o.canvas.removeEventListener('pointermove', onMove)
      o.canvas.removeEventListener('pointerup', onUp)
      o.canvas.removeEventListener('pointerleave', onLeave)
      for (const d of disposables) d.dispose()
      renderer.forceContextLoss()
    },
  }
}
