import {
  useEffect,
  useEffectEvent,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'

import {
  ALPHA_BUCKETS,
  CAMERA,
  FLOW,
  MORPH_MS,
  ORBIT_FRICTION_MS,
  ORBIT_IDLE_MS,
  FLICK_STALE_MS,
  FLICK_WINDOW_MS,
  ORBIT_SPEED,
  PITCH_RANGE,
  PITCH_STRETCH,
  RAIN_DROP,
  RAIN_GATHER,
  RAIN_STRETCH,
  SCAN_FRONT,
  SCAN_MS,
  SCATTER,
  SPARKLE_SHARE,
  STAGGER,
  SWIRL,
  ZOOM_EASE_MS,
  ZOOM_RANGE,
  ZOOM_STEP,
} from './point-cloud-morph.constants'
import {
  bell,
  clamp,
  easeInOut,
  easeOut,
  gaussian,
  project,
  seeded,
  type Camera,
} from './point-cloud-morph.math'
import type { PointCloud } from './point-cloud-morph.types'

const DEG = Math.PI / 180

/** Writes text and styles outside React, once per frame. */
function setText(el: HTMLElement | null, text: string) {
  if (el && el.textContent !== text) el.textContent = text
}

type Options = {
  canvas: RefObject<HTMLCanvasElement | null>
  /** The scenes, already built, and which one to show. */
  clouds: readonly PointCloud[]
  index: number
  autoPlay: number
  /** Holds the current scene: no autoplay and no idle orbit. */
  paused: boolean
  color: string
  accent: string
  reduced: boolean
  readout: RefObject<HTMLElement | null>
  scan: RefObject<HTMLElement | null>
  /** Autoplay asks for the next scene. */
  onAdvance: () => void
  /** Arrow keys ask for the previous or next scene. */
  onStep: (direction: 1 | -1) => void
  /** Space asks to pause or play. */
  onTogglePause: () => void
}

/**
 * Draws the point cloud on a canvas and morphs it between scenes. Every point keeps its index from
 * scene to scene, so a morph moves point i from where it is to where it belongs next: it lifts off
 * a little late or early, spreads into a swirling cloud at the midpoint and gathers again (or falls
 * like rain, centre first, for scenes that arrive that way). The camera orbits slowly and follows a
 * drag with a glide; the loop sleeps while the canvas is off screen.
 */
export function usePointCloud({
  canvas,
  clouds,
  index,
  autoPlay,
  paused,
  color,
  accent,
  reduced,
  readout,
  scan,
  onAdvance,
  onStep,
  onTogglePause,
}: Options) {
  const count = clouds[0]?.tone.length ?? 0
  const engine = useRef<ReturnType<typeof createEngine> | null>(null)

  const frame = useEffectEvent((now: number, dt: number) => {
    const state = engine.current
    const el = canvas.current
    if (!state || !el) return
    state.tick(now, dt, { color, accent, reduced, autoPlay, paused })
    state.draw(el)
    setText(
      readout.current,
      `YAW ${String(Math.round(state.yawDegrees())).padStart(3, '0')} / PITCH ${String(Math.round(state.pitchDegrees())).padStart(2, '0')} / ZOOM ${state.zoomLevel().toFixed(1)}×`,
    )
    setText(scan.current, `SCAN ${String(index + 1).padStart(2, '0')} / ${state.scanPercent()}%`)
    if (!paused && state.wantsNext(now, autoPlay)) onAdvance()
  })

  // a new engine when the scenes or the point count change
  useEffect(() => {
    engine.current = createEngine(count)
    return () => {
      engine.current = null
    }
  }, [count])

  useEffect(() => {
    engine.current?.goTo(clouds[index], performance.now(), reduced)
  }, [clouds, index, reduced])

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    let raf = 0
    let last = 0
    const loop = (now: number) => {
      const dt = last ? Math.min(now - last, 48) : 16
      last = now
      frame(now, dt)
      raf = requestAnimationFrame(loop)
    }
    const start = () => {
      if (raf) return
      last = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }
    const resize = new ResizeObserver(([entry]) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const box = entry?.contentRect
      if (!box) return
      el.width = Math.round(box.width * dpr)
      el.height = Math.round(box.height * dpr)
    })
    const visible = new IntersectionObserver(([entry]) =>
      entry?.isIntersecting ? start() : stop(),
    )
    // pinch on a trackpad (sent as ctrl + wheel) or ⌘/ctrl + scroll zooms; plain scrolling
    // still scrolls the page
    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
      engine.current?.zoomBy(Math.exp(clamp(delta, -60, 60) * 0.004), performance.now())
    }
    resize.observe(el)
    visible.observe(el)
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      resize.disconnect()
      visible.disconnect()
      el.removeEventListener('wheel', handleWheel)
      stop()
    }
  }, [canvas])

  // every pointer that is down; one drags to orbit, two pinch to zoom
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef(0)

  const spanOf = () => {
    const [a, b] = [...pointers.current.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (pointers.current.size >= 2) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    event.currentTarget.setPointerCapture(event.pointerId)
    const now = performance.now()
    if (pointers.current.size === 2) {
      // a second finger turns the drag into a pinch
      engine.current?.release(now, true)
      pinch.current = spanOf()
    } else {
      engine.current?.grab(event.timeStamp, now)
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const last = pointers.current.get(event.pointerId)
    if (!last) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const now = performance.now()
    if (pointers.current.size === 2) {
      const span = spanOf()
      if (pinch.current > 0 && span > 0) engine.current?.zoomBy(pinch.current / span, now, true)
      pinch.current = span
      return
    }
    engine.current?.drag(event.clientX - last.x, event.clientY - last.y, event.timeStamp, now)
  }

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    if (!pointers.current.delete(event.pointerId)) return
    const now = performance.now()
    if (pointers.current.size === 1) {
      // one finger left after a pinch: carry on orbiting from here, no fling
      pinch.current = 0
      engine.current?.grab(event.timeStamp, now)
      return
    }
    if (pointers.current.size === 0) engine.current?.release(now, reduced, event.timeStamp)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const now = performance.now()
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      onStep(event.key === 'ArrowRight' ? 1 : -1)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      engine.current?.tilt(event.key === 'ArrowUp' ? -6 : 6, now)
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      engine.current?.zoomBy(1 / ZOOM_STEP, now)
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault()
      engine.current?.zoomBy(ZOOM_STEP, now)
    } else if (event.key === '0') {
      event.preventDefault()
      engine.current?.resetZoom(now)
    } else if (event.key === ' ') {
      event.preventDefault()
      onTogglePause()
    }
  }

  const zoom = (direction: 1 | -1) =>
    engine.current?.zoomBy(direction > 0 ? 1 / ZOOM_STEP : ZOOM_STEP, performance.now())

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerUp,
    onKeyDown: handleKeyDown,
    zoom,
  }
}

type Frame = {
  color: string
  accent: string
  reduced: boolean
  autoPlay: number
  paused: boolean
}

/** Pitch past the range stretches less and less, like iOS overscroll, up to `PITCH_STRETCH`. */
function band(pitch: number) {
  const [low, high] = [PITCH_RANGE[0] * DEG, PITCH_RANGE[1] * DEG]
  const limit = PITCH_STRETCH * DEG
  const stretch = (over: number) => (over * limit) / (over + limit)
  if (pitch > high) return high + stretch(pitch - high)
  if (pitch < low) return low - stretch(low - pitch)
  return pitch
}

/** The point cloud's state and drawing, kept out of React. */
function createEngine(count: number) {
  const random = seeded(4242)
  // each point's own lift-off delay, scatter direction and strength, and twinkle phase
  const delay = new Float32Array(count)
  const direction = new Float32Array(count * 3)
  const strength = new Float32Array(count)
  const sparkle = new Float32Array(count)
  for (let i = 0; i < count; i += 1) {
    delay[i] = random()
    // a gaussian offset, wider than tall: a dense middle with wisps, like a dust cloud
    direction[i * 3] = gaussian(random) * 1.15
    direction[i * 3 + 1] = gaussian(random) * 0.7
    direction[i * 3 + 2] = gaussian(random) * 1.15
    strength[i] = 0.6 + random() * 0.6
    sparkle[i] = random() < SPARKLE_SHARE ? random() * Math.PI * 2 : -1
  }

  const current = new Float32Array(count * 3)
  const from = new Float32Array(count * 3)
  const fromTone = new Uint8Array(count)
  const screen = new Float32Array(count * 3)
  const bucket = new Uint8Array(count)
  const size = new Float32Array(count)

  let target: PointCloud | null = null
  let previous: PointCloud | null = null
  let morphStart = -Infinity
  let settledAt = 0
  let scanStart = -Infinity
  let scanAxis = new Float32Array(count)
  let progress = 1
  let reducedMorph = false

  let yaw = CAMERA.yaw * DEG
  let pitch = CAMERA.pitch * DEG
  let vYaw = 0
  let vPitch = 0
  // the pitch the finger asked for; what is shown is this through the rubber band
  let rawPitch = pitch
  let samples: { t: number; yaw: number; pitch: number }[] = []
  let distance = CAMERA.distance
  let distanceTarget = CAMERA.distance
  let focalCss = 1
  let lastTouch = -Infinity
  let dragging = false
  let time = 0
  let colors = { color: '#fff', accent: '#9db8ff' }

  /** Where each point falls along the scan's diagonal, 0 to 1, for the first reveal. */
  const measureScan = (cloud: PointCloud) => {
    let low = Infinity
    let high = -Infinity
    const axis = new Float32Array(count)
    for (let i = 0; i < count; i += 1) {
      const value = cloud.positions[i * 3] * 0.8 - cloud.positions[i * 3 + 2] * 0.6
      axis[i] = value
      low = Math.min(low, value)
      high = Math.max(high, value)
    }
    for (let i = 0; i < count; i += 1) axis[i] = (axis[i] - low) / (high - low || 1)
    return axis
  }

  return {
    goTo(cloud: PointCloud | undefined, now: number, reduced: boolean) {
      if (!cloud || cloud === target) return
      if (!target) {
        // the first scene is scanned in, not morphed
        current.set(cloud.positions)
        target = cloud
        scanAxis = measureScan(cloud)
        scanStart = reduced ? -Infinity : now
        settledAt = now + (reduced ? 0 : SCAN_MS)
        return
      }
      // start from wherever the points are now, so a morph can be interrupted
      from.set(current)
      fromTone.set(progress < 0.5 && previous ? previous.tone : target.tone)
      previous = target
      target = cloud
      morphStart = now
      progress = 0
      reducedMorph = reduced
    },

    grab(at: number, now: number) {
      // a hand on a spinning globe stops it
      dragging = true
      vYaw = 0
      vPitch = 0
      rawPitch = pitch
      samples = [{ t: at, yaw, pitch: rawPitch }]
      lastTouch = now
    },

    /**
     * Direct manipulation: a point one scene unit from the centre stays under the pointer, at the
     * current zoom. `at` is the event time, for the flick.
     */
    drag(dx: number, dy: number, at: number, now: number) {
      if (!dragging) return
      const perRadian = Math.max(1, focalCss / distance)
      yaw += dx / perRadian
      rawPitch += dy / perRadian
      pitch = band(rawPitch)
      samples.push({ t: at, yaw, pitch: rawPitch })
      while (samples.length > 2 && at - samples[0].t > FLICK_WINDOW_MS) samples.shift()
      lastTouch = now
    },

    release(now: number, reduced: boolean, at = now) {
      if (!dragging) return
      dragging = false
      lastTouch = now
      const first = samples[0]
      const last = samples[samples.length - 1]
      const span = last && first ? last.t - first.t : 0
      // a flick glides on at the speed it left the hand; a pause before letting go stops it
      if (!reduced && span > 0 && at - last.t < FLICK_STALE_MS) {
        vYaw = (last.yaw - first.yaw) / span
        vPitch = (last.pitch - first.pitch) / span
      } else {
        vYaw = 0
        vPitch = 0
      }
    },

    tilt(degrees: number, now: number) {
      pitch = clamp(pitch + degrees * DEG, PITCH_RANGE[0] * DEG, PITCH_RANGE[1] * DEG)
      lastTouch = now
    },

    /** Zoom by a factor of the camera distance (above 1 moves away); `direct` skips the easing. */
    zoomBy(factor: number, now: number, direct = false) {
      distanceTarget = clamp(distanceTarget * factor, ZOOM_RANGE[0], ZOOM_RANGE[1])
      if (direct) distance = distanceTarget
      lastTouch = now
    },

    resetZoom(now: number) {
      distanceTarget = CAMERA.distance
      lastTouch = now
    },

    zoomLevel: () => CAMERA.distance / distance,

    yawDegrees: () => (((yaw / DEG) % 360) + 360) % 360,
    pitchDegrees: () => pitch / DEG,
    scanPercent: () =>
      String(Math.round(clamp((time - scanStart) / SCAN_MS, 0, 1) * 100)).padStart(3, '0'),

    wantsNext(now: number, autoPlay: number) {
      if (!autoPlay || progress < 1 || dragging) return false
      // a full scene's time after it settled, and after the last touch too
      if (now - Math.max(settledAt, lastTouch) < autoPlay) return false
      settledAt = Infinity
      return true
    },

    tick(now: number, dt: number, frame: Frame) {
      time = now
      colors = frame
      // the camera: glide after a drag, then the slow orbit fades back in
      if (!dragging) {
        yaw += vYaw * dt
        pitch += vPitch * dt
        const decay = Math.exp(-dt / ORBIT_FRICTION_MS)
        vYaw *= decay
        vPitch *= decay
        // a pitch stretched past the range springs back inside it
        const inside = clamp(pitch, PITCH_RANGE[0] * DEG, PITCH_RANGE[1] * DEG)
        if (inside !== pitch) {
          pitch += (inside - pitch) * (1 - Math.exp(-dt / 110))
          vPitch = 0
        }
        // the slow orbit eases back in after a pause (smoothstep), never while paused
        const idle = clamp((now - lastTouch - ORBIT_IDLE_MS) / 1200, 0, 1)
        if (!frame.reduced && !frame.paused) {
          yaw += ORBIT_SPEED * DEG * (dt / 1000) * idle * idle * (3 - 2 * idle)
        }
      }
      distance = frame.reduced
        ? distanceTarget
        : distance + (distanceTarget - distance) * (1 - Math.exp(-dt / ZOOM_EASE_MS))

      if (!target || !previous || progress >= 1) return
      const rain = target.arrive === 'rain'
      const length = MORPH_MS * (rain ? RAIN_STRETCH : 1) * (reducedMorph ? 0.5 : 1)
      const t = clamp((now - morphStart) / length, 0, 1)
      progress = t
      if (t >= 1) settledAt = now
      const to = target.positions
      for (let i = 0; i < count; i += 1) {
        const k = i * 3
        let local: number
        if (rain) {
          // centre first: points bound for the middle land before the edges
          const reach = Math.min(1, Math.hypot(to[k], to[k + 2]) / 1.4)
          local = clamp((t - reach * 0.38 - delay[i] * 0.08) / 0.54, 0, 1)
        } else {
          local = clamp((t - delay[i] * STAGGER) / (1 - STAGGER), 0, 1)
        }
        const e = easeInOut(local)
        let x = from[k] + (to[k] - from[k]) * e
        let y = from[k + 1] + (to[k + 1] - from[k + 1]) * e
        let z = from[k + 2] + (to[k + 2] - from[k + 2]) * e
        if (!reducedMorph) {
          const lift = bell(local)
          const spread = lift * SCATTER * strength[i] * (rain ? 0.45 : 1)
          // plus a smooth flow field, so the cloud streams instead of just puffing out
          const flow = lift * FLOW
          x += direction[k] * spread + Math.sin(2.7 * y + 1.3 * z + 0.9) * flow
          y += direction[k + 1] * spread + Math.sin(2.1 * x - 1.7 * z) * flow * 0.5
          z += direction[k + 2] * spread + Math.sin(2.3 * x + 1.9 * y + 2.1) * flow
          if (rain) {
            // streaks: still falling, from above
            const fall = 1 - easeOut(local)
            y += RAIN_DROP * fall * fall * (local > 0 ? 1 : 0)
            // still in the air, they bunch towards the middle: the pile rises as a cone
            const gather = 1 - RAIN_GATHER * fall
            x *= gather
            z *= gather
          } else {
            const angle = lift * SWIRL
            const c = Math.cos(angle)
            const s = Math.sin(angle)
            const rx = x * c - z * s
            z = x * s + z * c
            x = rx
          }
        }
        current[k] = x
        current[k + 1] = y
        current[k + 2] = z
      }
    },

    draw(canvas: HTMLCanvasElement) {
      const ctx = canvas.getContext('2d')
      if (!ctx || !target) return
      const { width, height } = canvas
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, width, height)
      const short = Math.min(width, height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const camera: Camera = {
        yaw,
        pitch,
        distance,
        focal: CAMERA.focal * short * CAMERA.distance * 0.5,
        cx: width / 2,
        cy: height / 2,
      }
      focalCss = camera.focal / dpr
      const near = distance - 1.4
      const far = distance + 1.4
      const scan = clamp((time - scanStart) / SCAN_MS, 0, 1)
      const scanning = scan < 1
      const sweep = easeOut(scan) * (1 + SCAN_FRONT * 2)
      const mix = progress < 0.5 && previous ? previous.tone : target.tone
      // the cloud reads denser and brighter than either shape, like the reference
      const cloud = progress < 1 && !reducedMorph ? bell(progress) : 0

      for (let i = 0; i < count; i += 1) {
        const k = i * 3
        if (!project(current[k], current[k + 1], current[k + 2], camera, screen, k)) {
          bucket[i] = 255
          continue
        }
        const depth = clamp((screen[k + 2] - near) / (far - near), 0, 1)
        let alpha = 1 - depth * 0.6
        let grow = 1 + cloud * 0.35
        alpha = Math.min(1, alpha + cloud * 0.25)
        if (scanning) {
          const behind = sweep - scanAxis[i]
          if (behind < 0) {
            bucket[i] = 255
            continue
          }
          if (behind < SCAN_FRONT) {
            alpha = 1
            grow = 1.8
          }
        }
        if (sparkle[i] >= 0) {
          const twinkle = 0.5 + 0.5 * Math.sin(time * 0.004 + sparkle[i])
          alpha = Math.max(alpha, twinkle)
          grow = 1 + twinkle * 1.4
        }
        const tone = progress < 1 ? (progress < 0.5 ? fromTone[i] : target.tone[i]) : mix[i]
        bucket[i] =
          tone * ALPHA_BUCKETS + Math.min(ALPHA_BUCKETS - 1, Math.floor(alpha * ALPHA_BUCKETS))
        size[i] = dpr * 1.45 * (CAMERA.distance / screen[k + 2]) * grow
      }

      for (let tone = 0; tone < 2; tone += 1) {
        ctx.fillStyle = tone ? colors.accent : colors.color
        for (let level = 0; level < ALPHA_BUCKETS; level += 1) {
          const id = tone * ALPHA_BUCKETS + level
          ctx.globalAlpha = (level + 0.5) / ALPHA_BUCKETS
          ctx.beginPath()
          for (let i = 0; i < count; i += 1) {
            if (bucket[i] !== id) continue
            const s = size[i]
            ctx.rect(screen[i * 3] - s / 2, screen[i * 3 + 1] - s / 2, s, s)
          }
          ctx.fill()
        }
      }

      // hot spots glow additively, fading across a morph
      ctx.globalCompositeOperation = 'lighter'
      const glow = (cloud: PointCloud | null, weight: number) => {
        if (!cloud || weight <= 0.01) return
        for (const [x, y, z, r] of cloud.hotspots) {
          const at = new Float32Array(3)
          if (!project(x, y, z, camera, at, 0)) continue
          const radius = (r * camera.focal) / at[2]
          const gradient = ctx.createRadialGradient(at[0], at[1], 0, at[0], at[1], radius)
          gradient.addColorStop(0, colors.accent)
          gradient.addColorStop(1, 'transparent')
          ctx.globalAlpha = 0.55 * weight * (scanning ? scan : 1)
          ctx.fillStyle = gradient
          ctx.fillRect(at[0] - radius, at[1] - radius, radius * 2, radius * 2)
        }
      }
      const settle = easeInOut(progress)
      glow(target, settle)
      if (progress < 1) glow(previous, 1 - settle)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
    },
  }
}
