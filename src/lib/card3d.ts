// WebGL collector card (Three.js), loaded on the profile page only. The DOM
// card (RarityCard) stays underneath as the accessible, no-WebGL and
// reduced-motion version; this draws the same design with real depth:
//   metal body with thickness (rarity colour) > element background with rays
//   > splash art floating in front of it (parallax) > frame, badges and name
//   > holographic foil. Element particles drift around and through the card.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Group, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Points, Scene, ShaderMaterial,
  SRGBColorSpace, Texture, TextureLoader, Vector2, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Element } from './gameData'

export type Card3DOptions = {
  canvas: HTMLCanvasElement
  /** Element colour as CSS (the --el token of the page). */
  elementColor: string
  element: Element
  rarity: 4 | 5
  splashUrl: string
  name: string
  title?: string
  elementLabel: string
  /** Canvas margin around the card, as a share of the card's width and height. */
  margin: { x: number; y: number }
}

// Card size in scene units (2:3, like the DOM card).
const W = 2, H = 3, T = 0.06, R = 0.13
const BORDER = 0.075
const Z = { bg: T / 2 + 0.002, splash: T / 2 + 0.2, frame: T / 2 + 0.24, foil: T / 2 + 0.25 }
const FOV = 22
const MAX_TILT = { x: 0.24, y: 0.3 }

const METAL = {
  4: { m1: '#c9a8ff', m2: '#6e4fc9', m3: '#f1e8ff' },
  5: { m1: '#f3cf7a', m2: '#a8692a', m3: '#fff4d2' },
} as const

/** Signed distance to a rounded rectangle (GLSL), shared by the masked layers. */
const SDF = /* glsl */ `
  float roundRect(vec2 p, vec2 halfSize, float r) {
    vec2 q = abs(p) - halfSize + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }`

const VERT_LOCAL = /* glsl */ `
  varying vec2 vPos;
  varying vec2 vUv;
  void main() {
    vPos = position.xy;
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`

export async function createCard3D(o: Card3DOptions): Promise<{ dispose: () => void }> {
  const renderer = new WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = SRGBColorSpace
  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = env

  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50)
  const visibleH = H * (1 + 2 * o.margin.y)
  camera.position.z = visibleH / (2 * Math.tan((FOV * Math.PI) / 360))

  const metal = METAL[o.rarity]
  const el = new Color(o.elementColor)
  const card = new Group()
  scene.add(card)
  const disposables: { dispose: () => void }[] = [renderer, pmrem, env]
  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x }

  // Body: rounded slab whose edges catch the room light when the card tilts.
  const body = new Mesh(
    track(new RoundedBoxGeometry(W, H, T, 6, R)),
    track(new MeshStandardMaterial({ color: metal.m1, metalness: 1, roughness: 0.28, envMapIntensity: 1.2 })),
  )
  card.add(body)

  const inner = new Vector2(W / 2 - BORDER, H / 2 - BORDER)
  const time = { value: 0 }
  const tilt = { value: new Vector2() }

  // Background: element glow with slowly turning rays, like the DOM card.
  const bg = new Mesh(track(new PlaneGeometry(W, H)), track(new ShaderMaterial({
    uniforms: { uEl: { value: el }, uTime: time, uInner: { value: inner } },
    vertexShader: VERT_LOCAL,
    fragmentShader: /* glsl */ `
      uniform vec3 uEl; uniform float uTime; uniform vec2 uInner;
      varying vec2 vPos;
      ${SDF}
      void main() {
        if (roundRect(vPos, uInner, 0.09) > 0.0) discard;
        vec2 c = vPos - vec2(0.0, 0.36);
        float d = length(c);
        vec3 dark = vec3(0.055, 0.043, 0.075);
        vec3 col = mix(mix(uEl, vec3(0.1, 0.08, 0.14), 0.38), mix(uEl, vec3(0.07, 0.06, 0.09), 0.82), smoothstep(0.0, 1.1, d));
        col = mix(col, dark, smoothstep(1.0, 2.0, d));
        float a = atan(c.y, c.x) + uTime * 0.04;
        float ray = smoothstep(0.5, 0.0, abs(fract(a * 20.0 / 6.2831) - 0.5) - 0.17);
        col += uEl * 0.09 * ray * (1.0 - smoothstep(0.2, 2.2, d));
        gl_FragColor = vec4(col, 1.0);
      }`,
  })))
  bg.position.z = Z.bg
  card.add(bg)

  // Splash art: floats in front of the background, clipped to the frame.
  const loader = new TextureLoader()
  loader.setCrossOrigin('anonymous')
  let splashTex: Texture
  try {
    splashTex = track(await loader.loadAsync(o.splashUrl))
  } catch (e) {
    for (const d of disposables) d.dispose()
    throw e
  }
  splashTex.colorSpace = SRGBColorSpace
  splashTex.anisotropy = renderer.capabilities.getMaxAnisotropy()
  const imgH = H * 1.24
  const reveal = { value: 0 }
  const splash = new Mesh(track(new PlaneGeometry(W, H)), track(new ShaderMaterial({
    transparent: true,
    uniforms: {
      uMap: { value: splashTex }, uInner: { value: inner }, uReveal: reveal,
      // Same framing as the DOM card: 124% of the card height, centred, top at -6%.
      uImg: { value: new Vector2(imgH * 2, imgH) }, uTop: { value: H / 2 + 0.06 * H },
    },
    vertexShader: VERT_LOCAL,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform vec2 uInner; uniform vec2 uImg; uniform float uTop; uniform float uReveal;
      varying vec2 vPos;
      ${SDF}
      void main() {
        if (roundRect(vPos, uInner, 0.09) > 0.0) discard;
        float zoom = mix(1.06, 1.0, uReveal);
        vec2 p = vPos / zoom;
        vec2 uv = vec2((p.x + uImg.x * 0.5) / uImg.x, (p.y - (uTop - uImg.y)) / uImg.y);
        vec4 c = texture2D(uMap, uv);
        gl_FragColor = vec4(c.rgb, c.a * uReveal);
      }`,
  })))
  splash.position.z = Z.splash
  card.add(splash)

  // Frame, badges and name plate: one canvas texture.
  await document.fonts.load('900 80px Nunito').catch(() => {})
  const frameTex = track(frameTexture(o, metal))
  const frame = new Mesh(track(new PlaneGeometry(W, H)), track(new ShaderMaterial({
    transparent: true,
    uniforms: { uMap: { value: frameTex } },
    vertexShader: VERT_LOCAL,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; varying vec2 vUv;
      void main() { gl_FragColor = texture2D(uMap, vUv); }`,
  })))
  frame.position.z = Z.frame
  card.add(frame)

  // Holographic foil: bands that slide with the viewing angle; gold sweep for 5 stars.
  const foil = new Mesh(track(new PlaneGeometry(W, H)), track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: {
      uTime: time, uTilt: tilt, uHalf: { value: new Vector2(W / 2, H / 2) },
      uTint: { value: new Color(metal.m1) }, uSweep: { value: o.rarity === 5 ? 1 : 0 },
    },
    vertexShader: VERT_LOCAL,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec2 uTilt; uniform vec2 uHalf; uniform vec3 uTint; uniform float uSweep;
      varying vec2 vPos;
      ${SDF}
      vec3 hue(float h) { return clamp(abs(fract(h + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
      void main() {
        if (roundRect(vPos, uHalf, 0.13) > 0.0) discard;
        float k = (vPos.x + vPos.y * 0.6) * 1.4 + uTilt.y * 3.0 - uTilt.x * 2.0;
        vec3 holo = hue(k * 0.35) * smoothstep(0.55, 1.0, sin(k * 6.0) * 0.5 + 0.5);
        float strength = 0.05 + length(uTilt) * 0.35;
        vec3 col = mix(holo, uTint, 0.45) * strength;
        float s = fract(uTime * 0.12) * 5.0 - 1.5;
        float band = exp(-pow((vPos.x * 0.8 + vPos.y * 0.45) - s, 2.0) * 18.0);
        col += uTint * band * 0.35 * uSweep;
        gl_FragColor = vec4(col, 1.0);
      }`,
  })))
  foil.position.z = Z.foil
  card.add(foil)

  // Back: shown when the card turns far enough.
  const back = new Mesh(track(new PlaneGeometry(W - 0.02, H - 0.02)),
    track(new ShaderMaterial({
      uniforms: { uMap: { value: track(backTexture(o, metal)) } },
      vertexShader: VERT_LOCAL,
      fragmentShader: /* glsl */ `uniform sampler2D uMap; varying vec2 vUv; void main() { gl_FragColor = texture2D(uMap, vUv); }`,
    })))
  back.rotation.y = Math.PI
  back.position.z = -T / 2 - 0.002
  card.add(back)

  const particles = elementParticles(o.element, el, time)
  disposables.push(particles.geometry, particles.material as ShaderMaterial)
  scene.add(particles)

  // Sizing, pointer tilt, idle float, entrance; the loop only runs when visible.
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = o.canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(o.canvas)
  resize()

  // Pointer tilt only while the pointer is over the card itself (the canvas
  // minus its margin); leaving it sends the card back to rest on a spring.
  const target = new Vector2()
  const vel = new Vector2()
  let hovering = false
  let restSince = 0
  const leave = () => { if (hovering) { hovering = false; restSince = performance.now() } target.set(0, 0) }
  const onPointer = (e: PointerEvent) => {
    const r = o.canvas.getBoundingClientRect()
    const nx = (((e.clientX - r.left) / r.width) * 2 - 1) * (1 + 2 * o.margin.x)
    const ny = (((e.clientY - r.top) / r.height) * 2 - 1) * (1 + 2 * o.margin.y)
    if (Math.abs(nx) > 1 || Math.abs(ny) > 1 || e.pointerType === 'touch') return leave()
    hovering = true
    target.set(ny * MAX_TILT.x, nx * MAX_TILT.y)
  }
  const onDocLeave = () => leave()
  addEventListener('pointermove', onPointer, { passive: true })
  document.documentElement.addEventListener('pointerleave', onDocLeave)
  addEventListener('blur', onDocLeave)

  let visible = true, raf = 0, last = performance.now(), born = -1
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop() })
  io.observe(o.canvas)
  const onVis = () => { if (!document.hidden) loop() }
  document.addEventListener('visibilitychange', onVis)

  function frameStep(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time.value += dt
    if (born < 0) born = now
    const age = (now - born) / 1000
    const ease = 1 - Math.pow(1 - Math.min(1, age / 1.1), 3)
    reveal.value = Math.min(1, age / 0.9)
    // Entrance: the card turns in from the side, like a card being dealt.
    const enter = (1 - ease) * -0.45
    // At rest the card floats; the float fades back in once the return has settled.
    const float = hovering ? 0 : Math.min(1, Math.max(0, (now - restSince - 600) / 1400))
    const tx = hovering ? target.x : Math.sin(time.value * 0.6) * 0.05 * float
    const ty = (hovering ? target.y : Math.sin(time.value * 0.45) * 0.14 * float) + enter
    // Damped spring (ratio ~0.55): quick to follow, a small overshoot on release.
    const k = age < 1.2 ? 110 : 70, c = age < 1.2 ? 16 : 9.5
    vel.x += ((tx - card.rotation.x) * k - vel.x * c) * dt
    vel.y += ((ty - card.rotation.y) * k - vel.y * c) * dt
    card.rotation.x += vel.x * dt
    card.rotation.y += vel.y * dt
    card.position.y = Math.sin(time.value * 0.9) * 0.03
    card.scale.setScalar(0.92 + 0.08 * ease)
    tilt.value.set(card.rotation.x, card.rotation.y)
    renderer.render(scene, camera)
  }
  function loop() {
    cancelAnimationFrame(raf)
    if (!visible || document.hidden) return
    raf = requestAnimationFrame((now) => { frameStep(now); loop() })
  }
  frameStep(performance.now())
  loop()

  return {
    dispose() {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onDocLeave)
      removeEventListener('blur', onDocLeave)
      document.removeEventListener('visibilitychange', onVis)
      for (const d of disposables) d.dispose()
      renderer.forceContextLoss()
    },
  }
}

/** Frame, corners, element badge, stars and name plate drawn at 512 px per unit. */
function frameTexture(o: Card3DOptions, metal: { m1: string; m2: string; m3: string }): Texture {
  const S = 512, cw = W * S, ch = H * S
  const cv = document.createElement('canvas')
  cv.width = cw; cv.height = ch
  const g = cv.getContext('2d')!
  const b = BORDER * S
  const rr = (x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath(); g.roundRect(x, y, w, h, r)
  }
  // Metal border (outer ring minus inner window).
  const grad = g.createLinearGradient(0, 0, cw, ch)
  grad.addColorStop(0, metal.m3); grad.addColorStop(0.22, metal.m1); grad.addColorStop(0.5, metal.m2)
  grad.addColorStop(0.78, metal.m1); grad.addColorStop(1, metal.m3)
  g.fillStyle = grad
  rr(0, 0, cw, ch, R * S); g.fill()
  g.globalCompositeOperation = 'destination-out'
  rr(b, b, cw - 2 * b, ch - 2 * b, 0.09 * S); g.fill()
  g.globalCompositeOperation = 'source-over'
  // Inner bevel lines.
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.45)'
  rr(b + 2, b + 2, cw - 2 * b - 4, ch - 2 * b - 4, 0.085 * S); g.stroke()
  g.lineWidth = 2; g.strokeStyle = metal.m3; g.globalAlpha = 0.55
  rr(b + 10, b + 10, cw - 2 * b - 20, ch - 2 * b - 20, 0.07 * S); g.stroke()
  g.globalAlpha = 1

  // Corner ornaments (same drawing as the DOM card's SVG, 48 px viewBox).
  const corner = (x: number, y: number, sx: number, sy: number) => {
    g.save(); g.translate(x, y); g.scale(sx * 2.4, sy * 2.4)
    g.strokeStyle = metal.m1; g.lineWidth = 1.8; g.shadowColor = metal.m1; g.shadowBlur = 6
    g.stroke(new Path2D('M3 30V9a6 6 0 0 1 6-6h21'))
    if (o.rarity === 5) {
      g.lineWidth = 1; g.globalAlpha = 0.7
      g.stroke(new Path2D('M9 26V13a4 4 0 0 1 4-4h13')); g.stroke(new Path2D('M3 38v4M38 3h4'))
      g.globalAlpha = 1
    }
    g.shadowBlur = 0; g.fillStyle = metal.m3
    g.fill(new Path2D('M34 0.5l2.5 2.5-2.5 2.5-2.5-2.5zM3 31.5l2.5 2.5-2.5 2.5-2.5-2.5z'))
    g.restore()
  }
  const ci = b + 14
  corner(ci, ci, 1, 1); corner(cw - ci, ci, -1, 1); corner(ci, ch - ci, 1, -1); corner(cw - ci, ch - ci, -1, -1)

  // Element badge, top left.
  g.font = '800 40px Nunito, sans-serif'
  const label = o.elementLabel
  const lw = g.measureText(label).width
  const bx = b + 52, by = b + 50, bh = 62
  g.fillStyle = 'rgba(10,8,14,.6)'; rr(bx, by, lw + 92, bh, bh / 2); g.fill()
  g.save(); g.translate(bx + 36, by + bh / 2); g.rotate(Math.PI / 4)
  g.fillStyle = o.elementColor; g.shadowColor = o.elementColor; g.shadowBlur = 14
  g.fillRect(-11, -11, 22, 22); g.restore()
  g.fillStyle = '#f4f1f8'; g.textBaseline = 'middle'; g.fillText(label, bx + 64, by + bh / 2 + 2)

  // Stars, top right.
  g.font = '900 44px Nunito, sans-serif'; g.textAlign = 'right'
  g.fillStyle = metal.m1; g.shadowColor = metal.m1; g.shadowBlur = 12
  g.fillText('★'.repeat(o.rarity), cw - b - 56, by + bh / 2 + 2)
  g.shadowBlur = 0

  // Name plate: dark fade, rule with a diamond, name and title.
  const plateTop = ch - b - 0.92 * S
  const fade = g.createLinearGradient(0, plateTop, 0, ch - b)
  fade.addColorStop(0, 'rgba(10,8,14,0)'); fade.addColorStop(0.45, 'rgba(10,8,14,.8)'); fade.addColorStop(1, 'rgba(10,8,14,.95)')
  g.save(); rr(b, b, cw - 2 * b, ch - 2 * b, 0.09 * S); g.clip()
  g.fillStyle = fade; g.fillRect(b, plateTop, cw - 2 * b, ch - plateTop)
  g.restore()
  const ruleY = ch - b - (o.title ? 0.5 : 0.4) * S
  const rule = g.createLinearGradient(cw * 0.15, 0, cw * 0.85, 0)
  rule.addColorStop(0, 'transparent'); rule.addColorStop(0.5, metal.m1); rule.addColorStop(1, 'transparent')
  g.fillStyle = rule; g.fillRect(cw * 0.15, ruleY, cw * 0.7, 3)
  g.save(); g.translate(cw / 2, ruleY + 1.5); g.rotate(Math.PI / 4)
  g.fillStyle = metal.m3; g.shadowColor = metal.m1; g.shadowBlur = 12; g.fillRect(-9, -9, 18, 18); g.restore()
  g.textAlign = 'center'; g.fillStyle = '#f4f1f8'
  let size = 92
  do { g.font = `900 ${size}px Nunito, sans-serif`; size -= 4 } while (g.measureText(o.name).width > cw - 2 * b - 80 && size > 40)
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18
  g.fillText(o.name, cw / 2, ruleY + 0.17 * S)
  if (o.title) {
    g.font = 'italic 600 40px Nunito, sans-serif'; g.fillStyle = '#c9c1d6'
    g.fillText(o.title, cw / 2, ruleY + 0.32 * S)
  }
  const tex = new CanvasTexture(cv)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Card back: rarity metal, a starry field and an element emblem. Original design. */
function backTexture(o: Card3DOptions, metal: { m1: string; m2: string; m3: string }): Texture {
  const S = 256, cw = W * S, ch = H * S
  const cv = document.createElement('canvas')
  cv.width = cw; cv.height = ch
  const g = cv.getContext('2d')!
  const bgr = g.createRadialGradient(cw / 2, ch / 2, 20, cw / 2, ch / 2, ch * 0.7)
  bgr.addColorStop(0, '#2a2140'); bgr.addColorStop(1, '#0e0b13')
  g.fillStyle = bgr; g.fillRect(0, 0, cw, ch)
  // Deterministic starfield.
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 140; i++) {
    g.globalAlpha = 0.25 + rnd() * 0.6; g.fillStyle = metal.m3
    g.beginPath(); g.arc(rnd() * cw, rnd() * ch, rnd() * 1.8 + 0.4, 0, Math.PI * 2); g.fill()
  }
  g.globalAlpha = 1
  g.strokeStyle = metal.m1; g.lineWidth = 4
  g.beginPath(); g.roundRect(26, 26, cw - 52, ch - 52, 26); g.stroke()
  g.lineWidth = 1.5; g.globalAlpha = 0.6
  g.beginPath(); g.roundRect(40, 40, cw - 80, ch - 80, 18); g.stroke()
  g.globalAlpha = 1
  // Emblem: element diamond inside two rings.
  g.save(); g.translate(cw / 2, ch / 2)
  for (const [r, w] of [[110, 3], [90, 1.5]] as const) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke() }
  g.rotate(Math.PI / 4); g.fillStyle = o.elementColor; g.shadowColor = o.elementColor; g.shadowBlur = 30
  g.fillRect(-42, -42, 84, 84); g.restore()
  g.font = '900 44px Nunito, sans-serif'; g.textAlign = 'center'; g.fillStyle = metal.m3
  g.fillText('Teyvat', cw / 2, ch / 2 + 190)
  const tex = new CanvasTexture(cv)
  tex.colorSpace = SRGBColorSpace
  return tex
}

/** Per-element motion and sprite, all animated in the vertex shader. */
const MOTION: Record<Element, { count: number; shape: number; colors: string[]; size: number }> = {
  pyro: { count: 90, shape: 0, colors: ['#ffb347', '#ff6a3d', '#ffd27a'], size: 0.07 },
  hydro: { count: 70, shape: 1, colors: ['#7fd4ff', '#bfe9ff', '#4aa8ff'], size: 0.08 },
  anemo: { count: 80, shape: 2, colors: ['#8ff0d2', '#d4fff3', '#5fd6b8'], size: 0.09 },
  electro: { count: 70, shape: 3, colors: ['#d59bff', '#f1d9ff', '#a66bff'], size: 0.08 },
  dendro: { count: 60, shape: 4, colors: ['#a5e05a', '#d6f59a', '#6fbf3a'], size: 0.12 },
  cryo: { count: 80, shape: 5, colors: ['#c8f1ff', '#ffffff', '#9fdcff'], size: 0.09 },
  geo: { count: 50, shape: 6, colors: ['#ffd36b', '#ffe9a8', '#e0a83a'], size: 0.1 },
}

function elementParticles(element: Element, tint: Color, time: { value: number }): Points {
  const m = MOTION[element]
  const pos = new Float32Array(m.count * 3), seed = new Float32Array(m.count), col = new Float32Array(m.count * 3)
  let s = 11
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < m.count; i++) {
    pos.set([(rnd() * 2 - 1) * 1.45, (rnd() * 2 - 1) * 1.85, rnd() * 1.8 - 0.8], i * 3)
    seed[i] = rnd()
    const c = new Color(m.colors[i % m.colors.length]).lerp(tint, 0.15)
    col.set([c.r, c.g, c.b], i * 3)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(pos, 3))
  geo.setAttribute('aSeed', new BufferAttribute(seed, 1))
  geo.setAttribute('aColor', new BufferAttribute(col, 3))
  const mat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
    uniforms: { uTime: time, uShape: { value: m.shape }, uSize: { value: m.size * 900 } },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uShape; uniform float uSize;
      attribute float aSeed; attribute vec3 aColor;
      varying vec3 vColor; varying float vAlpha; varying float vSpin;
      void main() {
        vec3 p = position;
        float t = uTime * (0.6 + aSeed * 0.6) + aSeed * 40.0;
        float rise = 0.0;
        if (uShape == 0.0) { rise = mod(t * 0.35, 3.8); p.y = -1.9 + mod(p.y + 1.9 + rise, 3.8); p.x += sin(t * 2.0) * 0.06; }        // pyro: embers rise
        else if (uShape == 1.0 || uShape == 5.0 || uShape == 4.0) {                                                                    // hydro, cryo, dendro: fall
          float speed = uShape == 1.0 ? 0.45 : uShape == 5.0 ? 0.18 : 0.22;
          p.y = 1.9 - mod(1.9 - p.y + t * speed, 3.8);
          p.x += sin(t * (uShape == 4.0 ? 1.4 : 0.8)) * (uShape == 4.0 ? 0.18 : 0.08);
        }
        else if (uShape == 2.0) { float a = t * 0.5 + aSeed * 6.28; float r = 1.1 + aSeed * 0.6; p.x = cos(a) * r; p.z = sin(a) * r * 0.6 + 0.1; p.y += sin(t * 0.7) * 0.2; } // anemo: orbit
        else if (uShape == 3.0) { p.x += sin(t * 9.0) * 0.02; p.y += cos(t * 11.0) * 0.02; }                                       // electro: jitter
        else { float a = t * 0.25 + aSeed * 6.28; p.x = cos(a) * (1.2 + aSeed * 0.4); p.z = sin(a) * 0.7; p.y += sin(t) * 0.1; } // geo: slow orbit
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.6 + aSeed * 0.8) / -mv.z;
        vColor = aColor;
        float flicker = uShape == 3.0 ? step(0.45, fract(sin(floor(t * 6.0) * 43758.5 + aSeed * 91.0))) : 1.0;
        vAlpha = (0.55 + 0.45 * sin(t * 1.7)) * flicker;
        vSpin = t;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uShape;
      varying vec3 vColor; varying float vAlpha; varying float vSpin;
      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float c = cos(vSpin), s = sin(vSpin);
        vec2 q = mat2(c, -s, s, c) * p;
        float a;
        if (uShape == 0.0) a = smoothstep(1.0, 0.0, length(p)) * 1.2;                                   // ember
        else if (uShape == 1.0) { vec2 d = p; d.y += 0.35 * (1.0 - d.y); a = smoothstep(0.75, 0.55, length(d * vec2(1.0, 0.8))); } // droplet
        else if (uShape == 2.0) { float r = length(p); a = smoothstep(0.12, 0.0, abs(r - 0.6 - 0.15 * sin(atan(p.y, p.x) * 2.0 + vSpin))) * step(r, 0.95); } // wind curl
        else if (uShape == 3.0) a = smoothstep(0.16, 0.0, min(abs(p.x - p.y * 0.4), abs(p.y + p.x * 0.3))) * step(length(p), 0.9); // spark
        else if (uShape == 4.0) a = smoothstep(0.08, 0.0, length(q * vec2(1.0, 2.2)) - 0.55);           // leaf
        else if (uShape == 5.0) { float ang = atan(q.y, q.x); float arms = abs(cos(ang * 3.0)); a = smoothstep(0.1, 0.0, length(q) - 0.25 - 0.6 * pow(arms, 8.0)); } // flake
        else a = smoothstep(0.06, 0.0, abs(q.x) + abs(q.y) * 0.7 - 0.7);                                 // shard
        if (a < 0.01) discard;
        gl_FragColor = vec4(vColor * a, a * vAlpha);
      }`,
  })
  return new Points(geo, mat)
}
