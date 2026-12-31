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

import { readableOn } from '@/lib/colors'
import { cn } from '@/lib/utils'

import {
  DRAG_SLOP,
  FOCUS_ICON_SIZE,
  FOCUS_R,
  ICON_SIZE,
  LABEL,
  LABEL_AREA,
  LEAVE_MS,
  NODE_R,
} from './knowledge-graph.constants'
import type { KnowledgeGraphNote, KnowledgeGraphProps } from './knowledge-graph.types'
import { edgeKey } from './force-sim'
import { DetailPanel, GraphHeader } from './knowledge-graph-parts'
import { labelLines, nodeBox, noteLooks } from './knowledge-graph.utils'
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

type Press = {
  id: string
  pointerId: number
  /** Where the press began. */
  x: number
  y: number
  /** From the pointer to the middle of the node, so that a dragged note does not jump. */
  dx: number
  dy: number
  dragging: boolean
}

const NO_KINDS = {}

/** A step towards the text colour, so that ink shows on black and cream on white. */
const softened = (color = 'currentColor') => `color-mix(in oklab, ${color} 78%, var(--foreground))`

/**
 * An Obsidian-style local graph: the focused note and every note it links to, each a disc in
 * its colour with its icon and name. Hover keeps a note's neighbours and dims the rest, click
 * recentres on it and swaps the panel, drag moves a note.
 */
export function KnowledgeGraph({
  notes,
  defaultFocusId,
  title = 'Notes Graph',
  height = 560,
  kinds = NO_KINDS,
  colorBy = 'kind',
  onFocusChange,
  className,
}: KnowledgeGraphProps) {
  const reduced = useReducedMotion() ?? false
  const byId = useMemo(() => new Map(notes.map((note) => [note.id, note])), [notes])
  const looks = useMemo(() => noteLooks(notes, kinds, colorBy), [notes, kinds, colorBy])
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
  const linked = useCallback(
    (a: string, b: string) => adjacency.get(a)?.has(b) ?? false,
    [adjacency],
  )
  const pairs = useCallback(
    (list: readonly string[]) => {
      const out: [string, string][] = []
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++)
          if (linked(list[i], list[j])) out.push([list[i], list[j]])
      return out
    },
    [linked],
  )
  const edges = useMemo(() => pairs(ids), [pairs, ids])

  // on a small canvas with many notes the names would not fit: only the lit ones show then
  const roomForNames = (size.width * size.height) / ids.length >= LABEL_AREA
  const boxes = useMemo(
    () =>
      new Map(
        ids.map((id) => {
          const isFocus = id === focusId
          return [id, nodeBox(byId.get(id)?.title ?? '', isFocus, isFocus || roomForNames)]
        }),
      ),
    [ids, focusId, byId, roomForNames],
  )

  const sim = useForceGraph({
    width: size.width,
    height: size.height,
    ids,
    edges,
    boxes,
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
      window.setTimeout(
        () => setLeaving((prev) => prev.filter((n) => !gone.includes(n))),
        LEAVE_MS,
      ),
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
    const at = local(event)
    const node = sim.position(id)
    press.current = {
      id,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dx: node ? node.x - at.x : 0,
      dy: node ? node.y - at.y : 0,
      dragging: false,
    }
  }
  const onNodeMove = (event: PointerEvent<SVGGElement>) => {
    const p = press.current
    if (!p || p.pointerId !== event.pointerId) return
    if (!p.dragging && Math.hypot(event.clientX - p.x, event.clientY - p.y) < DRAG_SLOP) return
    p.dragging = true
    const { x, y } = local(event)
    sim.pin(p.id, x + p.dx, y + p.dy)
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
                // a link of the centred note takes the colour of its other end; the rest stay grey
                const spoke = a === focusId || b === focusId
                const end = lit ? hovered : a === focusId ? b : a
                const colored = lit || (spoke && !hovered)
                return (
                  <line
                    key={key}
                    ref={(el) => sim.registerEdge(key, el)}
                    stroke={colored ? softened(looks.get(end)?.color) : 'currentColor'}
                    strokeWidth={lit ? 2.5 : spoke ? 2 : 1.25}
                    strokeLinecap="round"
                    className={cn(
                      'transition-[opacity,stroke] ease-out starting:opacity-0',
                      fade,
                      lit
                        ? 'opacity-100'
                        : hovered
                          ? 'opacity-10'
                          : spoke
                            ? 'opacity-60'
                            : 'opacity-20',
                      gone && 'opacity-0',
                    )}
                  />
                )
              })}
            </g>
            {shown.map((id) => {
              const note = byId.get(id)
              const look = looks.get(id)
              if (!note || !look) return null
              const Icon = look.icon
              const isFocus = id === focusId
              const gone = leavingSet.has(id)
              const lit = isLit(id)
              const r = isFocus ? FOCUS_R : NODE_R
              const icon = isFocus ? FOCUS_ICON_SIZE : ICON_SIZE
              const labelSize = isFocus ? LABEL.focusSize : LABEL.size
              const lines = isFocus || lit || roomForNames ? labelLines(note.title) : []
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
                    hovered && !lit && 'opacity-30',
                    gone && 'pointer-events-none opacity-0',
                  )}
                >
                  <circle r={Math.max(r + 6, 22)} fill="transparent" />
                  <circle
                    r={r + 5}
                    fill="none"
                    stroke="var(--ring)"
                    strokeWidth={2.5}
                    className="opacity-0 group-focus-visible:opacity-100"
                  />
                  <g className="transition-[scale] duration-150 ease-out group-active:scale-95 motion-reduce:transition-none motion-reduce:group-active:scale-100">
                    {/* an opaque base, so that no link shines through the soft ring */}
                    <circle r={r + (isFocus ? 7 : 3)} fill="var(--background)" />
                    {isFocus ? (
                      <circle r={r + 7} fill={softened(look.color)} opacity={0.22} />
                    ) : null}
                    <circle r={r} fill={look.color} className="transition-[fill] duration-200" />
                    <circle r={r - 0.5} fill="none" stroke="currentColor" strokeOpacity={0.2} />
                    <Icon
                      x={-icon / 2}
                      y={-icon / 2}
                      size={icon}
                      strokeWidth={2.25}
                      color={readableOn(look.color)}
                      aria-hidden="true"
                    />
                  </g>
                  {lines.length ? (
                    <text
                      y={r + LABEL.gap + labelSize}
                      textAnchor="middle"
                      fill="currentColor"
                      stroke="var(--background)"
                      strokeWidth={5}
                      strokeLinejoin="round"
                      paintOrder="stroke"
                      fontSize={labelSize}
                      className={cn(
                        'pointer-events-none',
                        isFocus ? 'font-semibold' : 'font-medium',
                      )}
                    >
                      {lines.map((line, index) => (
                        <tspan key={index} x={0} dy={index === 0 ? 0 : `${LABEL.lineHeight}em`}>
                          {/* the space keeps the two lines apart when the name is read out */}
                          {index < lines.length - 1 ? `${line} ` : line}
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
            <DetailPanel
              key={focus.id}
              note={focus}
              looks={looks}
              related={related}
              onOpen={open}
              onHover={setHovered}
            />
          ) : null}
        </aside>
      </div>
    </div>
  )
}
