import {
  WIFI_BARS,
  WIFI_BATTERY,
  WIFI_BEATS,
  WIFI_DOT_RADIUS,
  WIFI_GLYPH,
  WIFI_RING,
  WIFI_STROKE,
  WIFI_SWOOP,
} from '../wifi-connect.constants'
import type { Point, WifiNodes, WifiPose } from '../wifi-connect.types'
import { cubicAt, easeInOut, easeOut, mix, onCircle, round, span } from '../wifi-connect.utils'

import { WIFI_TRACK, lineAt } from './track'

const LAST = WIFI_BARS.centers.length - 1
const ROW = WIFI_BARS.floor - WIFI_DOT_RADIUS

/** How far along its swoop a dot is. It arrives with some speed left, so it runs a little past its seat and comes back. */
function toSwoopShare(share: number) {
  if (share <= 1) return 0.7 * share + 0.3 * share * share * (3 - 2 * share)

  const { settle, overshoot } = WIFI_BEATS.dot
  return 1 + overshoot * Math.sin(Math.PI * span(share, 1, 1 + settle))
}

/** The right bar goes first, both when the bars shrink and when the dots leave. */
function barAt(index: number, now: number) {
  const order = LAST - index
  const { bar, dot } = WIFI_BEATS

  const shrinkAt = bar.first + order * bar.stagger
  const height = mix(
    WIFI_BARS.heights[index],
    WIFI_BARS.width,
    easeOut(span(now, shrinkAt, shrinkAt + bar.length)),
  )

  const from: Point = { x: WIFI_BARS.centers[index], y: ROW }
  const to = onCircle(WIFI_RING.radius, WIFI_RING.seats[index])
  const leaveAt = dot.first + order * dot.stagger
  const share = (now - leaveAt) / dot.length
  const center =
    share <= 0
      ? from
      : cubicAt(
          from,
          { x: from.x + WIFI_SWOOP.leave[0], y: from.y + WIFI_SWOOP.leave[1] },
          { x: to.x + WIFI_SWOOP.arrive[0], y: to.y + WIFI_SWOOP.arrive[1] },
          to,
          toSwoopShare(share),
        )

  return {
    x: round(center.x - WIFI_DOT_RADIUS),
    y: round(center.y + WIFI_DOT_RADIUS - height),
    height: round(height),
  }
}

function glyphAt(now: number) {
  const { rest, ring, dip } = WIFI_GLYPH
  const centered = easeInOut(span(now, WIFI_BEATS.center[0], WIFI_BEATS.center[1]))
  const scale = mix(
    rest.scale,
    ring.scale,
    easeInOut(span(now, WIFI_BEATS.shrink[0], WIFI_BEATS.shrink[1])),
  )
  /** It gives way a little while the line whips past. */
  const dipped =
    dip * Math.sin(Math.PI * span(now, WIFI_BEATS.center[0] - 0.05, WIFI_BEATS.center[1]))

  const x = round(mix(rest.x, ring.x, centered))
  const y = round(mix(rest.y, ring.y, centered) + dipped)
  return `translate(${x} ${y}) scale(${round(scale)})`
}

/** Everything that is drawn at one time on the timeline. */
export function poseAt(now: number): WifiPose {
  const [, thin] = WIFI_BEATS.battery
  const width = mix(WIFI_BATTERY.width, WIFI_STROKE, easeInOut(span(now, 0, thin)))
  const line = lineAt(now)

  return {
    bars: WIFI_BARS.centers.map((_, index) => barAt(index, now)),
    battery: {
      width: round(width),
      radius: round(Math.min(WIFI_BATTERY.radius, width / 2)),
      shown: now < thin,
    },
    nub: 1 - span(now, WIFI_BEATS.nub[0], WIFI_BEATS.nub[1]),
    glyph: glyphAt(now),
    line: {
      dash: `${round(line.head - line.tail)} ${round(WIFI_TRACK.length)}`,
      offset: round(-line.tail),
      shown: now >= thin,
    },
  }
}

/** Writes a pose to the elements. Nothing here goes through React, so a frame costs a few attribute writes. */
export function paint(nodes: WifiNodes, pose: WifiPose) {
  pose.bars.forEach((bar, index) => {
    const node = nodes.bars[index]
    node?.setAttribute('x', String(bar.x))
    node?.setAttribute('y', String(bar.y))
    node?.setAttribute('height', String(bar.height))
  })

  nodes.battery?.setAttribute('width', String(pose.battery.width))
  nodes.battery?.setAttribute('rx', String(pose.battery.radius))
  nodes.battery?.setAttribute('visibility', pose.battery.shown ? 'visible' : 'hidden')

  nodes.nub?.setAttribute('opacity', String(round(pose.nub)))
  nodes.glyph?.setAttribute('transform', pose.glyph)

  nodes.line?.setAttribute('stroke-dasharray', pose.line.dash)
  nodes.line?.setAttribute('stroke-dashoffset', String(pose.line.offset))
  nodes.line?.setAttribute('visibility', pose.line.shown ? 'visible' : 'hidden')
}
