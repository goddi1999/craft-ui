import {
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuddyMark, MARK_TONES, type MarkTone } from '@/components/ui/buddy-mark'
import {
  BUDDY_COLORS,
  BUDDY_EXPRESSIONS,
  BUDDY_EYE_COLORS,
  BUDDY_PRESETS,
  BUDDY_SKINS,
  type BuddyColor,
  type BuddyExpression,
  type BuddyEyeColor,
  type BuddyPreset,
  type BuddySkin,
} from '@/components/ui/mushroom-buddy'

const PRESETS = Object.keys(BUDDY_PRESETS) as BuddyPreset[]
const SIZES = ['lg', 'md', 'sm'] as const
const SHAPES = ['circle', 'rounded'] as const
type Shape = (typeof SHAPES)[number]
const TONE_NAMES: Record<MarkTone, string> = { color: 'Colour', mono: 'One colour' }

const DEFAULTS = {
  expression: 'happy' as BuddyExpression,
  color: 'amber' as BuddyColor,
  skin: 'ink' as BuddySkin,
  eyeColor: 'auto' as BuddyEyeColor,
  tone: 'color' as MarkTone,
  shape: 'circle' as Shape,
  background: false,
}

const PICK =
  'flex flex-col items-center gap-1.5 rounded-xl py-3 text-xs text-muted-foreground outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-pressed:text-foreground'

const PROPS: DemoPropDoc[] = [
  {
    name: 'expression',
    type: BUDDY_EXPRESSIONS.map((name) => `'${name}'`).join(' | '),
    default: "'happy'",
    description: 'Changes the eyes and the mouth: the same faces as the 3D buddy.',
  },
  {
    name: 'color',
    type: 'BuddyColor',
    default: "'amber'",
    description: 'Colour of the hat and the bill: one of the 37 buddy colours.',
  },
  {
    name: 'skin',
    type: 'BuddySkin',
    default: "'ink'",
    description: 'Colour of the head: one of the 18 skin colours or the 37 others.',
  },
  {
    name: 'eyeColor',
    type: BUDDY_EYE_COLORS.map((name) => `'${name}'`).join(' | '),
    default: "'auto'",
    description: 'Auto is black on a light head and white on a dark one.',
  },
  {
    name: 'tone',
    type: "'color' | 'mono'",
    default: "'color'",
    description:
      'Every part in its own flat colour, or the whole mark cut out of the text colour, so a class such as text-primary colours it.',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    default: "'md'",
    description: '32, 48, 80 or 160 pixels. A size class in className sets any other.',
  },
  {
    name: 'background',
    type: 'boolean',
    default: 'false',
    description: "A pale tint of the hat's colour, or of the text colour in one colour.",
  },
  {
    name: 'shape',
    type: "'circle' | 'rounded'",
    default: "'circle'",
    description: 'Shape of the background.',
  },
  {
    name: 'label',
    type: 'string',
    default: "'Buddy'",
    description: "Who this is, for screen readers. Pass '' when the name is written next to it.",
  },
]

export function BuddyMarkPage() {
  const { values, set, reset, isDirty } = useDemoSettings(DEFAULTS)
  const { expression, color, skin } = values

  return (
    <DemoPage
      eyebrow="ui / buddy-mark"
      title="Buddy Mark"
      description="The head of the mushroom buddy as a flat, matt mark: plain shapes without light or wool, drawn as SVG, so it is sharp at any size and needs no 3D. It has the same colours and faces as the toy. In one colour it is cut out of the text colour and works as a logo."
      settings={
        <DemoSettings onReset={reset} canReset={isDirty}>
          <DemoControlGroup
            title="Tone"
            options={MARK_TONES}
            value={values.tone}
            onChange={(next) => set('tone', next)}
            format={(option) => TONE_NAMES[option]}
          />
          <DemoSwatches
            label="Hat and bill"
            colors={BUDDY_COLORS}
            value={color}
            onChange={(next) => set('color', next)}
          />
          <DemoSwatches
            label="Head"
            colors={BUDDY_SKINS}
            separatorBefore="ink"
            value={skin}
            onChange={(next) => set('skin', next)}
          />
          <DemoControlGroup
            title="Eyes"
            options={BUDDY_EYE_COLORS}
            value={values.eyeColor}
            onChange={(next) => set('eyeColor', next)}
          />
          <DemoSwitch
            label="Background"
            checked={values.background}
            onCheckedChange={(next) => set('background', next)}
          />
          {values.background ? (
            <DemoControlGroup
              title="Shape"
              options={SHAPES}
              value={values.shape}
              onChange={(next) => set('shape', next)}
            />
          ) : null}
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/buddy-mark/'],
        usage: toUsageSnippet({
          component: 'BuddyMark',
          from: '@/components/ui/buddy-mark',
          props: values,
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col gap-10 py-4">
        <div className="flex flex-wrap items-end justify-center gap-6">
          <BuddyMark {...values} className="size-56" />
          {SIZES.map((size) => (
            <BuddyMark key={size} {...values} size={size} label="" />
          ))}
          <BuddyMark {...values} label="" className="size-4" />
        </div>

        <div
          role="group"
          aria-label="Ready-made"
          className="grid w-full grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-y-2"
        >
          {PRESETS.map((name) => {
            const preset = BUDDY_PRESETS[name]
            const picked =
              preset.color === color && preset.skin === skin && preset.expression === expression
            return (
              <button
                key={name}
                type="button"
                aria-pressed={picked}
                onClick={() => {
                  set('color', preset.color)
                  set('skin', preset.skin)
                  set('expression', preset.expression)
                }}
                className={PICK}
              >
                <BuddyMark {...preset} tone={values.tone} size="lg" label="" />
                {name}
              </button>
            )
          })}
        </div>

        <div
          role="group"
          aria-label="Expression"
          className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 lg:grid-cols-6"
        >
          {BUDDY_EXPRESSIONS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === expression}
              onClick={() => set('expression', name)}
              className={PICK}
            >
              <BuddyMark {...values} expression={name} size="lg" label="" />
              {name}
            </button>
          ))}
        </div>
      </div>
    </DemoPage>
  )
}
