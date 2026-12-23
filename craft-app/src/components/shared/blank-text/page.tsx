import { useRef, useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoControlLabel,
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Button } from '@/components/ui/button'
import {
  BLANK_COLORS,
  BlankText,
  blankColor,
  type BlankCheck,
  type BlankColor,
  type BlankTextHandle,
  type BlankVariant,
} from '@/components/ui/blank-text'
import { cn } from '@/lib/utils'

const VARIANTS: BlankVariant[] = ['box', 'underline']
// the component's own theme-aware pair, then every theme token
const DEFAULT_CORRECT = 'var(--blank-correct)'
const DEFAULT_WRONG = 'var(--blank-wrong)'
const DEFAULT_CARET = 'var(--blank-caret)'
const COLORS = ['default', ...BLANK_COLORS] as const
type ColorChoice = (typeof COLORS)[number]

const SIZES = ['md', 'lg', 'xl'] as const
const SIZE_CLASS = {
  md: 'text-2xl',
  lg: 'text-3xl sm:text-4xl',
  xl: 'text-4xl sm:text-5xl',
}

// a reason per word of the demo sentence; words without one show none
const REASONS: Record<string, { correct: string; wrong: string }> = {
  yo: {
    correct: '“Yo” is the subject pronoun for I.',
    wrong: 'The subject here is I, which is “yo” in Spanish.',
  },
  soy: {
    correct: '“Soy” is ser in the yo form: ser is for who you are, like being a student.',
    wrong: 'Being a student is who you are, so it takes ser, not estar: yo soy.',
  },
  estudiante: {
    correct: '“Estudiante” ends in -e, so it stays the same for any gender.',
    wrong: 'Student is “estudiante”, the same word for a man or a woman.',
  },
}
const DEFAULTS = {
  text: 'Yo soy estudiante.',
  size: 'lg' as (typeof SIZES)[number],
  variant: 'box' as BlankVariant,
  correct: 'default' as ColorChoice,
  caret: 'default' as ColorChoice,
  wrong: 'default' as ColorChoice,
  muted: true,
  matchCase: false,
  reasons: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'text',
    type: 'string',
    description: 'The sentence. Punctuation stays outside the blank.',
  },
  {
    name: 'defaultBlank / blank',
    type: 'number | null',
    description: 'Which word is the blank, by index. One at a time.',
  },
  {
    name: 'onBlankChange',
    type: '(blank: number | null) => void',
    description: 'When the blank moves.',
  },
  {
    name: 'onCheck',
    type: '({ index, answer, value, correct }) => void',
    description: 'Called when the blank is checked, by Enter or `ref.check()`.',
  },
  {
    name: 'ref',
    type: '{ check(), show(status), reset() }',
    description: 'Check from your own button, play a result without checking, or clear the blank.',
  },
  {
    name: 'selectable',
    type: 'boolean',
    default: 'true',
    description:
      'Tap a word to blank it, another to move it, the empty blank again to bring it back.',
  },
  {
    name: 'matchCase',
    type: 'boolean',
    default: 'false',
    description: 'Compare case too. Accents always count.',
  },
  {
    name: 'muted',
    type: 'boolean',
    default: 'false',
    description: 'Every word but the blank in the palette’s grey, so the blank stands out.',
  },
  {
    name: 'reason',
    type: 'string | { correct, wrong } | (answer) => …',
    description:
      'Why, typed out in a tooltip once the pointer rests on the blank. Per result, or per word with a function.',
  },
  {
    name: 'reasonDelay',
    type: 'number',
    default: '700',
    description: 'Ms of hover before the reason opens.',
  },
  {
    name: 'variant',
    type: "'box' | 'underline'",
    default: "'box'",
    description: 'A grey box to type into, or a line to write on. The line darkens while you type.',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "''",
    description: 'Faint text in the empty blank, which is then as wide as this text.',
  },
  {
    name: 'correctColor',
    type: 'BlankColor',
    default: 'green, #128238 light / #34A85F dark',
    description: `A token (${BLANK_COLORS.join(', ')}) or any CSS colour. Fills the box, or tints the line and text.`,
  },
  {
    name: 'wrongColor',
    type: 'BlankColor',
    default: 'deep red, #A50B0B light / #D9473F dark',
    description: 'Colour when wrong, the same way.',
  },
  {
    name: 'caretColor',
    type: 'BlankColor',
    default: 'blue, #0A66E8 light / #3B8CFF dark',
    description:
      'Colour of the caret and of selected text in the blank: a block caret on the line, a thin one in the box.',
  },
]

/** Default plus every theme token, as round swatches. */
function ColorChoices({
  label,
  value,
  onChange,
  fallback,
}: {
  label: string
  value: ColorChoice
  onChange: (next: ColorChoice) => void
  fallback: string
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <DemoControlLabel>{label}</DemoControlLabel>
      {/* the panel sits outside Blank Text, so it needs the palette for the default swatch */}
      <div
        className="flex flex-wrap gap-1.5 [--blank-caret:#0A66E8] [--blank-correct:#128238] [--blank-wrong:#A50B0B] dark:[--blank-caret:#3B8CFF] dark:[--blank-correct:#34A85F] dark:[--blank-wrong:#D9473F]"
        role="group"
        aria-label={label}
      >
        {COLORS.map((name) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={name === value}
            onClick={() => onChange(name)}
            className={cn(
              'size-7 rounded-full ring-1 ring-foreground/10 transition-transform active:scale-95',
              'outline-none focus-visible:ring-2 focus-visible:ring-ring',
              name === value && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
            )}
            style={{ backgroundColor: name === 'default' ? fallback : blankColor(name).color }}
          />
        ))}
      </div>
    </div>
  )
}

export function BlankTextPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { text, size, variant, correct, wrong, caret, matchCase, reasons, muted } = settings.values
  const colors: Record<'correct' | 'wrong' | 'caret', BlankColor> = {
    caret: caret === 'default' ? DEFAULT_CARET : caret,
    correct: correct === 'default' ? DEFAULT_CORRECT : correct,
    wrong: wrong === 'default' ? DEFAULT_WRONG : wrong,
  }
  const blank = useRef<BlankTextHandle>(null)
  const [round, setRound] = useState(0)
  const [last, setLast] = useState<BlankCheck | null>(null)

  const restart = () => {
    setLast(null)
    setRound((value) => value + 1)
  }

  const usage = toUsageSnippet({
    component: 'BlankText',
    from: '@/components/ui/blank-text',
    props: {
      ref: { expression: 'blank' },
      text,
      defaultBlank: 1,
      matchCase,
      muted,
      variant,
      correctColor: colors.correct,
      wrongColor: colors.wrong,
      caretColor: colors.caret,
    },
    defaults: {
      matchCase: false,
      muted: false,
      variant: 'box',
      correctColor: 'var(--blank-correct)',
      wrongColor: 'var(--blank-wrong)',
      caretColor: 'var(--blank-caret)',
    },
  })

  return (
    <DemoPage
      eyebrow="ui / blank-text"
      title="Blank Text"
      description="One word of a sentence as a fill-in-the-blank. Tap a word: a grey box appears, the word dissolves, and the box grows and shrinks as you type. Tap another word to move the blank, or the empty blank again to bring the word back. Check turns it blue with an elastic jump when right, red with a small shake when not."
      previewClassName="min-h-[320px]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField
            label="Sentence"
            value={text}
            onValueChange={(next) => {
              settings.set('text', next)
              restart()
            }}
          />
          <DemoControlGroup
            title="Size"
            options={SIZES}
            value={size}
            onChange={(next) => settings.set('size', next)}
          />
          <DemoControlGroup
            title="Look"
            options={VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
          />
          <ColorChoices
            label="Correct colour"
            value={correct}
            onChange={(next) => settings.set('correct', next)}
            fallback={DEFAULT_CORRECT}
          />
          <ColorChoices
            label="Wrong colour"
            value={wrong}
            onChange={(next) => settings.set('wrong', next)}
            fallback={DEFAULT_WRONG}
          />
          <ColorChoices
            label="Caret colour"
            value={caret}
            onChange={(next) => settings.set('caret', next)}
            fallback={DEFAULT_CARET}
          />
          <DemoSwitch
            label="Match case"
            checked={matchCase}
            onCheckedChange={(next) => settings.set('matchCase', next)}
          />
          <DemoSwitch
            label="Gray words"
            checked={muted}
            onCheckedChange={(next) => settings.set('muted', next)}
          />
          <DemoSwitch
            label="Reasons on hover"
            checked={reasons}
            onCheckedChange={(next) => settings.set('reasons', next)}
          />
          <DemoAction onClick={restart}>Start over</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/blank-text/'], usage, props: PROPS }}
    >
      <div className="flex w-full max-w-2xl flex-col items-center gap-7 py-6 [--blank-correct:#128238] [--blank-wrong:#A50B0B] dark:[--blank-correct:#34A85F] dark:[--blank-wrong:#D9473F]">
        <BlankText
          key={round}
          ref={blank}
          text={text}
          defaultBlank={1}
          matchCase={matchCase}
          muted={muted}
          variant={variant}
          correctColor={colors.correct}
          wrongColor={colors.wrong}
          caretColor={colors.caret}
          onCheck={setLast}
          reason={reasons ? (answer) => REASONS[answer.toLowerCase()] : undefined}
          className={`justify-center text-center font-semibold ${SIZE_CLASS[size]}`}
        />

        <div className="flex flex-wrap justify-center gap-2">
          <Button className="h-11 px-5 sm:h-9" onClick={() => blank.current?.check()}>
            Check
          </Button>
          {/* preview a result straight away, in the colours it will use */}
          <Button
            className="h-11 px-5 hover:opacity-90 sm:h-9"
            style={{
              backgroundColor: blankColor(colors.correct).color,
              color: blankColor(colors.correct).ink,
            }}
            onClick={() => blank.current?.show('correct')}
          >
            Correct
          </Button>
          <Button
            className="h-11 px-5 hover:opacity-90 sm:h-9"
            style={{
              backgroundColor: blankColor(colors.wrong).color,
              color: blankColor(colors.wrong).ink,
            }}
            onClick={() => blank.current?.show('wrong')}
          >
            Wrong
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          {last
            ? `${last.correct ? 'Correct' : 'Wrong'}: “${last.value}” for “${last.answer}”`
            : 'Type into the box, then Check or press Enter'}
        </p>
      </div>
    </DemoPage>
  )
}
