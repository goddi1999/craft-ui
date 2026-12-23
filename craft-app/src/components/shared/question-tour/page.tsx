import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BOT_COLORS } from '@/components/ui/agent-computer-icon'
import {
  QuestionTour,
  type LearningQuestion,
  type QuestionWeight,
} from '@/components/ui/question-tour'

import { QuestionEditor } from './question-editor'
import { QUESTION_TEMPLATES, TEMPLATE_NAMES, type QuestionTemplate } from './question-templates'

// the first 24 Agent Bot colours
const COLORS = Object.fromEntries(Object.entries(BOT_COLORS).slice(0, 24)) as Record<
  ColorName,
  string
>
type ColorName = keyof typeof BOT_COLORS
const WEIGHTS: readonly QuestionWeight[] = ['bold', 'regular']

const PROPS: DemoPropDoc[] = [
  {
    name: 'question',
    type: 'LearningQuestion',
    description:
      'The generated question: core texts, keyword, choices, criteria, and which components ask it.',
  },
  {
    name: 'onStepChange',
    type: '(component) => void',
    description: 'Called with the component of the step that opens.',
  },
  {
    name: 'showStepper',
    type: 'boolean',
    default: 'true',
    description: 'Show the step bars on top. Zurück and Weiter still move between steps.',
  },
  {
    name: 'choiceLayout',
    type: "'orbit' | 'stack'",
    default: "'stack'",
    description:
      'The multiple choice: options float around the centred question, or stack under it (focus mode).',
  },
  {
    name: 'correctColor',
    type: 'string',
    default: "'#3ecf8e'",
    description: 'Colour of a right answer in every step, and of the Gut and Leicht badges.',
  },
  {
    name: 'wrongColor',
    type: 'string',
    default: "'#e8483f'",
    description: 'Colour of a wrong answer in every step, and of Nochmal.',
  },
  {
    name: 'weight',
    type: "'bold' | 'regular'",
    default: "'bold'",
    description:
      'Weight of the question text. What you type into the blank takes the other weight until it is checked.',
  },
]

const DEFAULTS = {
  showStepper: true,
  focus: true,
  weight: 'bold' as QuestionWeight,
  correct: 'green' as ColorName,
  wrong: 'red' as ColorName,
}

export function QuestionTourPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { showStepper, focus, weight, correct, wrong } = settings.values
  const [template, setTemplate] = useState<QuestionTemplate>('Pflege')
  const [question, setQuestion] = useState<LearningQuestion>(QUESTION_TEMPLATES[template])
  // a picked template also refills the editor, even when it is the same one again
  const [picks, setPicks] = useState(0)
  // an edited question starts the tour again
  const [version, setVersion] = useState(0)

  const showQuestion = (next: LearningQuestion) => {
    setQuestion(next)
    setVersion((now) => now + 1)
  }
  const handleTemplate = (next: QuestionTemplate) => {
    setTemplate(next)
    setPicks((now) => now + 1)
    showQuestion(QUESTION_TEMPLATES[next])
  }

  return (
    <DemoPage
      eyebrow="ui / question-tour"
      title="Question Tour"
      description="One generated question, asked four ways. Step through it: recall on a flash card you drag any way and that leaves towards its grade, the keyword as a blank whose letters hop when right and that shakes when wrong, a multiple choice whose answers stack under the question (or float around it with focus mode off), and a free answer scored against criteria. Every step takes the same height, so nothing jumps. Enter checks, Enter again moves on. The checks are simple stand-ins to show the flow."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Vorlage"
            options={TEMPLATE_NAMES}
            value={template}
            onChange={handleTemplate}
          />
          <DemoSwitch
            label="Stepper"
            checked={showStepper}
            onCheckedChange={(value) => settings.set('showStepper', value)}
          />
          <DemoSwitch
            label="Fokus-Modus"
            checked={focus}
            onCheckedChange={(value) => settings.set('focus', value)}
          />
          <DemoControlGroup
            title="Schrift"
            options={WEIGHTS}
            value={weight}
            onChange={(value) => settings.set('weight', value)}
          />
          <DemoSwatches
            label="Richtig"
            colors={COLORS}
            value={correct}
            onChange={(value) => settings.set('correct', value)}
          />
          <DemoSwatches
            label="Falsch"
            colors={COLORS}
            value={wrong}
            onChange={(value) => settings.set('wrong', value)}
          />
          <QuestionEditor key={picks} question={question} onChange={showQuestion} />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/question-tour/',
          'src/components/ui/blank-text/',
          'src/components/ui/input-dissolution/',
          'src/components/ui/stepper.tsx',
        ],
        usage: `import { QuestionTour } from '@/components/ui/question-tour'

<QuestionTour question={question} />`,
        props: PROPS,
      }}
    >
      <QuestionTour
        key={version}
        question={question}
        showStepper={showStepper}
        weight={weight}
        correctColor={COLORS[correct]}
        wrongColor={COLORS[wrong]}
        choiceLayout={focus ? 'stack' : 'orbit'}
        className="py-6"
      />
    </DemoPage>
  )
}
