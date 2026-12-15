import type { ComponentProps, CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { NEU_ACCENTS, type NeuAccent } from './neumorphic.constants'
import './neumorphic.css'

export type NeuSurfaceProps = ComponentProps<'div'> & {
  /** Colour of accent buttons, labels and focus rings. @default 'iris' */
  accent?: NeuAccent
}

/**
 * The material everything else is pressed out of. The other parts have to stand on it: their
 * shadows only work on a surface of their own colour.
 */
export function NeuSurface({ accent = 'iris', className, style, ...props }: NeuSurfaceProps) {
  return (
    <div
      data-slot="neu-surface"
      className={cn('neu bg-(--neu-surface) text-(--neu-ink)', className)}
      style={{ '--neu-accent': NEU_ACCENTS[accent], ...style } as CSSProperties}
      {...props}
    />
  )
}
