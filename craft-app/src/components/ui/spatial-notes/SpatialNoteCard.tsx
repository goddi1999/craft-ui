import type { KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { SpatialNoteDocument } from './SpatialNoteDocument'
import {
  CARD_PADDING,
  CARD_RADIUS,
  CARD_SHADOW,
  DOC_COLUMN,
  NOTE_LABEL,
  PAPER_BG,
  SIZES,
} from './spatial-notes.constants'
import type { SpatialNoteCardProps } from './spatial-notes.types'

/** A sheet of paper showing a note scaled down to fit. With `onOpen` it is a button. */
export function SpatialNoteCard({
  doc,
  label = NOTE_LABEL,
  width = SIZES.doc.width,
  height = SIZES.doc.height,
  padding = CARD_PADDING,
  radius = CARD_RADIUS,
  fade = true,
  elevated = true,
  onOpen,
  columnRef,
  className,
  style,
  ...props
}: SpatialNoteCardProps) {
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onOpen?.()
  }

  const button = onOpen
    ? ({
        role: 'button',
        tabIndex: 0,
        'aria-label': `Open ${doc.title}`,
        onClick: onOpen,
        onKeyDown: handleKeyDown,
      } as const)
    : null

  return (
    <div
      data-slot="spatial-note-card"
      {...button}
      {...props}
      className={cn(
        'relative shrink-0 overflow-hidden',
        elevated && CARD_SHADOW,
        onOpen &&
          'cursor-pointer outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-[#2b6cff] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none',
        className,
      )}
      style={{ width, height, borderRadius: radius, background: PAPER_BG, ...style }}
    >
      <div
        ref={columnRef}
        aria-hidden={onOpen ? true : undefined}
        style={{
          width: DOC_COLUMN,
          transform: `scale(${(width - padding * 2) / DOC_COLUMN})`,
          transformOrigin: '0 0',
          marginLeft: padding,
          marginTop: padding + 2,
        }}
      >
        <SpatialNoteDocument doc={doc} label={label} />
      </div>
      {fade ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
          style={{ background: `linear-gradient(to bottom, transparent, ${PAPER_BG})` }}
        />
      ) : null}
    </div>
  )
}
