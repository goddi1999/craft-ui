import { useInView } from 'motion/react'
import { useMemo, useRef, type CSSProperties } from 'react'

import { ChapterPlayer } from '@/components/ui/chapter-player'
import { FilmStage, type FilmStageHandle, FPS } from '@/components/ui/hello-film'
import { useDarkMode } from '@/hooks'
import { cn } from '@/lib/utils'

import { BlueprintGuides } from './BlueprintGuides'
import { BlueprintShapes } from './BlueprintShapes'
import { LightBar } from './LightBar'
import { SandLayer } from './SandLayer'
import { chaptersOf } from './logo-blueprint.chapters'
import { HALF_STAGE, INKS, PLANS } from './logo-blueprint.constants'
import { fitScale, poseAt } from './logo-blueprint.motion'
import { sandInkOf } from './logo-blueprint.sand'
import { LOGO_THEMES, type LogoRoles } from './logo-blueprint.themes'
import type { LogoBlueprintProps } from './logo-blueprint.types'

/** The theme as variables: the stage reads the first four, the steps of the player the rest. */
const toVariables = ({ ground, shape, line, light, step, onStep }: LogoRoles) =>
  ({
    '--blueprint-ground': ground,
    '--blueprint-shape': shape,
    '--blueprint-line': line,
    '--blueprint-light': light,
    '--foreground': step,
    '--primary': step,
    '--primary-foreground': onStep,
    '--ring': step,
  }) as CSSProperties

/**
 * How a logo is constructed, as a short film: helper lines run out, a pen draws the outlines and
 * sets their points, and a bar of light turns the drawing into the finished logo. With `fill="sand"`
 * a pile of sand fills the outlines first, grain by grain. The steps under it jump to each part.
 */
export function LogoBlueprint({
  logo,
  label = 'A logo is constructed: helper lines, outlines with their points, then light fills it',
  theme = 'ink',
  mode = 'auto',
  show = 'film',
  fill = 'light',
  grain = 'glyph',
  sandColor = 'theme',
  guides = true,
  points = true,
  light = true,
  loop = false,
  navigation = 'stepper',
  className,
  style,
  ...props
}: LogoBlueprintProps) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<FilmStageHandle>(null)
  const inView = useInView(root, { amount: 0.3 })
  const isPageDark = useDarkMode()

  const isDark = mode === 'auto' ? isPageDark : mode === 'dark'
  const roles = LOGO_THEMES[theme][isDark ? 'dark' : 'light']
  const letters = logo.letters ?? []
  const part = letters.length ? show : 'mark'
  const plan = PLANS[fill][part]
  const chapters = useMemo(() => chaptersOf(plan), [plan])
  const pose = (frame: number) => poseAt(frame, plan, logo)
  const near = fitScale(logo.markWidth, logo.height)
  const far = fitScale(logo.width, logo.height)
  const isSand = fill === 'sand'
  const scales = { mark: part === 'word' ? far : near, word: far }
  const passes = [...new Set([plan.mark.lightAt, plan.word?.lightAt ?? plan.mark.lightAt])]
  const duration = plan.end / FPS

  return (
    <div
      ref={root}
      data-slot="logo-blueprint"
      data-theme={theme}
      className={cn('w-full', className)}
      style={{ ...toVariables(roles), ...style }}
    >
      <ChapterPlayer
        key={`${fill}-${part}`}
        label={label}
        chapters={chapters}
        duration={duration}
        still={duration}
        navigation={navigation}
        loop={loop}
        active={inView}
        onTimeChange={(time) => stage.current?.show(time * FPS)}
        pauseMark="corner"
        className="max-w-none"
        {...props}
      >
        <FilmStage
          ref={stage}
          label={label}
          ground={INKS.ground}
          overlay={
            isSand && (
              <SandLayer
                logo={logo}
                plan={plan}
                pose={pose}
                scales={scales}
                grain={grain}
                ink={sandInkOf(sandColor, roles)}
              />
            )
          }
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
        </FilmStage>
      </ChapterPlayer>
    </div>
  )
}
