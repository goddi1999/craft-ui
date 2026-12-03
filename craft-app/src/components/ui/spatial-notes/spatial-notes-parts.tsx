import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { ArrowLeft, CornerDownRight } from 'lucide-react'
import { useEffect, useRef, type KeyboardEvent, type RefObject } from 'react'

import { cn } from '@/lib/utils'

import {
  CARD_PADDING,
  CARD_RADIUS,
  CLOSE,
  DOC_COLUMN,
  DOC_TOP,
  EASE_OUT,
  NUDGE_PX,
  OPEN,
  PAPER_BG,
  SIZES,
  STICKY_TONES,
} from './spatial-notes.constants'
import type { SpatialDoc, SpatialNote } from './spatial-notes.types'
import type { DocMorph } from './spatial-notes.utils'
import { toInset } from './spatial-notes.utils'

/** The document itself, laid out at reading size. Cards show it scaled down. */
export function DocBody({ doc }: { doc: SpatialDoc }) {
  return (
    <div className="text-[#1b1c1f]">
      <p className="m-0 mb-3 flex items-center gap-1.5 text-[13px] font-medium text-black/50">
        <CornerDownRight className="size-3.5" aria-hidden="true" /> Untitled
      </p>
      <h2 className="m-0 text-[34px] leading-[1.06] font-bold tracking-[-0.02em]">{doc.title}</h2>
      {doc.lede ? <p className="m-0 mt-3 text-[15px] leading-snug font-semibold">{doc.lede}</p> : null}
      {doc.todos?.length ? (
        <ul className="m-0 mt-4 flex list-none flex-col gap-1.5 p-0">
          {doc.todos.map((todo) => (
            <li key={todo} className="flex items-center gap-2 text-[13px] text-black/65">
              <span className="size-3 rounded-full border border-black/25" aria-hidden="true" />
              {todo}
            </li>
          ))}
        </ul>
      ) : null}
      {doc.sections?.map((section) => (
        <section key={section.heading} className="mt-7">
          <h3 className="m-0 text-[15px] font-bold">{section.heading}</h3>
          <p className="m-0 mt-2 text-[14px] leading-relaxed text-black/75">{section.text}</p>
        </section>
      ))}
    </div>
  )
}

type NoteCardProps = {
  note: SpatialNote
  z: number
  /** Where Tidy wants this card; a new object animates it there. */
  target: { x: number; y: number; rotate: number } | null
  hidden: boolean
  bounds: RefObject<HTMLDivElement | null>
  describedBy: string
  register: (id: string, card: HTMLDivElement | null, column: HTMLDivElement | null) => void
  onRaise: () => void
  onOpen: () => void
  onArchive: () => void
}

export function NoteCard({
  note,
  z,
  target,
  hidden,
  bounds,
  describedBy,
  register,
  onRaise,
  onOpen,
  onArchive,
}: NoteCardProps) {
  const reduced = useReducedMotion() ?? false
  const x = useMotionValue(note.x)
  const y = useMotionValue(note.y)
  const rotate = useMotionValue(note.rotate ?? 0)
  const cardRef = useRef<HTMLDivElement>(null)
  const columnRef = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)
  const size = SIZES[note.kind]

  useEffect(() => {
    register(note.id, cardRef.current, columnRef.current)
    return () => register(note.id, null, null)
  }, [register, note.id])

  useEffect(() => {
    if (!target) return
    const spring = reduced ? { duration: 0 } : ({ type: 'spring', duration: 0.5, bounce: 0.15 } as const)
    const controls = [animate(x, target.x, spring), animate(y, target.y, spring), animate(rotate, target.rotate, spring)]
    return () => controls.forEach((control) => control.stop())
  }, [target, reduced, x, y, rotate])

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? NUDGE_PX * 4 : NUDGE_PX
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[event.key]
    if (move) {
      event.preventDefault()
      // keyboard moves are instant: an animation would lag behind held keys
      x.set(x.get() + move[0])
      y.set(y.get() + move[1])
      return
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      onArchive()
      return
    }
    if (note.kind === 'doc' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      onOpen()
    }
  }

  const label =
    note.kind === 'doc' ? `Open ${note.doc.title}` : note.kind === 'sticky' ? `Sticky note: ${note.text}` : note.alt

  return (
    <motion.div
      ref={cardRef}
      role={note.kind === 'doc' ? 'button' : 'group'}
      aria-roledescription={note.kind === 'doc' ? 'document card' : 'note'}
      aria-label={label}
      aria-describedby={describedBy}
      tabIndex={hidden ? -1 : 0}
      data-kind={note.kind}
      drag
      dragMomentum={false}
      dragElastic={0.08}
      dragConstraints={bounds}
      onPointerDown={() => {
        dragged.current = false
        onRaise()
      }}
      onDragStart={() => {
        dragged.current = true
      }}
      onClick={() => {
        if (!dragged.current && note.kind === 'doc') onOpen()
      }}
      onFocus={onRaise}
      onKeyDown={onKeyDown}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      animate={{ opacity: hidden ? 0 : 1, scale: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
      transition={hidden ? { duration: 0 } : { duration: 0.2, ease: EASE_OUT }}
      whileDrag={{ scale: 1.035, cursor: 'grabbing' }}
      className={cn(
        'absolute top-1/2 left-1/2 cursor-grab touch-none outline-none select-none',
        'focus-visible:ring-2 focus-visible:ring-[#2b6cff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#e3e5e8]',
        'shadow-[0_1px_2px_rgb(0_0_0/.06),0_14px_30px_-14px_rgb(0_0_0/.28)]',
        note.kind === 'sticky' ? 'rounded-md' : 'rounded-[14px]',
      )}
      style={{
        x,
        y,
        rotate,
        zIndex: z,
        width: size.width,
        height: size.height,
        borderRadius: note.kind === 'sticky' ? 6 : CARD_RADIUS,
      }}
    >
      {note.kind === 'doc' ? (
        <div className="relative h-full w-full overflow-hidden rounded-[inherit]" style={{ background: PAPER_BG }}>
          <div
            ref={columnRef}
            aria-hidden="true"
            style={{
              width: DOC_COLUMN,
              transform: `scale(${(size.width - CARD_PADDING * 2) / DOC_COLUMN})`,
              transformOrigin: '0 0',
              marginLeft: CARD_PADDING,
              marginTop: CARD_PADDING + 2,
            }}
          >
            <DocBody doc={note.doc} />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
            style={{ background: `linear-gradient(to bottom, transparent, ${PAPER_BG})` }}
          />
        </div>
      ) : null}
      {note.kind === 'sticky' ? (
        <div
          className="flex h-full w-full items-center justify-center rounded-[inherit] p-3 text-center font-mono text-[11px] leading-snug"
          style={{ background: STICKY_TONES[note.tone ?? 'lime'].background, color: STICKY_TONES[note.tone ?? 'lime'].ink }}
        >
          {note.text}
        </div>
      ) : null}
      {note.kind === 'photo' ? (
        <div className="flex h-full w-full flex-col rounded-[inherit] bg-white p-1.5">
          <img
            src={note.src}
            alt=""
            draggable={false}
            className="min-h-0 w-full flex-1 rounded-[9px] object-cover"
          />
        </div>
      ) : null}
    </motion.div>
  )
}

type DocViewProps = {
  doc: SpatialDoc
  morph: DocMorph
  closing: DocMorph | null
  columnWidth: number
  columnRef: RefObject<HTMLDivElement | null>
  backRef: RefObject<HTMLButtonElement | null>
  onBack: () => void
  onClosed: () => void
}

/**
 * The open page. Its paper is clipped to the card's rectangle and grows to the whole board,
 * while the column starts at the card's scaled text and settles to reading size.
 */
export function DocView({ doc, morph, closing, columnWidth, columnRef, backRef, onBack, onClosed }: DocViewProps) {
  const reduced = useReducedMotion() ?? false
  const transition = closing ? CLOSE : OPEN
  const end = closing ?? null

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      className="absolute inset-0 z-[1000]"
      style={{ background: PAPER_BG }}
      initial={reduced ? { opacity: 0 } : { clipPath: toInset(morph.clip, CARD_RADIUS) }}
      animate={
        reduced
          ? { opacity: end ? 0 : 1 }
          : { clipPath: end ? toInset(end.clip, CARD_RADIUS) : 'inset(0px 0px 0px 0px round 0px)' }
      }
      transition={reduced ? { duration: 0.2 } : transition}
      onAnimationComplete={() => {
        if (closing) onClosed()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          onBack()
        }
      }}
    >
      <div className="h-full overflow-y-auto overscroll-contain [scrollbar-gutter:stable_both-edges]">
        <motion.div
          ref={columnRef}
          className="mx-auto pb-24"
          style={{ width: columnWidth, marginTop: DOC_TOP, transformOrigin: '0 0' }}
          initial={reduced ? false : { x: morph.dx, y: morph.dy, scale: morph.scale }}
          animate={reduced ? undefined : end ? { x: end.dx, y: end.dy, scale: end.scale } : { x: 0, y: 0, scale: 1 }}
          transition={transition}
        >
          <DocBody doc={doc} />
        </motion.div>
      </div>
      <motion.button
        ref={backRef}
        type="button"
        onClick={onBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: end ? 0 : 1 }}
        transition={{ duration: 0.18, delay: end ? 0 : 0.16 }}
        className="absolute top-3 left-3 flex h-8 items-center gap-1.5 rounded-full bg-black/[.05] px-3 text-[13px] font-medium text-black/70 outline-none transition-transform duration-150 ease-out hover:bg-black/[.08] focus-visible:ring-2 focus-visible:ring-[#2b6cff] active:scale-[0.97]"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" /> Board
      </motion.button>
    </motion.div>
  )
}
