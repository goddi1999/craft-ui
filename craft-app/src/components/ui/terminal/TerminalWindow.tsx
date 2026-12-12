import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

export type TerminalWindowProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** Centred in the title bar. */
  title?: ReactNode
  /** Right side of the title bar, e.g. a variant select. */
  actions?: ReactNode
  /** Red, amber and green dots. @default true */
  controls?: boolean
}

const LIGHTS = ['#FF5F57', '#FEBC2E', '#28C840'] as const

/** A macOS-style terminal: title bar on top, monospace output below. */
export function TerminalWindow({
  title,
  actions,
  controls = true,
  className,
  children,
  ...props
}: TerminalWindowProps) {
  return (
    <div
      data-slot="terminal-window"
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-2xl bg-black text-[#E6E6E6] shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_12px_32px_-12px_rgb(0_0_0/0.5)] scheme-dark',
        className,
      )}
      {...props}
    >
      <div
        data-slot="terminal-titlebar"
        className="grid h-11 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-white/10 bg-[#1C1C1E] px-4"
      >
        <div className="flex gap-2" aria-hidden>
          {controls
            ? LIGHTS.map((color) => (
                <span key={color} className="size-3 rounded-full" style={{ background: color }} />
              ))
            : null}
        </div>
        <span className="truncate text-sm text-white/60">{title}</span>
        <div className="flex justify-end">{actions}</div>
      </div>
      <div
        data-slot="terminal-body"
        className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[13px] leading-[1.2] whitespace-pre"
      >
        {children}
      </div>
    </div>
  )
}
