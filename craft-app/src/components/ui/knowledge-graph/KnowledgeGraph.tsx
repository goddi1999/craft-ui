import { useReducedMotion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'

import { cn } from '@/lib/utils'

import { ACCENT, DRAG_SLOP, FOCUS_R, LEAVE_MS, NODE_R } from './knowledge-graph.constants'
import type { KnowledgeGraphNote, KnowledgeGraphProps } from './knowledge-graph.types'
import { edgeKey } from './force-sim'
import { DetailPanel, GraphHeader } from './knowledge-graph-parts'
import { labelLines } from './knowledge-graph.utils'
import { useForceGraph } from './use-force-graph'

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}

type Press = { id: string; pointerId: number; x: number; y: number; dragging: boolean }

/**
 * An Obsidian-style local graph: the focused note and every note it links to. Hover lights a
 * note's neighbours in purple, click recentres on it and swaps the panel, drag moves a note.
 */
export function KnowledgeGraph({
  notes,
  defaultFocusId,
  title = 'Notes Graph',
  height = 560,
  accent = ACCENT,
  onFocusChange,
  className,
}: KnowledgeGraphProps) {
  const reduced = useReducedMotion() ?? false
  const byId = useMemo(() => new Map(notes.map((note) => [note.id, note])), [notes])
  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>(notes.map((note) => [note.id, new Set<string>()]))
    for (const note of notes) {
      for (const link of note.links) {
        if (link === note.id || !map.has(link)) continue
        map.get(note.id)?.add(link)
        map.get(link)?.add(note.id)
      }
    }
    return map
  }, [notes])

  const [focusId, setFocusId] = useState(() => defaultFocusId ?? notes[0]?.id ?? '')
  const [history, setHistory] = useState<string[]>([])
  const [leaving, setLeaving] = useState<string[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const [areaRef, size] = useSize<HTMLDivElement>()
  const svgRef = useRef<SVGSVGElement>(null)
  const press = useRef<Press | null>(null)
  const timers = useRef<number[]>([])

  const ids = useMemo(() => [focusId, ...(adjacency.get(focusId) ?? [])], [focusId, adjacency])
  const linked = useCallback((a: string, b: string) => adjacency.get(a)?.has(b) ?? false, [adjacency])
  const pairs = useCallback(
    (list: readonly string[]) => {
      const out: [string, string][] = []
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) if (linked(list[i], list[j])) out.push([list[i], list[j]])
      return out
    },
    [linked],
  )
  const edges = useMemo(() => pairs(ids), [pairs, ids])

  const sim = useForceGraph({
    width: size.width,
    height: size.height,
    ids,
    edges,
    focusId,
    reduced,
  })

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const open = (id: string, fromHistory = false) => {
    if (id === focusId || !byId.has(id)) return
    const next = new Set([id, ...(adjacency.get(id) ?? [])])
    const gone = ids.filter((n) => !next.has(n))
    setLeaving((prev) => [...prev.filter((n) => !next.has(n)), ...gone])
    timers.current.push(
      window.setTimeout(() => setLeaving((prev) => prev.filter((n) => !gone.includes(n))), LEAVE_MS),
    )
    if (fromHistory) setHistory((prev) => prev.slice(0, -1))
    else setHistory((prev) => [...prev, focusId])
    setFocusId(id)
    setHovered(null)
    onFocusChange?.(id)
  }

  const back = () => {
    const previous = history.at(-1)
    if (previous) open(previous, true)
  }

  // pointer: a short press is a click (recentre), a longer travel drags the note
  const local = (event: PointerEvent) => {
    const rect = svgRef.current?.getBoundingClientRect()
    return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) }
  }
  const onNodeDown = (id: string) => (event: PointerEvent<SVGGElement>) => {
    if (press.current || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    press.current = { id, pointerId: event.pointerId, x: event.clientX, y: event.clientY, dragging: false }
  }
  const onNodeMove = (event: PointerEvent<SVGGElement>) => {
    const p = press.current
    if (!p || p.pointerId !== event.pointerId) return
    if (!p.dragging && Math.hypot(event.clientX - p.x, event.clientY - p.y) < DRAG_SLOP) return
    p.dragging = true
    const { x, y } = local(event)
    sim.pin(p.id, x, y)
  }
  const onNodeUp = (event: PointerEvent<SVGGElement>) => {
    const p = press.current
    if (!p || p.pointerId !== event.pointerId) return
    press.current = null
    if (p.dragging) sim.release(p.id)
    else open(p.id)
  }
  const onNodeCancel = () => {
    if (press.current?.dragging) sim.release(press.current.id)
    press.current = null
  }
  const onNodeKey = (id: string) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    open(id)
  }

  const hoveredNeighbours = hovered ? adjacency.get(hovered) : undefined
  const isLit = (id: string) => !!hovered && (id === hovered || !!hoveredNeighbours?.has(id))
  const leavingSet = new Set(leaving)
  const shown = [...ids, ...leaving.filter((id) => !ids.includes(id))]
  const shownEdges = pairs(shown)
  const focus = byId.get(focusId)
  const related = [...(adjacency.get(focusId) ?? [])]
    .map((id) => byId.get(id))
    .filter((note): note is KnowledgeGraphNote => !!note)

  const litFill = `color-mix(in srgb, ${accent} 14%, var(--background))`
  const fade = reduced ? 'duration-100' : 'duration-300'

  return (
    <div
      data-slot="knowledge-graph"
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-xl border border-border bg-background text-foreground',
        className,
      )}
      style={{ height }}
    >
      <GraphHeader title={title} canGoBack={history.length > 0} onBack={back} />
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <div ref={areaRef} className="relative min-h-[260px] min-w-0 flex-1">
          <svg
            ref={svgRef}
            width={size.width}
            height={size.height}
            role="group"
            aria-label={`Graph of ${focus?.title ?? 'notes'} and ${related.length} linked notes`}
            className="absolute inset-0 block touch-none select-none"
          >
            <g>
              {shownEdges.map(([a, b]) => {
                const key = edgeKey(a, b)
                const lit = !!hovered && (a === hovered || b === hovered)
                const gone = leavingSet.has(a) || leavingSet.has(b)
                return (
                  <line
                    key={key}
                    ref={(el) => sim.registerEdge(key, el)}
                    stroke={lit ? accent : 'currentColor'}
                    strokeWidth={2}
                    strokeLinecap="round"
                    className={cn(
                      'transition-[opacity,stroke] ease-out starting:opacity-0',
                      fade,
                      gone && 'opacity-0',
                    )}
                  />
                )
              })}
            </g>
            {shown.map((id) => {
              const note = byId.get(id)
              if (!note) return null
              const isFocus = id === focusId
              const gone = leavingSet.has(id)
              const lit = isLit(id)
              const r = isFocus ? FOCUS_R : NODE_R
              const lines = isFocus || lit ? labelLines(note.title) : []
              const degree = adjacency.get(id)?.size ?? 0
              return (
                <g
                  key={id}
                  ref={(el) => sim.registerNode(id, el)}
                  role="button"
                  tabIndex={gone ? -1 : 0}
                  aria-label={`${note.title}, ${degree} links${isFocus ? ', centred' : ''}`}
                  aria-current={isFocus ? 'true' : undefined}
                  onPointerDown={onNodeDown(id)}
                  onPointerMove={onNodeMove}
                  onPointerUp={onNodeUp}
                  onPointerCancel={onNodeCancel}
                  onPointerEnter={() => setHovered(id)}
                  onPointerLeave={() => setHovered((h) => (h === id ? null : h))}
                  onFocus={() => setHovered(id)}
                  onBlur={() => setHovered((h) => (h === id ? null : h))}
                  onKeyDown={onNodeKey(id)}
                  className={cn(
                    'group cursor-pointer outline-none transition-opacity ease-out starting:opacity-0',
                    fade,
                    gone && 'pointer-events-none opacity-0',
                  )}
                >
                  <circle r={r + 10} fill="transparent" />
                  <circle
                    r={r + 5}
                    fill="none"
                    stroke={accent}
                    strokeWidth={2}
                    className="opacity-0 transition-opacity duration-150 group-focus-visible:opacity-60"
                  />
                  <circle
                    r={r}
                    fill={lit ? litFill : 'var(--background)'}
                    stroke={lit ? accent : 'currentColor'}
                    strokeWidth={isFocus ? 3.5 : 2.6}
                    className="transition-[fill,stroke] duration-150 ease-out"
                  />
                  {lines.length ? (
                    <text
                      y={r + (isFocus ? 18 : 15)}
                      textAnchor="middle"
                      fill="currentColor"
                      stroke="var(--background)"
                      strokeWidth={4}
                      paintOrder="stroke"
                      className={cn('pointer-events-none', isFocus ? 'text-[13px]' : 'text-[11px]')}
                    >
                      {lines.map((line, index) => (
                        <tspan key={index} x={0} dy={index === 0 ? 0 : '1.25em'}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </svg>
        </div>

        <aside
          aria-label="Note details"
          className="max-h-[45%] shrink-0 overflow-y-auto border-t border-border/70 sm:max-h-none sm:w-[17rem] sm:border-t-0 sm:border-l"
        >
          {focus ? (
            <DetailPanel key={focus.id} note={focus} related={related} onOpen={open} onHover={setHovered} />
          ) : null}
        </aside>
      </div>
    </div>
  )
}
