import { motion, useReducedMotion } from 'motion/react'
import { useId, useState, type KeyboardEvent } from 'react'

import {
  ChartCard,
  ChartCardHeader,
  ChartCardPeriod,
  describeDelta,
} from '@/components/ui/chart-card'

import {
  DEFAULT_FORMAT,
  DIM_OPACITY,
  EASE_OUT,
  FONT_SIZE,
  LABEL_GAP,
  NAME_CHAR,
  NODE_WIDTH,
  RIBBON_OPACITY,
  RIBBON_OPACITY_HOT,
  SHARE_SEPARATOR,
} from './sankey-chart-card.constants'
import type { SankeyChartCardProps, SankeyTarget } from './sankey-chart-card.types'
import { connected, keyboardStops, layoutSankey, sameTarget } from './sankey-chart-card.utils'
import { useWidth } from './use-width'

const TRANSITION = 'opacity 180ms ease-out, fill-opacity 180ms ease-out'

/** A two- or three-column Sankey in a dashboard card. Hover, focus or arrow through nodes and links to isolate them. */
export function SankeyChartCard<P extends string = string>({
  label,
  nodes,
  links,
  previousTotal,
  axisLabels,
  height = 240,
  format = DEFAULT_FORMAT,
  caption,
  periods,
  period,
  onPeriodChange,
  accent = 'lime',
  className,
  ...props
}: SankeyChartCardProps<P>) {
  const reduced = useReducedMotion()
  const statusId = useId()
  const clipId = `sankey-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [wrapperRef, width] = useWidth<HTMLDivElement>()
  const [target, setTarget] = useState<SankeyTarget | null>(null)

  const targets = new Set(links.map((link) => link.target))
  const total = links
    .filter((link) => !targets.has(link.source))
    .reduce((sum, link) => sum + link.value, 0)
  const layout =
    width === null ? null : layoutSankey(nodes, links, { width, height, format, total, accent })
  const nodeById = new Map(layout?.nodes.map((node) => [node.id, node]))
  const lit = layout ? connected(target, layout.links) : null
  const share = (value: number) => `${Math.round((value / total) * 100)}%`

  const hoveredNode = target?.kind === 'node' ? nodeById.get(target.id) : undefined
  const hoveredLink = target?.kind === 'link' ? links[target.index] : undefined
  const hoveredSource = hoveredLink ? nodeById.get(hoveredLink.source) : undefined
  const hoveredSink = hoveredLink ? nodeById.get(hoveredLink.target) : undefined

  const head = hoveredNode
    ? {
        label: hoveredNode.label,
        value: hoveredNode.value,
        caption: `${share(hoveredNode.value)} of all`,
      }
    : hoveredLink && hoveredSource && hoveredSink
      ? {
          label: `${hoveredSource.label} → ${hoveredSink.label}`,
          value: hoveredLink.value,
          caption: `${Math.round((hoveredLink.value / hoveredSource.value) * 100)}% of ${hoveredSource.label}`,
        }
      : { label, value: total, caption }
  const delta =
    target === null && previousTotal !== undefined ? describeDelta(total, previousTotal) : undefined
  // Replays the grow-in whenever the data changes, e.g. a new period.
  const dataKey = links.map((link) => `${link.source}>${link.target}:${link.value}`).join('|')

  const periodSelect =
    periods && period !== undefined && onPeriodChange ? (
      <ChartCardPeriod periods={periods} value={period} onValueChange={onPeriodChange} />
    ) : null

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!layout) return
    if (event.key === 'Escape') {
      setTarget(null)
      return
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    if (step === undefined) return
    event.preventDefault()
    const stops = keyboardStops(layout.nodes, layout.links)
    const at = stops.findIndex((stop) => sameTarget(target, stop))
    const next =
      at === -1 ? (step > 0 ? 0 : stops.length - 1) : (at + step + stops.length) % stops.length
    setTarget(stops[next])
  }

  const nodeOpacity = (id: string) => (lit && !lit.nodes.has(id) ? DIM_OPACITY : 1)

  return (
    <ChartCard data-slot="sankey-chart-card" accent={accent} className={className} {...props}>
      <ChartCardHeader
        label={head.label}
        value={head.value}
        format={format}
        delta={delta}
        caption={head.caption}
        valueKey={target ? JSON.stringify(target) : 'rest'}
        action={periodSelect}
      />

      <div className="flex flex-col gap-2">
        <div
          ref={wrapperRef}
          tabIndex={0}
          aria-label={`${typeof label === 'string' ? label : 'Flow chart'}. Use the arrow keys to read each node and flow.`}
          aria-describedby={statusId}
          onKeyDown={handleKeyDown}
          onBlur={() => setTarget(null)}
          onPointerLeave={() => setTarget(null)}
          className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-muted dark:focus-visible:ring-offset-card"
          style={{ height }}
        >
          {layout && width !== null ? (
            <svg
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={links
                .map(
                  (link) =>
                    `${nodeById.get(link.source)?.label} to ${nodeById.get(link.target)?.label}: ${format(link.value)}`,
                )
                .join(', ')}
              className="block overflow-visible select-none"
              fontSize={FONT_SIZE}
            >
              <defs>
                <clipPath id={clipId}>
                  <motion.rect
                    key={dataKey}
                    x={-4}
                    y={-4}
                    height={height + 8}
                    initial={reduced ? false : { width: 0 }}
                    animate={{ width: width + 8 }}
                    transition={{ duration: 0.9, ease: EASE_OUT }}
                  />
                </clipPath>
              </defs>

              <motion.g
                key={dataKey}
                clipPath={`url(#${clipId})`}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                {layout.links.map((link) => {
                  const isLit = lit?.links.has(link.index)
                  return (
                    <path
                      key={`${link.source}-${link.target}`}
                      d={link.path}
                      fill={link.color}
                      fillOpacity={isLit ? RIBBON_OPACITY_HOT : RIBBON_OPACITY}
                      opacity={lit && !isLit ? DIM_OPACITY : 1}
                      style={{ transition: TRANSITION }}
                      onPointerEnter={() => setTarget({ kind: 'link', index: link.index })}
                    />
                  )
                })}
              </motion.g>

              <g aria-hidden>
                {layout.nodes.map((node) => (
                  <rect
                    key={node.id}
                    x={node.x}
                    y={node.y}
                    width={NODE_WIDTH}
                    height={node.height}
                    rx={Math.min(NODE_WIDTH / 2, node.height / 2)}
                    fill={node.color}
                    opacity={nodeOpacity(node.id)}
                    style={{ transition: TRANSITION }}
                  />
                ))}
              </g>

              <g aria-hidden pointerEvents="none">
                {layout.nodes.map((node) => {
                  const y = node.y + node.height / 2
                  const isHot = hoveredNode?.id === node.id
                  if (node.isSource) {
                    return (
                      <text
                        key={node.id}
                        x={node.x - LABEL_GAP}
                        y={y}
                        textAnchor="end"
                        opacity={nodeOpacity(node.id)}
                        style={{ transition: TRANSITION }}
                      >
                        <tspan
                          x={node.x - LABEL_GAP}
                          dy="-0.2em"
                          className="fill-foreground"
                          fontWeight={isHot ? 600 : 500}
                        >
                          {node.label}
                        </tspan>
                        <tspan
                          x={node.x - LABEL_GAP}
                          dy="1.25em"
                          className="fill-muted-foreground tabular-nums"
                        >
                          {format(node.value)}
                        </tspan>
                      </text>
                    )
                  }
                  return (
                    <text
                      key={node.id}
                      x={node.x + NODE_WIDTH + LABEL_GAP}
                      y={y}
                      dy="0.35em"
                      opacity={nodeOpacity(node.id)}
                      // Middle labels sit over ribbons, so they get a halo in the card surface colour.
                      className={node.isSink ? undefined : 'stroke-muted dark:stroke-card'}
                      strokeWidth={node.isSink ? undefined : 4}
                      strokeLinejoin="round"
                      paintOrder="stroke"
                      style={{ transition: TRANSITION }}
                    >
                      <tspan className="fill-foreground" fontWeight={isHot ? 600 : 500}>
                        {node.label}
                      </tspan>
                      {node.isSink ? (
                        <tspan className="fill-muted-foreground tabular-nums">
                          {`${SHARE_SEPARATOR}${share(node.value)}`}
                        </tspan>
                      ) : null}
                    </text>
                  )
                })}
              </g>

              {/* Node targets cover the pill and its label. */}
              <g aria-hidden fill="transparent">
                {layout.nodes.map((node) => {
                  const box = Math.max(node.height, 20)
                  const from = node.isSource ? 0 : node.x - 4
                  const to = node.isSink
                    ? width
                    : node.isSource
                      ? node.x + NODE_WIDTH + 4
                      : node.x + NODE_WIDTH + LABEL_GAP + node.label.length * NAME_CHAR
                  return (
                    <rect
                      key={node.id}
                      x={from}
                      y={node.y + node.height / 2 - box / 2}
                      width={Math.max(0, to - from)}
                      height={box}
                      onPointerEnter={() => setTarget({ kind: 'node', id: node.id })}
                    />
                  )
                })}
              </g>
            </svg>
          ) : null}
        </div>

        {axisLabels ? (
          <div aria-hidden className="flex justify-between gap-4 text-xs text-muted-foreground">
            <span>{axisLabels[0]}</span>
            <span>{axisLabels[1]}</span>
          </div>
        ) : null}
      </div>

      <p id={statusId} aria-live="polite" className="sr-only">
        {target ? `${head.label}: ${format(head.value)}` : ''}
      </p>
    </ChartCard>
  )
}
