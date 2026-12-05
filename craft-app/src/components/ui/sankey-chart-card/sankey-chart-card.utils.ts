import { CHART_SERIES, chartColor, type ChartColor } from '@/components/ui/chart-card'

import {
  FIGURE_CHAR,
  LABEL_GAP,
  NAME_CHAR,
  NODE_GAP,
  NODE_WIDTH,
  SHARE_SEPARATOR,
  SINK_COLOR,
} from './sankey-chart-card.constants'
import type {
  SankeyChartCardLink,
  SankeyChartCardNode,
  SankeyLaidLink,
  SankeyLaidNode,
  SankeyTarget,
} from './sankey-chart-card.types'

const round = (value: number) => Math.round(value * 100) / 100
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

/** Column of every node: its own `column`, else its depth from the sources, with sinks in the last column. */
function assignColumns(nodes: SankeyChartCardNode[], links: SankeyChartCardLink[]) {
  const depth = new Map(nodes.map((node) => [node.id, 0]))
  // Longest path, relaxed once per node, which settles any acyclic graph.
  for (let pass = 0; pass < nodes.length; pass += 1) {
    for (const link of links) {
      const next = (depth.get(link.source) ?? 0) + 1
      if (next > (depth.get(link.target) ?? 0)) depth.set(link.target, next)
    }
  }
  const last = Math.max(0, ...depth.values())
  const hasOut = new Set(links.map((link) => link.source))
  return new Map(
    nodes.map((node) => [
      node.id,
      node.column ?? (hasOut.has(node.id) ? (depth.get(node.id) ?? 0) : last),
    ]),
  )
}

type LayoutOptions = {
  width: number
  height: number
  format: (value: number) => string
  total: number
  /** The first source's colour; later sources take the series palette without it. */
  accent: ChartColor
}

/** Places nodes as stacked pills and links as ribbons whose thickness is their value. */
export function layoutSankey(
  nodes: SankeyChartCardNode[],
  links: SankeyChartCardLink[],
  { width, height, format, total, accent }: LayoutOptions,
) {
  const columnOf = assignColumns(nodes, links)
  const columns = Math.max(...columnOf.values()) + 1
  const valueOf = (id: string) =>
    Math.max(
      sum(links.filter((link) => link.target === id).map((link) => link.value)),
      sum(links.filter((link) => link.source === id).map((link) => link.value)),
    )

  // sources stack name over value; sinks read "name · share"
  const sourceLabel = (node: SankeyChartCardNode) =>
    Math.max(node.label.length * NAME_CHAR, format(valueOf(node.id)).length * FIGURE_CHAR)
  const sinkLabel = (node: SankeyChartCardNode) =>
    node.label.length * NAME_CHAR +
    `${SHARE_SEPARATOR}${Math.round((valueOf(node.id) / total) * 100)}%`.length * FIGURE_CHAR
  const room = (measure: (node: SankeyChartCardNode) => number, column: number) =>
    Math.min(
      width * 0.36,
      Math.max(0, ...nodes.filter((node) => columnOf.get(node.id) === column).map(measure)) +
        LABEL_GAP,
    )
  const left = room(sourceLabel, 0)
  const right = room(sinkLabel, columns - 1)
  const span = Math.max(0, width - left - right - NODE_WIDTH)

  const byColumn = Array.from({ length: columns }, (_, column) =>
    nodes.filter((node) => columnOf.get(node.id) === column),
  )
  // One scale for every column, set by the one with the least room per unit.
  const scale = Math.min(
    ...byColumn
      .filter((column) => column.length > 0)
      .map((column) => {
        const free = height - NODE_GAP * (column.length - 1)
        return free / Math.max(1, sum(column.map((node) => valueOf(node.id))))
      }),
  )

  const sourceOrder = nodes.filter((node) => columnOf.get(node.id) !== columns - 1)
  const others = CHART_SERIES.filter((key) => key !== accent)
  const sourceColor = (index: number) =>
    index === 0 ? accent : others[(index - 1) % others.length]
  const laid = new Map<string, SankeyLaidNode>()
  byColumn.forEach((column, index) => {
    const stack =
      sum(column.map((node) => valueOf(node.id) * scale)) + NODE_GAP * (column.length - 1)
    let y = (height - stack) / 2
    const x = columns === 1 ? left : left + (span * index) / (columns - 1)
    for (const node of column) {
      const nodeHeight = valueOf(node.id) * scale
      const isSink = index === columns - 1
      laid.set(node.id, {
        ...node,
        column: index,
        value: valueOf(node.id),
        x: round(x),
        y: round(y),
        height: round(Math.max(nodeHeight, 2)),
        color: chartColor(
          node.color ?? (isSink ? SINK_COLOR : sourceColor(sourceOrder.indexOf(node))),
        ),
        isSource: index === 0,
        isSink,
      })
      y += nodeHeight + NODE_GAP
    }
  })

  // Stack each node's ribbons in the order of the nodes at their other end, so they never cross at a pill.
  const outOffset = new Map<string, number>()
  const inOffset = new Map<string, number>()
  const order = links
    .map((link, index) => ({ link, index }))
    .filter(({ link }) => laid.has(link.source) && laid.has(link.target))
  const bySourceEnd = [...order].sort(
    (a, b) => laid.get(a.link.target)!.y - laid.get(b.link.target)!.y,
  )
  const byTargetEnd = [...order].sort(
    (a, b) => laid.get(a.link.source)!.y - laid.get(b.link.source)!.y,
  )
  const sourceY = new Map<number, number>()
  const targetY = new Map<number, number>()
  for (const { link, index } of bySourceEnd) {
    const offset = outOffset.get(link.source) ?? 0
    sourceY.set(index, laid.get(link.source)!.y + offset)
    outOffset.set(link.source, offset + link.value * scale)
  }
  for (const { link, index } of byTargetEnd) {
    const offset = inOffset.get(link.target) ?? 0
    targetY.set(index, laid.get(link.target)!.y + offset)
    inOffset.set(link.target, offset + link.value * scale)
  }

  const ribbons: SankeyLaidLink[] = order.map(({ link, index }) => {
    const from = laid.get(link.source)!
    const to = laid.get(link.target)!
    const thickness = link.value * scale
    const x0 = from.x + NODE_WIDTH
    const x1 = to.x
    const mid = (x0 + x1) / 2
    const sy0 = round(sourceY.get(index)!)
    const sy1 = round(sy0 + thickness)
    const ty0 = round(targetY.get(index)!)
    const ty1 = round(ty0 + thickness)
    return {
      ...link,
      index,
      color: from.color,
      path: `M${x0} ${sy0}C${mid} ${sy0} ${mid} ${ty0} ${x1} ${ty0}L${x1} ${ty1}C${mid} ${ty1} ${mid} ${sy1} ${x0} ${sy1}Z`,
    }
  })

  return { nodes: [...laid.values()], links: ribbons, columns }
}

/** The ids and link indexes lit by a target: a node with its links and their far ends, or a link and its two nodes. */
export function connected(target: SankeyTarget | null, links: SankeyLaidLink[]) {
  if (!target) return null
  const lit = { nodes: new Set<string>(), links: new Set<number>() }
  for (const link of links) {
    const touches =
      target.kind === 'node'
        ? link.source === target.id || link.target === target.id
        : link.index === target.index
    if (!touches) continue
    lit.links.add(link.index)
    lit.nodes.add(link.source)
    lit.nodes.add(link.target)
  }
  if (target.kind === 'node') lit.nodes.add(target.id)
  return lit
}

/** Every keyboard stop in reading order: nodes column by column, then the links. */
export const keyboardStops = (nodes: SankeyLaidNode[], links: SankeyLaidLink[]): SankeyTarget[] => [
  ...[...nodes]
    .sort((a, b) => a.column - b.column || a.y - b.y)
    .map((node) => ({ kind: 'node' as const, id: node.id })),
  ...links.map((link) => ({ kind: 'link' as const, index: link.index })),
]

export function sameTarget(a: SankeyTarget | null, b: SankeyTarget) {
  if (a?.kind === 'node' && b.kind === 'node') return a.id === b.id
  if (a?.kind === 'link' && b.kind === 'link') return a.index === b.index
  return false
}
