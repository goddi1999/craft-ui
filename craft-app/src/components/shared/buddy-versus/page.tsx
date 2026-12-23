import { useRef, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  BuddyVersus,
  VERSUS_LABELS,
  VERSUS_VARIANTS,
  type BuddyVersusActions,
  type VersusLabels,
  type VersusLevels,
  type VersusPlayer,
  type VersusVariant,
} from '@/components/ui/buddy-versus'
import { CHARGE_ORIENTATIONS, type ChargeOrientation } from '@/components/ui/charge-card'

import { DemoNavigation } from './DemoNavigation'
import { OutsideButtons } from './OutsideButtons'

const MATCHES = {
  'Mia vs Ben': [
    { id: 'mia', name: 'Mia', color: 'pink', skin: 'almond' },
    { id: 'ben', name: 'Ben', color: 'amber', skin: 'ink' },
  ],
  'Zoe vs Kofi': [
    { id: 'zoe', name: 'Zoe', color: 'blue', skin: 'blush' },
    { id: 'kofi', name: 'Kofi', color: 'green', skin: 'cocoa' },
  ],
  'Ada vs Lio': [
    { id: 'ada', name: 'Ada', color: 'purple', skin: 'honey' },
    { id: 'lio', name: 'Lio', color: 'red', skin: 'cream' },
  ],
} satisfies Record<string, readonly [VersusPlayer, VersusPlayer]>

type Match = keyof typeof MATCHES
const MATCH_NAMES = Object.keys(MATCHES) as Match[]

const POINTS = [-50, -20, -10, 10, 20, 50] as const
type Points = (typeof POINTS)[number]

const DEFAULTS = {
  match: 'Mia vs Ben' as Match,
  points: -10 as Points,
  variant: 'card' as VersusVariant,
  labels: 'all' as VersusLabels,
  orientation: 'horizontal' as ChargeOrientation,
  interactive: true,
}

const START: VersusLevels = [100, 100]

const VARIANT_NAMES: Record<VersusVariant, string> = {
  card: 'Card',
  compact: 'Compact',
  bar: 'Navigation bar',
}
const LABEL_NAMES: Record<VersusLabels, string> = {
  all: 'Name and level',
  level: 'Level',
  none: 'None',
}

const signed = (points: number) => `${points < 0 ? '−' : '+'}${Math.abs(points)} %`

const PROPS: DemoPropDoc[] = [
  {
    name: 'players',
    type: '[VersusPlayer, VersusPlayer]',
    description:
      'Left and right: id, name, color (hat and light of the card) and skin of the head.',
  },
  {
    name: 'points',
    type: 'number',
    default: '-10',
    description: 'Percent a click is worth: minus is a hit, plus a gain.',
  },
  {
    name: 'actionsRef',
    type: 'Ref<BuddyVersusActions>',
    description:
      'Plays the animation from outside: change(playerId, points) and rematch(). Calls in one handler add up.',
  },
  {
    name: 'levels',
    type: '[number, number]',
    description: 'The levels, when you keep them yourself. Every change plays its animation.',
  },
  {
    name: 'defaultLevels',
    type: '[number, number]',
    default: '[100, 100]',
    description: 'The levels at the start and after a rematch.',
  },
  {
    name: 'onLevelsChange',
    type: '(levels) => void',
    description: 'After a click, an action or a rematch, with the new levels.',
  },
  {
    name: 'interactive',
    type: 'boolean',
    default: 'true',
    description: 'Off, a click on a buddy does nothing: only levels or actionsRef play.',
  },
  {
    name: 'variant',
    type: "'card' | 'compact' | 'bar'",
    default: "'card'",
    description:
      'Two charge cards, two small cards for a sidebar or a list, or one line for a navigation bar.',
  },
  {
    name: 'labels',
    type: "'all' | 'level' | 'none'",
    default: "'all'",
    description:
      'What stands next to a head in compact and bar: name and level, only the level, or nothing.',
  },
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description:
      'Whether the batteries of card lie down or stand up, and whether the cards of compact sit side by side or one above the other.',
  },
  {
    name: 'hint',
    type: 'ReactNode',
    description: 'The line under the cards, in card only. Left out, it says what a click does.',
  },
  { name: 'onWin', type: '(winner) => void', description: 'When the other one is at 0 %.' },
]

export function BuddyVersusPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { match, points, variant, labels, orientation, interactive } = settings.values
  // kept here, so the score stays the same from one variant to the next
  const [levels, setLevels] = useState(START)
  const versus = useRef<BuddyVersusActions>(null)
  const handleOutsideChange = (playerId: string, change: number) =>
    versus.current?.change(playerId, change)

  const usage = toUsageSnippet({
    component: 'BuddyVersus',
    from: '@/components/ui/buddy-versus',
    props: {
      players: { expression: 'players' },
      actionsRef: { expression: 'versus' },
      points,
      variant,
      labels,
      orientation,
      interactive,
    },
    defaults: DEFAULTS,
  })

  const versusElement = (
    <BuddyVersus
      key={match}
      actionsRef={versus}
      players={MATCHES[match]}
      points={points}
      levels={levels}
      onLevelsChange={setLevels}
      variant={variant}
      labels={labels}
      orientation={orientation}
      interactive={interactive}
    />
  )

  return (
    <DemoPage
      eyebrow="ui / buddy-versus"
      title="Buddy Versus"
      description="Two buddies against each other, each with a battery in its own colour: on big cards, on small ones, or in one line for a navigation bar. Points are lost or won by a click, or from outside by a button, a timer or an answer. The one that loses is knocked back while the other lunges; the one that gains hops while the other flinches. The faces know the score, and at 0 % one jumps for joy and the other tips over in tears."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Match"
            options={MATCH_NAMES}
            value={match}
            onChange={(next) => {
              settings.set('match', next)
              setLevels(START)
            }}
          />
          <DemoControlGroup
            title="Variant"
            options={VERSUS_VARIANTS}
            value={variant}
            onChange={(next) => settings.set('variant', next)}
            format={(option) => VARIANT_NAMES[option]}
          />
          {variant === 'card' ? null : (
            <DemoControlGroup
              title="Labels"
              options={VERSUS_LABELS}
              value={labels}
              onChange={(next) => settings.set('labels', next)}
              format={(option) => LABEL_NAMES[option]}
            />
          )}
          {variant === 'bar' ? null : (
            <DemoControlGroup
              title="Orientation"
              options={CHARGE_ORIENTATIONS}
              value={orientation}
              onChange={(next) => settings.set('orientation', next)}
            />
          )}
          <DemoControlGroup
            title="Points per click"
            options={POINTS}
            value={points}
            onChange={(next) => settings.set('points', next)}
            format={signed}
          />
          <OutsideButtons
            players={MATCHES[match]}
            amount={Math.abs(points)}
            format={signed}
            onChange={handleOutsideChange}
          />
          <DemoSwitch
            label="Click on a buddy"
            checked={interactive}
            onCheckedChange={(next) => settings.set('interactive', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/buddy-versus/'], usage, props: PROPS }}
    >
      {variant === 'bar' ? <DemoNavigation>{versusElement}</DemoNavigation> : versusElement}
    </DemoPage>
  )
}
