import { Hand, Maximize2, MousePointer2 } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'

import { cn } from '@/lib/utils'

import { AgentEdgePath } from './AgentEdgePath'
import { AgentNodeCard } from './AgentNodeCard'
import { DRAG_SLOP, EASE, GRID, NUDGE, WHEEL_ZOOM } from './agent-studio.constants'
import type {
  AgentCanvas,
  AgentNode,
  AgentPoint,
  AgentSize,
  AgentStudioProps,
  AgentViewport,
} from './agent-studio.types'
import {
  centreViewport,
  edgeCurve,
  edgePath,
  fitViewport,
  hasInput,
  inputPoint,
  nextEdgeId,
  nodesInRect,
  outputPoint,
  sizeOf,
  snap,
  toCanvas,
  without,
  zoomAt,
} from './agent-studio.utils'

type Drag =
  | { kind: 'pan'; pointerId: number; start: AgentPoint; origin: AgentPoint }
  | {
      kind: 'node'
      pointerId: number
      start: AgentPoint
      origins: Record<string, AgentPoint>
      moved: boolean
    }
  | { kind: 'connect'; pointerId: number; from: string; port: string }
  | { kind: 'marquee'; pointerId: number; start: AgentPoint }
  | { kind: 'pinch'; distance: number; zoom: number }

type Connect = { from: string; port: string; to: AgentPoint; target: string | null }
type Marquee = { a: AgentPoint; b: AgentPoint }

const NONE: string[] = []
const NO_NODES: AgentNode[] = []
const HOME: AgentViewport = { x: 0, y: 0, zoom: 1 }

function useControllable<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(initial)
  const current = value === undefined ? inner : value
  const set = (next: T) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return [current, set] as const
}

/**
 * A node graph on a light grey canvas, the way an agent workflow builder draws one: white cards
 * with a tinted icon and a grey subtitle, grey curves between their ports, a blue ring on the
 * picked card. Drag cards, pan on empty space, zoom with the wheel or a pinch, pull a new edge
 * out of a port, Backspace to delete.
 */
export function AgentStudio({
  nodes: nodesProp,
  defaultNodes = [],
  onNodesChange,
  edges: edgesProp,
  defaultEdges = [],
  onEdgesChange,
  selected: selectedProp,
  defaultSelected = NONE,
  onSelectedChange,
  activeNodeId = null,
  showGrid = true,
  snapToGrid = false,
  gridSize = GRID,
  edgeStyle = 'bezier',
  tool: toolProp,
  defaultTool = 'hand',
  onToolChange,
  defaultViewport,
  focus,
  overlay,
  readOnly = false,
  className,
  ...props
}: AgentStudioProps) {
  const [nodes, setNodes] = useControllable(nodesProp, defaultNodes, onNodesChange)
  const [edges, setEdges] = useControllable(edgesProp, defaultEdges, onEdgesChange)
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected, onSelectedChange)
  const [tool, setTool] = useControllable(toolProp, defaultTool, onToolChange)
  // null until the first move: before that the view is the fit, worked out below
  const [view, setView] = useState<AgentViewport | null>(defaultViewport ?? null)
  const [sizes, setSizes] = useState<Record<string, AgentSize>>({})
  const [stage, setStage] = useState<AgentSize>({ width: 0, height: 0 })
  const [dragIds, setDragIds] = useState<string[]>(NONE)
  const [panning, setPanning] = useState(false)
  const [connect, setConnect] = useState<Connect | null>(null)
  const [marquee, setMarquee] = useState<Marquee | null>(null)
  // the fit on mount and the Fit button glide; every other move is the pointer's own
  const [gliding, setGliding] = useState(false)

  const root = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag | null>(null)
  const pointers = useRef(new Map<number, AgentPoint>())
  const spaceHeld = useRef(false)
  // the view the handlers fall back on while `view` is still null
  const fallback = useRef(HOME)
  // what was there at first render appears at once; later additions fade in
  const [initialIds] = useState(() => new Set([...nodes, ...edges].map((item) => item.id)))
  const gridId = useId()

  const nodeById = new Map(nodes.map((node) => [node.id, node]))
  const connectedPorts = new Map<string, Set<string>>()
  for (const edge of edges) {
    const ports = connectedPorts.get(edge.from) ?? new Set<string>()
    ports.add(edge.fromPort)
    connectedPorts.set(edge.from, ports)
  }

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setStage({ width, height })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // until the first move the view is the fit: the cards stay hidden until each is measured
  const ready = stage.width > 0 && nodes.every((node) => sizes[node.id])
  const focused = focus ? nodes.filter((node) => focus.nodeIds.includes(node.id)) : NO_NODES
  const following = view === null && focus !== undefined && focused.length > 0
  const automatic = following
    ? centreViewport(focused, sizes, stage, focus.zoom)
    : fitViewport(nodes, sizes, stage)
  const resolved = view ?? (ready ? automatic : HOME)
  useEffect(() => {
    fallback.current = resolved
  })
  const moveView = (change: (current: AgentViewport) => AgentViewport) =>
    setView((current) => change(current ?? fallback.current))

  // the wheel must be a native listener: React's is passive and cannot stop the page scrolling
  useEffect(() => {
    const element = root.current
    if (!element) return
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      const at = { x: event.clientX - rect.left, y: event.clientY - rect.top }
      setView((state) => {
        const current = state ?? fallback.current
        return event.ctrlKey || event.metaKey
          ? zoomAt(current, current.zoom * Math.exp(-event.deltaY * WHEEL_ZOOM), at)
          : { ...current, x: current.x - event.deltaX, y: current.y - event.deltaY }
      })
    }
    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => element.removeEventListener('wheel', handleWheel)
  }, [])

  const handleSize = useCallback((id: string, size: AgentSize) => {
    setSizes((current) => {
      const known = current[id]
      if (known && known.width === size.width && known.height === size.height) return current
      return { ...current, [id]: size }
    })
  }, [])

  const select = (id: string, additive: boolean) => {
    if (additive) {
      setSelected(
        selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
      )
    } else if (!(selected.length === 1 && selected[0] === id)) {
      setSelected([id])
    }
  }

  const fit = () => {
    if (focus) {
      setView(null)
      return
    }
    setGliding(true)
    setView(fitViewport(nodes, sizes, stage))
  }

  const localPoint = (event: PointerEvent): AgentPoint => {
    const rect = root.current!.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const place = (point: AgentPoint): AgentPoint =>
    snapToGrid ? { x: snap(point.x, gridSize), y: snap(point.y, gridSize) } : point

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.button !== 1) return
    const local = localPoint(event)
    pointers.current.set(event.pointerId, local)
    root.current?.setPointerCapture(event.pointerId)

    // a second finger turns whatever was happening into a pinch
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      drag.current = {
        kind: 'pinch',
        distance: Math.hypot(b.x - a.x, b.y - a.y),
        zoom: resolved.zoom,
      }
      setDragIds(NONE)
      setConnect(null)
      setMarquee(null)
      return
    }

    const target = event.target as HTMLElement
    const portElement = target.closest<HTMLElement>('[data-port]')
    const nodeElement = target.closest<HTMLElement>('[data-node-id]')
    const edgeElement = target.closest<HTMLElement>('[data-edge-id]')
    const nodeId = nodeElement?.dataset.nodeId
    const pan = event.button === 1 || spaceHeld.current

    if (portElement && nodeId && !readOnly && !pan) {
      event.preventDefault()
      const port = portElement.dataset.port!
      drag.current = { kind: 'connect', pointerId: event.pointerId, from: nodeId, port }
      setConnect({ from: nodeId, port, to: toCanvas(local, resolved), target: null })
      return
    }

    if (nodeId && !pan) {
      const moving = selected.includes(nodeId)
        ? selected.filter((id) => nodeById.has(id))
        : [nodeId]
      if (!selected.includes(nodeId)) select(nodeId, event.shiftKey)
      if (readOnly) return
      const origins = Object.fromEntries(moving.map((id) => [id, nodeById.get(id)!.position]))
      drag.current = {
        kind: 'node',
        pointerId: event.pointerId,
        start: local,
        origins,
        moved: false,
      }
      return
    }

    if (edgeElement && !pan) {
      select(edgeElement.dataset.edgeId!, event.shiftKey)
      return
    }

    if (pan || tool === 'hand') {
      drag.current = { kind: 'pan', pointerId: event.pointerId, start: local, origin: resolved }
      setPanning(true)
    } else {
      const start = toCanvas(local, resolved)
      drag.current = { kind: 'marquee', pointerId: event.pointerId, start }
      setMarquee({ a: start, b: start })
    }
    if (!event.shiftKey && selected.length > 0) setSelected(NONE)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current
    if (!current) return
    const local = localPoint(event)
    pointers.current.set(event.pointerId, local)

    if (current.kind === 'pinch') {
      if (pointers.current.size < 2) return
      const [a, b] = [...pointers.current.values()]
      const distance = Math.hypot(b.x - a.x, b.y - a.y)
      const centre = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      moveView((v) => zoomAt(v, (current.zoom * distance) / current.distance, centre))
      return
    }
    if (current.pointerId !== event.pointerId) return

    switch (current.kind) {
      case 'pan':
        moveView((v) => ({
          ...v,
          x: current.origin.x + local.x - current.start.x,
          y: current.origin.y + local.y - current.start.y,
        }))
        return
      case 'node': {
        const dx = local.x - current.start.x
        const dy = local.y - current.start.y
        if (!current.moved) {
          if (Math.hypot(dx, dy) < DRAG_SLOP) return
          current.moved = true
          setDragIds(Object.keys(current.origins))
        }
        setNodes(
          nodes.map((node) => {
            const origin = current.origins[node.id]
            if (!origin) return node
            const position = place({
              x: origin.x + dx / resolved.zoom,
              y: origin.y + dy / resolved.zoom,
            })
            return { ...node, position }
          }),
        )
        return
      }
      case 'connect': {
        const under = document
          .elementFromPoint(event.clientX, event.clientY)
          ?.closest<HTMLElement>('[data-node-id]')
        const id = under?.dataset.nodeId ?? null
        const candidate = id ? nodeById.get(id) : undefined
        const target = candidate && id !== current.from && hasInput(candidate) ? id : null
        setConnect({
          from: current.from,
          port: current.port,
          to: toCanvas(local, resolved),
          target,
        })
        return
      }
      case 'marquee': {
        const b = toCanvas(local, resolved)
        setMarquee({ a: current.start, b })
        setSelected(nodesInRect(nodes, sizes, current.start, b).map((node) => node.id))
      }
    }
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId)
    root.current?.releasePointerCapture(event.pointerId)
    const current = drag.current
    if (!current) return
    if (current.kind === 'pinch') {
      if (pointers.current.size === 0) drag.current = null
      return
    }
    if (current.pointerId !== event.pointerId) return
    drag.current = null

    switch (current.kind) {
      case 'pan':
        setPanning(false)
        return
      case 'node':
        setDragIds(NONE)
        return
      case 'marquee':
        setMarquee(null)
        return
      case 'connect':
        if (connect?.target) {
          // one edge per port: a new one replaces what the port had
          const kept = edges.filter(
            (edge) => !(edge.from === current.from && edge.fromPort === current.port),
          )
          const edge = {
            id: nextEdgeId(),
            from: current.from,
            fromPort: current.port,
            to: connect.target,
          }
          setEdges([...kept, edge])
          setSelected([edge.id])
        }
        setConnect(null)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === ' ' && !spaceHeld.current) {
      spaceHeld.current = true
      if (event.target === event.currentTarget) event.preventDefault()
      return
    }
    if (event.key === 'Escape') {
      setSelected(NONE)
      setConnect(null)
      drag.current = null
      return
    }
    if (readOnly || selected.length === 0) return
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      const kept = without(nodes, edges, new Set(selected))
      setNodes(kept.nodes)
      setEdges(kept.edges)
      setSelected(NONE)
      return
    }
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ]
    if (!step) return
    event.preventDefault()
    const by = event.shiftKey ? gridSize : NUDGE
    const picked = new Set(selected)
    setNodes(
      nodes.map((node) =>
        picked.has(node.id)
          ? {
              ...node,
              position: { x: node.position.x + step[0] * by, y: node.position.y + step[1] * by },
            }
          : node,
      ),
    )
  }

  const handleKeyUp = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === ' ') spaceHeld.current = false
  }

  const layer = `translate(${resolved.x}px, ${resolved.y}px) scale(${resolved.zoom})`
  const glide = cn(
    'origin-top-left',
    !ready && 'invisible',
    gliding && `transition-transform duration-200 ${EASE} motion-reduce:transition-none`,
    ready &&
      following &&
      'transition-transform duration-900 ease-in-out motion-reduce:transition-none',
  )
  const active = typeof activeNodeId === 'string' ? [activeNodeId] : (activeNodeId ?? NONE)
  const canvas = (): AgentCanvas => ({
    view: resolved,
    stage,
    cards: new Map(nodes.map((node) => [node.id, { ...node.position, ...sizeOf(node, sizes) }])),
    curves: new Map(
      edges.flatMap((edge) => {
        const from = nodeById.get(edge.from)
        const to = nodeById.get(edge.to)
        if (!from || !to) return []
        const start = outputPoint(from, edge.fromPort, sizeOf(from, sizes).width)
        return [[edge.id, edgeCurve(start, inputPoint(to))]]
      }),
    ),
  })
  const connectFrom = connect && nodeById.get(connect.from)
  const connectPath =
    connect && connectFrom
      ? edgePath(
          outputPoint(connectFrom, connect.port, sizeOf(connectFrom, sizes).width),
          connect.to,
          edgeStyle,
        )
      : null

  return (
    <div
      ref={root}
      tabIndex={0}
      role="application"
      aria-label="Workflow canvas"
      data-slot="agent-studio"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onTransitionEnd={() => setGliding(false)}
      className={cn(
        'relative overflow-hidden bg-[#f2f2f3] outline-none select-none dark:bg-[#151517]',
        'touch-none focus-visible:ring-2 focus-visible:ring-[#6b8cff] focus-visible:ring-inset',
        tool === 'hand' ? (panning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default',
        className,
      )}
      {...props}
    >
      {showGrid && (
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
          <pattern
            id={gridId}
            patternUnits="userSpaceOnUse"
            x={resolved.x}
            y={resolved.y}
            width={gridSize * resolved.zoom}
            height={gridSize * resolved.zoom}
          >
            <circle
              cx={gridSize * resolved.zoom * 0.5}
              cy={gridSize * resolved.zoom * 0.5}
              r={1}
              className="fill-[#dddde0] dark:fill-[#27272b]"
            />
          </pattern>
          <rect width="100%" height="100%" fill={`url(#${gridId})`} />
        </svg>
      )}

      <svg className="absolute inset-0 size-full overflow-visible">
        <g className={glide} style={{ transform: layer }}>
          {edges.map((edge) => {
            const from = nodeById.get(edge.from)
            const to = nodeById.get(edge.to)
            if (!from || !to) return null
            return (
              <AgentEdgePath
                key={edge.id}
                id={edge.id}
                d={edgePath(
                  outputPoint(from, edge.fromPort, sizeOf(from, sizes).width),
                  inputPoint(to),
                  edgeStyle,
                )}
                selected={selected.includes(edge.id)}
                readOnly={readOnly}
                entering={!initialIds.has(edge.id)}
              />
            )
          })}
          {connectPath && (
            <path
              d={connectPath}
              fill="none"
              strokeWidth={1.5}
              strokeLinecap="round"
              className={cn(
                'pointer-events-none',
                connect?.target ? 'stroke-[#6b8cff]' : 'stroke-[#9a9aa0] dark:stroke-[#71717a]',
              )}
            />
          )}
          {marquee && (
            <rect
              x={Math.min(marquee.a.x, marquee.b.x)}
              y={Math.min(marquee.a.y, marquee.b.y)}
              width={Math.abs(marquee.b.x - marquee.a.x)}
              height={Math.abs(marquee.b.y - marquee.a.y)}
              rx={4 / resolved.zoom}
              strokeWidth={1 / resolved.zoom}
              className="pointer-events-none fill-[#6b8cff]/10 stroke-[#6b8cff]"
            />
          )}
        </g>
      </svg>

      <div className={cn('absolute top-0 left-0', glide)} style={{ transform: layer }}>
        {nodes.map((node) => (
          <AgentNodeCard
            key={node.id}
            node={node}
            selected={selected.includes(node.id)}
            active={active.includes(node.id)}
            dragging={dragIds.includes(node.id)}
            entering={!initialIds.has(node.id)}
            connectedPorts={connectedPorts.get(node.id) ?? new Set()}
            droppable={connect?.target === node.id}
            readOnly={readOnly}
            onSize={handleSize}
            onSelect={select}
          />
        ))}
        {overlay && ready ? (
          <div className="pointer-events-none absolute top-0 left-0">{overlay(canvas())}</div>
        ) : null}
      </div>

      <div
        role="toolbar"
        aria-label="Canvas tools"
        onPointerDown={(event) => event.stopPropagation()}
        className={cn(
          'absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-white p-1',
          'shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(0,0,0,0.12)] dark:bg-[#222225] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_4px_12px_-2px_rgba(0,0,0,0.6)]',
        )}
      >
        <ToolButton label="Pan" pressed={tool === 'hand'} onClick={() => setTool('hand')}>
          <Hand className="size-4" />
        </ToolButton>
        <ToolButton label="Select" pressed={tool === 'pointer'} onClick={() => setTool('pointer')}>
          <MousePointer2 className="size-4" />
        </ToolButton>
        <span aria-hidden className="mx-1 h-4 w-px bg-black/8 dark:bg-white/10" />
        <ToolButton label="Fit to view" onClick={fit}>
          <Maximize2 className="size-4" />
        </ToolButton>
        <span className="w-11 pr-1 text-center text-xs tabular-nums text-[#8a8a90] dark:text-[#8b8b93]">
          {Math.round(resolved.zoom * 100)}%
        </span>
      </div>
    </div>
  )
}

type ToolButtonProps = {
  label: string
  pressed?: boolean
  onClick: () => void
  children: ReactNode
}

function ToolButton({ label, pressed, onClick, children }: ToolButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      style={{ '--ease': 'cubic-bezier(0.23,1,0.32,1)' } as CSSProperties}
      className={cn(
        'grid size-8 place-items-center rounded-full text-[#5c5c63] outline-none dark:text-[#a0a0a8]',
        'transition-[background-color,scale] duration-150 [transition-timing-function:var(--ease)] motion-reduce:transition-none',
        'hover:bg-black/5 active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-[#6b8cff] dark:hover:bg-white/8',
        'aria-pressed:bg-[#efeff1] aria-pressed:text-[#1d1d1f] dark:aria-pressed:bg-white/12 dark:aria-pressed:text-white',
      )}
    >
      {children}
    </button>
  )
}
