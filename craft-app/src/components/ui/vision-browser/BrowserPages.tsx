import { AnimatePresence, motion, useIsPresent, type Variants } from 'motion/react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { GLASS } from './glass'
import { useGlide } from './use-glide'
import { usePageTurn, type Turn } from './use-page-turn'

/** The move of the controller shop without its bounce: past the edge there is nothing to show. */
const SPRING = { type: 'spring', duration: 0.6, bounce: 0 } as const
/** Height of the window: upright as a page, and low as a film. */
const PAGE_HEIGHT = 'min(41rem, 76svh)'
const FILM_HEIGHT = 'min(27rem, 50svh)'
/** The page underneath moves this much of the way, so it seems further back. */
const BEHIND = '-30%'

/** How a page comes in: 1 from below, -1 from behind, 0 fades. */
export type PageMove = { direction: Turn | 0; atEnd: boolean }

// Motion writes `y` into the style on every frame. The bent window copies styles, so it moves too.
const PAGE: Variants = {
  enter: ({ direction }: PageMove) =>
    direction === 0
      ? { y: 0, opacity: 0 }
      : direction === 1
        ? { y: '100%', opacity: 1 }
        : { y: BEHIND, opacity: 0.5 },
  rest: { y: 0, opacity: 1 },
  leave: ({ direction }: PageMove) =>
    direction === 0
      ? { opacity: 0 }
      : direction === 1
        ? { y: BEHIND, opacity: 0.5 }
        : { y: '100%', opacity: 1 },
}

type PageProps = { order: number; move: PageMove; children: ReactNode }

function Page({ order, move, children }: PageProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const isPresent = useIsPresent()
  const { atEnd } = move

  // scrolled up into this page: go on from its last line
  useLayoutEffect(() => {
    if (atEnd) scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
    // only on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <motion.div
      ref={scroller}
      inert={!isPresent}
      custom={move}
      variants={PAGE}
      initial="enter"
      animate="rest"
      exit="leave"
      transition={move.direction === 0 ? { duration: 0.2 } : SPRING}
      // later pages lie on top, on the way there and on the way back
      style={{ zIndex: order }}
      className="@container absolute inset-0 overflow-y-auto overscroll-y-contain bg-background [scrollbar-width:thin]"
    >
      {children}
    </motion.div>
  )
}

type BrowserPagesProps = PageProps & {
  /** A new one opens a new page. */
  pageKey: string
  onTurn: (turn: Turn) => void
  /** Wide and low, like a film. */
  isScreen: boolean
}

/** The window: a rim of glass that stays, and the pages that move inside it. Pages with a tab lie in a column; scrolling past the end of one opens the next. */
export function BrowserPages({
  pageKey,
  order,
  move,
  onTurn,
  isScreen,
  children,
}: BrowserPagesProps) {
  const root = useRef<HTMLDivElement>(null)
  usePageTurn(root, onTurn)
  const film = useGlide(isScreen ? 1 : 0)

  return (
    <div
      data-slot="vision-browser-window"
      // the corners share one centre: 32 px outside, 8 px of rim, 24 px inside
      className={cn(GLASS, 'rounded-[2rem] p-2 shadow-xl')}
      style={{ height: `calc(${PAGE_HEIGHT} * ${1 - film} + ${FILM_HEIGHT} * ${film})` }}
    >
      <div
        ref={root}
        data-slot="vision-browser-pages"
        className="relative isolate size-full overflow-hidden rounded-3xl bg-background"
      >
        <AnimatePresence initial={false} custom={move}>
          <Page key={pageKey} order={order} move={move}>
            {children}
          </Page>
        </AnimatePresence>
        {/* the inner edge, drawn over every page alike */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-50 rounded-[inherit] ring-1 ring-foreground/10 ring-inset"
        />
      </div>
    </div>
  )
}
