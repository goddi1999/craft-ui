import type { ComponentProps, CSSProperties } from 'react'

import { ThemeSwitch } from '@/components/ui/theme-switch'
import { cn } from '@/lib/utils'

import { TOKENS } from './controller-store.constants'
import type { StoreTheme } from './controller-store.types'
import { REVEAL_CSS } from './use-store-theme'

type StorePhoneProps = ComponentProps<'div'> & { theme: StoreTheme }

/** The phone both screens live in. It carries the colours as `--store-*` variables. */
export function StorePhone({ theme, className, style, children, ...props }: StorePhoneProps) {
  return (
    <div
      data-theme={theme}
      className={cn(
        'relative isolate h-190 w-90 max-w-full shrink-0 overflow-hidden rounded-[52px] border-8 border-(--store-rim) text-(--store-text) [box-shadow:var(--store-lift)]',
        className,
      )}
      style={
        {
          ...TOKENS[theme],
          background: 'var(--store-page)',
          colorScheme: theme,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <style href="controller-store" precedence="default">
        {REVEAL_CSS}
      </style>
      {children}
    </div>
  )
}

const RAISED =
  'relative grid size-12 shrink-0 cursor-pointer place-items-center rounded-2xl bg-(--store-card) text-(--store-accent) [box-shadow:var(--store-raised)] outline-none transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:ring-2 focus-visible:ring-(--store-accent) active:scale-[0.96] motion-reduce:transition-none'

/** A square button that stands out of the surface. */
export function StoreButton({ className, ...props }: ComponentProps<'button'>) {
  return <button type="button" className={cn(RAISED, className)} {...props} />
}

type StoreThemeSwitchProps = {
  theme: StoreTheme
  onThemeChange: (next: StoreTheme, trigger: HTMLElement) => void
}

export function StoreThemeSwitch({ theme, onThemeChange }: StoreThemeSwitchProps) {
  return (
    <ThemeSwitch
      iconOnly
      theme={theme}
      onThemeChange={(next, _, trigger) => onThemeChange(next, trigger)}
      className="size-12 rounded-2xl border-transparent bg-(--store-card) text-(--store-muted) [box-shadow:var(--store-raised)] hover:border-transparent hover:bg-(--store-card) hover:text-(--store-text) focus-visible:ring-(--store-accent) active:bg-(--store-card)"
    />
  )
}

type ViewDotsProps = {
  labels: readonly string[]
  value: number
  onChange: (index: number) => void
  vertical?: boolean
  className?: string
}

/** Steps through the views of a model; the current one is long and filled. */
export function ViewDots({ labels, value, onChange, vertical, className }: ViewDotsProps) {
  return (
    <div
      role="group"
      aria-label="Views"
      className={cn('flex items-center', vertical && 'flex-col', className)}
    >
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          aria-pressed={i === value}
          onClick={() => onChange(i)}
          className={cn(
            'group grid cursor-pointer place-items-center outline-none',
            vertical ? 'h-7 w-11' : 'h-11 w-6',
          )}
        >
          <span
            className={cn(
              'rounded-full border-[1.5px] transition-[background-color,border-color,scale] duration-200 group-focus-visible:ring-2 group-focus-visible:ring-(--store-accent) group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-(--store-solid)',
              vertical ? 'size-2' : i === value ? 'h-2 w-5' : 'size-2',
              i === value
                ? 'border-(--store-accent) bg-(--store-accent)'
                : 'border-(--store-muted) bg-transparent',
            )}
          />
        </button>
      ))}
    </div>
  )
}
