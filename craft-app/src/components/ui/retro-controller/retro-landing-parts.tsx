import { CornerDownRight } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import type { RetroLandingTarget } from './retro-landing.types'

const focus =
  'outline-none focus-visible:ring-2 focus-visible:ring-(--retro-ring) focus-visible:ring-offset-2 focus-visible:ring-offset-(--retro-page)'
/** A press is answered at once; the way back is as quick. */
const press = 'transition-[scale,background-color,color] duration-150 ease-out active:scale-[0.97]'

type LinkProps = Omit<ComponentProps<'a'>, 'href' | 'target'> & {
  target: RetroLandingTarget
  onChoose: (target: RetroLandingTarget) => boolean
}

/** A link that reports where it leads before the browser goes there. */
function TargetLink({ target, onChoose, className, children, ...props }: LinkProps) {
  return (
    <a
      href={target.href}
      onClick={(event) => {
        if (!onChoose(target)) event.preventDefault()
      }}
      className={cn(focus, press, className)}
      {...props}
    >
      {children ?? target.label}
    </a>
  )
}

type NavProps = {
  items: readonly RetroLandingTarget[]
  onChoose: (target: RetroLandingTarget) => boolean
  className?: string
}

/** The pill of links at the top. */
export function RetroLandingNav({ items, onChoose, className }: NavProps) {
  return (
    <nav
      data-slot="retro-landing-nav"
      aria-label="Main"
      className={cn('rounded-full bg-(--retro-nav) p-1 text-(--retro-nav-foreground)', className)}
    >
      <ul className="flex items-center">
        {items.map((item) => (
          <li key={item.href}>
            <TargetLink
              target={item}
              onChoose={onChoose}
              className="flex h-8 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-medium hover:bg-(--retro-nav-hover)"
            >
              <CornerDownRight aria-hidden className="size-3 opacity-70" />
              {item.label}
            </TargetLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

type ActionProps = { target: RetroLandingTarget; onChoose: (target: RetroLandingTarget) => boolean }

/** The outlined button at the top right. */
export function RetroLandingAction({ target, onChoose }: ActionProps) {
  return (
    <TargetLink
      data-slot="retro-landing-action"
      target={target}
      onChoose={onChoose}
      className="flex h-10 shrink-0 items-center rounded-full border border-(--retro-border) bg-(--retro-action) px-5 text-[0.8125rem] font-medium text-(--retro-action-foreground) hover:bg-(--retro-action-hover)"
    />
  )
}

type RowLinkProps = LinkProps & { square: string; active: boolean }

/** One link of the row under the pad, with the square in its button's colour. */
export function RetroLandingRowLink({ square, active, className, target, ...props }: RowLinkProps) {
  return (
    <TargetLink
      data-slot="retro-landing-link"
      data-active={active}
      target={target}
      className={cn(
        'flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm text-(--retro-muted-foreground)',
        'hover:text-(--retro-page-foreground) data-[active=true]:text-(--retro-page-foreground)',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          'size-1.5 rounded-[1px] transition-[scale] duration-150 ease-out',
          active && 'scale-150',
          square,
        )}
      />
      {target.label}
    </TargetLink>
  )
}
