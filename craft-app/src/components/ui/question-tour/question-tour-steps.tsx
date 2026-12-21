import { Check, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useRef, useState } from 'react'

import { BlankText, type BlankTextHandle } from '@/components/ui/blank-text'
import { InputDissolution } from '@/components/ui/input-dissolution'
import { cn } from '@/lib/utils'

import { FlashCard } from './flash-card'
import { GRADES } from './question-tour.constants'
import type { Grade, StepProps } from './question-tour.types'
import { gradeText, mixed, plain, sameSet, withKeyword } from './question-tour.utils'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

function Verdict({ right, children }: { right: boolean; children: ReactNode }) {
  return (
    <p
      role="status"
      className={cn(
        'flex items-start gap-2 rounded-2xl px-4 py-3 text-base leading-6 text-pretty',
        right ? 'bg-muted text-foreground' : 'bg-muted text-muted-foreground',
      )}
    >
      {right ? (
        <Check aria-hidden className="mt-1 size-4 shrink-0" />
      ) : (
        <X aria-hidden className="mt-1 size-4 shrink-0" />
      )}
      <span>{children}</span>
    </p>
  )
}

/** Swipe deck as a flash card: tap to uncover the answer, then drag or pick a grade. */
export function RecallStep({ question, onResult }: StepProps) {
  const [shown, setShown] = useState(false)
  const [grade, setGrade] = useState<Grade | null>(null)

  const handleGrade = (next: Grade) => {
    setGrade(next)
    onResult(next === 'Nochmal' ? 'wrong' : 'right')
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <FlashCard
        revealed={shown}
        grade={grade}
        onReveal={() => setShown(true)}
        onGrade={handleGrade}
        label={
          shown ? (
            <p className="text-sm leading-5 font-medium text-balance text-muted-foreground">
              {question.core.prompt}
            </p>
          ) : (
            <span className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
              {question.topic.join(' · ')}
            </span>
          )
        }
        front={
          <p className="text-2xl leading-8 font-semibold text-balance">{question.core.prompt}</p>
        }
        back={
          <motion.div
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="flex flex-col gap-3"
          >
            <p className="text-2xl leading-8 font-semibold text-balance">
              {question.core.shortAnswer}
            </p>
            <p className="text-base leading-6 text-pretty text-muted-foreground">
              {question.core.explanation}
            </p>
          </motion.div>
        }
      />
      <div role="group" aria-label="Bewerten" className="grid w-full grid-cols-4 gap-2">
        {GRADES.map(({ label, due, icon: Icon }) => (
          <button
            key={label}
            type="button"
            disabled={!shown}
            aria-pressed={grade === label}
            onClick={() => handleGrade(label)}
            className={cn(
              'flex cursor-pointer flex-col items-center gap-0.5 rounded-2xl py-3 transition-[background-color,color,scale,opacity] duration-150 active:scale-[0.97] disabled:cursor-default disabled:opacity-40 disabled:active:scale-100',
              grade === label ? 'bg-foreground text-background' : 'bg-muted hover:bg-muted/70',
              // Nochmal keeps the red of a lapse, as in the usual flash card apps
              grade !== label && label === 'Nochmal' && 'text-destructive',
            )}
          >
            <Icon aria-hidden className="size-4 opacity-60" />
            <span className="text-sm font-semibold">{label}</span>
            <span
              className={cn(
                'text-xs tabular-nums',
                grade !== label && label !== 'Nochmal' && 'text-muted-foreground',
              )}
            >
              {due}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Blank text: the one-sentence answer with the keyword as the blank. Aliases count too. */
export function KeywordStep({ question, onResult }: StepProps) {
  const blank = useRef<BlankTextHandle>(null)
  const [typed, setTyped] = useState<{ value: string; right: boolean } | null>(null)
  const { text, index } = withKeyword(question.core.oneSentence, question.keyword.text)
  const accepted = [question.keyword.text, ...question.keyword.aliases]

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-col items-center rounded-3xl bg-muted/60 px-6 py-12">
        <BlankText
          ref={blank}
          text={text}
          defaultBlank={index}
          selectable={false}
          variant="underline"
          correctColor="var(--foreground)"
          wrongColor="var(--muted-foreground)"
          className="justify-center text-center text-2xl leading-8 font-semibold text-balance"
          isCorrect={(value) => accepted.some((word) => plain(word) === plain(value))}
          onCheck={({ value, correct }) => {
            setTyped({ value, right: correct })
            onResult(correct ? 'right' : 'wrong')
          }}
        />
        {typed ? null : (
          <button
            type="button"
            onClick={() => blank.current?.check()}
            className="mt-6 cursor-pointer font-mono text-sm tracking-[0.08em] text-muted-foreground uppercase transition-colors duration-150 hover:text-foreground"
          >
            [Enter]
          </button>
        )}
      </div>
      {typed ? (
        <Verdict right={typed.right}>
          {typed.right
            ? `„${typed.value}“ passt zum Schlüsselwort.`
            : `Gesucht war „${question.keyword.text}“.`}
        </Verdict>
      ) : null}
    </div>
  )
}

/** Multiple choice with more than one right answer: pick, then check. */
export function ChoiceStep({ question, onResult }: StepProps) {
  const reduce = useReducedMotion()
  const { prompt, correct, distractors } = question.choices
  const options = mixed([...correct, ...distractors])
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const right = sameSet(picked, correct)

  const toggle = (option: string) => {
    if (checked) return
    setPicked((now) => (now.includes(option) ? now.filter((o) => o !== option) : [...now, option]))
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="rounded-3xl bg-muted/60 px-5 py-6 text-center">
        <span className="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
          {correct.length} richtige Antworten
        </span>
        <p className="mt-2 text-2xl leading-8 font-semibold text-balance">{prompt}</p>
      </div>
      <div role="group" aria-label="Antworten" className="grid gap-2">
        {options.map((option, order) => {
          const isOn = picked.includes(option)
          const isRight = correct.includes(option)
          return (
            <motion.button
              key={option}
              type="button"
              aria-pressed={isOn}
              onClick={() => toggle(option)}
              initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(8px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              transition={{ duration: 0.3, ease: EASE_OUT, delay: order * 0.04 }}
              className={cn(
                'flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 text-left text-base font-medium transition-colors duration-150',
                !checked && (isOn ? 'bg-foreground text-background' : 'bg-muted hover:bg-muted/80'),
                checked && isRight && 'bg-foreground text-background',
                checked && isOn && !isRight && 'bg-muted text-muted-foreground line-through',
                checked && !isOn && !isRight && 'bg-muted text-muted-foreground opacity-60',
              )}
            >
              {option}
              {checked && (isRight || isOn) ? (
                isRight ? (
                  <Check aria-hidden className="size-4" />
                ) : (
                  <X aria-hidden className="size-4" />
                )
              ) : null}
            </motion.button>
          )
        })}
      </div>
      {checked ? (
        <Verdict right={right}>
          {right ? 'Genau die richtigen gewählt.' : `Richtig wären: ${correct.join(' und ')}.`}
        </Verdict>
      ) : (
        <button
          type="button"
          disabled={picked.length === 0}
          onClick={() => {
            setChecked(true)
            onResult(right ? 'right' : 'wrong')
          }}
          className="h-12 cursor-pointer rounded-full bg-foreground text-sm font-medium text-background transition-[scale,opacity] duration-150 active:scale-[0.97] disabled:cursor-default disabled:opacity-40"
        >
          Prüfen
        </button>
      )}
    </div>
  )
}

/** Free text, scored against the criteria. All criteria met dissolves the answer away. */
export function FreeTextStep({ question, onResult }: StepProps) {
  const [graded, setGraded] = useState<ReturnType<typeof gradeText> | null>(null)
  const total = question.criteria.reduce((sum, { points }) => sum + points, 0)
  const scored =
    graded?.reduce((sum, { criterion, met }) => sum + (met ? criterion.points : 0), 0) ?? 0
  const missing = graded?.filter(({ met }) => !met).map(({ criterion }) => criterion.label) ?? []

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="rounded-3xl bg-muted/60 px-6 pt-12 pb-6 text-center">
        <p className="text-2xl leading-8 font-semibold text-balance">{question.core.prompt}</p>
        <div className="mt-8 text-left [--idis-invalid:var(--muted-foreground)]">
          <InputDissolution
            type="text"
            label="Deine Antwort"
            placeholder="In eigenen Worten …"
            submitLabel="Prüfen"
            underline
            validate={(value) => {
              const result = gradeText(value, question.criteria)
              const all = result.every(({ met }) => met)
              setGraded(result)
              onResult(all ? 'right' : 'wrong')
              return all
            }}
          />
        </div>
      </div>
      {graded ? (
        <Verdict right={missing.length === 0}>
          <span className="font-semibold tabular-nums">
            {scored} / {total} Punkte.
          </span>{' '}
          {missing.length === 0 ? 'Alle Kriterien erfüllt.' : `Es fehlt: ${missing.join(', ')}.`}
        </Verdict>
      ) : null}
    </div>
  )
}
