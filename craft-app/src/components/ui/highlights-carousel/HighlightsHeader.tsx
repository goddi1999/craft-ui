import type { ComponentProps, CSSProperties } from 'react'

import { cn } from '@/lib/utils'

const INSET = 'px-[max(6.25cqw,(100cqw-1260px)/2)]'

export function HighlightsHeader({ className, ...props }: ComponentProps<'header'>) {
  return (
    <header
      data-slot="highlights-header"
      className={cn(
        'mb-12 flex items-end pt-36 justify-between gap-x-20 gap-y-4 @max-[1068px]:mb-10 @max-[1068px]:pt-30 @max-[734px]:mb-8 @max-[734px]:pt-28 @max-[734px]:flex-col @max-[734px]:items-start',
        INSET,
        className,
      )}
      {...props}
    />
  )
}

export function HighlightsTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      data-slot="highlights-title"
      data-reveal=""
      className={cn(
        'text-[48px]/[52px] font-semibold tracking-[-0.011em] @max-[1068px]:text-[40px]/[44px] @max-[1068px]:tracking-[-0.01em] @max-[734px]:text-[32px]/[36px] @max-[734px]:tracking-[-0.0095em]',
        className,
      )}
      {...props}
    />
  )
}

/** A link with a small play sign, for the film behind the highlights. */
export function HighlightsLink({ className, children, style, ...props }: ComponentProps<'a'>) {
  return (
    <a
      data-slot="highlights-link"
      data-reveal=""
      style={{ '--order': 1, ...style } as CSSProperties}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-sm pb-[5px] text-[17px]/[21px] tracking-[0.002em] text-(--highlights-link) hover:underline @max-[734px]:gap-[5px] @max-[734px]:pb-0 @max-[734px]:text-[14px]/[18px] @max-[734px]:tracking-[-0.002em]',
        'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--highlights-ring)',
        className,
      )}
      {...props}
    >
      {children}
      <svg aria-hidden viewBox="0 0 18 18" className="size-[1em]" fill="none">
        <circle cx="9" cy="9" r="8.2" stroke="currentColor" strokeWidth="1.3" />
        <path
          d="M7.2 6.1v5.8L12 9z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  )
}
