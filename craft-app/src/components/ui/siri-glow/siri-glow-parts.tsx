import { motion, useMotionTemplate, useTransform, type MotionValue } from 'motion/react'
import { useLayoutEffect, useRef, type RefObject } from 'react'

import { BREATH_DURATION, EASE_OUT, SURGE_DURATION, WASH_DURATION } from './siri-glow.constants'
import { cloneInto, conicFrom } from './siri-glow.utils'

type Origin = { x: number; y: number }
const at = (origin: Origin) => `${origin.x}% ${origin.y}%`

type BandProps = {
  colors: readonly string[]
  /** Band width in cqmin. */
  width: number
  /** Edge softness in cqmin. */
  blur: number
  speed: number
  reduced: boolean
  /** Opacity keyframes; a single value holds still. */
  opacity: readonly number[]
  /** Duration of one pass of `opacity`; `repeat` loops it as a breath. */
  duration?: number
  repeat?: boolean
}

/**
 * One band of light round the edge: a slowly turning conic gradient cut to a ring that follows
 * the screen's rounded corners, then softened. The blur sits on the outer layer and the ring mask
 * on the inner one, because filters run before masks and would otherwise be cut back to a crisp
 * edge.
 */
export function GlowBand({ colors, width, blur, speed, reduced, opacity, duration = BREATH_DURATION, repeat = true }: BandProps) {
  const ring = 'linear-gradient(#000 0 0)'
  const still = reduced || opacity.length < 2
  return (
    <motion.div
      className="absolute inset-0 rounded-[inherit]"
      style={{ filter: `blur(${blur.toFixed(2)}cqmin)` }}
      initial={{ opacity: opacity[0] }}
      animate={{ opacity: still ? opacity[opacity.length - 1] : [...opacity] }}
      transition={
        still
          ? { duration: 0 }
          : repeat
            ? { duration, ease: 'easeInOut', repeat: Infinity }
            : { duration, ease: EASE_OUT, times: opacity.map((_, i) => i / (opacity.length - 1)) }
      }
    >
      <div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          padding: `${width.toFixed(2)}cqmin`,
          maskImage: `${ring}, ${ring}`,
          WebkitMaskImage: `${ring}, ${ring}`,
          maskClip: 'content-box, border-box',
          WebkitMaskClip: 'content-box, border-box',
          maskComposite: 'exclude',
          WebkitMaskComposite: 'xor',
        }}
      >
        <div className="absolute top-1/2 left-1/2 size-[160cqmax] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            className="size-full rounded-full"
            style={{ background: conicFrom(colors) }}
            animate={reduced ? undefined : { transform: ['rotate(0deg)', 'rotate(360deg)'] }}
            transition={{ duration: speed, ease: 'linear', repeat: Infinity }}
          />
        </div>
      </div>
    </motion.div>
  )
}

/** The edge bands, revealed outward from the origin as the sweep passes. */
export function EdgeGlow({
  sweep,
  origin,
  band,
  colors,
  speed,
  reduced,
}: {
  sweep: MotionValue<number>
  origin: Origin
  band: number
  colors: readonly string[]
  speed: number
  reduced: boolean
}) {
  const solid = useTransform(sweep, (r) => Math.max(0, r - 30))
  const mask = useMotionTemplate`radial-gradient(circle at ${at(origin)}, #000 ${solid}%, transparent ${sweep}%)`
  return (
    <motion.div className="absolute inset-0 rounded-[inherit]" style={{ maskImage: mask, WebkitMaskImage: mask }}>
      {/* lands thick and drains to the resting width */}
      {reduced ? null : (
        <GlowBand colors={colors} width={band * 1.4} blur={band * 0.8} speed={speed} reduced={reduced} opacity={[0, 1, 1, 0]} duration={SURGE_DURATION} repeat={false} />
      )}
      {/* soft haze that breathes, the band, then a thin bright rim on the very edge */}
      <GlowBand colors={colors} width={band * 0.7} blur={band * 0.6} speed={speed} reduced={reduced} opacity={[0.45, 0.75, 0.45]} />
      <GlowBand colors={colors} width={band * 0.4} blur={band * 0.25} speed={speed} reduced={reduced} opacity={[1, 0.85, 1]} />
      <GlowBand colors={colors} width={band * 0.14} blur={band * 0.06} speed={speed} reduced={reduced} opacity={[1]} />
    </motion.div>
  )
}

/**
 * The ripple. A copy of the screen content, a touch magnified and richer, shows only in a band on
 * the sweep front, so the content seems to swell as the light passes under it and settle behind
 * it; a coloured band rides the same front and leaves a faint tint. Normal blending, so it reads
 * on light screens as well as dark ones. Both drain away once the sweep has crossed the screen.
 */
export function Ripple({
  sweep,
  origin,
  colors,
  contentRef,
}: {
  sweep: MotionValue<number>
  origin: Origin
  colors: readonly string[]
  contentRef?: RefObject<HTMLElement | null>
}) {
  const host = useRef<HTMLDivElement>(null)

  // copy the content once, at the moment the ripple starts
  useLayoutEffect(() => {
    const source = contentRef?.current
    if (source && host.current) cloneInto(source, host.current)
  }, [contentRef])

  // lens: a soft band on the front
  const lensTail = useTransform(sweep, (r) => Math.max(0, r - 32))
  const lensPeak = useTransform(sweep, (r) => Math.max(0, r - 12))
  const lensMask = useMotionTemplate`radial-gradient(circle at ${at(origin)}, transparent ${lensTail}%, #000 ${lensPeak}%, transparent ${sweep}%)`

  // light: a coloured band on the front, with a faint tint left behind it
  const lightTail = useTransform(sweep, (r) => Math.max(0, r - 48))
  const lightPeak = useTransform(sweep, (r) => Math.max(0, r - 14))
  const lightMask = useMotionTemplate`radial-gradient(circle at ${at(origin)}, rgb(0 0 0 / 0.5) ${lightTail}%, #000 ${lightPeak}%, transparent ${sweep}%)`

  const drain = { duration: WASH_DURATION, times: [0, 0.35, 1], ease: EASE_OUT }

  return (
    <>
      {contentRef ? (
        <motion.div
          className="absolute inset-0 overflow-hidden rounded-[inherit]"
          style={{ maskImage: lensMask, WebkitMaskImage: lensMask }}
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 1, 0] }}
          transition={drain}
        >
          <motion.div
            ref={host}
            inert
            className="absolute inset-0"
            style={{ transformOrigin: at(origin), filter: 'saturate(1.35) brightness(1.04)' }}
            initial={{ transform: 'scale(1.06)' }}
            animate={{ transform: 'scale(1.01)' }}
            transition={{ duration: WASH_DURATION, ease: EASE_OUT }}
          />
        </motion.div>
      ) : null}
      <motion.div
        className="absolute inset-0 rounded-[inherit]"
        style={{
          background: conicFrom(colors, at(origin)),
          maskImage: lightMask,
          WebkitMaskImage: lightMask,
          filter: 'blur(2cqmin)',
        }}
        initial={{ opacity: 0.85 }}
        animate={{ opacity: [0.85, 0.6, 0] }}
        transition={drain}
      />
    </>
  )
}
