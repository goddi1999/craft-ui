import type { Ref } from 'react'

import { useFilmStage } from '../film-context'
import { monoPath } from '../hello-film.utils'

/** `flag` carries its tag at the top, `drop` at the bottom, `plain` has none. */
export type CaretVariant = 'flag' | 'drop' | 'plain'

type CaretProps = {
  ref?: Ref<SVGGElement>
  variant?: CaretVariant
  width: number
  height: number
  /** What the tag says. It grows with the text. */
  tag?: string
  tagHeight?: number
}

/** The caret every scene hands on to the next. Its top left corner is 0, 0. */
export function Caret({ ref, variant = 'plain', width, height, tag = '', tagHeight = 50 }: CaretProps) {
  const { accent } = useFilmStage()
  const size = tagHeight * 0.62
  const tagWidth = Math.max(tagHeight * 1.38, (tag.length + 1.1) * size * 0.6)
  const top = variant === 'drop' ? height - tagHeight : 0

  return (
    <g ref={ref} data-slot="film-caret" data-variant={variant}>
      <rect data-caret="bar" width={width} height={height} fill={accent} />
      {variant !== 'plain' && (
        <g data-caret="tag">
          <rect y={top} width={tagWidth} height={tagHeight} fill={accent} />
          <path
            d={monoPath(tag, { size, x: tagWidth / 2, y: top + tagHeight * 0.71, align: 'middle' })}
            fill="#ffffff"
          />
        </g>
      )}
    </g>
  )
}
