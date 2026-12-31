import { useRef, type CSSProperties } from 'react'
import { useInView } from 'motion/react'

import { useElementSize } from '@/hooks'
import { cn } from '@/lib/utils'

import { MARGIN, TIMES, widthOf } from './evenlearn-logo.constants'
import { planOf, playing, still } from './evenlearn-logo.motion'
import { EVENLEARN } from './evenlearn-logo.paths'
import type { EvenLearnLogoProps } from './evenlearn-logo.types'
import { LeftGuide, MarkGuides, StageGuides, WordGuides } from './LogoGuides'
import { LogoShape } from './LogoShape'

import './evenlearn-logo.css'

const MARK_OUTLINES = EVENLEARN.mark.split(/(?=M)/).length

/**
 * The EvenLearn logo in the current text colour, so it follows light and dark mode. Size it by
 * height, e.g. `h-8`. With `look="blueprint"` the height includes the helper lines, and
 * `w-full` lets them fill a wider place.
 */
export function EvenLearnLogo({
  variant = 'wordmark',
  look = 'solid',
  animated = false,
  className,
  ...props
}: EvenLearnLogoProps) {
  const ref = useRef<SVGSVGElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.3 })
  const size = useElementSize(ref)

  const isWord = variant === 'wordmark'
  const hasLines = look === 'blueprint'
  const width = widthOf(variant)
  const margin = hasLines ? MARGIN : { x: 0, y: 0 }
  const box = { width: width + 2 * margin.x, height: EVENLEARN.height + 2 * margin.y }
  // before the first measurement one unit is one pixel
  const scale = size?.height ? Math.min(size.width / box.width, size.height / box.height) : 1

  const play = animated ? playing : still
  const plan = planOf(hasLines, MARK_OUTLINES)
  const shape = { isSolid: look === 'solid', isAnimated: animated, scale, play }

  const slide = play('slide', plan.slideAt, TIMES.slide)
  const fromMiddle = { '--evenlearn-logo-from': `${(width - EVENLEARN.markWidth) / 2}px` }

  return (
    <svg
      ref={ref}
      data-slot="evenlearn-logo"
      data-playing={animated && isInView ? '' : undefined}
      viewBox={`${-margin.x} ${-margin.y} ${box.width} ${box.height}`}
      role="img"
      aria-label="EvenLearn"
      // round letters and points reach a little over the edge of the box
      className={cn('w-auto shrink-0', hasLines ? 'h-72' : 'h-8 overflow-visible', className)}
      {...props}
    >
      {hasLines && <StageGuides width={width} scale={scale} play={play} />}
      {hasLines && isWord && <WordGuides scale={scale} play={play} delay={plan.slideAt} />}
      <g {...(isWord ? { ...slide, style: { ...slide.style, ...fromMiddle } as CSSProperties } : {})}>
        {hasLines && <LeftGuide scale={scale} play={play} />}
        {/* the lines of the E leave when the name comes */}
        {hasLines && (!isWord || animated) && (
          <g {...(isWord ? play('fade-out', plan.slideAt, TIMES.slide) : {})}>
            <MarkGuides scale={scale} play={play} />
          </g>
        )}
        <LogoShape
          {...shape}
          path={EVENLEARN.mark}
          drawAt={plan.penAt}
          stagger={TIMES.markStagger}
        />
      </g>
      {isWord &&
        (EVENLEARN.letters ?? []).map((path, i) => (
          <LogoShape
            key={path}
            {...shape}
            path={path}
            drawAt={plan.lettersAt + i * TIMES.letterStagger}
            stagger={TIMES.letterStagger}
          />
        ))}
    </svg>
  )
}
