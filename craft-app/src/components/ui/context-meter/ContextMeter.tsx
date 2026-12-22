import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState, type CSSProperties } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import {
  COLS,
  DEFAULT_COMPACT,
  DEFAULT_KINDS,
  DOT,
  GAP,
  WINDOW,
  formatK,
} from './context-meter.constants'
import type { ContextMeterProps } from './context-meter.types'
import { corners, monoSteps, orderOf, ownersFor, rippleDelays } from './context-meter.utils'

import './context-meter.css'

/** A digit that changes rises a hair out of a 2px blur and lands a touch past its mark, left to
 *  right 70ms apart: from below when the figure grows, from above when it shrinks. Keyed by
 *  place (from the right) and value, so a digit that did not change never moves. */
function RollingFigure({ text, up }: { text: string; up: boolean }) {
  const chars = text.split('')
  return (
    <span className="inline-flex" aria-hidden="true">
      {chars.map((c, i) => {
        const place = chars.length - 1 - i
        if (!/[0-9]/.test(c)) return <span key={`s${place}`}>{c}</span>
        return (
          <span key={`p${place}`} className="relative inline-block">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={c}
                className="inline-block"
                initial={{ y: up ? '0.18em' : '-0.18em', opacity: 0, filter: 'blur(2px)' }}
                animate={{ y: '0em', opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(2px)', transition: { duration: 0.16 } }}
                transition={{ duration: 0.5, ease: [0.34, 1.45, 0.64, 1], delay: i * 0.07 }}
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </span>
        )
      })}
    </span>
  )
}

/**
 * A model's context window as a field of dots, one per thousand tokens, or as one stacked bar.
 * Each kind of content fills its own band. Point at a chip or a dot and that kind lights while
 * the rest fall back, and the big number rolls to its share. Compact folds one kind down: its
 * dots go out in a ripple, the bands after it close up, and the count rolls down with them.
 *
 * Every dot is an index: compacting changes which kind each index belongs to, and the colour
 * change is the animation, so no dot ever moves.
 */
export function ContextMeter({
  kinds = DEFAULT_KINDS,
  window: size = WINDOW,
  compact: fold = DEFAULT_COMPACT,
  variant = 'Bar',
  tone = 'Colour',
  onCompactChange,
  className,
  style,
  ...props
}: ContextMeterProps) {
  const [compact, setCompact] = useState(false)
  const [hot, setHot] = useState<string | null>(null)
  /* the swap only plays once Compact has been pressed: on first paint there is nothing to swap
     from */
  const [moved, setMoved] = useState(false)

  const model = useMemo(() => {
    const before = kinds.map((c) => c.k)
    const after = kinds.map((c) => (c.id === fold.id ? fold.k : c.k))
    const order = orderOf(before)
    const owners = [ownersFor(order, before, size), ownersFor(order, after, size)]
    return { before, after, order, owners, delays: rippleDelays(owners[0], owners[1]) }
  }, [kinds, fold.id, fold.k, size])

  const sizes = compact ? model.after : model.before
  const used = sizes.reduce((a, b) => a + b, 0)
  const owner = model.owners[compact ? 1 : 0]
  const was = model.owners[compact ? 0 : 1]

  const hotKind = hot ? kinds.findIndex((c) => c.id === hot) : -1
  const target = hotKind >= 0 ? sizes[hotKind] : used
  /* which way the wheels turn: up for more, down for less */
  const [roll, setRoll] = useState({ last: target, up: true })
  if (target !== roll.last) setRoll({ last: target, up: target > roll.last })

  const mono = monoSteps(kinds.length)
  const palette = Object.fromEntries(
    model.order.map((ci, n) => [
      `--k-${kinds[ci].id}`,
      tone === 'Mono'
        ? `color-mix(in oklab, var(--foreground) ${mono[n]}%, var(--card))`
        : kinds[ci].hue,
    ]),
  )
  const kindVar = (o: number | null) =>
    o === null ? 'var(--ctx-empty)' : `var(--k-${kinds[o].id})`
  const wave = moved ? (compact ? 'a' : 'b') : undefined

  const toggle = () => {
    setMoved(true)
    setCompact(!compact)
    onCompactChange?.(!compact)
  }

  return (
    <div
      data-slot="context-meter"
      data-hot={hot || undefined}
      className={cn(
        'bg-card text-card-foreground flex w-[340px] max-w-full flex-col gap-4 rounded-3xl border p-5 shadow-sm',
        className,
      )}
      style={{ ...palette, ...style } as CSSProperties}
      onPointerLeave={() => setHot(null)}
      {...props}
    >
      <div className="flex items-center justify-between">
        <span className="text-base font-semibold tracking-tight">Context</span>
        <Button size="sm" variant={compact ? 'ghost' : 'outline'} onClick={toggle}>
          {compact ? 'Undo' : 'Compact'}
        </Button>
      </div>

      <div className="flex items-baseline gap-2" aria-live="polite">
        <span className="text-4xl font-semibold tracking-tight tabular-nums">
          <span className="sr-only">{formatK(target)}</span>
          <RollingFigure text={formatK(target)} up={roll.up} />
        </span>
        <span className="text-muted-foreground text-sm">
          {hotKind >= 0 ? kinds[hotKind].name : `of ${size}K`}
        </span>
      </div>

      {variant === 'Bar' ? (
        /* one segment per kind, as wide as its share, and the room left as a faint tail. The
           widths are real flex-grow transitions, so the corners stay true every frame; the
           folded kind gives a squeeze and a softer one runs down the bar after it. `data-wave`
           flips a/b on every press, which restarts the keyframes */
        <div data-part="bar" data-wave={wave} aria-hidden="true" className="flex h-7 gap-0.5">
          {model.order.map((ci, n) => {
            const c = kinds[ci]
            return (
              <i
                key={c.id}
                data-part="seg"
                data-dim={(hot !== null && c.id !== hot) || undefined}
                style={
                  {
                    flexGrow: sizes[ci],
                    background: `var(--k-${c.id})`,
                    ...corners(n === 0, false),
                    '--ctx-wave': `${n * 55}ms`,
                    '--ctx-give': c.id === fold.id ? 0.78 : 0.93,
                  } as CSSProperties
                }
                onPointerEnter={() => setHot(c.id)}
              />
            )
          })}
          <i
            data-part="seg"
            data-room
            data-dim={hot !== null || undefined}
            style={{ flexGrow: Math.max(0, size - used), ...corners(false, true) }}
            onPointerEnter={() => setHot(null)}
          />
        </div>
      ) : (
        <div
          data-part="field"
          data-wave={wave}
          aria-hidden="true"
          className="grid justify-center"
          style={{ gridTemplateColumns: `repeat(${COLS}, ${DOT}px)`, gridAutoRows: DOT, gap: GAP }}
        >
          {owner.map((o, i) => {
            const delay = model.delays[i]
            return (
              <i
                /* a dot that changes kind is a new element, so its swap animation starts
                   again; the rest keep theirs */
                key={moved && delay ? `${i}${compact ? '+' : '-'}` : i}
                data-part="dot"
                data-swap={moved && delay ? (o === null ? 'drain' : 'fill') : undefined}
                data-dim={(hot !== null && (o === null || kinds[o].id !== hot)) || undefined}
                style={
                  {
                    background: kindVar(o),
                    animationDelay: delay ? `${delay}ms` : undefined,
                    '--was': kindVar(was[i]),
                    '--now': kindVar(o),
                  } as CSSProperties
                }
                onPointerEnter={() => setHot(o === null ? null : kinds[o].id)}
              />
            )
          })}
        </div>
      )}

      <div className="-mx-1.5 flex flex-wrap">
        {model.order.map((ci) => {
          const c = kinds[ci]
          return (
            <button
              key={c.id}
              type="button"
              data-on={hot === c.id || undefined}
              className="text-muted-foreground hover:text-foreground data-on:bg-muted data-on:text-foreground focus-visible:ring-ring flex items-center gap-1.5 rounded-full px-1.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2"
              onPointerEnter={() => setHot(c.id)}
              onFocus={() => setHot(c.id)}
              onBlur={() => setHot(null)}
            >
              <i className="size-2 rounded-full" style={{ background: `var(--k-${c.id})` }} />
              {c.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
