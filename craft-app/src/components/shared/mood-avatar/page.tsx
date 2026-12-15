import {
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  MOOD_COLORS,
  MOOD_EXPRESSIONS,
  MoodAvatar,
  type MoodColor,
  type MoodExpression,
  type MoodShape,
} from '@/components/ui/mood-avatar'

const SHAPES: MoodShape[] = ['full', '2xl']

const DEFAULTS = {
  expression: 'unamused' as MoodExpression,
  color: 'red' as MoodColor,
  shape: 'full' as MoodShape,
  animated: true,
  eyesOnly: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'expression',
    type: MOOD_EXPRESSIONS.map((name) => `'${name}'`).join(' | '),
    default: "'happy'",
    description: 'The look on the face. Changing it morphs the eyes into the new one.',
  },
  {
    name: 'color',
    type: 'MoodColor | string',
    default: "'blue'",
    description: 'A palette colour or any CSS colour. Dark ones get light brows and mouth.',
  },
  {
    name: 'shape',
    type: "'full' | '2xl'",
    default: "'full'",
    description: 'A circle (rounded-full) or a rounded square (rounded-2xl).',
  },
  { name: 'size', type: 'number', default: '64', description: 'Width and height in px.' },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description: 'The eyes blink and look around. Only the eyes move on their own.',
  },
  {
    name: 'eyesOnly',
    type: 'boolean',
    default: 'false',
    description: 'Leaves out the brows and the mouth.',
  },
  {
    name: 'label',
    type: 'string',
    description: 'Accessible name. Without it the avatar is hidden from screen readers.',
  },
  {
    name: '...props',
    type: "ComponentProps<'svg'>",
    description: 'Any other svg attribute, merged onto the root.',
  },
]

export function MoodAvatarPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { expression, color, shape, animated, eyesOnly } = settings.values

  const usage = toUsageSnippet({
    component: 'MoodAvatar',
    from: '@/components/ui/mood-avatar',
    props: { expression, color, shape, animated, eyesOnly },
    defaults: {
      expression: 'happy',
      color: 'blue',
      shape: 'full',
      animated: true,
      eyesOnly: false,
    },
  })

  return (
    <DemoPage
      eyebrow="ui / mood-avatar"
      title="Mood Avatar"
      description="A flat coloured avatar with a cartoon face. Pick one of twelve expressions, any colour and a shape. Only the eyes move: they blink, glance, roll or nod off, depending on the mood."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Colour"
            colors={MOOD_COLORS}
            value={color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoControlGroup
            title="Shape"
            options={SHAPES}
            value={shape}
            onChange={(next) => settings.set('shape', next)}
          />
          <DemoSwitch
            label="Animate the eyes"
            checked={animated}
            onCheckedChange={(next) => settings.set('animated', next)}
          />
          <DemoSwitch
            label="Eyes only"
            checked={eyesOnly}
            onCheckedChange={(next) => settings.set('eyesOnly', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/mood-avatar/'], usage, props: PROPS }}
    >
      <div className="flex w-full flex-col items-center gap-8 py-4">
        <MoodAvatar
          expression={expression}
          color={color}
          shape={shape}
          animated={animated}
          eyesOnly={eyesOnly}
          size={176}
          label={`${expression} face`}
        />
        <div
          role="group"
          aria-label="Expression"
          className="grid grid-cols-4 gap-x-4 gap-y-3 sm:grid-cols-6"
        >
          {MOOD_EXPRESSIONS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === expression}
              onClick={() => settings.set('expression', name)}
              className="flex flex-col items-center gap-1.5 rounded-xl p-1 text-xs text-muted-foreground transition-[scale] duration-150 ease-out active:scale-95 aria-pressed:font-medium aria-pressed:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MoodAvatar
                expression={name}
                color={color}
                shape={shape}
                animated={animated}
                eyesOnly={eyesOnly}
                size={56}
              />
              {name}
            </button>
          ))}
        </div>
      </div>
    </DemoPage>
  )
}
