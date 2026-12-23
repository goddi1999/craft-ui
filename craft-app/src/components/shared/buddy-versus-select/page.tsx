import { useState } from 'react'

import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuddyVersus } from '@/components/ui/buddy-versus'
import { BuddyVersusSelect, type SelectTeam } from '@/components/ui/buddy-versus-select'
import { Button } from '@/components/ui/button'

import { DEMO_ROSTER } from './select-roster.data'

const PARTNERS = [0, 1, 2] as const
const AFTER = ['match', 'stay'] as const
type After = (typeof AFTER)[number]

const AFTER_NAMES: Record<After, string> = { match: 'Start the match', stay: 'Stay on the VS' }

const DEFAULTS = {
  maxPartners: 2 as (typeof PARTNERS)[number],
  after: 'match' as After,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'roster',
    type: 'SelectFighter[]',
    description:
      'Everybody who can be chosen: id, name, color (hat, and the colour of the VS), skin, expression and stats. A rating left out of stats shows "?".',
  },
  {
    name: 'defaultPicks',
    type: '[string[], string[]]',
    description: 'Who is chosen at the start, by id: the character first, then the partners.',
  },
  {
    name: 'maxPartners',
    type: 'number',
    default: '2',
    description: 'How many partners a player may add. They show as heads; 0 leaves them out.',
  },
  {
    name: 'poses',
    type: 'BuddyWalk[]',
    default: 'SELECT_POSES',
    description: 'The poses a player can give the character. It starts in the first.',
  },
  {
    name: 'playerLabels',
    type: '[string, string]',
    default: "['Player 1', 'Player 2']",
    description: 'What the two players are called.',
  },
  {
    name: 'autoFocus',
    type: 'boolean',
    default: 'false',
    description: 'Puts the focus on the roster at once, so the arrow keys work without a click.',
  },
  {
    name: 'onPicksChange',
    type: '(picks) => void',
    description: 'Called with the ids of both players after every choice.',
  },
  {
    name: 'onStart',
    type: '(teams) => void',
    description:
      'Called once the VS has landed, with both teams: fighter, partners and pose. The fighter is a VersusPlayer, so it goes straight into BuddyVersus.',
  },
]

export function BuddyVersusSelectPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { maxPartners, after } = settings.values
  const [teams, setTeams] = useState<readonly [SelectTeam, SelectTeam] | null>(null)

  const usage = toUsageSnippet({
    component: 'BuddyVersusSelect',
    from: '@/components/ui/buddy-versus-select',
    props: {
      roster: { expression: 'roster' },
      maxPartners,
      onStart: { expression: 'setTeams' },
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / buddy-versus-select"
      title="Buddy Versus Select"
      description="The screen before a match. Each player chooses a character, which stands in its panel in 3D in a pose of their choice, and may add partners as small heads. Play time, competence and level show as bars, or as a question mark when they are not known. The VS takes the colours of the two hats and lands when the match begins. Arrow keys move, Enter chooses or gives back."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Partners"
            options={PARTNERS}
            value={maxPartners}
            onChange={(next) => settings.set('maxPartners', next)}
          />
          <DemoControlGroup
            title="After the VS"
            options={AFTER}
            value={after}
            onChange={(next) => {
              settings.set('after', next)
              setTeams(null)
            }}
            format={(option) => AFTER_NAMES[option]}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/buddy-versus-select/'], usage, props: PROPS }}
    >
      {teams && after === 'match' ? (
        <div className="flex w-full flex-col items-center gap-6">
          <BuddyVersus players={[teams[0].fighter, teams[1].fighter]} />
          <Button variant="outline" onClick={() => setTeams(null)}>
            Choose again
          </Button>
        </div>
      ) : (
        <BuddyVersusSelect
          key={maxPartners}
          roster={DEMO_ROSTER}
          maxPartners={maxPartners}
          autoFocus
          onStart={setTeams}
        />
      )}
    </DemoPage>
  )
}
