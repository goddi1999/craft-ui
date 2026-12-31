import { FilmPlayer } from '@/components/ui/hello-film'

import { BlueprintGuides } from './BlueprintGuides'
import { BlueprintShapes } from './BlueprintShapes'
import { LightBar } from './LightBar'
import { SandLayer } from './SandLayer'
import { HALF_STAGE, INKS, PLANS } from './logo-blueprint.constants'
import { fitScale, poseAt } from './logo-blueprint.motion'
import type { LogoBlueprintProps } from './logo-blueprint.types'

/**
 * How a logo is constructed, as a short film: helper lines run out, a pen draws the outlines and
 * sets their points, and a bar of light turns the drawing into the finished logo. With `fill="sand"`
 * a pile of sand fills the outlines first, grain by grain.
 */
export function LogoBlueprint({
  logo,
  label = 'A logo is constructed: helper lines, outlines with their points, then light fills it',
  show = 'film',
  fill = 'light',
  grain = 'glyph',
  sandColor = 'white',
  guides = true,
  points = true,
  light = true,
  ...props
}: LogoBlueprintProps) {
  const letters = logo.letters ?? []
  const part = letters.length ? show : 'mark'
  const plan = PLANS[fill][part]
  const pose = (frame: number) => poseAt(frame, plan, logo)
  const near = fitScale(logo.markWidth, logo.height)
  const far = fitScale(logo.width, logo.height)
  const isSand = fill === 'sand'
  const scales = { mark: part === 'word' ? far : near, word: far }
  const passes = [...new Set([plan.mark.lightAt, plan.word?.lightAt ?? plan.mark.lightAt])]

  return (
    <FilmPlayer
      key={`${fill}-${part}`}
      data-slot="logo-blueprint"
      label={label}
      to={plan.end}
      overlay={
        isSand && (
          <SandLayer
            logo={logo}
            plan={plan}
            pose={pose}
            scales={scales}
            grain={grain}
            color={sandColor}
          />
        )
      }
      {...props}
    >
      <g transform="scale(2)">
        <rect {...HALF_STAGE} fill={INKS.ground} />
        {guides && <BlueprintGuides logo={logo} plan={plan} pose={pose} />}
        <BlueprintShapes
          paths={[logo.mark]}
          pass={plan.mark}
          pose={pose}
          scale={scales.mark}
          points={points}
          shade={!isSand}
        />
        {plan.word && (
          <BlueprintShapes
            paths={letters}
            pass={plan.word}
            pose={pose}
            scale={scales.word}
            points={points}
            shade={!isSand}
          />
        )}
        {light && passes.map((at) => <LightBar key={at} at={at} />)}
      </g>
    </FilmPlayer>
  )
}
