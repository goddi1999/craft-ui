import { motion, useAnimate, useReducedMotion } from 'motion/react'
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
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
  JUMP,
  JUMP_SPAN_S,
  JUMP_STEP_S,
  JUMP_Y,
  LIFT,
  LIFT_Y,
  LINE_DISSOLVE_S,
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
  BlankResultMotion,
  BlankStatus,
  BlankTextHandle,
  BlankVariant,
} from './blank-text.types'
import { fitBlank, isMatch } from './blank-text.utils'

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
  resultMotion,
  placeholder,
  onCheck,
  onContinue,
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
  resultMotion: BlankResultMotion
  placeholder: string
  /** Enter once more after a check, with nothing new typed. */
  onContinue?: () => void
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
  const letters = resultMotion === 'letters' && !reduced
  const input = useRef<HTMLInputElement>(null)
  const line = useRef<InputDissolutionHandle>(null)
  const [box, animate] = useAnimate<HTMLSpanElement>()
  const isLine = variant === 'underline'
  const sizer = useRef<HTMLSpanElement>(null)

  // the width is set in px so it can ease to the next one while you type. The field inside takes
  // the final width at once (--blank-fit), so its text never scrolls while the box catches up
  const fit = () => {
    if (box.current && sizer.current) fitBlank(box.current, sizer.current)
  }
  // any render can change the text or its weight, and with it the width
  useLayoutEffect(fit)
  const refit = useEffectEvent(fit)
  useEffect(() => {
    let live = true
    document.fonts?.ready.then(() => live && refit())
    return () => {
      live = false
    }
  }, [])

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
      // the letters hop on their own
      if (letters) return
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

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      // the checked answer stays in the blank; Enter on it unchanged moves on
      if (status !== 'idle' && onContinue) onContinue()
      else if (status !== 'correct') check()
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
  const chars = letters && status === 'correct' ? Array.from(value) : null
  const jumpStep = chars ? Math.min(JUMP_STEP_S, JUMP_SPAN_S / Math.max(chars.length, 1)) : 0
  const reasonText =
    typeof reason === 'string' ? reason : status === 'idle' ? undefined : reason?.[status]

  const blank = (
    <span
      ref={box}
      data-slot="blank"
      data-status={status}
      data-variant={variant}
      // a second tap on an empty blank that already has the caret brings the word back
      onPointerDown={() => {
        if (!value && box.current?.contains(document.activeElement)) onRestore()
      }}
      className={cn(
        // same inset as the word's button, so the word doesn't move when the box appears
        'relative -mx-[0.18em] inline-grid max-w-[calc(100%+0.36em)] grid-cols-[minmax(0,1fr)] min-w-[1.6em] px-[0.18em] align-baseline [transition-duration:160ms,200ms,200ms] [transition-property:width,background-color,color] [transition-timing-function:cubic-bezier(0.23,1,0.32,1),ease,ease] motion-reduce:[transition-property:background-color,color]',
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
        ref={sizer}
        aria-hidden
        className={cn(
          'invisible col-start-1 row-start-1 w-max justify-self-start whitespace-pre',
          isLine && 'px-[0.18em]',
        )}
      >
        {/* single letters have no kerning, so the hopping copy is measured as single letters too */}
        {chars
          ? chars.map((char, i) => (
              <span key={i} className="inline-block">
                {char}
              </span>
            ))
          : showWord
            ? answer
            : value || placeholder || EMPTY}
      </span>

      {isLine ? (
        <InputDissolution
          ref={line}
          layout="inline"
          type="text"
          underline
          label="Fill in the blank"
          placeholder={placeholder}
          value={showWord ? answer : value}
          onValueChange={(next) => {
            if (showWord) return
            setValue(next)
            // editing after a check goes back to the plain line
            if (status !== 'idle') setStatus('idle')
          }}
          onKeyDown={handleKeyDown}
          invalid={status === 'wrong'}
          // the animated letters stand in for the field's own text
          color={chars ? 'transparent' : 'currentColor'}
          accent={caret}
          speed={LINE_DISSOLVE_S}
          shake={false}
        />
      ) : null}

      {chars ? (
        <span
          aria-hidden
          className={cn(
            // an answer wider than the sentence is cut at the line's end, like in the field
            'pointer-events-none relative z-10 col-start-1 row-start-1 max-w-full min-w-0 overflow-x-clip whitespace-pre',
            isLine && 'px-[0.18em]',
          )}
        >
          {chars.map((char, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={false}
              animate={{ y: [0, JUMP_Y, 0] }}
              transition={{ ...JUMP, delay: i * jumpStep }}
            >
              {char}
            </motion.span>
          ))}
        </span>
      ) : null}

      {!isLine && showWord && (
        <motion.span
          aria-hidden
          className="col-start-1 row-start-1 whitespace-pre"
          initial={{ opacity: 1, filter: 'blur(0px)', transform: 'scale(1)' }}
          animate={{ opacity: 0, filter: 'blur(3px)', transform: 'scale(0.92)' }}
          transition={VANISH}
          onAnimationComplete={() => {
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
          placeholder={placeholder}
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
            'absolute inset-0 size-full min-w-(--blank-fit) border-0 bg-transparent px-[0.18em] py-0 text-inherit outline-none [font:inherit] placeholder:text-current placeholder:opacity-50',
            (showWord || chars) && 'opacity-0',
          )}
        />
      )}
    </span>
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
