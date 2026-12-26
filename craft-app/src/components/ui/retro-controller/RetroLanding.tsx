import { Sparkles } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useMemo, useState, type CSSProperties } from 'react'

import { UserCursor } from '@/components/ui/user-cursor'
import { cn } from '@/lib/utils'

import { RetroController } from './RetroController'
import './retro-controller.css'
import type { RetroControllerButton } from './retro-controller.types'
import {
  RETRO_LANDING_ACTION,
  RETRO_LANDING_CURSOR_SPOTS,
  RETRO_LANDING_CURSORS,
  RETRO_LANDING_HEADLINE,
  RETRO_LANDING_LINKS,
  RETRO_LANDING_NAV,
  RETRO_LANDING_PILLS,
  RETRO_LANDING_SQUARES,
} from './retro-landing.constants'
import { RetroLandingAction, RetroLandingNav, RetroLandingRowLink } from './retro-landing-parts'
import type { RetroLandingProps, RetroLandingTarget } from './retro-landing.types'

/** Each block comes in a moment after the one before. */
const enter = (step: number) => ({ '--retro-step': step }) as CSSProperties

/**
 * A landing page hero built round the retro pad: brand, a pill of links and a call to action on
 * top, a two-line headline, and the pad as the navigation. Its two pills and four coloured buttons
 * lead somewhere, the row under it repeats the buttons as plain links, and two named cursors keep
 * the visitor company.
 */
export function RetroLanding({
  brand = 'Pad Studio',
  nav = RETRO_LANDING_NAV,
  action = RETRO_LANDING_ACTION,
  tagline = 'Interface maker',
  headline = RETRO_LANDING_HEADLINE,
  pills = RETRO_LANDING_PILLS,
  links = RETRO_LANDING_LINKS,
  cursors = RETRO_LANDING_CURSORS,
  body = 'bone',
  buttons = 'classic',
  view = 'front',
  pressed,
  wordmark,
  animated = true,
  onNavigate,
  className,
  ...props
}: RetroLandingProps) {
  const reduced = useReducedMotion() === true
  // the button that is down on the pad, and the one whose link is being pressed
  const [active, setActive] = useState<RetroControllerButton | null>(null)
  const [linked, setLinked] = useState<RetroControllerButton | null>(null)

  const down = useMemo(() => (linked ? [...(pressed ?? []), linked] : pressed), [pressed, linked])

  /** True when the browser may follow the link. */
  const choose = (target: RetroLandingTarget) => onNavigate?.(target) !== false
  const targets: Partial<Record<RetroControllerButton, RetroLandingTarget>> = {
    select: pills[0],
    start: pills[1],
    ...Object.fromEntries(links.map((link) => [link.button, link])),
  }
  const handlePress = (button: RetroControllerButton) => {
    setActive(button)
    const target = targets[button]
    // the pad has no href of its own: it goes where the link of the same colour goes
    if (target && choose(target)) window.location.assign(target.href)
  }

  return (
    <section
      data-slot="retro-landing"
      data-body={body}
      data-buttons={buttons}
      data-animated={animated && !reduced}
      className={cn(
        '@container relative isolate flex w-full flex-col overflow-hidden rounded-2xl bg-(--retro-page) text-(--retro-page-foreground)',
        className,
      )}
      {...props}
    >
      <div
        aria-hidden
        data-slot="retro-landing-dots"
        className="absolute inset-0 -z-10 [background-image:radial-gradient(var(--retro-dot)_1px,transparent_1.5px)] [background-size:14px_14px] opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)]"
      />

      <header
        style={enter(0)}
        className="retro-enter grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 pt-5 @3xl:grid-cols-[1fr_auto_1fr] @3xl:px-[11.5%] @3xl:pt-[5.5%]"
      >
        <a
          href="#"
          onClick={(event) => event.preventDefault()}
          className="justify-self-start rounded-sm text-lg font-medium tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-(--retro-ring)"
        >
          {brand}
        </a>
        <RetroLandingNav
          items={nav}
          onChoose={choose}
          className="order-last col-span-2 justify-self-center @3xl:order-none @3xl:col-span-1"
        />
        <div className="justify-self-end">
          <RetroLandingAction target={action} onChoose={choose} />
        </div>
      </header>

      <div className="relative flex flex-col items-center px-5 pt-[7%] text-center">
        <p
          style={enter(1)}
          className="retro-enter flex items-center gap-1.5 text-[0.8125rem] font-medium text-(--retro-muted-foreground)"
        >
          <Sparkles aria-hidden className="size-3.5" />
          {tagline}
        </p>
        <h2
          style={enter(2)}
          className="retro-enter mt-[2.2%] text-[clamp(1.875rem,5.5cqw,4.25rem)] leading-[1.04] font-medium tracking-[-0.04em] text-balance"
        >
          {headline.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>

        <div
          style={enter(3)}
          className="retro-enter -mt-[1%] w-full max-w-[26rem] @3xl:w-[68%] @3xl:max-w-none"
        >
          <RetroController
            body={body}
            buttons={buttons}
            view={view}
            wordmark={wordmark}
            animated={animated}
            pressed={down}
            labels={{
              select: pills[0].label,
              start: pills[1].label,
              ...Object.fromEntries(links.map((link) => [link.button, link.label])),
            }}
            onPress={handlePress}
            onRelease={() => setActive(null)}
          />
        </div>

        {cursors.slice(0, RETRO_LANDING_CURSOR_SPOTS.length).map((cursor, index) => (
          <UserCursor
            key={cursor.name}
            data-slot="retro-landing-cursor"
            name={cursor.name}
            color={cursor.color}
            labelTextColor={cursor.labelTextColor ?? 'ink'}
            trigger="always"
            tilt={RETRO_LANDING_CURSOR_SPOTS[index].tilt}
            size={30}
            className={cn(
              'absolute! hidden h-[22%] w-[19%] @3xl:block',
              RETRO_LANDING_CURSOR_SPOTS[index].className,
            )}
          />
        ))}
      </div>

      <ul
        style={enter(4)}
        className="retro-enter mx-auto grid w-fit grid-cols-2 items-center gap-x-4 gap-y-1 px-5 pt-[1%] pb-6 @md:flex @3xl:gap-x-7 @3xl:pb-[6.5%]"
      >
        {links.map((link) => (
          <li key={link.button}>
            <RetroLandingRowLink
              target={link}
              onChoose={choose}
              square={RETRO_LANDING_SQUARES[link.button]}
              active={active === link.button}
              onPointerDown={() => setLinked(link.button)}
              onPointerUp={() => setLinked(null)}
              onPointerLeave={() => setLinked(null)}
              onPointerCancel={() => setLinked(null)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
