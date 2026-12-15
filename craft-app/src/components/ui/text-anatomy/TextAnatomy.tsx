import { useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { AnatomyBracket, AnatomyChunk, AnatomyIcon } from './text-anatomy-parts'
import type { TextAnatomyProps } from './text-anatomy.types'
import { toChunks, toRanges } from './text-anatomy.utils'

/**
 * One line of text that means several things at once. Hover or focus an icon and the stretch
 * it stands for lights up in a gradient, a dashed bracket names it, and the rest fades back.
 */
export function TextAnatomy({
  text,
  parts,
  accent = 'indigo',
  active,
  onActiveChange,
  onSelect,
  className,
  style,
  ...props
}: TextAnatomyProps) {
  const [inner, setInner] = useState<string | null>(null)
  const activeId = active === undefined ? inner : active

  const ranges = toRanges(text, parts)
  const chunks = toChunks(text, ranges)
  const lit = ranges.find(({ part }) => part.id === activeId)

  const handleActive = (id: string | null) => {
    setInner(id)
    if (id !== activeId) onActiveChange?.(id)
  }

  const vars = { '--anatomy-hue': `oklch(var(--oklch-${accent}))`, ...style } as CSSProperties

  return (
    <div
      {...props}
      data-slot="text-anatomy"
      data-active={lit?.part.id}
      className={cn(
        'flex flex-col items-center gap-14 text-5xl font-semibold tracking-tight text-foreground',
        '[--anatomy-from:oklch(from_var(--anatomy-hue)_calc(l-0.3)_calc(c+0.12)_h)] [--anatomy-to:oklch(from_var(--anatomy-hue)_calc(l-0.16)_calc(c+0.08)_h)]',
        'dark:[--anatomy-from:var(--anatomy-hue)] dark:[--anatomy-to:oklch(from_var(--anatomy-hue)_calc(l-0.14)_calc(c+0.06)_h)]',
        className,
      )}
      style={vars}
    >
      <p className="relative whitespace-nowrap">
        <span className="sr-only">{text}</span>
        <span aria-hidden>
          {chunks.map((chunk) => {
            const inside = lit && chunk.start >= lit.start && chunk.end <= lit.end
            const state = !lit ? 'idle' : inside ? 'lit' : 'dim'
            return <AnatomyChunk key={chunk.start} text={chunk.text} state={state} />
          })}
          {ranges.map((range) => (
            <AnatomyBracket key={range.part.id} text={text} range={range} active={range === lit} />
          ))}
        </span>
      </p>

      <div className="flex" onPointerLeave={() => handleActive(null)}>
        {ranges.map(({ part }) => (
          <AnatomyIcon
            key={part.id}
            part={part}
            state={!lit ? 'idle' : part.id === activeId ? 'lit' : 'dim'}
            onEnter={() => handleActive(part.id)}
            onLeave={() => handleActive(null)}
            onClick={() => onSelect?.(part)}
          />
        ))}
      </div>
    </div>
  )
}
