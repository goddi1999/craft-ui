import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

import { paint, poseAt } from './motion/pose'
import { WIFI_PULSE, WIFI_RETURN_PACE, WIFI_SECONDS } from './wifi-connect.constants'
import type { WifiConnectProps, WifiNodes } from './wifi-connect.types'

type Options = Required<Pick<WifiConnectProps, 'connecting' | 'speed' | 'pulse' | 'animated'>> &
  Pick<WifiConnectProps, 'onSettled'>

const noop = () => {}

/** Finds the parts the timeline moves, by their `data-part`. */
function collect(svg: SVGSVGElement | null): WifiNodes {
  return {
    bars: Array.from(svg?.querySelectorAll<SVGRectElement>('[data-part="bar"]') ?? []),
    battery: svg?.querySelector<SVGRectElement>('[data-part="battery"]') ?? null,
    nub: svg?.querySelector<SVGRectElement>('[data-part="nub"]') ?? null,
    glyph: svg?.querySelector<SVGGElement>('[data-part="glyph"]') ?? null,
    line: svg?.querySelector<SVGPathElement>('[data-part="line"]') ?? null,
  }
}

/** The dots breathe one after the other, left to right. Returns how to stop them. */
function pulseDots(dots: WifiNodes['bars']) {
  const runs = dots.map((dot, index) =>
    dot?.animate(
      { opacity: [1, WIFI_PULSE.low, 1] },
      {
        duration: WIFI_PULSE.seconds * 1000,
        delay: index * WIFI_PULSE.stagger * 1000,
        iterations: Infinity,
        easing: 'ease-in-out',
      },
    ),
  )

  return () => runs.forEach((run) => run?.cancel())
}

/**
 * One clock runs the whole thing: 0 is the three icons, `WIFI_SECONDS` is the
 * ring. A change of `connecting` runs the clock from wherever it is, so the
 * motion can be turned around at any moment. It writes straight to the parts
 * of `svg`, so no frame goes through React.
 */
export function useWifiTimeline(
  svg: RefObject<SVGSVGElement | null>,
  { connecting, speed, pulse, animated, onSettled }: Options,
) {
  const nodes = useRef<WifiNodes>(collect(null))
  const time = useMotionValue(connecting ? WIFI_SECONDS : 0)
  const moves = !useReducedMotion() && animated

  const settled = useRef(onSettled)
  useEffect(() => {
    settled.current = onSettled
  })

  useLayoutEffect(() => {
    nodes.current = collect(svg.current)
    paint(nodes.current, poseAt(time.get()))
  }, [svg, time])
  useMotionValueEvent(time, 'change', (now) => paint(nodes.current, poseAt(now)))

  useEffect(() => {
    const target = connecting ? WIFI_SECONDS : 0
    const breathe = () => (connecting && pulse && moves ? pulseDots(nodes.current.bars) : noop)

    if (time.get() === target) return breathe()

    if (!moves) {
      time.set(target)
      settled.current?.(connecting)
      return
    }

    let stopBreathing = noop
    const pace = connecting ? speed : speed * WIFI_RETURN_PACE
    const run = animate(time, target, {
      duration: Math.abs(target - time.get()) / pace,
      ease: 'linear',
      onComplete: () => {
        stopBreathing = breathe()
        settled.current?.(connecting)
      },
    })

    return () => {
      run.stop()
      stopBreathing()
    }
  }, [connecting, moves, pulse, speed, time])
}
