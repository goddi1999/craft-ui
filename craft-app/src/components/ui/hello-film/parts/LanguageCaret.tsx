import { useRef } from 'react'

import { usePart } from '../film-context'
import { LANGUAGE_TAGS } from '../hello-film.code'
import { cameraTransform } from '../hello-film.motion'
import { write } from '../hello-film.utils'
import { Caret } from './Caret'

/** The caret in the code, with the language as its tag. In the wall it is a plain block. */
export function LanguageCaret() {
  const tags = useRef<SVGGElement>(null)
  const block = useRef<SVGGElement>(null)
  const line = useRef<SVGGElement>(null)
  const root = usePart(0, 222, (frame, group) => {
    write(group, { transform: cameraTransform(frame) })
    const current = LANGUAGE_TAGS.findLastIndex(([from]) => from <= frame)
    Array.from(tags.current?.children ?? []).forEach((tag, i) => {
      write(tag, { display: i === current && frame < 62 ? 'inline' : 'none' })
    })
    write(tags.current?.querySelector('[data-caret=tag]'), { display: frame >= 2 ? 'inline' : 'none' })
    write(block.current, { display: frame >= 61 && frame < 114 ? 'inline' : 'none' })
    write(line.current, { display: frame >= 184 ? 'inline' : 'none' })
  })

  return (
    <g ref={root} data-slot="film-language-caret">
      <g ref={tags} transform="translate(370 -82)">
        {LANGUAGE_TAGS.map(([from, tag]) => (
          <g key={from}>
            <Caret variant="flag" width={6} height={128} tag={tag} tagHeight={38} />
          </g>
        ))}
      </g>
      <g ref={block} transform="translate(372 -60)">
        <Caret width={28} height={120} />
      </g>
      <g ref={line} transform="translate(368 -82)">
        <Caret width={7} height={128} />
      </g>
    </g>
  )
}
