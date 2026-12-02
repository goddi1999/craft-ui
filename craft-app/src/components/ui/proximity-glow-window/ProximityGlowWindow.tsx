import {
  cancelFrame,
  frame,
  motion,
  motionValue,
  useMotionValue,
  useReducedMotion,
} from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { GlowIcon, TrafficLights, WindowGlow } from './proximity-glow-window-parts'
import {
  DEFAULT_ICONS,
  DEFAULT_REACH,
  WINDOW_HEIGHT,
  WINDOW_RADIUS,
  WINDOW_WIDTH,
} from './proximity-glow-window.constants'
import type { ProximityGlowWindowProps } from './proximity-glow-window.types'
import { distanceToRect, lightFor, nudge } from './proximity-glow-window.utils'

/**
 * A dark window surrounded by app icons. Each icon lights the stretch of the window border nearest
 * to it in its own colour, brighter and longer the closer it gets. Drag the icons (they spring home)
 * or the window; with the keyboard, focus one and use the arrow keys.
 */
export function ProximityGlowWindow({
  icons = DEFAULT_ICONS,
  reach = DEFAULT_REACH,
  snapBack = true,
  draggableWindow = true,
  children,
  className,
}: ProximityGlowWindowProps) {
  const reduced = useReducedMotion() ?? false
  const baseId = `pgw${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const stageRef = useRef<HTMLDivElement>(null)
  const svgHostRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  const windowOffset = { x: useMotionValue(0), y: useMotionValue(0) }
  const { x: windowX, y: windowY } = windowOffset
  const iconOffsets = useMemo(() => icons.map(() => ({ x: motionValue(0), y: motionValue(0) })), [icons])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  // recolour the border whenever an icon or the window moves, once per frame at most
  useEffect(() => {
    const host = svgHostRef.current
    if (!host || !size.width) return
    const width = size.width * WINDOW_WIDTH
    const height = size.height * WINDOW_HEIGHT

    const update = () => {
      const rect = {
        left: (size.width - width) / 2 + windowX.get(),
        top: (size.height - height) / 2 + windowY.get(),
        width,
        height,
      }
      icons.forEach((icon, index) => {
        const offset = iconOffsets[index]
        const x = icon.x * size.width + offset.x.get()
        const y = icon.y * size.height + offset.y.get()
        const { strength, radius, edge } = lightFor(distanceToRect(x, y, rect), reach)
        const cx = String(x - rect.left)
        const cy = String(y - rect.top)

        const line = host.querySelector(`#${baseId}-line-${index}`)
        const fill = host.querySelector(`#${baseId}-fill-${index}`)
        if (!line || !fill) return
        line.setAttribute('cx', cx)
        line.setAttribute('cy', cy)
        line.setAttribute('r', String(radius))
        const [core, rim, tail] = Array.from(line.children)
        for (const stop of [core, rim, tail]) stop.setAttribute('stop-color', icon.color)
        core.setAttribute('stop-opacity', String(strength))
        rim.setAttribute('offset', String(edge))
        rim.setAttribute('stop-opacity', String(strength))

        fill.setAttribute('cx', cx)
        fill.setAttribute('cy', cy)
        fill.setAttribute('r', String(radius * 1.3))
        const [inner, outer] = Array.from(fill.children)
        inner.setAttribute('stop-color', icon.color)
        outer.setAttribute('stop-color', icon.color)
        inner.setAttribute('stop-opacity', String(strength * 0.1))
      })
    }

    update()
    const schedule = () => frame.render(update)
    const values = [windowX, windowY, ...iconOffsets.flatMap((offset) => [offset.x, offset.y])]
    const unsubscribe = values.map((value) => value.on('change', schedule))
    return () => {
      unsubscribe.forEach((stop) => stop())
      cancelFrame(update)
    }
  }, [baseId, icons, iconOffsets, reach, size, windowX, windowY])

  const windowWidth = size.width * WINDOW_WIDTH
  const windowHeight = size.height * WINDOW_HEIGHT

  return (
    <div
      ref={stageRef}
      data-slot="proximity-glow-window"
      role="group"
      aria-label="Window with app icons"
      className={cn(
        'relative isolate aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black [container-type:inline-size]',
        'bg-[linear-gradient(rgb(255_255_255/.04)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/.04)_1px,transparent_1px)] bg-[size:44px_44px]',
        className,
      )}
    >
      <motion.div
        tabIndex={draggableWindow ? 0 : undefined}
        role={draggableWindow ? 'button' : undefined}
        aria-label={draggableWindow ? 'Window. Drag it, or use the arrow keys, to move it.' : undefined}
        aria-roledescription={draggableWindow ? 'draggable window' : undefined}
        drag={draggableWindow}
        dragConstraints={stageRef}
        dragElastic={0.05}
        dragMomentum={false}
        onKeyDown={(event) => {
          if (draggableWindow) nudge(event, windowOffset)
        }}
        style={{
          x: windowX,
          y: windowY,
          left: `${(0.5 - WINDOW_WIDTH / 2) * 100}%`,
          top: `${(0.5 - WINDOW_HEIGHT / 2) * 100}%`,
          width: `${WINDOW_WIDTH * 100}%`,
          height: `${WINDOW_HEIGHT * 100}%`,
          borderRadius: WINDOW_RADIUS,
        }}
        className={cn(
          'absolute flex flex-col border border-white/[.13] bg-[#111113] shadow-[0_30px_60px_-20px_rgb(0_0_0/.9)] outline-none focus-visible:ring-2 focus-visible:ring-white/50',
          draggableWindow && 'cursor-grab touch-none active:cursor-grabbing',
        )}
      >
        <TrafficLights />
        <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
        <div ref={svgHostRef} className="pointer-events-none absolute -inset-px">
          <WindowGlow baseId={baseId} count={icons.length} width={windowWidth} height={windowHeight} />
        </div>
      </motion.div>

      {icons.map((item, index) => (
        <GlowIcon
          key={item.id}
          item={item}
          offset={iconOffsets[index]}
          stageRef={stageRef}
          snapBack={snapBack}
          reduced={reduced}
        />
      ))}
    </div>
  )
}
