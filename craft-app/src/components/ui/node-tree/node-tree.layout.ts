import type { AgentEdge, AgentNode, AgentPoint } from '@/components/ui/agent-studio'

import { BUILD, CARD, EDGE_GAP, ROWS } from './node-tree.constants'
import type { Box, EdgeCurve } from './node-tree.types'

export type Row = { port: string; label: string }

/** The rows of a condition card, each with its own way out; every other card has none. */
export const rowsOf = (node: AgentNode): Row[] =>
  node.kind === 'ifElse'
    ? [
        ...node.conditions.map((label, index) => ({ port: `cond-${index}`, label })),
        { port: 'else', label: 'Else' },
      ]
    : []

export const cardHeight = (node: AgentNode) => {
  const rows = rowsOf(node).length
  return rows === 0 ? CARD.height : ROWS.header + rows * ROWS.row + ROWS.bottom
}

function exitPoint(node: AgentNode, box: Box, port: string): AgentPoint {
  const row = rowsOf(node).findIndex((candidate) => candidate.port === port)
  const y = row === -1 ? box.height / 2 : ROWS.header + (row + 0.5) * ROWS.row
  return { x: box.x + box.width + EDGE_GAP, y: box.y + y }
}

/** An S from the right side of one card to the left side of the next. */
export function edgeCurve(
  edge: AgentEdge,
  from: AgentNode,
  boxes: ReadonlyMap<string, Box>,
): EdgeCurve | null {
  const start = boxes.get(edge.from)
  const end = boxes.get(edge.to)
  if (!start || !end) return null
  const a = exitPoint(from, start, edge.fromPort)
  const b = { x: end.x - EDGE_GAP, y: end.y + end.height / 2 }
  const reach = Math.max(24, Math.abs(b.x - a.x) / 2)
  return {
    path: `M${a.x} ${a.y}C${a.x + reach} ${a.y} ${b.x - reach} ${b.y} ${b.x} ${b.y}`,
    start: a,
    end: b,
  }
}

export function boundsOf(boxes: Iterable<Box>): Box {
  const all = [...boxes]
  const x = Math.min(...all.map((box) => box.x))
  const y = Math.min(...all.map((box) => box.y))
  return {
    x,
    y,
    width: Math.max(...all.map((box) => box.x + box.width)) - x,
    height: Math.max(...all.map((box) => box.y + box.height)) - y,
  }
}

/** Node ids by their distance from the start, top to bottom within a level. */
export function levelsOf(nodes: AgentNode[], edges: AgentEdge[]): string[][] {
  const entered = new Set(edges.map((edge) => edge.to))
  const placed = new Set<string>()
  const levels: string[][] = []
  let next = nodes.filter((node) => !entered.has(node.id))
  while (placed.size < nodes.length) {
    // a loop without a way in still has to be built from somewhere
    if (next.length === 0) next = nodes.filter((node) => !placed.has(node.id)).slice(0, 1)
    const level = next.toSorted((a, b) => a.position.y - b.position.y).map((node) => node.id)
    level.forEach((id) => placed.add(id))
    levels.push(level)
    const reached = new Set(
      edges.filter((edge) => level.includes(edge.from)).map((edge) => edge.to),
    )
    next = nodes.filter((node) => reached.has(node.id) && !placed.has(node.id))
  }
  return levels
}

export type BuildPlan = {
  /** Seconds at which each card takes off and each line starts. */
  nodes: ReadonlyMap<string, number>
  edges: ReadonlyMap<string, number>
  total: number
}

export function planBuild(levels: string[][], edges: AgentEdge[]): BuildPlan {
  const nodeStarts = new Map(
    levels.flatMap((level, depth) =>
      level.map((id, index) => [id, depth * BUILD.level + index * BUILD.stagger] as const),
    ),
  )
  const edgeStarts = new Map(
    edges.map((edge) => [edge.id, (nodeStarts.get(edge.from) ?? 0) + BUILD.edgeAfter] as const),
  )
  return {
    nodes: nodeStarts,
    edges: edgeStarts,
    total: Math.max(
      ...[...nodeStarts.values()].map((start) => start + BUILD.flight),
      ...[...edgeStarts.values()].map((start) => start + BUILD.edge),
    ),
  }
}
