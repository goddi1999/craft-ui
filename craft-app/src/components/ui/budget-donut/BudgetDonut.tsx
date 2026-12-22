/* The ring is drawn from springs that one rAF loop integrates outside React; each frame bumps a
   counter to re-render, and render reads the springs. That is the point of the refs, so the
   compiler's no-refs-in-render rule is off for this file. */
/* eslint-disable react-hooks/refs */
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import {
  BIG,
  CX,
  CY,
  DEFAULT_BUDGET,
  DEPTH,
  DROP,
  H,
  HOLE,
  LIFT_OUT,
  LIFT_UP,
  PLOT,
  ROUND,
  SPRINGS,
  SWELL,
  TILT,
  VIEWS,
  W,
  formatDollars,
} from './budget-donut.constants'
import type { BudgetDonutProps, BudgetDonutView, Pt, Spring } from './budget-donut.types'
import {
  clamp01,
  facing,
  line,
  mix,
  monoSteps,
  outline,
  rad,
  spansFor,
  spring,
  stepSpring,
} from './budget-donut.utils'

import './budget-donut.css'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Keeps one spring per slice, growing or shrinking the list when the data does. */
function useSprings(count: number, x: number) {
  const ref = useRef<Spring[]>([])
  while (ref.current.length < count) ref.current.push(spring(x))
  ref.current.length = count
  return ref
}

/** The figure in the middle: each digit rolls in from a blur when it changes. */
function RollingFigure({ value, up }: { value: string; up: boolean }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {value.split('').map((c, i) => (
        <span key={`${value.length - i}`} className="relative inline-block">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={c}
              className="inline-block"
              initial={{ y: up ? '0.3em' : '-0.3em', opacity: 0, filter: 'blur(3px)' }}
              animate={{ y: '0em', opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(3px)', transition: { duration: 0.14 } }}
              transition={{ duration: 0.45, ease: [0.34, 1.45, 0.64, 1], delay: i * 0.03 }}
            >
              {c}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

/**
 * A month's budget as a ring of soft slices, one a category. Tap one and it comes forward, the
 * others step back, and the figure in the middle rolls to what that category costs. Flat is the
 * ring from above; 3D is the same ring lying on the table with walls under it, and switching
 * tips it over in one turn while the slices rise out of the table.
 *
 * Plain SVG, no 3D engine: a point at angle a, radius r and height z sits at
 * (r cos, r sin × tilt − z). Walls are drawn far to near, then the tops, the lifted slice last.
 */
export function BudgetDonut({
  data = DEFAULT_BUDGET,
  title = 'Budget',
  tone = 'Colour',
  defaultView = '3D',
  depth = DEPTH,
  hole = HOLE,
  formatValue = formatDollars,
  className,
  style,
  ...props
}: BudgetDonutProps) {
  const count = data.length
  const total = data.reduce((s, c) => s + c.amount, 0)
  const spans = useMemo(() => spansFor(data.map((c) => c.amount)), [data])
  const mono = useMemo(() => monoSteps(count), [count])

  const root = useRef<HTMLDivElement>(null)
  const uid = useId()
  const [sel, setSel] = useState<number | null>(null)
  const [hot, setHot] = useState<number | null>(null)
  const [view, setView] = useState<BudgetDonutView>(defaultView)
  const [, setFrame] = useState(0)
  const solid = view === '3D'

  /* the slice drawn last: the lifted one, and still the one coming down until another is
     lifted, so it never sinks under its neighbours on the way back into the ring */
  const top = useRef<number | null>(null)
  const lift = useSprings(count, 0)
  const hov = useSprings(count, 0)
  const drop = useSprings(count, 1)
  const rise = useSprings(count, solid ? 1 : 0)
  const tip = useRef<Spring>(spring(solid ? 1 : 0))
  const raf = useRef(0)
  const seen = useRef(false)
  const prevSel = useRef<number | null>(null)

  /* one rAF moves every spring, and only while one is moving */
  const kick = () => {
    if (raf.current) return
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000)
      last = now
      let moving = false
      const run = (list: Spring[], [k, c]: readonly [number, number]) =>
        list.forEach((s) => {
          if (stepSpring(s, k, c, dt)) moving = true
        })
      run(lift.current, SPRINGS.lift)
      run(hov.current, SPRINGS.hover)
      run(drop.current, SPRINGS.drop)
      run([tip.current], SPRINGS.tip)
      run(rise.current, SPRINGS.rise)
      setFrame((f) => f + 1)
      raf.current = moving ? requestAnimationFrame(step) : 0
    }
    raf.current = requestAnimationFrame(step)
  }

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  /* first view: the slices fall into the ring one after another */
  useEffect(() => {
    const el = root.current
    if (!el) return
    if (reducedMotion()) {
      drop.current.forEach((s) => (s.x = s.to = 0))
      seen.current = true
      kick()
      return
    }
    const timers: number[] = []
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting) || seen.current) return
      seen.current = true
      drop.current.forEach((s, i) => {
        timers.push(
          window.setTimeout(() => {
            s.to = 0
            kick()
          }, 120 + i * 90),
        )
      })
    })
    io.observe(el)
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* a change of view: over it goes, and the slices rise once it is on its way down; standing
     up, they sink first */
  const was = useRef(solid)
  useEffect(() => {
    if (was.current === solid) return
    was.current = solid
    const to = solid ? 1 : 0
    if (reducedMotion()) {
      ;[tip.current, ...rise.current].forEach((s) => {
        s.x = s.to = to
        s.v = 0
      })
      kick()
      return
    }
    const timers = rise.current.map((s, i) =>
      window.setTimeout(
        () => {
          s.to = to
          kick()
        },
        solid ? 340 + i * 80 : i * 30,
      ),
    )
    timers.push(
      window.setTimeout(
        () => {
          tip.current.to = to
          kick()
        },
        solid ? 0 : 120,
      ),
    )
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solid])

  const pick = (i: number | null) => {
    const next = i === sel ? null : i
    lift.current.forEach((s, k) => (s.to = k === next ? 1 : 0))
    if (next !== null) top.current = next
    prevSel.current = sel
    setSel(next)
    kick()
  }

  const point = (i: number | null) => {
    if (i === hot) return
    hov.current.forEach((s, k) => (s.to = k === i ? 1 : 0))
    setHot(i)
    kick()
  }

  const t = tip.current.x
  const tilt = mix(TILT, t)
  const big = mix(BIG, t)
  const table = CY + (depth / 2) * t

  /* one slice as it is this frame: its top, and the walls under it */
  const slice = (i: number) => {
    const [s0, s1] = spans[i]
    const turn = 360 * t
    const m = rad((s0 + s1) / 2 + turn)
    const L = lift.current[i].x
    const up = hov.current[i].x * (1 - clamp01(L))
    const d = drop.current[i].x
    const ro = big + (L * SWELL + up * 2 - d * 14) * (1 - t)
    const ri = (big * hole) / 100 - d * 14 * (1 - t)
    const pts = outline(s0 + turn, s1 + turn, ri, ro, mix(ROUND, t))
    const tall = Math.max(0, depth * rise.current[i].x)
    const ox = CX + Math.cos(m) * L * LIFT_OUT * t
    const oy =
      table +
      Math.sin(m) * L * LIFT_OUT * t * tilt -
      (L * LIFT_UP * (1 - Math.max(0, Math.sin(m))) + up * 3 + d * DROP) * t
    const at =
      (z: number) =>
      ([x, y]: Pt): Pt => [ox + x, oy + y * tilt - z]
    return {
      top: `M ${line(pts.map(at(tall)))} Z`,
      walls:
        tall < 0.3
          ? []
          : facing(pts).map((run) => ({
              d: `M ${line(run.map(at(tall + 0.5)))} L ${line([...run].reverse().map(at(0)))} Z`,
              y: run.reduce((sum, p) => sum + p[1], 0) / run.length,
            })),
    }
  }

  const colour = (i: number) =>
    tone === 'Mono'
      ? `color-mix(in oklab, var(--foreground) ${mono[i]}%, var(--card))`
      : data[i].hue

  const all = data.map((_, i) => slice(i))
  /* nearly home, the lifted slice goes back to its own place in the order */
  const last =
    top.current !== null && top.current < count && lift.current[top.current].x > 0.08
      ? top.current
      : null
  const rest = data.map((_, i) => i).filter((i) => i !== last)
  const walls = rest
    .flatMap((i) => all[i].walls.map((w, k) => ({ ...w, i, k })))
    .sort((a, b) => a.y - b.y)

  const sliceProps = (i: number) => ({
    style: {
      '--c': colour(i),
      opacity: clamp01(1 - drop.current[i].x) ** 2,
    } as CSSProperties,
    'data-dim': (sel !== null && sel !== i) || undefined,
    onPointerEnter: () => point(i),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation()
      pick(i)
    },
  })

  const shown = sel === null ? total : data[sel].amount
  const rollUp = sel === null ? prevSel.current !== null : true
  const pct = (n: number) => Math.round((n / (total || 1)) * 100)

  return (
    <div
      data-slot="budget-donut"
      ref={root}
      className={cn(
        'bg-card text-card-foreground flex max-w-full flex-col gap-4 rounded-3xl border p-5 shadow-sm',
        className,
      )}
      style={{ width: W, ...style }}
      {...props}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        <div role="radiogroup" aria-label="View" className="bg-muted flex rounded-full p-0.5">
          {VIEWS.map((x) => (
            <button
              key={x}
              type="button"
              role="radio"
              aria-checked={view === x}
              className="text-muted-foreground aria-checked:text-foreground focus-visible:ring-ring relative h-7 rounded-full px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2"
              onClick={() => setView(x)}
            >
              {view === x && (
                <motion.span
                  layoutId={`${uid}-thumb`}
                  className="bg-background absolute inset-0 rounded-full shadow-sm"
                  transition={{ type: 'spring', stiffness: 380, damping: 39 }}
                />
              )}
              <span className="relative">{x}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative mx-auto"
        style={{ width: PLOT, height: H }}
        onPointerLeave={() => point(null)}
        onClick={() => sel !== null && pick(null)}
      >
        <svg
          width={PLOT}
          height={H}
          viewBox={`0 0 ${PLOT} ${H}`}
          aria-hidden
          className="overflow-visible"
        >
          {walls.map(({ i, k, d }) => (
            <path key={`w${i}-${k}`} data-part="wall" d={d} {...sliceProps(i)} />
          ))}
          {rest.map((i) => (
            <path key={`t${i}`} data-part="top" d={all[i].top} {...sliceProps(i)} />
          ))}
          {last !== null && (
            <g>
              {all[last].walls.map((w, k) => (
                <path key={k} data-part="wall" d={w.d} {...sliceProps(last)} />
              ))}
              <path data-part="top" d={all[last].top} {...sliceProps(last)} />
            </g>
          )}
        </svg>

        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ top: CY }}
        >
          <span
            role="img"
            aria-label={
              sel === null
                ? `Total ${formatValue(shown)}`
                : `${data[sel].name} ${formatValue(shown)}`
            }
            className="text-2xl font-semibold tracking-tight tabular-nums"
          >
            <RollingFigure value={formatValue(shown)} up={rollUp} />
          </span>
        </div>
      </div>

      <div role="radiogroup" aria-label="Category" className="flex flex-wrap gap-1">
        {data.map((c, i) => (
          <button
            key={c.name}
            type="button"
            role="radio"
            aria-checked={sel === i}
            data-part="key"
            data-dim={(sel !== null && sel !== i) || undefined}
            style={{ '--c': colour(i) } as CSSProperties}
            className="hover:bg-muted aria-checked:bg-muted focus-visible:ring-ring flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs outline-none focus-visible:ring-2"
            onClick={() => pick(i)}
            onPointerEnter={() => point(i)}
            onPointerLeave={() => point(null)}
          >
            <span className="size-2 rounded-full bg-(--c)" />
            <span className="font-medium">{c.name}</span>
            <span className="text-muted-foreground tabular-nums">{pct(c.amount)}%</span>
          </button>
        ))}
      </div>
    </div>
  )
}
