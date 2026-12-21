import { motion, useAnimate, useReducedMotion } from 'motion/react'
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type Ref,
} from 'react'

import { InputDissolution, type InputDissolutionHandle } from '@/components/ui/input-dissolution'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import {
  EMPTY,
  LIFT,
  LIFT_Y,
  LINE_DISSOLVE_S,
  RESIZE,
  SETTLE,
  SHAKE,
  SHAKE_X,
  TYPE_DELAY_MS,
  TYPE_STEP_MS,
  VANISH,
} from './blank-text.constants'
import type {
  BlankCheck,
  BlankReason,
  BlankStatus,
  BlankTextHandle,
  BlankVariant,
} from './blank-text.types'
import { isMatch } from './blank-text.utils'

/**
 * Types the reason out a character at a time. The full text sets the size up front so the
 * tooltip doesn't grow and jump while it types, and screen readers get it whole.
 */
function Typewriter({ text }: { text: string }) {
  const reduced = useReducedMotion() === true
  const chars = Array.from(text)
  const [typed, setTyped] = useState(0)

  useEffect(() => {
    if (reduced) return
    const timers = Array.from(text).map((_, i) =>
      window.setTimeout(() => setTyped(i + 1), TYPE_DELAY_MS + i * TYPE_STEP_MS),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [text, reduced])

  const shown = reduced ? chars.length : typed
  return (
    <span className="grid">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {text}
      </span>
      <span aria-hidden className="col-start-1 row-start-1">
        {chars.slice(0, shown).join('')}
        {shown < chars.length && (
          <span className="ml-px inline-block h-[1.1em] w-px translate-y-[0.2em] bg-current" />
        )}
      </span>
    </span>
  )
}

type ResultColor = { color: string; ink: string }

/**
 * One blank: a grey box that hugs whatever is typed. It starts around the word it replaces,
 * the word dissolves out of it, and Enter (or the handle's `check`) checks the answer.
 */
export function Blank({
  answer,
  matchCase,
  isCorrect,
  variant,
  correct,
  wrong,
  caret,
  animateIn,
  onCheck,
  onRestore,
  reason,
  reasonDelay,
  handle,
}: {
  answer: string
  matchCase: boolean
  isCorrect?: (value: string, answer: string) => boolean
  variant: BlankVariant
  /** The result colours, already resolved, with the text colour that reads on each. */
  correct: ResultColor
  wrong: ResultColor
  /** Caret and selection colour, already resolved. */
  caret: string
  /** Play the word-to-blank dissolve; off for blanks that are there from the start. */
  animateIn: boolean
  onCheck: (value: string, correct: boolean) => BlankCheck
  /** Escape, or a second tap, on an empty blank turns it back into the word. */
  onRestore: () => void
  reason?: BlankReason
  reasonDelay: number
  handle?: Ref<BlankTextHandle>
}) {
  const reduced = useReducedMotion() === true
  const [value, setValue] = useState('')
  const [status, setStatus] = useState<BlankStatus>('idle')
  const [showWord, setShowWord] = useState(animateIn && !reduced)
  const [resizing, setResizing] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const line = useRef<InputDissolutionHandle>(null)
  const [box, animate] = useAnimate<HTMLSpanElement>()
  const isLine = variant === 'underline'

  // a blank made by a tap takes the caret as soon as the word is gone
  useEffect(() => {
    if (!animateIn || showWord) return
    if (isLine) line.current?.focus()
    else input.current?.focus({ preventScroll: true })
  }, [animateIn, showWord, isLine])

  // on a line, the word dissolves out through Input Dissolution's noise sweep
  useEffect(() => {
    if (!isLine || !showWord) return
    let live = true
    line.current?.dissolve().then(() => {
      if (!live) return
      setResizing(true)
      setShowWord(false)
    })
    return () => {
      live = false
    }
  }, [isLine, showWord])

  const show = (result: 'correct' | 'wrong') => {
    setStatus(result)
    if (reduced) return
    if (result === 'correct') {
      // up fast, then down with an elastic overshoot
      animate(box.current, { y: LIFT_Y }, LIFT).then(() => animate(box.current, { y: 0 }, SETTLE))
    } else {
      animate(box.current, { x: SHAKE_X }, SHAKE)
    }
  }

  const check = () => {
    if (!value.trim()) return null
    const correct = isCorrect ? isCorrect(value, answer) : isMatch(value, answer, matchCase)
    show(correct ? 'correct' : 'wrong')
    return onCheck(value, correct)
  }

  useImperativeHandle(handle, () => ({
    check,
    show,
    reset: () => {
      setValue('')
      setStatus('idle')
    },
  }))

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && value.trim()) {
      event.preventDefault()
      check()
    } else if (event.key === 'Escape' && !value) {
      event.preventDefault()
      onRestore()
    }
  }

  const result = status === 'correct' ? correct : status === 'wrong' ? wrong : null
  // a box fills with the colour; a line takes it, and so does the text written on it
  const resultStyle = !result
    ? undefined
    : variant === 'box'
      ? { backgroundColor: result.color, color: result.ink }
      : ({ '--idis-line': result.color, color: result.color } as CSSProperties)
  // a plain reason shows any time; a per-result one only once that result is in
  const reasonText =
    typeof reason === 'string' ? reason : status === 'idle' ? undefined : reason?.[status]

  const blank = (
    <motion.span
      ref={box}
      data-slot="blank"
      data-status={status}
      data-variant={variant}
      // the box eases from the word's width to the empty blank's once; typing resizes it instantly
      layout={resizing ? 'size' : false}
      transition={{ layout: RESIZE }}
      onLayoutAnimationComplete={() => setResizing(false)}
      // a second tap on an empty blank that already has the caret brings the word back
      onPointerDown={() => {
        if (!value && box.current?.contains(document.activeElement)) onRestore()
      }}
      className={cn(
        // same inset as the word's button, so the word doesn't move when the box appears
        'relative -mx-[0.18em] inline-grid max-w-full min-w-[1.6em] px-[0.18em] align-baseline transition-[background-color,color] duration-200',
        variant === 'box'
          ? 'rounded-[0.3em] bg-[color-mix(in_srgb,var(--blank-muted)_22%,transparent)]'
          : // Input Dissolution draws the line; it takes the result colour after a check
            'min-w-[2.6em] data-[status=idle]:[--idis-line:var(--blank-muted)] data-[status=idle]:focus-within:[--idis-line:var(--foreground)]',
      )}
      style={resultStyle}
    >
      {/* sets the width: the word while it dissolves, then whatever is typed */}
      {/* the line's field pads its text by 0.18em a side, so the sizer pads the same */}
      <span
        aria-hidden
        className={cn('invisible col-start-1 row-start-1 whitespace-pre', isLine && 'px-[0.18em]')}
      >
        {showWord ? answer : value || EMPTY}
      </span>

      {isLine ? (
        <InputDissolution
          ref={line}
          layout="inline"
          type="text"
          underline
          label="Fill in the blank"
          placeholder=""
          value={showWord ? answer : value}
          onValueChange={(next) => {
            if (showWord) return
            setValue(next)
            // editing after a check goes back to the plain line
            if (status !== 'idle') setStatus('idle')
          }}
          onKeyDown={handleKeyDown}
          invalid={status === 'wrong'}
          color="currentColor"
          accent={caret}
          speed={LINE_DISSOLVE_S}
          shake={false}
        />
      ) : null}

      {!isLine && showWord && (
        <motion.span
          aria-hidden
          className="col-start-1 row-start-1 whitespace-pre"
          initial={{ opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' }}
          animate={{ opacity: 0, filter: 'blur(3px)', transform: 'scale(0.92)' }}
          transition={VANISH}
          onAnimationComplete={() => {
            setResizing(true)
            setShowWord(false)
          }}
        >
          {answer}
        </motion.span>
      )}

      {!isLine && (
        <input
          ref={input}
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            // editing after a check goes back to the plain grey box
            if (status !== 'idle') setStatus('idle')
          }}
          onKeyDown={handleKeyDown}
          aria-label="Fill in the blank"
          aria-invalid={status === 'wrong' || undefined}
          enterKeyHint="done"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          style={{ caretColor: caret }}
          className={cn(
            // laid over the box instead of in it, so only the hidden copy of the text sets the width
            'absolute inset-0 size-full min-w-0 border-0 bg-transparent px-[0.18em] py-0 text-inherit outline-none [font:inherit]',
            showWord && 'opacity-0',
          )}
        />
      )}
    </motion.span>
  )

  // the tooltip stays wrapped round the blank even with nothing to say: adding it later would
  // remount the input and drop the caret after a check
  if (!reason) return blank
  return (
    <Tooltip delayDuration={reasonDelay} open={reasonText ? undefined : false}>
      <TooltipTrigger asChild>{blank}</TooltipTrigger>
      <TooltipContent
        side="top"
        sideOffset={10}
        className="max-w-64 text-left text-[13px] leading-snug"
      >
        {/* keyed so a new reason types out from the start */}
        {reasonText ? <Typewriter key={reasonText} text={reasonText} /> : null}
      </TooltipContent>
    </Tooltip>
  )
}
