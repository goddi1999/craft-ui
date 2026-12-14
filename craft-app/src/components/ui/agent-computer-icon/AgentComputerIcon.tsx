import { useId, useImperativeHandle, useRef, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { ArcGradients, ArcStrokes, DetailLayer, Dots } from './agent-computer-icon-parts'
import { BOT_COLORS, DOT, NOTIFY, SCALE, VIEW } from './agent-computer-icon.constants'
import type { AgentComputerIconProps, BotColor } from './agent-computer-icon.types'
import { phaseFrom } from './agent-computer-icon.utils'
import { useBotMotion } from './use-bot-motion'

/**
 * A bot avatar in the grokbots.ai studio style: one flat colour with two eyes cut clean through
 * it, so whatever sits behind shows in the eyes: solid and matte, no lighting. Shapes, fruits and
 * faces morph into each other, the gaze drifts and blinks while idle, it can follow the pointer,
 * and it plays the studio's Move states on cue.
 */
export function AgentComputerIcon({
  shape = 'circle',
  face = 'neutral',
  color = 'blue',
  size = 48,
  online = false,
  animated = true,
  lookAtCursor = false,
  motion = 'idle',
  motionKey,
  onMotionEnd,
  paused = false,
  disabled = false,
  label,
  className,
  onPointerEnter,
  ref,
  ...props
}: AgentComputerIconProps) {
  const id = useId()
  const prefix = `bot-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const svg = useRef<SVGSVGElement>(null)
  useImperativeHandle(ref, () => svg.current as SVGSVGElement)
  const body = useRef<SVGGElement>(null)
  const outline = useRef<SVGPathElement>(null)
  const leftEye = useRef<SVGPathElement>(null)
  const rightEye = useRef<SVGPathElement>(null)
  const notch = useRef<SVGCircleElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  const { initial, effects, details, blink } = useBotMotion({
    refs: { svg, body, shape: outline, eyes: [leftEye, rightEye], notch, dot },
    shape,
    face,
    animated: animated && !disabled,
    lookAtCursor: lookAtCursor && !disabled,
    online,
    motion: disabled ? 'idle' : motion,
    motionKey,
    onMotionEnd,
    paused: paused || disabled,
    phase: phaseFrom(id),
  })
  const fill = BOT_COLORS[color as BotColor] ?? color
  const layer = { shapes: details, body: fill, prefix, frame: initial.details }
  const [left, right] = initial.eyes
  const badgeRadius = DOT.radius * SCALE * initial.badge.scale

  const handlePointerEnter = (event: PointerEvent<SVGSVGElement>) => {
    onPointerEnter?.(event)
    // it notices you
    if (event.pointerType !== 'touch' && !disabled) blink()
  }

  return (
    <svg
      {...props}
      ref={svg}
      data-slot="agent-computer-icon"
      data-shape={shape}
      data-face={face}
      data-color={color}
      data-motion={motion}
      data-disabled={disabled || undefined}
      aria-disabled={disabled || undefined}
      viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      onPointerEnter={handlePointerEnter}
      className={cn(
        'inline-block shrink-0 overflow-visible',
        disabled && 'opacity-40 grayscale',
        className,
      )}
    >
      <defs>
        <mask
          id={`${prefix}-mask`}
          maskUnits="userSpaceOnUse"
          x={-VIEW * 2}
          y={-VIEW * 2}
          width={VIEW * 4}
          height={VIEW * 4}
        >
          <g fill="#fff">
            <path ref={outline} id={`${prefix}-outline`} d={initial.body} />
          </g>
          {/* the eyes are cut out of the body */}
          <g fill="#000">
            <path
              ref={leftEye}
              id={`${prefix}-eye-0`}
              d={left?.d}
              transform={left?.transform}
              opacity={left?.opacity ?? 0}
            />
            <path
              ref={rightEye}
              id={`${prefix}-eye-1`}
              d={right?.d}
              transform={right?.transform}
              opacity={right?.opacity ?? 0}
            />
          </g>
          {online ? (
            <circle
              ref={notch}
              cx={initial.badge.x}
              cy={initial.badge.y}
              r={(DOT.radius + DOT.gap) * SCALE * initial.badge.scale}
              fill="#000"
            />
          ) : null}
          {effects.notif ? (
            <circle cx={effects.notif.x} cy={effects.notif.y} r={effects.notif.notch} fill="#000" />
          ) : null}
        </mask>
        <ArcGradients arcs={effects.arcs} prefix={prefix} />
      </defs>
      <ArcStrokes arcs={effects.arcs} side="back" prefix={prefix} />
      {effects.dotsBehind ? <Dots dots={effects.dots} fill={fill} /> : null}
      <g ref={body} opacity={initial.bodyAlpha}>
        <DetailLayer layer="back" {...layer} />
        <g mask={`url(#${prefix}-mask)`}>
          <rect x={-VIEW * 2} y={-VIEW * 2} width={VIEW * 4} height={VIEW * 4} fill={fill} />
          <DetailLayer layer="clip" {...layer} />
        </g>
        <DetailLayer layer="front" {...layer} />
      </g>
      {effects.dotsBehind ? null : <Dots dots={effects.dots} fill={fill} />}
      {effects.notif ? (
        <circle cx={effects.notif.x} cy={effects.notif.y} r={effects.notif.r} fill={NOTIFY.color} />
      ) : null}
      {online ? (
        <circle
          ref={dot}
          cx={initial.badge.x}
          cy={initial.badge.y}
          r={badgeRadius}
          fill={DOT.color}
        />
      ) : null}
      <ArcStrokes arcs={effects.arcs} side="front" prefix={prefix} />
    </svg>
  )
}
