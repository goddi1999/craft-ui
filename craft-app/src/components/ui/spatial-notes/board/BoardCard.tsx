import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type KeyboardEvent, type RefObject } from 'react'

import { cn } from '@/lib/utils'

import { SpatialImageCard } from '../SpatialImageCard'
import { SpatialNoteCard } from '../SpatialNoteCard'
import { SpatialStickyCard } from '../SpatialStickyCard'
import { CARD_RADIUS, EASE_OUT, STICKY_RADIUS } from '../spatial-notes.constants'
import type { SpatialImageFit, SpatialNote } from '../spatial-notes.types'
import type { CardTarget } from '../spatial-notes.utils'
import { useCardMotion } from '../use-card-motion'

type BoardCardProps = {
  note: SpatialNote
  z: number
  /** Where Tidy wants this card; a new object animates it there. */
  target: CardTarget | null
  hidden: boolean
  bounds: RefObject<HTMLDivElement | null>
  describedBy: string
  draggable: boolean
  archivable: boolean
  tilt: boolean
  noteLabel: string | null
  imageFit: SpatialImageFit
  imageFrame: boolean
  register: (id: string, card: HTMLDivElement | null, column: HTMLDivElement | null) => void
  onRaise: () => void
  onOpen: () => void
  onArchive: () => void
}

const labelFor = (note: SpatialNote) => {
  if (note.kind === 'doc') return `Open ${note.doc.title}`
  if (note.kind === 'sticky') return `Sticky note: ${note.text}`
  return note.alt
}

/** One card on the board: places, drags and focuses a note, image or sticky card. */
export function BoardCard({
  note,
  z,
  target,
  hidden,
  bounds,
  describedBy,
  draggable,
  archivable,
  tilt,
  noteLabel,
  imageFit,
  imageFrame,
  register,
  onRaise,
  onOpen,
  onArchive,
}: BoardCardProps) {
  const reduced = useReducedMotion() ?? false
  const { x, y, rotate, nudge } = useCardMotion({ note, target, tilt, reduced })
  const cardRef = useRef<HTMLDivElement>(null)
  const columnRef = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const isDoc = note.kind === 'doc'

  useEffect(() => {
    register(note.id, cardRef.current, columnRef.current)
    return () => register(note.id, null, null)
  }, [register, note.id])

  const handlePointerDown = () => {
    dragged.current = false
    onRaise()
  }

  const handleDragStart = () => {
    dragged.current = true
  }

  const handleClick = () => {
    if (!dragged.current && isDoc) onOpen()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (draggable && nudge(event.key, event.shiftKey)) {
      event.preventDefault()
      return
    }
    if (archivable && (event.key === 'Delete' || event.key === 'Backspace')) {
      event.preventDefault()
      onArchive()
      return
    }
    if (isDoc && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      onOpen()
    }
  }

  return (
    <motion.div
      ref={cardRef}
      data-slot="spatial-notes-card"
      data-kind={note.kind}
      role={isDoc ? 'button' : 'group'}
      aria-roledescription={isDoc ? 'document card' : 'note'}
      aria-label={labelFor(note)}
      aria-describedby={describedBy}
      tabIndex={hidden ? -1 : 0}
      drag={draggable}
      dragMomentum={false}
      dragElastic={0.08}
      dragConstraints={bounds}
      onPointerDown={handlePointerDown}
      onDragStart={handleDragStart}
      onClick={handleClick}
      onFocus={onRaise}
      onKeyDown={handleKeyDown}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: hidden ? 0 : 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
      transition={hidden ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
      whileDrag={{ scale: 1.035, cursor: 'grabbing' }}
      className={cn(
        'absolute top-1/2 left-1/2 touch-none outline-none select-none',
        // the ring sits on a layer above the card, so the card's shadow cannot dim it
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit]',
        'focus-visible:after:ring-2 focus-visible:after:ring-[#2b6cff] focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-[#e3e5e8]',
        draggable ? 'cursor-grab' : isDoc && 'cursor-pointer',
      )}
      style={{
        x,
        y,
        rotate,
        zIndex: z,
        borderRadius: note.kind === 'sticky' ? STICKY_RADIUS : CARD_RADIUS,
      }}
    >
      {note.kind === 'doc' ? (
        <SpatialNoteCard
          doc={note.doc}
          label={noteLabel}
          columnRef={columnRef}
          aria-hidden="true"
        />
      ) : null}
      {note.kind === 'sticky' ? <SpatialStickyCard text={note.text} tone={note.tone} /> : null}
      {note.kind === 'photo' ? (
        // the card around it carries the description
        <SpatialImageCard
          src={note.src}
          alt=""
          caption={note.caption}
          fit={imageFit}
          frame={imageFrame}
        />
      ) : null}
    </motion.div>
  )
}
