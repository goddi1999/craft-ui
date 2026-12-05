import { motion, useReducedMotion } from 'motion/react'

import { useCountUp } from '@/components/ui/chart-card'

import { CX, CY } from './radar-chart-card.constants'

type ActiveDotProps = { x: number; y: number; color: string }

/** The marker on the hovered vertex: a solid dot ringed in the card colour, with a soft pulse behind it. */
export function RadarActiveDot({ x, y, color }: ActiveDotProps) {
  const reduced = useReducedMotion()

  return (
    <g pointerEvents="none">
      {reduced ? null : (
        <motion.circle
          cx={x}
          cy={y}
          r={5}
          fill={color}
          initial={{ scale: 1, opacity: 0.45 }}
          animate={{ scale: 2.8, opacity: 0 }}
          transition={{ duration: 1.4, ease: 'easeOut', repeat: Infinity }}
        />
      )}
      <circle
        cx={x}
        cy={y}
        r={5}
        fill={color}
        strokeWidth={2}
        className="stroke-muted dark:stroke-card"
      />
    </g>
  )
}

type ScoreProps = { score: number; caption: string }

/** The big centre figure of the `score` variant, haloed in the card surface colour so it reads over the area. */
export function RadarScore({ score, caption }: ScoreProps) {
  const shown = useCountUp(score)

  return (
    <g
      pointerEvents="none"
      className="fill-foreground stroke-muted dark:stroke-card"
      strokeWidth={5}
      strokeLinejoin="round"
      paintOrder="stroke"
      textAnchor="middle"
    >
      <text x={CX} y={CY + 6} fontSize={34} fontWeight={600} className="tabular-nums">
        {Math.round(shown)}
        <tspan fontSize={16} dx={1} className="fill-muted-foreground">
          %
        </tspan>
      </text>
      <text x={CX} y={CY + 24} fontSize={10.5} className="fill-muted-foreground">
        {caption}
      </text>
    </g>
  )
}
