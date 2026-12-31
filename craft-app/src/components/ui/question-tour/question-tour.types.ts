import type { ComponentProps, ReactNode } from 'react'

import type { PaletteColor } from '@/lib/colors'

export type Grade = 'Nochmal' | 'Schwer' | 'Gut' | 'Leicht'

/** Which way the flash card is dragged for a grade. */
export type GradeDirection = 'left' | 'down' | 'up' | 'right'

export type BloomLevel = 'remember' | 'understand' | 'apply' | 'analyze' | 'evaluate' | 'create'

export type QuestionComponent =
  'swipe-deck' | 'blank-text' | 'conjugation-quiz' | 'input-dissolution'

export type Criterion = {
  index: number
  label: string
  points: number
  required_terms: { term: string; variants: string[] }[]
}

/** One question, in the shape the generator writes it. */
export type LearningQuestion = {
  id: string
  bloomLevel: BloomLevel
  topic: string[]
  source: {
    kind: 'text'
    cloudFileId: string
    sourceChunkKey: string
    pdfPageNo: number
    quote: string
  }
  core: { prompt: string; shortAnswer: string; oneSentence: string; explanation: string }
  keyword: { text: string; aliases: string[] }
  choices: { prompt: string; correct: string[]; distractors: string[] }
  criteria: Criterion[]
  components: QuestionComponent[]
}

/** How a step ended: right, wrong, or not tried yet. */
export type StepResult = 'right' | 'wrong' | null

export type QuestionTourProps = Omit<ComponentProps<'div'>, 'children'> & {
  question: LearningQuestion
  onStepChange?: (component: QuestionComponent) => void
  /** Show the step bars on top. Zurück and Weiter still move between steps. @default true */
  showStepper?: boolean
  /**
   * How the multiple choice lays out its options: floating around the question, or stacked
   * under it (focus mode). @default 'stack'
   */
  choiceLayout?: ChoiceLayout
  /** Colour of a right answer in every step. Any CSS colour. @default '#3ecf8e' */
  correctColor?: string
  /** Colour of a wrong answer in every step, and of Nochmal. Any CSS colour. @default '#e8483f' */
  wrongColor?: string
  /**
   * Weight of the question text. What you type into the blank takes the other weight, so it
   * stands out, and turns into this one when it is checked. @default 'bold'
   */
  weight?: QuestionWeight
  /** Colour of the caret that writes each question as it opens. @default 'royal' */
  accent?: PaletteColor
  /**
   * A picture along the bottom, under the buttons, so that no text ever stands on it.
   * It fills its box: pass something with `className="absolute inset-0"`. With it the tour takes
   * the full width of its place, and the questions stay in the middle.
   */
  backdrop?: ReactNode
}

export type QuestionWeight = 'bold' | 'regular'

/** Options around the centred question, or one list under it. */
export type ChoiceLayout = 'orbit' | 'stack'

export type StepProps = {
  question: LearningQuestion
  onResult: (result: StepResult) => void
  /** Move on: the next step, or a fresh card when this is the last one. */
  onNext: () => void
  choiceLayout: ChoiceLayout
  correctColor: string
  wrongColor: string
  weight: QuestionWeight
  accent: PaletteColor
}
