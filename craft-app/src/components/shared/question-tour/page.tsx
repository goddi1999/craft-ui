import { CodeBlock } from '@/components/shared/code-block'
import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { QuestionTour, SAMPLE_QUESTION } from '@/components/ui/question-tour'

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
]

const DEFAULTS = { showStepper: true }

const QUESTION_JSON = JSON.stringify(SAMPLE_QUESTION, null, 2)

export function QuestionTourPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { showStepper } = settings.values

  return (
    <DemoPage
      eyebrow="ui / question-tour"
      title="Question Tour"
      description="One generated question, asked four ways. Step through it: recall on a flash card you drag four ways, the keyword as a blank, a multiple choice with two right answers, and a free answer scored against criteria. The checks are simple stand-ins to show the flow."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Stepper"
            checked={showStepper}
            onCheckedChange={(value) => settings.set('showStepper', value)}
          />
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Fragen-JSON</p>
            <CodeBlock
              code={QUESTION_JSON}
              language="json"
              filename="frage_1.json"
              className="max-h-96 overflow-auto"
            />
          </div>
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
      <QuestionTour question={SAMPLE_QUESTION} showStepper={showStepper} className="py-6" />
    </DemoPage>
  )
}
