import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import { cn } from '@/lib/utils'

import { BLOOM_LABELS, STEPS } from './question-tour.constants'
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
 * between them and marks each as right or wrong once it was answered.
 */
export function QuestionTour({
  question,
  onStepChange,
  showStepper = true,
  choiceLayout = 'orbit',
  className,
  ...props
}: QuestionTourProps) {
  const [step, setStep] = useState(1)
  const [results, setResults] = useState<Partial<Record<QuestionComponent, StepResult>>>({})
  const { components } = question
  const current = components[step - 1]

  const go = (next: number) => {
    setStep(next)
    onStepChange?.(components[next - 1])
  }

  return (
    <div
      data-slot="question-tour"
      className={cn('flex w-full max-w-xl flex-col gap-8', className)}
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

      <Stepper value={step} onValueChange={go} className="flex flex-col gap-8">
        {showStepper ? (
          <StepperNav className="gap-3">
            {components.map((component, i) => {
              const result = results[component]
              return (
                <StepperItem key={component} step={i + 1} className="relative flex-1 items-start">
                  <StepperTrigger className="flex grow cursor-pointer flex-col items-start gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <StepperIndicator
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

        <p className="mx-auto max-w-md text-center text-sm leading-5 text-pretty text-muted-foreground">
          {STEPS[current].rule}
        </p>

        <StepperPanel>
          {components.map((component, i) => {
            const View = STEP_VIEWS[component]
            return (
              <StepperContent
                key={component}
                value={i + 1}
                className="flex min-h-[30rem] justify-center"
              >
                <View
                  question={question}
                  choiceLayout={choiceLayout}
                  onResult={(result) => setResults((now) => ({ ...now, [component]: result }))}
                />
              </StepperContent>
            )
          })}
        </StepperPanel>
      </Stepper>

      <footer className="flex items-center justify-between">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => go(step - 1)}
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full px-4 text-sm font-medium transition-[scale,opacity] duration-150 hover:bg-muted active:scale-[0.97] disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeft aria-hidden className="size-4" /> Zurück
        </button>
        <span className="text-xs text-muted-foreground tabular-nums">
          {step} / {components.length}
        </span>
        <button
          type="button"
          disabled={step === components.length}
          onClick={() => go(step + 1)}
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-[scale,opacity] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-30"
        >
          Weiter <ChevronRight aria-hidden className="size-4" />
        </button>
      </footer>
    </div>
  )
}
