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
import { HILL_THEMES, HillScene } from '@/components/ui/hill-scene'
import {
  QuestionTour,
  type LearningQuestion,
  type QuestionWeight,
} from '@/components/ui/question-tour'

import { pickColors } from '@/lib/colors'

import { QuestionEditor } from './question-editor'
import { QUESTION_TEMPLATES, TEMPLATE_NAMES, type QuestionTemplate } from './question-templates'

// the first 24 Agent Bot colours
const COLORS = Object.fromEntries(Object.entries(BOT_COLORS).slice(0, 24)) as Record<
  ColorName,
  string
>
type ColorName = keyof typeof BOT_COLORS
const ACCENTS = pickColors([
  'royal',
  'purple',
  'pink',
  'coral',
  'tangerine',
  'green',
  'turquoise',
  'sky',
])
type AccentName = keyof typeof ACCENTS
const NO_BACKDROP = 'none'
type DrawnTheme = keyof typeof HILL_THEMES
type BackdropName = DrawnTheme | typeof NO_BACKDROP
const BACKDROPS = [NO_BACKDROP, ...(Object.keys(HILL_THEMES) as DrawnTheme[])] as const
const BACKDROP_NAMES: Record<BackdropName, string> = {
  none: 'Ohne',
  meadow: 'Wiese',
  blossom: 'Blüte',
  lagoon: 'Lagune',
  harvest: 'Ernte',
  winter: 'Winter',
  dusk: 'Dämmerung',
}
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
  {
    name: 'accent',
    type: 'PaletteColor',
    default: "'royal'",
    description:
      'Colour of the caret that writes each question, word by word, as it opens. Any name from lib/colors.',
  },
  {
    name: 'backdrop',
    type: 'ReactNode',
    description:
      'A picture along the bottom, behind the questions. It ends under the buttons, so no text stands on it, and the tour then takes the full width of its place.',
  },
]

const DEFAULTS = {
  showStepper: true,
  focus: true,
  weight: 'bold' as QuestionWeight,
  accent: 'royal' as AccentName,
  correct: 'green' as ColorName,
  wrong: 'red' as ColorName,
  backdrop: 'winter' as BackdropName,
}

export function QuestionTourPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { showStepper, focus, weight, accent, correct, wrong, backdrop } = settings.values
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
      bleed={backdrop !== NO_BACKDROP}
      eyebrow="ui / question-tour"
      title="Question Tour"
      description="One generated question, asked four ways, each written word by word as it opens. Step through it: recall on a flash card you drag any way and that leaves towards its grade, the keyword as a blank whose letters hop when right and that shakes when wrong, a multiple choice whose answers stack under the question (or float around it with focus mode off), and a free answer scored against criteria. Every step takes the same height, so nothing jumps. Enter checks, Enter again moves on. The checks are simple stand-ins to show the flow."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Vorlage"
            options={TEMPLATE_NAMES}
            value={template}
            onChange={handleTemplate}
          />
          <DemoControlGroup
            title="Hintergrund"
            options={BACKDROPS}
            value={backdrop}
            onChange={(value) => settings.set('backdrop', value)}
            format={(option) => BACKDROP_NAMES[option]}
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
            label="Akzent"
            colors={ACCENTS}
            value={accent}
            onChange={(value) => settings.set('accent', value)}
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
          'src/components/ui/text-dna/',
          'src/components/ui/blank-text/',
          'src/components/ui/input-dissolution/',
          'src/components/ui/stepper.tsx',
          'src/components/ui/hill-scene/',
        ],
        usage:
          backdrop === NO_BACKDROP
            ? `import { QuestionTour } from '@/components/ui/question-tour'

<QuestionTour question={question} accent="${accent}" />`
            : `import { HillScene } from '@/components/ui/hill-scene'
import { QuestionTour } from '@/components/ui/question-tour'

<QuestionTour
  question={question}
  accent="${accent}"
  backdrop={
    <HillScene
      theme="${backdrop}"
      sky={false}
      clouds={false}
      entrance={false}
      className="absolute inset-0"
    />
  }
/>`,
        props: PROPS,
      }}
    >
      <QuestionTour
        key={version}
        question={question}
        showStepper={showStepper}
        weight={weight}
        accent={accent}
        correctColor={COLORS[correct]}
        wrongColor={COLORS[wrong]}
        choiceLayout={focus ? 'stack' : 'orbit'}
        backdrop={
          backdrop === NO_BACKDROP ? undefined : (
            <HillScene
              theme={backdrop}
              sky={false}
              clouds={false}
              entrance={false}
              className="absolute inset-0"
            />
          )
        }
        className={backdrop === NO_BACKDROP ? 'py-6' : undefined}
      />
    </DemoPage>
  )
}
