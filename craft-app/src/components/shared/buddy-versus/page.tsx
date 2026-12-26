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
  VERSUS_BOARDS,
  VERSUS_LABELS,
  VERSUS_METERS,
  VERSUS_VARIANTS,
  type BuddyVersusActions,
  type VersusLabels,
  type VersusLevels,
  type VersusMeterKind,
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

const DURATIONS = [0, 30, 60, 90] as const
type Duration = (typeof DURATIONS)[number]

const ROUNDS = [1, 3, 5] as const
type Rounds = (typeof ROUNDS)[number]

const POINTS = [-50, -20, -10, 10, 20, 50] as const
type Points = (typeof POINTS)[number]

const DEFAULTS = {
  match: 'Mia vs Ben' as Match,
  points: -10 as Points,
  variant: 'card' as VersusVariant,
  meter: 'battery' as VersusMeterKind,
  labels: 'all' as VersusLabels,
  orientation: 'horizontal' as ChargeOrientation,
  interactive: true,
  rounds: 1 as Rounds,
  duration: 60 as Duration,
  clock: true,
  badge: true,
}

const START: VersusLevels = [100, 100]

const VARIANT_NAMES: Record<VersusVariant, string> = {
  card: 'Two cards',
  single: 'One card',
  compact: 'Compact',
  bar: 'Navigation bar',
  scorebug: 'Scorebug',
  scoreboard: 'Scoreboard',
  scorecard: 'Scorecard',
}
const METER_NAMES: Record<VersusMeterKind, string> = { battery: 'Battery', liquid: 'Liquid' }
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
      'Plays the animation from outside: change(playerId, points), nextRound() and rematch(). Calls in one handler add up.',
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
    type: "'card' | 'single' | 'compact' | 'bar' | 'scorebug' | 'scoreboard' | 'scorecard'",
    default: "'card'",
    description:
      'Two charge cards, one card for both, two small cards for a sidebar or a list, one line for a navigation bar, or a scoreboard on one soft card: stacked for a corner, one wide line, or two big numbers.',
  },
  {
    name: 'rounds',
    type: 'number',
    default: '1',
    description:
      'Best of this many rounds: 3 needs two wins. Each player shows a dot per win it needs, in every variant.',
  },
  {
    name: 'duration',
    type: 'number',
    description:
      'Seconds a round lasts. The clock starts with the first point and shows in the tab of the scoreboards; at 0 the one that is ahead wins, in every variant.',
  },
  {
    name: 'clock',
    type: 'boolean',
    default: 'true',
    description:
      'The tab of the scoreboards with the round and the time. Off, duration still counts, but unseen.',
  },
  {
    name: 'badge',
    type: 'boolean',
    default: 'true',
    description:
      '"VS" between the players, in every variant but card. Off, the button for the next round floats over the middle.',
  },
  {
    name: 'meter',
    type: "'battery' | 'liquid'",
    default: "'battery'",
    description:
      'The block of light, or liquid that pours to the new level and sways. In every variant.',
  },
  {
    name: 'labels',
    type: "'all' | 'level' | 'none'",
    default: "'all'",
    description:
      'What stands next to a head, in every variant but card: name and level, only the level, or nothing.',
  },
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description:
      'Whether the batteries of card lie down or stand up, and whether the players of single and compact sit side by side or one above the other.',
  },
  {
    name: 'hint',
    type: 'ReactNode',
    description: 'The line under the cards, in card only. Left out, it says what a click does.',
  },
  {
    name: 'onWin',
    type: '(winner) => void',
    description: 'When the match is won, after the last round.',
  },
]

export function BuddyVersusPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { match, points, variant, meter, labels, orientation, interactive, rounds, clock, badge } =
    settings.values
  const board = (VERSUS_BOARDS as readonly string[]).includes(variant)
  // the other variants have no place for a clock, so they play without one
  const duration = board && settings.values.duration > 0 ? settings.values.duration : undefined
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
      meter,
      labels,
      orientation,
      interactive,
      rounds,
      duration,
      clock,
      badge,
    },
    // a match has no duration of its own, so the one of the demo is written out
    defaults: { ...DEFAULTS, duration: undefined },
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
      meter={meter}
      labels={labels}
      orientation={orientation}
      interactive={interactive}
      rounds={rounds}
      duration={duration}
      clock={clock}
      badge={badge}
    />
  )

  return (
    <DemoPage
      eyebrow="ui / buddy-versus"
      title="Buddy Versus"
      description="Two buddies against each other, each with a battery or a glass of liquid in its own colour: on big cards, together on one, on small ones, in one line for a navigation bar, or on a scoreboard with a clock. Points are lost or won by a click, or from outside by a button, a timer or an answer. The one that loses is knocked back while the other lunges; the one that gains hops while the other flinches. The faces know the score, and at 0 %, or when the time is up, one jumps for joy and the other tips over in tears. A match can take several rounds."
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
          <DemoControlGroup
            title="Meter"
            options={VERSUS_METERS}
            value={meter}
            onChange={(next) => settings.set('meter', next)}
            format={(option) => METER_NAMES[option]}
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
          <DemoControlGroup
            title="Rounds"
            options={ROUNDS}
            value={rounds}
            onChange={(next) => settings.set('rounds', next)}
            format={(option) => (option === 1 ? 'One' : `Best of ${option}`)}
          />
          {board ? (
            <>
              <DemoControlGroup
                title="Time per round"
                options={DURATIONS}
                value={settings.values.duration}
                onChange={(next) => settings.set('duration', next)}
                format={(option) => (option === 0 ? 'No limit' : `${option} s`)}
              />
              <DemoSwitch
                label="Clock"
                checked={clock}
                onCheckedChange={(next) => settings.set('clock', next)}
              />
            </>
          ) : null}
          {variant === 'card' ? null : (
            <DemoSwitch
              label="VS badge"
              checked={badge}
              onCheckedChange={(next) => settings.set('badge', next)}
            />
          )}
          {variant === 'bar' || board ? null : (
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
