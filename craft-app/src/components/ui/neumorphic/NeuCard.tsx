import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

export type NeuCardProps = ComponentProps<'div'> & {
  /** Stands out of the surface, or is a hollow in it. @default 'raised' */
  variant?: 'raised' | 'inset'
}

export function NeuCard({ variant = 'raised', className, ...props }: NeuCardProps) {
  return (
    <div
      data-slot="neu-card"
      className={cn(
        'bg-(--neu-surface) p-6 [--neu-radius:1.5rem]',
        variant === 'raised' ? 'neu-raised' : 'neu-inset',
        className,
      )}
      {...props}
    />
  )
}
