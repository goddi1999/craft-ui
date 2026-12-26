import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  LIP_SYNC_ANGLES,
  LIP_SYNC_BUBBLE_CONTENTS,
  LIP_SYNC_BUBBLE_SIZES,
  LIP_SYNC_BUBBLES,
  LIP_SYNC_PARTS,
  LipSyncEditor,
  type LipSyncAngle,
  type LipSyncBubbleContent,
  type LipSyncBubbleKind,
  type LipSyncBubbleSize,
  type LipSyncPart,
} from '@/components/ui/buddy-lip-sync'
import {
  BUDDY_COLORS,
  BUDDY_SKINS,
  type BuddyColor,
  type BuddyExpression,
  type BuddySkin,
} from '@/components/ui/mushroom-buddy'
import type { SpeechBubbleTone } from '@/components/ui/speech-bubble'

const STAGES = {
  yellow: '#f6c92f',
  coral: '#f47560',
  sky: '#7cc4f5',
  mint: '#8fe0c0',
  lilac: '#c9b4f7',
  paper: '#f1efe9',
  night: '#17181c',
} as const
type Stage = keyof typeof STAGES

const EXPRESSIONS = [
  'excited',
  'happy',
  'smug',
  'angry',
  'pleading',
] as const satisfies readonly BuddyExpression[]
const ANGLE_NAMES: Record<LipSyncAngle, string> = {
  front: 'Front',
  'three-quarter': 'Three-quarter',
  side: 'Side',
}
const BUBBLE_NAMES: Record<LipSyncBubbleKind, string> = {
  none: 'None',
  words: 'Words',
  morph: 'Morphing',
}
/** Some of the bubble's tones, as the dots of the panel. */
const BUBBLE_COLORS = {
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  red: '#e8483f',
  green: '#3ecf8e',
  ink: '#0a0a0c',
} as const satisfies Partial<Record<SpeechBubbleTone, string>>
const BUBBLE_SIDES = ['auto', 'left', 'right'] as const
const BUBBLE_SIZES = Object.keys(LIP_SYNC_BUBBLE_SIZES) as LipSyncBubbleSize[]

const PART_NAMES: Record<LipSyncPart, string> = {
  hat: 'Hat',
  head: 'Head',
  eyes: 'Eyes',
  bill: 'Bill',
  mouth: 'Mouth',
}

const DEFAULTS = {
  angle: 'front' as LipSyncAngle,
  bubble: 'words' as LipSyncBubbleKind,
  bubbleSide: 'auto' as (typeof BUBBLE_SIDES)[number],
  bubbleTone: 'blue' as keyof typeof BUBBLE_COLORS,
  bubbleSize: 'md' as LipSyncBubbleSize,
  bubbleContent: 'line' as LipSyncBubbleContent,
  controls: true,
  apart: false,
  hat: true,
  head: true,
  eyes: true,
  bill: true,
  mouth: true,
  speed: 6.5,
  intensity: 1,
  expression: 'excited' as BuddyExpression,
  color: 'amber' as BuddyColor,
  skin: 'ink' as BuddySkin,
  stage: 'yellow' as Stage,
  animated: true,
  loop: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'text / defaultText / onTextChange',
    type: 'string',
    description:
      'LipSyncEditor: the words to say. Any text works; the mouths are read off the letters. Left out, it says a tongue twister.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '6.5',
    description: 'LipSyncEditor: sounds a second. 4 is calm speech, 7 fast rap.',
  },
  {
    name: 'loop / autoPlay',
    type: 'boolean',
    default: 'true / false',
    description: 'LipSyncEditor: starts again at the end; plays as soon as it is shown.',
  },
  {
    name: 'stageColor',
    type: 'string',
    default: "'#f6c92f'",
    description: 'LipSyncEditor: any CSS colour behind the head.',
  },
  {
    name: 'bubble',
    type: "'none' | 'words' | 'morph'",
    default: "'none'",
    description:
      'LipSyncEditor: a speech bubble with the line being said. words marks the current word; morph springs to the size of each new line. LipSyncBubble is the same bubble on its own.',
  },
  {
    name: 'bubbleSide',
    type: "'auto' | 'left' | 'right'",
    default: "'auto'",
    description:
      'LipSyncEditor: the side of the mouth the bubble hangs on. auto takes the side the face looks to.',
  },
  {
    name: 'bubbleTone',
    type: 'SpeechBubbleTone',
    default: "'blue'",
    description: 'LipSyncEditor: the background colour of the bubble; the text stays readable.',
  },
  {
    name: 'bubbleSize / bubbleContent',
    type: "'sm' | 'md' | 'lg' / 'line' | 'word'",
    default: "'md' / 'line'",
    description: 'LipSyncEditor: how big the text is, and whether it shows the line or one word.',
  },
  {
    name: 'controls',
    type: 'boolean',
    default: 'true',
    description:
      'LipSyncEditor: the words, timeline and sliders. Without them a press on the stage plays and pauses.',
  },
  {
    name: 'onMouthMove',
    type: '(spot: MouthSpot) => void',
    description: 'BuddyLipSync: where the mouth is in the picture, for things that follow it.',
  },
  {
    name: 'angle',
    type: "'front' | 'three-quarter' | 'side'",
    default: "'front'",
    description:
      'Both, and BuddyAvatar too: where the head is seen from. The editor reports a click on its three small heads with onAngleChange.',
  },
  {
    name: 'apart',
    type: 'boolean',
    default: 'false',
    description: 'Both: moves hat, eyes, bill and mouth away from the head.',
  },
  {
    name: 'parts',
    type: "('hat' | 'head' | 'eyes' | 'bill' | 'mouth')[]",
    default: 'all five',
    description: 'Both: the objects on show, so that each can be seen alone.',
  },
  {
    name: 'shapes',
    type: 'Partial<MouthValues>',
    description:
      'BuddyLipSync: the mouth slider by slider, 0 to 1: jaw, smileLeft, smileRight, frownLeft, frownRight, pucker, round, wide, upperLipUp, lowerLipDown, press, and leftRight from -1 to 1.',
  },
  {
    name: 'track',
    type: 'LipSyncTrack',
    description:
      'BuddyLipSync: words and a mouth for every sound, from textToTrack(text, { speed }) or your own timings.',
  },
  {
    name: 'time',
    type: 'number | MotionValue<number>',
    default: '0',
    description: 'BuddyLipSync: seconds into the track. A motion value does not render React.',
  },
  {
    name: 'intensity',
    type: 'number',
    default: '1',
    description: 'Both: how far the mouth goes. 0.5 mumbles, 1.3 shouts.',
  },
  {
    name: 'expression',
    type: 'BuddyExpression',
    default: "'excited'",
    description: 'Both: the eyes and the bearing of the head. The mouth is the track’s.',
  },
  {
    name: 'color / skin / eyeColor',
    type: 'BuddyColor / BuddySkin / BuddyEyeColor',
    default: "'amber' / 'ink' / 'auto'",
    description: 'Both: hat and bill, head, eyes, as on the mushroom buddy.',
  },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description:
      'Both: head, hat and eyes move with the mouth, and it breathes and blinks. Off for people who prefer reduced motion.',
  },
  {
    name: 'onFrame',
    type: '(values: MouthValues) => void',
    description: 'BuddyLipSync: after every picture, with the mouth on show.',
  },
]

export function BuddyLipSyncPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values } = settings
  const parts = LIP_SYNC_PARTS.filter((part) => values[part])

  const usage = toUsageSnippet({
    component: 'LipSyncEditor',
    from: '@/components/ui/buddy-lip-sync',
    props: {
      bubble: values.bubble,
      bubbleSide: values.bubbleSide,
      bubbleTone: values.bubbleTone,
      bubbleSize: values.bubbleSize,
      bubbleContent: values.bubbleContent,
      controls: values.controls,
      angle: values.angle,
      apart: values.apart,
      speed: values.speed,
      intensity: values.intensity,
      expression: values.expression,
      color: values.color,
      skin: values.skin,
      stageColor: STAGES[values.stage],
      animated: values.animated,
      loop: values.loop,
    },
    defaults: { ...DEFAULTS, bubble: 'none', stageColor: STAGES.yellow },
  })

  return (
    <DemoPage
      eyebrow="ui / buddy-lip-sync"
      title="Buddy Lip Sync"
      description="The mushroom buddy says any text you paste. Its one mouth is blended from twelve sliders, a new pose for every sound, while the head leans into the accents and the hat lags behind. Drag a slider to pose it by hand and keep the pose as a key, turn the head to three angles, or take it apart into hat, head, eyes, bill and mouth."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Angle"
            options={LIP_SYNC_ANGLES}
            value={values.angle}
            onChange={(next) => settings.set('angle', next)}
            format={(option) => ANGLE_NAMES[option]}
          />
          <DemoControlGroup
            title="Speech bubble"
            options={LIP_SYNC_BUBBLES}
            value={values.bubble}
            onChange={(next) => settings.set('bubble', next)}
            format={(option) => BUBBLE_NAMES[option]}
          />
          {values.bubble === 'none' ? null : (
            <>
              <DemoControlGroup
                title="Bubble side"
                options={BUBBLE_SIDES}
                value={values.bubbleSide}
                onChange={(next) => settings.set('bubbleSide', next)}
              />
              <DemoControlGroup
                title="Bubble size"
                options={BUBBLE_SIZES}
                value={values.bubbleSize}
                onChange={(next) => settings.set('bubbleSize', next)}
              />
              <DemoControlGroup
                title="Bubble text"
                options={LIP_SYNC_BUBBLE_CONTENTS}
                value={values.bubbleContent}
                onChange={(next) => settings.set('bubbleContent', next)}
              />
              <DemoSwatches
                label="Bubble colour"
                colors={BUBBLE_COLORS}
                value={values.bubbleTone}
                onChange={(next) => settings.set('bubbleTone', next)}
              />
            </>
          )}
          <DemoSwitch
            label="Studio controls"
            checked={values.controls}
            onCheckedChange={(next) => settings.set('controls', next)}
          />
          <DemoSwitch
            label="Take apart"
            checked={values.apart}
            onCheckedChange={(next) => settings.set('apart', next)}
          />
          {LIP_SYNC_PARTS.map((part) => (
            <DemoSwitch
              key={part}
              label={PART_NAMES[part]}
              checked={values[part]}
              onCheckedChange={(next) => settings.set(part, next)}
            />
          ))}
          <DemoSlider
            label="Speed"
            value={values.speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={3}
            max={11}
            step={0.5}
            unit=" sounds/s"
          />
          <DemoSlider
            label="Intensity"
            value={values.intensity}
            onValueChange={(next) => settings.set('intensity', next)}
            min={0.4}
            max={1.4}
            step={0.1}
          />
          <DemoControlGroup
            title="Eyes"
            options={EXPRESSIONS}
            value={values.expression}
            onChange={(next) => settings.set('expression', next)}
          />
          <DemoSwatches
            label="Stage"
            colors={STAGES}
            value={values.stage}
            onChange={(next) => settings.set('stage', next)}
          />
          <DemoSwatches
            label="Hat"
            colors={BUDDY_COLORS}
            value={values.color}
            onChange={(next) => settings.set('color', next)}
          />
          <DemoSwatches
            label="Head"
            colors={BUDDY_SKINS}
            separatorBefore="ink"
            value={values.skin}
            onChange={(next) => settings.set('skin', next)}
          />
          <DemoSwitch
            label="Head, hat and eyes react"
            checked={values.animated}
            onCheckedChange={(next) => settings.set('animated', next)}
          />
          <DemoSwitch
            label="Loop"
            checked={values.loop}
            onCheckedChange={(next) => settings.set('loop', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/buddy-lip-sync/'], usage, props: PROPS }}
    >
      <LipSyncEditor
        bubble={values.bubble}
        bubbleSide={values.bubbleSide}
        bubbleTone={values.bubbleTone}
        bubbleSize={values.bubbleSize}
        bubbleContent={values.bubbleContent}
        controls={values.controls}
        angle={values.angle}
        onAngleChange={(next) => settings.set('angle', next)}
        apart={values.apart}
        parts={parts}
        speed={values.speed}
        intensity={values.intensity}
        expression={values.expression}
        color={values.color}
        skin={values.skin}
        stageColor={STAGES[values.stage]}
        animated={values.animated}
        loop={values.loop}
      />
    </DemoPage>
  )
}
