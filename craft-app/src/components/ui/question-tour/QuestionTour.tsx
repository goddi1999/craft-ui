import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import { cn } from '@/lib/utils'

import { ACCENT, BLOOM_LABELS, CORRECT_COLOR, STEPS, WRONG_COLOR } from './question-tour.constants'
import { Backdrop, Press } from './question-tour-parts'
import type {
  QuestionComponent,
  QuestionTourProps,
  StepProps,
  StepResult,
} from './question-tour.types'
import { ChoiceStep, FreeTextStep, KeywordStep, RecallStep } from './question-tour-steps'

const STEP_VIEWS: Record<QuestionComponent, (props: StepProps) => ReactNode> = {
  'swipe-deck': RecallStep,
  'blank-text': KeywordStep,
  'conjugation-quiz': ChoiceStep,
  'input-dissolution': FreeTextStep,
}

/**
 * One generated question, asked by each component it lists in turn. A stepper on top moves
 * between them and marks each as right or wrong once it was answered. Each question is written
 * word by word as it opens.
 */
export function QuestionTour({
  question,
  onStepChange,
  showStepper = true,
  choiceLayout = 'stack',
  correctColor = CORRECT_COLOR,
  wrongColor = WRONG_COLOR,
  weight = 'bold',
  accent = ACCENT,
  backdrop,
  className,
  ...props
}: QuestionTourProps) {
  const [step, setStep] = useState(1)
  const [results, setResults] = useState<Partial<Record<QuestionComponent, StepResult>>>({})
  const { components } = question
  const current = components[step - 1]
  // counts up to deal a fresh card when the last step moves on
  const [round, setRound] = useState(0)
  const View = STEP_VIEWS[current]

  const go = (next: number) => {
    setStep(next)
    onStepChange?.(components[next - 1])
  }
  const next = () => (step < components.length ? go(step + 1) : setRound((now) => now + 1))

  return (
    <div
      data-slot="question-tour"
      className={cn(
        'flex w-full flex-col gap-5 [-webkit-tap-highlight-color:transparent] sm:gap-8',
        // the picture runs from edge to edge, the padding keeps the questions as wide as without it
        backdrop ? 'relative isolate px-[max(1.5rem,calc(50%-18rem))] pt-6 sm:pt-12' : 'max-w-xl',
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-foreground px-3 py-1 font-medium text-background">
          {BLOOM_LABELS[question.bloomLevel]}
        </span>
        {question.topic.map((topic) => (
          <span key={topic} className="rounded-full border px-3 py-1 text-muted-foreground">
            {topic}
          </span>
        ))}
      </header>

      <Stepper value={step} onValueChange={go} className="flex flex-col gap-5 sm:gap-8">
        {showStepper ? (
          <StepperNav className="gap-3">
            {components.map((component, i) => {
              const result = results[component]
              return (
                <StepperItem key={component} step={i + 1} className="relative flex-1 items-start">
                  <StepperTrigger className="flex min-h-11 grow cursor-pointer touch-manipulation flex-col items-start gap-2 rounded-md select-none outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <StepperIndicator
                      style={
                        result
                          ? { backgroundColor: result === 'right' ? correctColor : wrongColor }
                          : undefined
                      }
                      className={cn(
                        'h-1 w-full rounded-full bg-border data-[state=active]:bg-foreground data-[state=completed]:bg-foreground/40',
                        result &&
                          'data-[state=completed]:bg-foreground data-[state=inactive]:bg-foreground',
                      )}
                    >
                      <span className="sr-only">{i + 1}</span>
                    </StepperIndicator>
                    <StepperTitle className="flex items-center gap-1 text-start text-sm font-semibold group-data-[state=inactive]/step:text-muted-foreground">
                      {STEPS[component].title}
                      {result === 'right' ? (
                        <Check aria-label="richtig" className="size-3" />
                      ) : null}
                      {result === 'wrong' ? <X aria-label="falsch" className="size-3" /> : null}
                    </StepperTitle>
                  </StepperTrigger>
                </StepperItem>
              )
            })}
          </StepperNav>
        ) : null}

        <p className="mx-auto min-h-15 max-w-md text-center text-sm leading-5 sm:min-h-10 text-pretty text-muted-foreground">
          {STEPS[current].rule}
        </p>

        {/* one card at a time; a new key deals the next one, which grows in from its centre */}
        <div className="flex justify-center">
          <View
            key={`${current}-${round}`}
            question={question}
            choiceLayout={choiceLayout}
            correctColor={correctColor}
            wrongColor={wrongColor}
            weight={weight}
            accent={accent}
            onNext={next}
            onResult={(result) => setResults((now) => ({ ...now, [current]: result }))}
          />
        </div>
      </Stepper>

      <footer className="flex items-center justify-between">
        <Press
          disabled={step === 1}
          onClick={() => go(step - 1)}
          className="inline-flex h-11 items-center gap-1 rounded-full px-4 text-sm font-medium transition-[background-color,opacity] duration-150 hover:bg-muted disabled:pointer-events-none disabled:opacity-50"
        >
          <ChevronLeft aria-hidden className="size-4" /> Zurück
        </Press>
        <span className="text-xs text-muted-foreground tabular-nums">
          {step} / {components.length}
        </span>
        <Press
          disabled={step === components.length}
          onClick={() => go(step + 1)}
          className="inline-flex h-11 items-center gap-1 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity duration-150 disabled:pointer-events-none disabled:opacity-50"
        >
          Weiter <ChevronRight aria-hidden className="size-4" />
        </Press>
      </footer>

      {backdrop ? <Backdrop>{backdrop}</Backdrop> : null}
    </div>
  )
}
