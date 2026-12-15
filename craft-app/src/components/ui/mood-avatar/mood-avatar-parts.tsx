import type { CSSProperties, ReactNode } from 'react'

import { LASH, OUTLINE, STROKE } from './mood-avatar.constants'
import type { BrowPose, EyePose, MouthPose } from './mood-avatar.types'

/** -1 is the left of the face, 1 the right. */
type Side = -1 | 1

const move = (x: number, y: number, turn = 0): CSSProperties => ({
  transform: `translate(${x}px, ${y}px) rotate(${turn}deg)`,
})

/** A tilt that lowers the nose end of a lid or a brow, as a clockwise turn. */
const towardsNose = (side: Side, tilt: number) => -side * tilt

type LidProps = { y: number; turn: number; shut: number; children: ReactNode }

/** Holds the upper lid where the expression wants it; the inner group is the one that blinks. */
const Lid = ({ y, turn, shut, children }: LidProps) => (
  <g style={move(0, y, turn)}>
    <g data-part="blink" style={{ '--shut': `${shut}px` } as CSSProperties}>
      {children}
    </g>
  </g>
)

type EyeProps = { pose: EyePose; side: Side; split: number; y: number; clipId: string }

/** A white eye with a glossy pupil, under two skin-coloured lids. */
export function Eye({ pose, side, split, y, clipId }: EyeProps) {
  const { rx, ry, lid, lidTilt, lower, lowerBend, pupil, look } = pose
  // past the outline on every side, so a lid hides the eye completely
  const reach = rx + OUTLINE
  const cover = ry * 2 + OUTLINE * 2
  // an open lid waits above the eye, where the clip hides it
  const lidY = lid > 0 ? -ry + lid * ry * 2 : -ry - OUTLINE * 2
  const lowerY = ry - lower * ry * 2
  // where the lower lid's edge meets the side of the eye
  const lowerX = rx * Math.sqrt(1 - (lowerY / ry) ** 2)
  const lowerEdge = `Q0 ${-lowerBend * 2} ${lowerX} 0`
  const turn = towardsNose(side, lidTilt)
  const shut = Math.max(lowerY - lidY - lowerBend / 2, 0)
  const room = Math.max(rx - pupil * 0.8, 0)

  return (
    <g style={move(50 + side * split, y)}>
      <clipPath id={clipId}>
        <ellipse rx={reach} ry={ry + OUTLINE} />
      </clipPath>

      <g clipPath={`url(#${clipId})`}>
        <ellipse rx={rx} ry={ry} fill="#fff" />
        <g style={move(look[0], look[1])}>
          <g
            data-part="pupil-motion"
            style={
              {
                '--left': Math.max(room + look[0], 0),
                '--right': Math.max(room - look[0], 0),
              } as CSSProperties
            }
          >
            <circle r={pupil} fill="#0b0b0d" />
            <circle cx={pupil * 0.28} cy={pupil * 0.34} r={pupil * 0.5} fill="#fff" opacity={0.1} />
            <circle cx={pupil * -0.38} cy={pupil * -0.3} r={pupil * 0.26} fill="#fff" />
          </g>
        </g>
        <ellipse rx={rx} ry={ry} fill="none" stroke="var(--mood-line)" strokeWidth={OUTLINE} />

        <g style={move(0, lowerY)} opacity={lower > 0 ? 1 : 0}>
          <path
            data-part="lid-fill"
            d={`M${-reach} 0H${-lowerX}${lowerEdge}H${reach}V${cover}H${-reach}Z`}
          />
          <path
            d={`M${-lowerX} 0${lowerEdge}`}
            fill="none"
            stroke="var(--mood-line)"
            strokeWidth={OUTLINE}
            strokeLinecap="round"
          />
        </g>
        <Lid y={lidY} turn={turn} shut={shut}>
          <path
            data-part="lid-fill"
            d={`M${-reach * 1.3} 0H${reach * 1.3}V${-cover}H${-reach * 1.3}Z`}
            stroke="var(--mood-line)"
            strokeWidth={OUTLINE}
          />
        </Lid>
      </g>

      {/* a lowered lid's edge runs past the eye, so it is drawn again outside the clip */}
      <Lid y={lidY} turn={turn} shut={shut}>
        <line
          x1={-rx - LASH}
          x2={rx + LASH}
          stroke="var(--mood-line)"
          strokeWidth={OUTLINE}
          strokeLinecap="round"
          opacity={lid > 0 ? 1 : 0}
        />
      </Lid>
    </g>
  )
}

type BrowProps = { pose: BrowPose; side: Side; split: number; y: number }

export const Brow = ({ pose, side, split, y }: BrowProps) => (
  <g style={move(50 + side * split, y - pose.lift, towardsNose(side, pose.tilt))}>
    <path
      d={`M-4 0Q0 ${-pose.bend} 4 0`}
      fill="none"
      stroke="var(--mood-line)"
      strokeWidth={STROKE}
      strokeLinecap="round"
    />
  </g>
)

export function Mouth({ x, y, width, top, bottom, tilt }: MouthPose) {
  // a line curves evenly; an open mouth has fuller corners, so it reads round and not pointed
  const pull = width * (top === bottom ? 0.5 : 0.95)
  // a cubic reaches three quarters of the way to its handles
  const [up, down] = [top / 1.5, bottom / 1.5]

  return (
    <g style={move(50 + x, y, tilt)}>
      <path
        d={`M${-width} 0C${-pull} ${up} ${pull} ${up} ${width} 0C${pull} ${down} ${-pull} ${down} ${-width} 0Z`}
        fill="var(--mood-line)"
        stroke="var(--mood-line)"
        strokeWidth={OUTLINE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}
