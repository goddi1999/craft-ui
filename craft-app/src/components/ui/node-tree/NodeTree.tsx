import { useInView, useReducedMotion } from 'motion/react'
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'

import { CHARGE_COLORS } from '@/components/ui/charge-card'
import { toEaseFunction } from '@/components/ui/ease-visualizer'
import { cn } from '@/lib/utils'

import { dragPose, fitPose } from './node-tree.camera'
import {
  BUILD_EASE,
  CAMERA_EASE,
  CAMERA_MOVE,
  CLOSE_UP,
  COMPACT_WIDTH,
  FOLLOW_MOVE,
  FOLLOW_ZOOM,
  MAX_ZOOM,
  NODE_TREE_VIEWS,
  OPENING,
  OPENING_ZOOM,
  PERSPECTIVE,
  SIGNAL_COLORS,
  VIEW_ANGLES,
} from './node-tree.constants'
import { boundsOf, edgeCurve, levelsOf, planBuild } from './node-tree.layout'
import type { Box, NodeTreeProps, NodeTreeView, Pose, TreeColor } from './node-tree.types'
import { TreeCard } from './TreeCard'
import { TreeEdge } from './TreeEdge'
import { useBuild } from './use-build'
import { useCamera } from './use-camera'
import { useMeasure } from './use-measure'
import { useOrbit } from './use-orbit'
import { useRun } from './use-run'
import { ViewBar } from './ViewBar'

const NO_ROUTE: readonly string[] = []

type Shot = {
  /** The angle of the whole tree; zooming out comes back to it. */
  view: NodeTreeView
  closeUp: { nodeId: string; view: NodeTreeView } | null
  turns: number
}

/** The colours as variables; what is left out falls back to the theme in the parts. */
function toColorStyle(
  line: TreeColor | undefined,
  border: TreeColor | undefined,
  [from, to]: readonly [TreeColor, TreeColor],
) {
  const soft = (color: TreeColor | undefined) =>
    color && `color-mix(in oklab, ${CHARGE_COLORS[color]} 45%, transparent)`
  return {
    '--tree-line': soft(line),
    '--tree-border': soft(border),
    '--tree-active': CHARGE_COLORS[border ?? to],
    '--tree-from': CHARGE_COLORS[from],
    '--tree-to': CHARGE_COLORS[to],
  } as CSSProperties
}

/**
 * A tree of nodes that puts itself together in space and then runs, with signals in two colours
 * along its lines. Click a node to move in on it, the floor to see it from the next angle, or
 * drag to turn it freely.
 */
export function NodeTree({
  nodes,
  edges,
  route = NO_ROUTE,
  playing = true,
  loop = true,
  speed = 1,
  defaultView = 'front',
  onViewChange,
  closeUpView = 'same',
  lineColor,
  borderColor,
  signalColors = SIGNAL_COLORS,
  buildEase = BUILD_EASE,
  cameraEase = CAMERA_EASE,
  showViews = true,
  actionsRef,
  className,
  style,
  onKeyDown,
  ...props
}: NodeTreeProps) {
  const reduced = useReducedMotion() === true
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root)
  const seen = useInView(root, { once: true })
  const { stage, boxes } = useMeasure(root, nodes)
  const ready = stage !== null && nodes.every((node) => boxes.has(node.id))

  // `turns` counts every pick, so the same angle can be picked again after a drag
  const [shot, setShot] = useState<Shot>({ view: defaultView, closeUp: null, turns: 0 })
  const { view, closeUp } = shot
  const shownView = closeUp?.view ?? view

  const { pan, scene, moveTo, turn } = useCamera()
  const levels = levelsOf(nodes, edges)
  const plan = planBuild(levels, edges)
  const { built, build } = useBuild(scene, plan, toEaseFunction(buildEase))
  const { statusOf, passed, headingTo, restart, reset } = useRun({
    route,
    ticking: playing && built && inView,
    loop,
    speed,
  })

  const compact = stage !== null && stage.width < COMPACT_WIDTH
  const followed = compact && built && playing ? headingTo : undefined

  const poseOf = (): Pose | null => {
    if (!stage || !ready) return null
    const whole = boundsOf(boxes.values())
    const box = boxes.get(closeUp?.nodeId ?? followed ?? '')
    if (!box) return fitPose(VIEW_ANGLES[view], whole, stage, MAX_ZOOM)
    if (!closeUp) return fitPose(VIEW_ANGLES[view], box, stage, FOLLOW_ZOOM)
    const { zoom, margin } = CLOSE_UP
    const around: Box = {
      x: box.x - margin,
      y: box.y - margin,
      width: box.width + margin * 2,
      height: box.height + margin * 2,
    }
    return fitPose(VIEW_ANGLES[closeUp.view], around, stage, zoom)
  }

  // a new shot glides; a new size of the stage or of a card is followed at once
  const shotKey = `${shownView} ${closeUp?.nodeId} ${shot.turns} ${followed}`
  const shownKey = useRef<string | null>(null)
  const settle = useEffectEvent(() => {
    const pose = poseOf()
    if (!pose) return
    const isNew = shownKey.current !== null && shownKey.current !== shotKey
    shownKey.current = shotKey
    const seconds = followed && !closeUp ? FOLLOW_MOVE : CAMERA_MOVE
    moveTo(pose, isNew && !reduced ? seconds : 0, toEaseFunction(cameraEase))
  })
  useEffect(() => settle(), [shotKey, stage, boxes])

  const playBuild = () => {
    const pose = poseOf()
    if (!pose || !stage) return
    reset()
    if (!reduced) {
      const first = [...levels[0], ...(levels[1] ?? [])].flatMap((id) => boxes.get(id) ?? [])
      moveTo(fitPose(OPENING, boundsOf(first), stage, OPENING_ZOOM), 0, toEaseFunction(cameraEase))
      moveTo(pose, plan.total, toEaseFunction(cameraEase))
    }
    build(!reduced)
  }

  // once for every tree, the first time it can be seen
  const start = useEffectEvent(playBuild)
  useEffect(() => {
    if (ready && seen) start()
  }, [ready, seen, nodes])

  const look = (next: NodeTreeView) => {
    setShot({ view: next, closeUp: null, turns: shot.turns + 1 })
    if (next !== view) onViewChange?.(next)
  }
  const focus = (nodeId: string, at = closeUpView === 'same' ? view : closeUpView) =>
    setShot({ view, closeUp: { nodeId, view: at }, turns: shot.turns + 1 })
  const handleSelect = (nodeId: string) => (nodeId === closeUp?.nodeId ? look(view) : focus(nodeId))
  const handleViewPick = (next: NodeTreeView) =>
    closeUp ? focus(closeUp.nodeId, next) : look(next)

  useImperativeHandle(actionsRef, () => ({ build: playBuild, run: restart, look, focus }))

  const { onArrowKey, onClickCapture, ...orbit } = useOrbit((dx, dy) =>
    turn((pose) => dragPose(pose, dx, dy)),
  )

  const handleFloorClick = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as Element).closest('button')) return
    if (closeUp) return look(view)
    look(NODE_TREE_VIEWS[(NODE_TREE_VIEWS.indexOf(view) + 1) % NODE_TREE_VIEWS.length])
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.key === 'Escape' && closeUp) look(view)
    onArrowKey(event)
  }

  const byId = new Map(nodes.map((node) => [node.id, node]))
  const takenPort = (nodeId: string) =>
    edges.find((edge) => edge.from === nodeId && passed(edge.from, edge.to))?.fromPort

  return (
    <div
      ref={root}
      data-slot="node-tree"
      data-view={shownView}
      className={cn(
        'relative isolate h-[600px] w-full overflow-hidden bg-[#efeff0] dark:bg-[#18181b]',
        className,
      )}
      style={{ ...toColorStyle(lineColor, borderColor, signalColors), ...style }}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <div
        className={cn(
          'absolute inset-0 cursor-grab touch-pan-y transition-opacity duration-200 select-none active:cursor-grabbing',
          !(ready && seen) && 'opacity-0',
        )}
        onClickCapture={onClickCapture}
        onClick={handleFloorClick}
        {...orbit}
      >
        <div
          ref={pan}
          className="absolute top-1/2 left-1/2 size-0"
          style={{ perspective: PERSPECTIVE }}
        >
          <div ref={scene} className="absolute size-0 origin-[0_0] transform-3d">
            <svg
              aria-hidden
              className="pointer-events-none absolute top-0 left-0 size-px overflow-visible"
            >
              {edges.map((edge) => {
                const from = byId.get(edge.from)
                const curve = from && edgeCurve(edge, from, boxes)
                return curve ? (
                  <TreeEdge
                    key={edge.id}
                    id={edge.id}
                    curve={curve}
                    passed={passed(edge.from, edge.to)}
                    signalling={playing && inView && !reduced}
                    speed={speed}
                  />
                ) : null
              })}
            </svg>
            {nodes.map((node) => (
              <TreeCard
                key={node.id}
                node={node}
                status={statusOf(node.id)}
                takenPort={takenPort(node.id)}
                focused={node.id === closeUp?.nodeId}
                onSelect={handleSelect}
              />
            ))}
          </div>
        </div>
      </div>
      {showViews ? <ViewBar view={shownView} onSelect={handleViewPick} /> : null}
    </div>
  )
}
