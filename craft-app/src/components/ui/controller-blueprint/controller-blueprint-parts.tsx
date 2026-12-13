import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

/** The clean grey button that starts the reveal. */
export function TriggerButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      data-slot="controller-blueprint-trigger"
      className={cn(
        'inline-flex h-10 items-center justify-center rounded-full bg-[#EFEFEF] px-5 text-sm font-medium text-[#1C1C1E] outline-none',
        'transition-[scale,background-color,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#E4E4E4] active:scale-[0.97] motion-reduce:active:scale-100',
        'focus-visible:ring-2 focus-visible:ring-[#8E8E93] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
        'dark:bg-[#2C2C2E] dark:text-white dark:hover:bg-[#3A3A3C]',
        className,
      )}
      {...props}
    />
  )
}

/** Two typed lines that sit beside the part the camera is on. */
export function Callout() {
  return (
    <div
      data-part="callout"
      data-side="bottom"
      className={cn(
        'pointer-events-none absolute z-20 flex flex-col gap-1 font-mono opacity-0',
        'data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-[12%] data-[side=bottom]:items-center data-[side=bottom]:text-center',
        'data-[side=left]:top-1/2 data-[side=left]:left-[7%] data-[side=left]:max-w-[42%] data-[side=left]:-translate-y-1/2',
        'data-[side=right]:top-1/2 data-[side=right]:right-[7%] data-[side=right]:max-w-[42%] data-[side=right]:-translate-y-1/2 data-[side=right]:items-end data-[side=right]:text-right',
      )}
    >
      <span
        data-line="0"
        className="min-h-[1.2em] text-[13px] leading-tight font-semibold tracking-[0.22em] text-[var(--bp-text)]"
      />
      <span
        data-line="1"
        className="min-h-[1.2em] text-[10px] leading-tight tracking-[0.14em] text-[var(--bp-accent)]"
      />
    </div>
  )
}

/** The opening flare: a point of light with a horizontal streak. */
export function Flare() {
  return (
    <div
      data-part="flare"
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 z-30 size-0 opacity-0"
    >
      <span className="absolute top-0 left-0 size-40 -translate-1/2 rounded-full bg-[radial-gradient(closest-side,white,var(--bp-accent)_30%,transparent_70%)]" />
      <span className="absolute top-0 left-0 h-[3px] w-[150cqw] -translate-1/2 bg-[linear-gradient(to_right,transparent,var(--bp-accent)_35%,white,var(--bp-accent)_65%,transparent)] blur-[1px]" />
    </div>
  )
}

/** A band of light that crosses the shot once. */
export function Sweep() {
  return (
    <span
      data-part="sweep"
      aria-hidden
      className="pointer-events-none absolute -inset-y-1/4 left-0 z-10 w-1/3 bg-[linear-gradient(to_right,transparent,var(--bp-accent),transparent)] opacity-0 blur-xl"
      style={{ transform: 'translateX(-150%) skewX(-20deg)' }}
    />
  )
}

/** Covers the viewport for a cut between shots. */
export function Shutter() {
  return (
    <span
      data-part="shutter"
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 opacity-0"
      style={{ background: 'var(--bp-bg)' }}
    />
  )
}
