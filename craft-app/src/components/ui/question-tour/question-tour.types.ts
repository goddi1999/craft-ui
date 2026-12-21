import type { ComponentProps } from 'react'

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
   * under it (focus mode). @default 'orbit'
   */
  choiceLayout?: ChoiceLayout
}

/** Options around the centred question, or one list under it. */
export type ChoiceLayout = 'orbit' | 'stack'

export type StepProps = {
  question: LearningQuestion
  onResult: (result: StepResult) => void
  choiceLayout: ChoiceLayout
}
