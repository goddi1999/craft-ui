import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  AnimatePresence,
  motion,
  Reorder,
  useAnimate,
  useDragControls,
  type MotionValue,
} from 'motion/react'
import { Check, GripVertical, Redo, Sigma, SquareFunction, Undo, X } from 'lucide-react'

import { cn } from '@/lib/utils'

import {
  BLOCKS,
  ENTER,
  EXIT,
  FADE,
  LIFT,
  LIFT_ROTATE,
  LIFT_SCALE,
  MARK_STAGGER,
  PALETTE_VARS,
  SETTLE,
  SHAKE,
  SHAKE_X,
} from './dnd-math.constants'
import { formatNumber, withUnit } from './dnd-math.engine'
import type {
  DnDMathBlock,
  DnDMathEquationRow,
  DnDMathMark,
  DnDMathRow,
  DnDMathSumRow,
  DnDMathValue,
} from './dnd-math.types'
import { sumTotal } from './dnd-math.utils'
import { useDragSlice, type DragPayload, type DragStore } from './use-dnd-math-drag'

type SourceProps = (payload: DragPayload, onActivate: () => void) => object

/** Theme scope: the palette variables, resolved for light or `.dark`. */
export const themeScope = 'scheme-light dark:scheme-dark'

const chipBase =
  'inline-flex h-9 items-center rounded-full px-3.5 text-base tabular-nums whitespace-nowrap'
/** A raised chip: white on the surface, a hairline instead of a border. */
const raised = 'bg-(--dnd-raised) shadow-[0_0_0_1px_var(--dnd-hairline),0_1px_2px_rgb(0_0_0/0.05)]'
const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-(--dnd-accent-deep)'
/** Grows the hit area past the visible chip without moving the layout (Fitts). */
const hitSlop = 'relative before:absolute before:-inset-1.5 before:content-[""]'
const press =
  'transition-[transform,background-color,opacity] duration-150 ease-out active:scale-[0.97]'

/** Shakes the scope once each time `trigger` changes to a new truthy value. */
function useShake<T extends HTMLElement>(trigger: unknown, reducedMotion: boolean, delay = 0) {
  const [scope, animate] = useAnimate<T>()
  useEffect(() => {
    if (!trigger || reducedMotion || !scope.current) return
    animate(scope.current, { x: SHAKE_X }, { ...SHAKE, delay })
  }, [trigger, reducedMotion, delay, animate, scope])
  return scope
}

/** The draggable worked-out value at the end of a row: `340 €`. Click or Enter carries it on. */
export function ResultChip({
  rowId,
  value,
  locale,
  sourceProps,
  onCarry,
  disabled,
}: {
  rowId: string
  value: DnDMathValue
  locale: string
  sourceProps: SourceProps
  onCarry: () => void
  disabled?: boolean
}) {
  const display = withUnit(formatNumber(value.value, locale), value.unit)
  return (
    <motion.span
      className="inline-flex items-center gap-2"
      initial={{ opacity: 0, transform: 'translateX(-4px) scale(0.96)' }}
      animate={{ opacity: 1, transform: 'translateX(0px) scale(1)' }}
      exit={{ opacity: 0, transition: EXIT }}
      transition={ENTER}
    >
      <span className="text-muted-foreground" aria-hidden>
        =
      </span>
      <button
        type="button"
        disabled={disabled}
        aria-label={`${display}. Drag into another step or a sum, or press to start a new step with it`}
        className={cn(
          chipBase,
          raised,
          hitSlop,
          press,
          focusRing,
          'touch-none font-semibold text-foreground pointer-coarse:h-11',
          'cursor-grab active:cursor-grabbing disabled:cursor-default',
          // the spot it was picked up from stays as a faint placeholder
          'data-lifted:opacity-35',
        )}
        {...(disabled ? {} : sourceProps({ type: 'value', from: rowId, value }, onCarry))}
      >
        {display}
      </button>
    </motion.span>
  )
}

const HISTORY_ACTIONS = {
  undo: { label: 'Undo', Icon: Undo },
  redo: { label: 'Redo', Icon: Redo },
} as const

/** Undo or Redo. Pressing it keeps the caret in the step being typed, which a blur would solve. */
export function HistoryButton({
  action,
  disabled,
  onClick,
}: {
  action: keyof typeof HISTORY_ACTIONS
  disabled: boolean
  onClick: () => void
}) {
  const { label, Icon } = HISTORY_ACTIONS[action]
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      className={cn(
        press,
        focusRing,
        'inline-flex size-10 items-center justify-center rounded-full pointer-coarse:size-11',
        'text-muted-foreground pointer-fine:enabled:hover:bg-(--dnd-fill) pointer-fine:enabled:hover:text-foreground',
        'disabled:opacity-35',
      )}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  )
}

/** An equation the student types: auto-sizing, worked out on Enter, shakes when it can't be. */
export function EquationChip({
  row,
  focus,
  disabled,
  onInput,
  onSubmit,
  onFocused,
  reducedMotion,
}: {
  row: DnDMathEquationRow
  focus: boolean
  disabled?: boolean
  onInput: (input: string) => void
  onSubmit: (input: string) => void
  onFocused: () => void
  reducedMotion: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const skipBlurRef = useRef(false)
  // every failed Enter makes a new row object, so each failure shakes once
  const scope = useShake<HTMLSpanElement>(row.status === 'error' && row, reducedMotion)

  useEffect(() => {
    const input = inputRef.current
    if (!focus || !input) return
    input.focus()
    input.setSelectionRange(input.value.length, input.value.length)
    onFocused()
  }, [focus, onFocused])

  return (
    <span
      ref={scope}
      data-land
      data-status={row.status}
      className={cn(
        chipBase,
        'inline-grid max-w-full min-w-0 pointer-coarse:h-11',
        'transition-[background-color,color,box-shadow] duration-150 ease-out',
        'bg-(--dnd-fill) text-foreground focus-within:ring-2 focus-within:ring-(--dnd-accent-deep)/60',
        'data-[status=solved]:bg-(--dnd-accent)/25 data-[status=solved]:text-(--dnd-accent-ink)',
        'data-[status=error]:bg-(--dnd-wrong)/10 data-[status=error]:text-(--dnd-wrong) data-[status=error]:ring-1 data-[status=error]:ring-(--dnd-wrong)/40',
      )}
    >
      {/* the sizer and the input share one grid cell, so the chip is as wide as the text */}
      <span aria-hidden className="invisible col-start-1 row-start-1 min-w-[7ch] whitespace-pre">
        {row.input || '40 × 8,50 €'}
      </span>
      <input
        ref={inputRef}
        size={1}
        value={row.input}
        disabled={disabled}
        placeholder="40 × 8,50 €"
        aria-label="Equation"
        aria-invalid={row.status === 'error' || undefined}
        enterKeyHint="done"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        className="col-start-1 row-start-1 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground/60"
        onChange={(event) => onInput(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            onSubmit(event.currentTarget.value)
          }
          if (event.key === 'Escape') {
            skipBlurRef.current = true
            event.currentTarget.blur()
          }
        }}
        onBlur={(event) => {
          // tapping away works it out too, unless Escape asked to leave it as typed
          if (skipBlurRef.current) skipBlurRef.current = false
          else if (row.status === 'draft' && event.currentTarget.value.trim())
            onSubmit(event.currentTarget.value)
        }}
      />
    </span>
  )
}

/** Σ: results dropped in, added up. Each added value can be taken out again. */
export function SumBody({
  row,
  locale,
  disabled,
  onRemoveItem,
  result,
}: {
  row: DnDMathSumRow
  locale: string
  disabled?: boolean
  onRemoveItem: (itemId: string) => void
  result: ReactNode
}) {
  const total = sumTotal(row)
  return (
    <>
      <span
        data-land
        className={cn(chipBase, 'gap-1 bg-(--dnd-fill) px-3 font-semibold text-foreground')}
      >
        <Sigma className="size-4" aria-hidden />
        <span className="sr-only">Sum of</span>
      </span>
      {row.items.length === 0 ? (
        <span className="inline-flex h-9 items-center rounded-full border border-dashed border-(--dnd-hairline) px-3.5 text-sm text-muted-foreground pointer-coarse:h-11">
          Drop results here
        </span>
      ) : (
        <AnimatePresence initial={false} mode="popLayout">
          {row.items.map((item, index) => (
            <motion.span
              key={item.id}
              layout="position"
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: EXIT }}
              transition={ENTER}
            >
              {index > 0 && (
                <span className="text-muted-foreground" aria-hidden>
                  +
                </span>
              )}
              <button
                type="button"
                data-land-id={item.id}
                disabled={disabled}
                aria-label={`Remove ${withUnit(formatNumber(item.value, locale), item.unit)} from the sum`}
                className={cn(
                  chipBase,
                  raised,
                  press,
                  focusRing,
                  'group/item gap-1.5 pointer-coarse:h-11 pointer-fine:hover:bg-(--dnd-wrong)/10',
                )}
                onClick={() => onRemoveItem(item.id)}
              >
                {withUnit(formatNumber(item.value, locale), item.unit)}
                <X
                  className="size-3.5 opacity-40 transition-opacity duration-150 pointer-fine:group-hover/item:opacity-100"
                  aria-hidden
                />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
      )}
      <AnimatePresence initial={false}>{total && result}</AnimatePresence>
    </>
  )
}

/** One canvas row: a reorder grip, its content, a check mark after Check, and a remove button. */
export function RowShell({
  row,
  index,
  mark,
  checkKey,
  store,
  disabled,
  reducedMotion,
  onRemove,
  children,
}: {
  row: DnDMathRow
  index: number
  mark?: DnDMathMark
  /** Changes on every Check, so a row that is still wrong shakes again. */
  checkKey?: object | null
  store: DragStore
  disabled?: boolean
  reducedMotion: boolean
  onRemove: () => void
  children: ReactNode
}) {
  const controls = useDragControls()
  const message = row.kind === 'sum' || row.status === 'error' ? row.message : undefined
  // a wrong mark shakes as it lands; a sum that refused a value shakes with the dropped copy
  const shakeKey = mark === 'wrong' ? checkKey : row.kind === 'sum' && row.message ? row : null
  const enter = reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }
  return (
    <Reorder.Item
      value={row}
      dragListener={false}
      dragControls={controls}
      initial={enter}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ ...enter, transition: EXIT }}
      transition={ENTER}
      className="relative list-none"
    >
      <RowSurface
        rowId={row.id}
        mark={mark}
        store={store}
        shakeKey={shakeKey}
        shakeDelay={mark === 'wrong' ? index * MARK_STAGGER : 0}
        reducedMotion={reducedMotion}
      >
        <button
          type="button"
          aria-label="Reorder step"
          disabled={disabled}
          className={cn(
            'flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground/40 pointer-coarse:size-11',
            'transition-[color,background-color] duration-150 ease-out active:cursor-grabbing disabled:invisible',
            'pointer-fine:hover:bg-(--dnd-fill) pointer-fine:hover:text-foreground',
            focusRing,
          )}
          onPointerDown={(event) => controls.start(event)}
        >
          <GripVertical className="size-4" aria-hidden />
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-h-9 min-w-0 flex-wrap items-center gap-2 pointer-coarse:min-h-11">
            {children}
          </div>
          <AnimatePresence initial={false}>
            {message && (
              <motion.p
                key={message}
                role="status"
                className="px-1 text-sm text-(--dnd-wrong)"
                initial={{ opacity: 0, transform: 'translateY(-2px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={{ opacity: 0, transition: EXIT }}
                transition={ENTER}
              >
                {message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-1 self-start pt-0.5 pointer-coarse:pt-0">
          <AnimatePresence initial={false}>
            {mark && (
              <motion.span
                key={mark}
                className={cn(
                  'flex size-7 items-center justify-center rounded-full',
                  mark === 'correct'
                    ? 'bg-(--dnd-correct)/15 text-(--dnd-correct)'
                    : 'bg-(--dnd-wrong)/12 text-(--dnd-wrong)',
                )}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  transition: { ...(reducedMotion ? FADE : SETTLE), delay: index * MARK_STAGGER },
                }}
                exit={{ opacity: 0, transition: EXIT }}
              >
                {mark === 'correct' ? (
                  <Check className="size-4" strokeWidth={2.75} aria-label="Correct" />
                ) : (
                  <X className="size-4" strokeWidth={2.75} aria-label="Wrong" />
                )}
              </motion.span>
            )}
          </AnimatePresence>
          <button
            type="button"
            aria-label="Remove step"
            disabled={disabled}
            className={cn(
              'flex size-8 items-center justify-center rounded-lg text-muted-foreground/60 pointer-coarse:size-11',
              'transition-[opacity,color,background-color] duration-150 ease-out disabled:invisible',
              'pointer-fine:opacity-0 pointer-fine:group-hover/row:opacity-100 focus-visible:opacity-100',
              'pointer-fine:hover:bg-(--dnd-wrong)/10 pointer-fine:hover:text-(--dnd-wrong)',
              focusRing,
            )}
            onClick={onRemove}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </RowSurface>
    </Reorder.Item>
  )
}

/**
 * The row's visible surface. It, not the Reorder.Item, follows the drag, so a hover re-renders
 * one small element and never makes the reorder list measure its layout mid-drag.
 */
function RowSurface({
  rowId,
  mark,
  store,
  shakeKey,
  shakeDelay,
  reducedMotion,
  children,
}: {
  rowId: string
  mark?: DnDMathMark
  store: DragStore
  shakeKey: unknown
  shakeDelay: number
  reducedMotion: boolean
  children: ReactNode
}) {
  const over = useDragSlice(store, ({ target }) =>
    target?.type === 'row' && target.rowId === rowId
      ? target.accept
        ? 'accept'
        : 'reject'
      : undefined,
  )
  const scope = useShake<HTMLDivElement>(shakeKey, reducedMotion, shakeDelay)
  return (
    <div
      ref={scope}
      data-row-id={rowId}
      data-over={over}
      data-mark={mark}
      className={cn(
        'group/row flex items-start gap-1 rounded-2xl p-1 transition-[background-color,box-shadow] duration-150 ease-out',
        'data-[over=accept]:bg-(--dnd-accent)/15 data-[over=accept]:ring-2 data-[over=accept]:ring-(--dnd-accent-deep)/70',
        'data-[over=reject]:bg-(--dnd-wrong)/8 data-[over=reject]:ring-2 data-[over=reject]:ring-(--dnd-wrong)/45',
        'data-[mark=wrong]:bg-(--dnd-wrong)/6',
      )}
    >
      {children}
    </div>
  )
}

const BLOCK_ICON = { equation: SquareFunction, sum: Sigma } as const

/** A palette block. Drag it onto the canvas, or click to add it at the end. */
export function BlockChip({
  block,
  label,
  className,
  ...rest
}: {
  block: DnDMathBlock
  label: string
  className?: string
} & Record<string, unknown>) {
  const Icon = BLOCK_ICON[block]
  return (
    <button
      type="button"
      className={cn(
        chipBase,
        press,
        focusRing,
        'h-10 touch-none gap-2 bg-(--dnd-fill) px-4 text-sm font-medium pointer-coarse:h-11',
        'cursor-grab active:cursor-grabbing pointer-fine:hover:bg-(--dnd-fill-strong) active:bg-(--dnd-fill-strong)',
        'disabled:cursor-not-allowed disabled:opacity-50 data-lifted:opacity-35',
        className,
      )}
      {...rest}
    >
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      {label}
    </button>
  )
}

/** The canvas while something is carried: a dashed outline, warmer once the pointer is over it. */
export function DropZone({ store, empty }: { store: DragStore; empty: boolean }) {
  const active = useDragSlice(store, ({ session }) => session?.phase === 'dragging')
  const over = useDragSlice(store, ({ target }) => target !== null)
  return (
    <div
      aria-hidden
      data-active={active || undefined}
      data-over={(active && over) || undefined}
      className={cn(
        'pointer-events-none absolute inset-1.5 flex items-center justify-center rounded-[20px] border-2 border-dashed border-transparent px-6',
        'transition-[border-color,background-color] duration-150 ease-out',
        'data-active:border-(--dnd-hairline) data-over:border-(--dnd-accent-deep)/60 data-over:bg-(--dnd-accent)/6',
      )}
    >
      {empty && (
        <p className="text-center text-sm text-balance text-muted-foreground">
          {active
            ? 'Drop it here to start the first step.'
            : 'Drag an Equation block here, or tap one below, and type the first step.'}
        </p>
      )}
    </div>
  )
}

/** Where a drop between rows will land: a yellow insertion line with a ring at its start. */
export function GapLine({ store, show }: { store: DragStore; show: boolean }) {
  const gap = useDragSlice(store, ({ target }) => (target?.type === 'gap' ? target : null))
  return (
    <AnimatePresence>
      {gap && show && (
        <motion.div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-4 top-0 -mt-px h-[3px] rounded-full bg-(--dnd-accent-deep)',
            'before:absolute before:top-1/2 before:-left-2 before:size-2.5 before:-translate-y-1/2 before:rounded-full before:border-[2.5px] before:border-(--dnd-accent-deep) before:bg-(--dnd-surface) before:content-[""]',
          )}
          initial={{ opacity: 0, y: gap.y, scaleX: 0.96 }}
          animate={{ opacity: 1, y: gap.y, scaleX: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={ENTER}
        />
      )}
    </AnimatePresence>
  )
}

/**
 * The copy that follows the pointer. It springs up on pick-up, settles with a small overshoot
 * when it lands or goes home, and shakes when a drop is refused. Under reduced motion it neither
 * lifts nor tilts, and it fades out where it is dropped.
 */
export function DragGhost({
  store,
  x,
  y,
  shake,
  locale,
  reducedMotion,
}: {
  store: DragStore
  x: MotionValue<number>
  y: MotionValue<number>
  shake: MotionValue<number>
  locale: string
  reducedMotion: boolean
}) {
  const session = useDragSlice(store, (state) => state.session)
  const hoverReject = useDragSlice(store, ({ target }) => target?.type === 'row' && !target.accept)
  if (typeof document === 'undefined') return null
  const phase = session?.phase
  const reject = phase === 'rejected' || (phase === 'dragging' && hoverReject)
  const up = !reducedMotion && (phase === 'dragging' || phase === 'rejected')
  return createPortal(
    <AnimatePresence>
      {session && (
        <motion.div
          key="ghost"
          aria-hidden
          className={cn('pointer-events-none fixed top-0 left-0 z-50', themeScope)}
          style={{ ...PALETTE_VARS, x, y, width: session.width, height: session.height }}
          exit={{ opacity: 0, transition: reducedMotion ? FADE : { ...FADE, duration: 0.1 } }}
        >
          <motion.div className="size-full" style={{ x: shake }}>
            <motion.div
              className="relative size-full"
              initial={{ scale: 1, rotate: 0 }}
              animate={{
                scale: up ? LIFT_SCALE : 1,
                rotate: up && phase === 'dragging' ? LIFT_ROTATE : 0,
              }}
              transition={phase === 'dragging' ? LIFT : SETTLE}
            >
              {/* the lifted shadow fades on its own layer: opacity, not box-shadow, animates */}
              <motion.div
                className="absolute inset-0 rounded-full shadow-[0_12px_28px_-8px_rgb(0_0_0/0.3),0_3px_8px_rgb(0_0_0/0.08)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: up ? 1 : 0 }}
                transition={ENTER}
              />
              <div
                data-reject={reject || undefined}
                className={cn(
                  chipBase,
                  raised,
                  'relative size-full justify-center gap-1.5 font-semibold transition-[color,box-shadow] duration-150 ease-out',
                  'data-reject:text-(--dnd-wrong) data-reject:shadow-[0_0_0_2px_var(--dnd-wrong)]',
                )}
              >
                {session.payload.type === 'block' ? (
                  <GhostBlock block={session.payload.block} />
                ) : (
                  withUnit(
                    formatNumber(session.payload.value.value, locale),
                    session.payload.value.unit,
                  )
                )}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function GhostBlock({ block }: { block: DnDMathBlock }) {
  const Icon = BLOCK_ICON[block]
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium">
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      {BLOCKS.find((item) => item.block === block)?.label}
    </span>
  )
}

/** Live score after Check: points, then the four PSCA parts. */
export function ScoreLine({
  points,
  maxPoints,
  parts,
  missing,
}: {
  points: number
  maxPoints: number
  parts: ReadonlyArray<{ label: string; value: number }>
  missing: number
}) {
  const [shown, setShown] = useState(false)
  return (
    <motion.div
      role="status"
      className="flex flex-col gap-1.5"
      initial={{ opacity: 0, transform: 'translateY(4px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      exit={{ opacity: 0, transition: EXIT }}
      transition={ENTER}
    >
      <button
        type="button"
        aria-expanded={shown}
        className="self-start rounded-md text-sm font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-(--dnd-accent-deep)"
        onClick={() => setShown((value) => !value)}
      >
        {points.toLocaleString(undefined, { maximumFractionDigits: 2 })} / {maxPoints} points
        <span className="ml-1.5 font-normal text-muted-foreground">{shown ? 'Hide' : 'Why?'}</span>
      </button>
      {shown && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
          {parts.map((part) => (
            <span key={part.label}>
              {part.label} {Math.round(part.value * 100)} %
            </span>
          ))}
          {missing > 0 && (
            <span className="text-(--dnd-wrong)">
              {missing} step{missing === 1 ? '' : 's'} missing
            </span>
          )}
        </div>
      )}
    </motion.div>
  )
}
