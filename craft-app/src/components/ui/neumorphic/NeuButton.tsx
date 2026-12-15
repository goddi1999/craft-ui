import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  [
    'neu-raised neu-press inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap',
    'outline-none focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--neu-label)',
    'disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        surface: 'bg-(--neu-surface) text-(--neu-ink) aria-pressed:text-(--neu-label)',
        // dark on the accent, because white is too faint on these soft colours
        accent: [
          'bg-(--neu-accent) text-[color-mix(in_oklab,var(--neu-accent)_18%,#0c0d12)]',
          '[&:is(:active,[aria-pressed=true])]:[--neu-light:rgb(255_255_255/0.22)]',
          '[&:is(:active,[aria-pressed=true])]:[--neu-shade:rgb(20_22_40/0.32)]',
        ],
      },
      size: {
        default: 'h-11 px-6 [--neu-depth:0.5] [--neu-radius:0.875rem]',
        sm: 'h-9 px-4 [--neu-depth:0.4] [--neu-radius:0.75rem]',
        icon: 'size-11 [--neu-depth:0.5] [--neu-radius:0.875rem]',
      },
    },
    defaultVariants: { variant: 'surface', size: 'default' },
  },
)

export type NeuButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Puts the looks on the child, for example a link. @default false */
    asChild?: boolean
  }

/** Sinks into the surface while it is held. With `aria-pressed` it stays down, as a toggle. */
export function NeuButton({ variant, size, asChild = false, className, ...props }: NeuButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      data-slot="neu-button"
      {...(asChild ? {} : { type: 'button' as const })}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
