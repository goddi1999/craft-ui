import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  AVATAR_MOTIONS,
  BuddyAvatar,
  type AvatarLook,
  type AvatarMotion,
} from '@/components/ui/buddy-avatar'
import {
  BUDDY_COLORS,
  BUDDY_EXPRESSIONS,
  BUDDY_EYE_COLORS,
  BUDDY_SKINS,
  type BuddyColor,
  type BuddyExpression,
  type BuddyEyeColor,
  type BuddySkin,
} from '@/components/ui/mushroom-buddy'

import { BuddyPresetPicker } from './BuddyPresetPicker'

const COLORS = Object.keys(BUDDY_COLORS) as BuddyColor[]
const SIZES = ['sm', 'md', 'lg'] as const
const SHAPES = ['circle', 'rounded'] as const
type Shape = (typeof SHAPES)[number]

const LOOKS: AvatarLook[] = ['solid', 'soft-blueprint']

const DEFAULTS = {
  look: 'solid' as AvatarLook,
  expression: 'happy' as BuddyExpression,
  color: 'amber' as BuddyColor,
  skin: 'ink' as BuddySkin,
  eyeColor: 'auto' as BuddyEyeColor,
  motion: 'still' as AvatarMotion,
  shape: 'circle' as Shape,
  background: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'expression',
    type: BUDDY_EXPRESSIONS.map((name) => `'${name}'`).join(' | '),
    default: "'happy'",
    description: 'Changes the eyes, the mouth and how the head moves.',
  },
  {
    name: 'color',
    type: 'BuddyColor',
    default: "'amber'",
    description: 'Colour of the hat and the mouth: one of the 37 agent bot colours.',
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
    description: 'Matt eyes. Auto is black on a light head and white on a dark one.',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    default: "'md'",
    description: '32, 48, 80 or 160 pixels. A size class in `className` sets any other.',
  },
  {
    name: 'shape',
    type: "'circle' | 'rounded'",
    default: "'circle'",
    description: 'Shape of the background.',
  },
  {
    name: 'background',
    type: 'boolean',
    default: 'true',
    description: "A pale tint of the hat's colour. Turned off it is transparent.",
  },
  {
    name: 'label',
    type: 'string',
    default: "'Buddy'",
    description: "Who it is, for screen readers. Pass '' when the name is written next to it.",
  },
  {
    name: 'draw',
    type: 'number',
    description:
      'Draws the head on a dark board each time it changes, as Logo Blueprint draws a logo: helper lines, outlines with their points, then light.',
  },
  {
    name: 'onDrawEnd',
    type: '() => void',
    description: 'Called when a drawing is finished, not when it is cut short.',
  },
  {
    name: 'look',
    type: LOOKS.map((name) => `'${name}'`).join(' | '),
    default: "'solid'",
    description:
      'soft-blueprint shows the head as a shaded chalk drawing on a dark board, in every mood.',
  },
  {
    name: 'motion',
    type: "'still' | 'follow' | 'mood'",
    default: "'still'",
    description:
      'Stands still, turns to the mouse, or moves with its mood. With reduced motion it is always still.',
  },
  {
    name: 'lookAt',
    type: '{ x: number; y: number }',
    description:
      "With motion 'follow': a place in the window to look at instead of the mouse, e.g. the field someone types in.",
  },
]

export function BuddyAvatarPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings
  const { expression, ...look } = values
  const [drawings, setDrawings] = useState(0)

  const handlePick = ({
    color,
    skin,
    expression: mood,
  }: Pick<typeof DEFAULTS, 'color' | 'skin' | 'expression'>) => {
    set('color', color)
    set('skin', skin)
    set('expression', mood)
    set('eyeColor', 'auto')
  }

  return (
    <DemoPage
      eyebrow="ui / buddy-avatar"
      title="Buddy Avatar"
      description="Only the head of the mushroom buddy, seen from the front, as a profile picture. Seventeen expressions, 37 colours for the hat, and 18 skin colours on top of those for the head. It stands still until you let it follow the mouse or move with its mood, or watch it being drawn in lines."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoAction onClick={() => setDrawings((count) => count + 1)}>Draw him</DemoAction>
          <DemoControlGroup
            title="Look"
            options={LOOKS}
            value={values.look}
            onChange={(next) => set('look', next)}
          />
          <DemoControlGroup
            title="Motion"
            options={AVATAR_MOTIONS}
            value={values.motion}
            onChange={(next) => set('motion', next)}
          />
          <DemoControlGroup
            title="Expression"
            options={BUDDY_EXPRESSIONS}
            value={expression}
            onChange={(next) => set('expression', next)}
          />
          <DemoSwatches
            label="Hat and mouth"
            colors={BUDDY_COLORS}
            value={values.color}
            onChange={(next) => set('color', next)}
          />
          <DemoSwatches
            label="Skin"
            colors={BUDDY_SKINS}
            separatorBefore="ink"
            value={values.skin}
            onChange={(next) => set('skin', next)}
          />
          <DemoControlGroup
            title="Eyes"
            options={BUDDY_EYE_COLORS}
            value={values.eyeColor}
            onChange={(next) => set('eyeColor', next)}
          />
          <DemoControlGroup
            title="Shape"
            options={SHAPES}
            value={values.shape}
            onChange={(next) => set('shape', next)}
          />
          <DemoSwitch
            label="Background"
            checked={values.background}
            onCheckedChange={(next) => set('background', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/buddy-avatar/', 'src/components/ui/mushroom-buddy/'],
        usage: toUsageSnippet({
          component: 'BuddyAvatar',
          from: '@/components/ui/buddy-avatar',
          props: values,
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col gap-10 py-4">
        <div className="flex flex-wrap items-end justify-center gap-6">
          <BuddyAvatar {...values} draw={drawings} className="size-56" />
          {SIZES.toReversed().map((size) => (
            <BuddyAvatar key={size} {...values} draw={drawings} size={size} label="" />
          ))}
        </div>

        <BuddyPresetPicker look={values} onPick={handlePick} />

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
              className="flex flex-col items-center gap-2 rounded-xl py-3 text-xs text-muted-foreground outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-pressed:text-foreground"
            >
              <BuddyAvatar {...look} expression={name} size="lg" label="" />
              {name}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Hat colour" className="flex flex-wrap justify-center gap-2">
          {COLORS.map((name) => (
            <button
              key={name}
              type="button"
              title={name}
              aria-label={name}
              aria-pressed={name === values.color}
              onClick={() => set('color', name)}
              className="flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
            >
              <BuddyAvatar
                expression={expression}
                color={name}
                skin={values.skin}
                eyeColor={values.eyeColor}
                label=""
              />
            </button>
          ))}
        </div>
      </div>
    </DemoPage>
  )
}
