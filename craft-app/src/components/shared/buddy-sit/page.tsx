import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuddySit, SIT_KEY_FRAMES, SIT_KEY_NAMES } from '@/components/ui/buddy-sit'
import { BUDDY_PRESETS, type BuddyPreset } from '@/components/ui/mushroom-buddy'
import { STOOL_WOODS, type StoolWood } from '@/components/ui/wooden-stool'

const WOODS = Object.keys(STOOL_WOODS) as StoolWood[]
const BUDDIES = [
  'classic',
  'bubblegum',
  'mochi',
  'bluebell',
  'snowcap',
  'maple',
] as const satisfies readonly BuddyPreset[]
const PACES = [1, 0.5, 0.25] as const
const POSES = ['play', ...SIT_KEY_FRAMES] as const
type Pose = (typeof POSES)[number]
const titled = (name: string) => name[0].toUpperCase() + name.slice(1)

const DEFAULTS = {
  seated: true,
  pose: 'play' as Pose,
  pace: 1 as (typeof PACES)[number],
  buddy: 'classic' as (typeof BUDDIES)[number],
  wood: 'honey' as StoolWood,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'seated',
    type: 'boolean',
    default: 'true',
    description:
      'On the stool, or standing in front of it. A change plays the way there; the first time it shows how it sits down.',
  },
  {
    name: 'onSettled',
    type: '(seated: boolean) => void',
    description: 'Called when it has sat down or stood up and come to rest.',
  },
  {
    name: 'frame',
    type: 'number',
    description:
      'Holds the sitting down at one frame of the pose sheet, 1 to 44 at 24 a second. 1, 9, 15, 20, 24, 26, 32 and 44 are its eight drawings.',
  },
  {
    name: 'pace',
    type: 'number',
    default: '1',
    description: 'How fast it plays: 0.25 to study it.',
  },
  {
    name: 'color',
    type: 'BuddyColor',
    default: "'amber'",
    description: 'Colour of the hat and the bill.',
  },
  {
    name: 'skin',
    type: 'BuddySkin',
    default: "'ink'",
    description: 'Colour of the head and the body.',
  },
  {
    name: 'expression',
    type: 'BuddyExpression',
    default: "'happy'",
    description: 'The face it keeps all the way.',
  },
  { name: 'wood', type: 'StoolWood', default: "'honey'", description: 'The wood of the stool.' },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description:
      'Off, it is on the stool or in front of it at once and holds still. Reduced motion does the same.',
  },
]

export function BuddySitPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { seated, pose, pace, buddy, wood } = settings.values
  const [again, setAgain] = useState(false)
  const { color, skin } = BUDDY_PRESETS[buddy]
  const frame = pose === 'play' ? undefined : pose

  const handleReplay = () => {
    settings.set('pose', 'play')
    if (!seated) return settings.set('seated', true)
    // gets off first, and sits down again once it stands
    setAgain(true)
    settings.set('seated', false)
  }
  const handleSettled = (now: boolean) => {
    if (now || !again) return
    setAgain(false)
    settings.set('seated', true)
  }

  const usage = toUsageSnippet({
    component: 'BuddySit',
    from: '@/components/ui/buddy-sit',
    props: { seated, frame, pace, color, skin, wood },
    defaults: { seated: true, pace: 1, color: 'amber', skin: 'ink', wood: 'honey' },
  })

  return (
    <DemoPage
      eyebrow="ui / buddy-sit"
      title="Buddy Sit"
      description="The mushroom buddy sits down on the wooden stool, after an animator’s sheet of eight poses at 24 pictures a second. It has no knees and the seat is above its bottom, so it winds up, hops backwards and lands: the jump is a real throw, the landing has no brake, and then the soft body sinks in, rocks back and comes to rest, with the head, the arms and the hat each a little late. Play it slowly, or step through the eight poses."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Seated"
            checked={seated}
            onCheckedChange={(next) => {
              settings.set('pose', 'play')
              settings.set('seated', next)
            }}
          />
          <DemoControlGroup
            title="Pose"
            options={POSES}
            value={pose}
            onChange={(next) => settings.set('pose', next)}
            format={(option) =>
              option === 'play' ? 'Play' : `${option} · ${SIT_KEY_NAMES[option]}`
            }
          />
          <DemoControlGroup
            title="Speed"
            options={PACES}
            value={pace}
            onChange={(next) => settings.set('pace', next)}
            format={(option) => `${option}×`}
          />
          <DemoControlGroup
            title="Buddy"
            options={BUDDIES}
            value={buddy}
            onChange={(next) => settings.set('buddy', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Wood"
            options={WOODS}
            value={wood}
            onChange={(next) => settings.set('wood', next)}
            format={titled}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/buddy-sit/'], usage, props: PROPS }}
    >
      <div className="flex w-full max-w-xl flex-col items-center gap-4">
        <BuddySit
          seated={seated}
          onSettled={handleSettled}
          frame={frame}
          pace={pace}
          color={color}
          skin={skin}
          wood={wood}
          className="rounded-3xl"
        />
        <button
          type="button"
          onClick={handleReplay}
          className="h-9 rounded-full bg-foreground px-4 text-sm font-medium text-background outline-none transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Sit down again
        </button>
      </div>
    </DemoPage>
  )
}
