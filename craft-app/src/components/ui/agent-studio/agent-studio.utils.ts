import { FIT_MAX_ZOOM, FIT_PADDING, GUESS_WIDTH, NODE, ROWS, ZOOM } from './agent-studio.constants'
import type {
  AgentCurve,
  AgentEdge,
  AgentEdgeStyle,
  AgentNode,
  AgentPoint,
  AgentPort,
  AgentSize,
  AgentViewport,
} from './agent-studio.types'

export const hasRows = (node: AgentNode) => node.kind === 'ifElse' || node.kind === 'guardrail'
export const hasInput = (node: AgentNode) => node.kind !== 'start'

/** The ports on the right edge, top to bottom. */
export function outputPorts(node: AgentNode): AgentPort[] {
  switch (node.kind) {
    case 'end':
      return []
    case 'ifElse':
      return [
        ...node.conditions.map((label, i) => ({ id: `cond-${i}`, label })),
        { id: 'else', label: 'Else' },
      ]
    case 'guardrail':
      return [
        { id: 'pass', label: 'Pass' },
        { id: 'fail', label: 'Fail' },
      ]
    default:
      return [{ id: 'out' }]
  }
}

export function nodeHeight(node: AgentNode) {
  if (!hasRows(node)) return NODE.height
  const rows = outputPorts(node).length
  return ROWS.header + rows * ROWS.row + (rows - 1) * ROWS.gap + ROWS.bottom
}

/** Where a port sits inside its card, from the top. */
export function portOffset(node: AgentNode, index: number) {
  if (!hasRows(node)) return NODE.height / 2
  return ROWS.header + index * (ROWS.row + ROWS.gap) + ROWS.row / 2
}

export function inputPoint(node: AgentNode): AgentPoint {
  const y = hasRows(node) ? ROWS.header / 2 : NODE.height / 2
  return { x: node.position.x, y: node.position.y + y }
}

export function outputPoint(node: AgentNode, portId: string, width: number): AgentPoint {
  const index = Math.max(
    0,
    outputPorts(node).findIndex((port) => port.id === portId),
  )
  return { x: node.position.x + width, y: node.position.y + portOffset(node, index) }
}

export function edgePath(from: AgentPoint, to: AgentPoint, style: AgentEdgeStyle) {
  if (style === 'straight') return `M ${from.x} ${from.y} L ${to.x} ${to.y}`
  if (style === 'step') {
    const mid = (from.x + to.x) / 2
    return `M ${from.x} ${from.y} L ${mid} ${from.y} L ${mid} ${to.y} L ${to.x} ${to.y}`
  }
  const [a, b, c, d] = edgeCurve(from, to)
  return `M ${a.x} ${a.y} C ${b.x} ${b.y}, ${c.x} ${c.y}, ${d.x} ${d.y}`
}

export function edgeCurve(from: AgentPoint, to: AgentPoint): AgentCurve {
  // the handles reach halfway across, at least a little, so a backwards edge still curves
  const reach = Math.max(40, Math.abs(to.x - from.x) / 2)
  return [from, { x: from.x + reach, y: from.y }, { x: to.x - reach, y: to.y }, to]
}

export const snap = (value: number, grid: number) => Math.round(value / grid) * grid

export const clampZoom = (zoom: number) => Math.min(ZOOM.max, Math.max(ZOOM.min, zoom))

export function toCanvas(point: AgentPoint, view: AgentViewport): AgentPoint {
  return { x: (point.x - view.x) / view.zoom, y: (point.y - view.y) / view.zoom }
}

/** Zooms so the point under the cursor stays under the cursor. */
export function zoomAt(view: AgentViewport, zoom: number, at: AgentPoint): AgentViewport {
  const next = clampZoom(zoom)
  const ratio = next / view.zoom
  return { zoom: next, x: at.x - (at.x - view.x) * ratio, y: at.y - (at.y - view.y) * ratio }
}

export function sizeOf(node: AgentNode, sizes: Record<string, AgentSize>): AgentSize {
  return sizes[node.id] ?? { width: GUESS_WIDTH[node.kind], height: nodeHeight(node) }
}

export function bounds(nodes: AgentNode[], sizes: Record<string, AgentSize>) {
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const node of nodes) {
    const size = sizeOf(node, sizes)
    left = Math.min(left, node.position.x)
    top = Math.min(top, node.position.y)
    right = Math.max(right, node.position.x + size.width)
    bottom = Math.max(bottom, node.position.y + size.height)
  }
  return { left, top, right, bottom }
}

export function fitViewport(
  nodes: AgentNode[],
  sizes: Record<string, AgentSize>,
  stage: AgentSize,
): AgentViewport {
  if (nodes.length === 0) return { x: 0, y: 0, zoom: 1 }
  const box = bounds(nodes, sizes)
  const width = box.right - box.left
  const height = box.bottom - box.top
  const zoom = clampZoom(
    Math.min(
      FIT_MAX_ZOOM,
      (stage.width - FIT_PADDING * 2) / width,
      (stage.height - FIT_PADDING * 2) / height,
    ),
  )
  return {
    zoom,
    x: (stage.width - width * zoom) / 2 - box.left * zoom,
    y: (stage.height - height * zoom) / 2 - box.top * zoom,
  }
}

/** The view with the middle of these nodes in the middle of the stage. */
export function centreViewport(
  nodes: AgentNode[],
  sizes: Record<string, AgentSize>,
  stage: AgentSize,
  zoom: number,
): AgentViewport {
  const box = bounds(nodes, sizes)
  return {
    zoom,
    x: stage.width / 2 - ((box.left + box.right) / 2) * zoom,
    y: stage.height / 2 - ((box.top + box.bottom) / 2) * zoom,
  }
}

export function nodesInRect(
  nodes: AgentNode[],
  sizes: Record<string, AgentSize>,
  a: AgentPoint,
  b: AgentPoint,
) {
  const left = Math.min(a.x, b.x)
  const right = Math.max(a.x, b.x)
  const top = Math.min(a.y, b.y)
  const bottom = Math.max(a.y, b.y)
  return nodes.filter((node) => {
    const size = sizeOf(node, sizes)
    return (
      node.position.x < right &&
      node.position.x + size.width > left &&
      node.position.y < bottom &&
      node.position.y + size.height > top
    )
  })
}

/** Everything that survives deleting these ids: edges go with their nodes. */
export function without(nodes: AgentNode[], edges: AgentEdge[], ids: Set<string>) {
  const keptNodes = nodes.filter((node) => !ids.has(node.id))
  const alive = new Set(keptNodes.map((node) => node.id))
  const keptEdges = edges.filter(
    (edge) => !ids.has(edge.id) && alive.has(edge.from) && alive.has(edge.to),
  )
  return { nodes: keptNodes, edges: keptEdges }
}

let edgeCount = 0
export const nextEdgeId = () => `edge-${Date.now().toString(36)}-${edgeCount++}`
