import { Check, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type CSSProperties } from 'react'

import { BlankText, type BlankTextHandle } from '@/components/ui/blank-text'
import { InputDissolution, type InputDissolutionHandle } from '@/components/ui/input-dissolution'
import { BlockType, BlockWord, BlockWords } from '@/components/ui/text-dna'
import { cn } from '@/lib/utils'

import { FlashCard } from './flash-card'
import {
  ACTION_ROW,
  CARD_FACE,
  CHOICE_STAGE,
  EASE_OUT,
  GRADES,
  PRESS,
  SOFT_TEXT,
  WEIGHT_CLASS,
} from './question-tour.constants'
import { DeckCard, GrowIn, Press } from './question-tour-parts'
import type { Grade, StepProps } from './question-tour.types'
import { gradeText, mixed, plain, sameSet, toneStyle, withKeyword } from './question-tour.utils'

const STEP = 'flex w-full max-w-md flex-col gap-4'
const QUESTION = 'text-2xl leading-8 text-balance'
const EYEBROW = `text-xs font-medium tracking-[0.08em] uppercase ${SOFT_TEXT}`
const HINT = [
  'h-12 px-6 font-mono text-sm tracking-[0.08em] text-muted-foreground uppercase transition-colors duration-150 hover:text-foreground',
  // without a keyboard there is no Enter to hint at: there it is a plain button
  'pointer-coarse:w-full pointer-coarse:rounded-full pointer-coarse:bg-foreground pointer-coarse:font-sans pointer-coarse:font-medium pointer-coarse:tracking-normal pointer-coarse:text-background pointer-coarse:normal-case',
].join(' ')
const KEYBOARD_ONLY = 'pointer-coarse:hidden'
const MAIN_BUTTON =
  'h-12 w-full rounded-full bg-foreground text-sm font-medium text-background transition-opacity duration-150 disabled:opacity-50'

// past this many words an orbiting answer may wrap to a second line
const LONG_ANSWER_WORDS = 9
const wordCount = (text: string) => text.trim().split(/\s+/).length
/**
 * Fixed spots for the options as fractions of the stage, each anchored by its own size: two
 * above the question, three below, each on its own row so long options never collide.
 */
const ORBIT_SLOTS = [
  [0.06, 0],
  [0.94, 0.14],
  [0, 0.76],
  [1, 0.88],
  [0.5, 1],
] as const

// Nochmal is a miss, Gut and Leicht are hits; Schwer stays neutral
const GRADE_TONE: Record<Grade, 'right' | 'wrong' | null> = {
  Nochmal: 'wrong',
  Schwer: null,
  Gut: 'right',
  Leicht: 'right',
}

/** Swipe deck as a flash card: tap to uncover the answer, then drag or pick a grade. */
export function RecallStep({
  question,
  onResult,
  onNext,
  correctColor,
  wrongColor,
  weight,
  accent,
}: StepProps) {
  const [shown, setShown] = useState(false)
  const [grade, setGrade] = useState<Grade | null>(null)
  const colorOf = (label: Grade) =>
    GRADE_TONE[label] === 'wrong' ? wrongColor : GRADE_TONE[label] === 'right' ? correctColor : null
  const badgeStyle = (label: Grade) => {
    const color = colorOf(label)
    return color ? toneStyle(color) : undefined
  }

  const handleGrade = (next: Grade) => {
    if (grade) return
    setGrade(next)
    onResult(next === 'Nochmal' ? 'wrong' : 'right')
  }

  return (
    <div className={STEP}>
      <DeckCard>
        <FlashCard
          revealed={shown}
          grade={grade}
          badgeStyle={badgeStyle}
          onReveal={() => setShown(true)}
          onGrade={handleGrade}
          onGone={onNext}
          label={
            shown ? (
              <p className={cn('text-sm leading-5 font-medium text-balance', SOFT_TEXT)}>
                {question.core.prompt}
              </p>
            ) : (
              <span className={EYEBROW}>{question.topic.join(' · ')}</span>
            )
          }
          front={
            <p className={cn(QUESTION, WEIGHT_CLASS[weight])}>
              <BlockType accent={accent}>{question.core.prompt}</BlockType>
            </p>
          }
          back={
            <motion.div
              initial={{ opacity: 0, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="flex flex-col gap-3"
            >
              <p className={cn(QUESTION, WEIGHT_CLASS[weight])}>{question.core.shortAnswer}</p>
              <p className={cn('text-base leading-6 text-pretty', SOFT_TEXT)}>
                {question.core.explanation}
              </p>
            </motion.div>
          }
        />
      </DeckCard>
      <div role="group" aria-label="Bewerten" className={cn(ACTION_ROW, 'grid grid-cols-4 gap-2')}>
        {GRADES.map(({ label, due, icon: Icon }) => {
          const isOn = grade === label
          const color = colorOf(label)
          return (
            <Press
              key={label}
              disabled={!shown || grade !== null}
              aria-pressed={isOn}
              onClick={() => handleGrade(label)}
              style={isOn ? (badgeStyle(label) ?? undefined) : undefined}
              className={cn(
                'flex h-full flex-col items-center justify-center gap-0.5 rounded-2xl transition-[background-color,color,opacity] duration-150',
                isOn ? 'bg-foreground text-background' : 'bg-muted hover:bg-muted/70',
                !shown && 'opacity-65',
              )}
            >
              <Icon aria-hidden className="size-4 opacity-60" />
              <span
                className="text-sm font-semibold"
                // Nochmal keeps the colour of a miss, as in the usual flash card apps, pulled towards
                // the text colour until it reads on the grey
                style={
                  !isOn && label === 'Nochmal' && color
                    ? { color: `color-mix(in oklab, ${color} 72%, var(--foreground))` }
                    : undefined
                }
              >
                {label}
              </span>
              <span className={cn('text-xs tabular-nums', !isOn && SOFT_TEXT)}>{due}</span>
            </Press>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Blank text: the one-sentence answer with the keyword as the blank. Aliases count too. Enter
 * checks; Enter once more moves on.
 */
export function KeywordStep({
  question,
  onResult,
  onNext,
  correctColor,
  wrongColor,
  weight,
  accent,
}: StepProps) {
  const blank = useRef<BlankTextHandle>(null)
  const [answered, setAnswered] = useState(false)
  const { text, words, index } = withKeyword(question.core.oneSentence, question.keyword.text)
  const accepted = [question.keyword.text, ...question.keyword.aliases]

  return (
    <div className={STEP}>
      <DeckCard>
        <div
          className={cn(CARD_FACE, 'flex items-center justify-center px-4 sm:px-8')}
          // a changed answer has to be checked again
          onInput={() => setAnswered(false)}
        >
          {/* the blank has a caret of its own, so this one leaves with the last word */}
          <BlockWords count={words.length} accent={accent} isCaretLeft={false}>
            <BlankText
              ref={blank}
              text={text}
              defaultBlank={index}
              selectable={false}
              variant="underline"
              resultMotion="letters"
              placeholder="Keyword gesucht"
              correctColor={correctColor}
              wrongColor={wrongColor}
              className={cn(
                'justify-center text-center text-lg leading-8 text-balance sm:text-2xl',
                // what you type takes the other weight until it is checked
                weight === 'bold'
                  ? 'font-semibold [&_[data-slot=blank][data-status=idle]]:font-normal'
                  : 'font-normal [&_[data-slot=blank][data-status=idle]]:font-semibold',
              )}
              isCorrect={(value) => accepted.some((word) => plain(word) === plain(value))}
              onCheck={({ correct }) => {
                setAnswered(true)
                onResult(correct ? 'right' : 'wrong')
              }}
              onContinue={onNext}
              renderWord={(word) => <BlockWord>{word}</BlockWord>}
            />
          </BlockWords>
        </div>
      </DeckCard>
      <div className={ACTION_ROW}>
        <Press
          onClick={() => {
            if (answered) onNext()
            else blank.current?.check()
          }}
          className={HINT}
        >
          <span className={KEYBOARD_ONLY}>[Enter] </span>
          {answered ? 'Weiter' : 'Prüfen'}
        </Press>
      </div>
    </div>
  )
}

/**
 * Multiple choice with more than one right answer: pick, then check. In orbit the options
 * float on fixed spots around the question; in stack (focus mode) they line up under it.
 */
export function ChoiceStep({
  question,
  onResult,
  onNext,
  choiceLayout,
  correctColor,
  wrongColor,
  weight,
  accent,
}: StepProps) {
  const reduce = useReducedMotion() ?? false
  const { prompt, correct, distractors } = question.choices
  const options = mixed([...correct, ...distractors])
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const right = sameSet(picked, correct)
  const orbit = choiceLayout === 'orbit'

  const toggle = (option: string) => {
    if (checked) return
    setPicked((now) => (now.includes(option) ? now.filter((o) => o !== option) : [...now, option]))
  }

  const questionCard = (
    <GrowIn className="rounded-3xl bg-muted px-5 py-4 text-center sm:py-6">
      <span className={EYEBROW}>{correct.length} richtige Antworten</span>
      <p className={cn('mt-2', QUESTION, WEIGHT_CLASS[weight])}>
        <BlockType accent={accent}>{prompt}</BlockType>
      </p>
    </GrowIn>
  )

  const optionButton = (option: string, order: number) => {
    const isOn = picked.includes(option)
    const isRight = correct.includes(option)
    const tone = !checked ? null : isRight ? correctColor : isOn ? wrongColor : null
    return (
      // the entrance lives out here, so the press on the button is never delayed by it
      <motion.div
        initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: EASE_OUT, delay: 0.1 + order * 0.05 }}
      >
        <Press
          aria-pressed={isOn}
          onClick={() => toggle(option)}
          animate={orbit && !reduce ? { x: [0, 3, 0, -3, 0], y: [0, -4, 0, 3, 0] } : { x: 0, y: 0 }}
          transition={{
            scale: PRESS,
            // each option drifts on its own clock, so they never bob in step
            x: { duration: 5 + order * 0.7, repeat: Infinity, ease: 'easeInOut' },
            y: { duration: 4 + order * 0.5, repeat: Infinity, ease: 'easeInOut' },
          }}
          style={tone ? toneStyle(tone) : undefined}
          className={cn(
            'flex items-center gap-2 font-medium transition-colors duration-150',
            orbit
              ? cn(
                  'rounded-full px-4 py-2.5 text-sm',
                  // one line reads as one tap target; only a really long answer may wrap
                  wordCount(option) > LONG_ANSWER_WORDS
                    ? 'max-w-72 rounded-2xl text-left text-balance'
                    : 'whitespace-nowrap',
                )
              : 'min-h-11 w-full justify-between rounded-2xl px-4 py-2 text-left text-sm sm:text-base',
            isOn && !checked ? 'bg-foreground text-background' : 'bg-muted',
            !checked && !isOn && 'hover:bg-muted/80',
            checked && !tone && 'opacity-60',
          )}
        >
          {option}
          {checked && tone ? (
            isRight ? (
              <Check aria-hidden className="size-4 shrink-0" />
            ) : (
              <X aria-hidden className="size-4 shrink-0" />
            )
          ) : null}
        </Press>
      </motion.div>
    )
  }

  return (
    <div className={cn(STEP, orbit && 'max-w-xl')}>
      {orbit ? (
        <div className={cn('relative', CHOICE_STAGE)}>
          {/* a little above the middle: two rows of options sit over it, three under it */}
          <div className="absolute inset-x-0 top-[47%] mx-auto max-w-sm -translate-y-1/2">
            {questionCard}
          </div>
          <div role="group" aria-label="Antworten">
            {options.map((option, order) => {
              const [x, y] = ORBIT_SLOTS[order % ORBIT_SLOTS.length]
              return (
                // anchored by its own size, so an option on the edge stays inside the stage
                <div
                  key={option}
                  className="absolute"
                  style={{
                    left: `${x * 100}%`,
                    top: `${y * 100}%`,
                    transform: `translate(${-x * 100}%, ${-y * 100}%)`,
                  }}
                >
                  {optionButton(option, order)}
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className={cn('flex flex-col gap-3 sm:gap-4', CHOICE_STAGE)}>
          {questionCard}
          <div role="group" aria-label="Antworten" className="grid gap-1.5 sm:gap-2">
            {options.map((option, order) => (
              <div key={option}>{optionButton(option, order)}</div>
            ))}
          </div>
        </div>
      )}
      <div className={ACTION_ROW}>
        <Press
          disabled={!checked && picked.length === 0}
          onClick={() => {
            if (checked) return onNext()
            setChecked(true)
            onResult(right ? 'right' : 'wrong')
          }}
          className={MAIN_BUTTON}
        >
          {checked ? 'Weiter' : 'Prüfen'}
        </Press>
      </div>
    </div>
  )
}

/**
 * Free text, scored against the criteria, with no card: the question, then the field and its
 * button at the bottom. Enter checks, Shift+Enter starts a new line. A miss shakes the field; the
 * answer stays either way, and Enter on it unchanged moves on.
 */
export function FreeTextStep({
  question,
  onResult,
  onNext,
  correctColor,
  wrongColor,
  weight,
  accent,
}: StepProps) {
  const field = useRef<InputDissolutionHandle>(null)
  const [value, setValue] = useState('')
  const [result, setResult] = useState<'right' | 'wrong' | null>(null)

  return (
    <div className={STEP}>
      <GrowIn className={cn('flex flex-col gap-6', CHOICE_STAGE)}>
        <div className="flex grow flex-col items-center justify-center gap-3 text-center">
          <span className={EYEBROW}>Freie Antwort</span>
          <p className={cn('text-3xl leading-10 text-balance', WEIGHT_CLASS[weight])}>
            <BlockType accent={accent}>{question.core.prompt}</BlockType>
          </p>
          <p className={cn('text-sm leading-5 text-muted-foreground', KEYBOARD_ONLY)}>
            Shift + Enter beginnt eine neue Zeile
          </p>
        </div>
        <div
          className="max-h-56 overflow-x-clip overflow-y-auto text-left [--idis-leading:2rem] [--idis-size:1.5rem]"
          style={
            result === 'right' ? ({ '--idis-line': correctColor } as CSSProperties) : undefined
          }
        >
          <InputDissolution
            ref={field}
            type="text"
            multiline
            label="Deine Antwort"
            placeholder="In eigenen Worten …"
            submitLabel={null}
            underline
            effect="keep"
            invalid={result === 'wrong'}
            invalidColor={wrongColor}
            value={value}
            onValueChange={(next) => {
              setValue(next)
              setResult(null)
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.shiftKey || !result) return
              event.preventDefault()
              onNext()
            }}
            validate={(text) => {
              // an empty field only shakes; it is not an answer yet
              if (!text.trim()) return false
              const all = gradeText(text, question.criteria).every(({ met }) => met)
              setResult(all ? 'right' : 'wrong')
              onResult(all ? 'right' : 'wrong')
              return all
            }}
          />
        </div>
      </GrowIn>
      <div className={ACTION_ROW}>
        <Press
          disabled={!value.trim()}
          onClick={() => {
            if (result) onNext()
            else field.current?.submit()
          }}
          className={MAIN_BUTTON}
        >
          {result ? 'Weiter' : 'Prüfen'}
        </Press>
      </div>
    </div>
  )
}
