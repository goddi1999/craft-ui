import { DemoControlGroup, DemoSettings, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuddyVersus, type VersusPlayer } from '@/components/ui/buddy-versus'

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

const DEFAULTS = { match: 'Mia vs Ben' as Match, damage: 10 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'players',
    type: '[VersusPlayer, VersusPlayer]',
    description:
      'Left and right: id, name, color (hat and light of the card) and skin of the head.',
  },
  { name: 'damage', type: 'number', default: '10', description: 'Percent a hit costs.' },
  {
    name: 'onHit',
    type: '(victim, level) => void',
    description: 'After every hit, with the level that is left.',
  },
  { name: 'onWin', type: '(winner) => void', description: 'When the other one is at 0 %.' },
]

export function BuddyVersusPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { match, damage } = settings.values
  const usage = toUsageSnippet({
    component: 'BuddyVersus',
    from: '@/components/ui/buddy-versus',
    props: { players: '{players}', damage },
    defaults: { damage: DEFAULTS.damage },
  })

  return (
    <DemoPage
      eyebrow="ui / buddy-versus"
      title="Buddy Versus"
      description="Two buddies against each other, each on a charge card in its own colour. Both start at 100 %, and a click on one costs it 10 %. The one that is hit is knocked back and shocked while the other lunges and enjoys it; between hits the faces know the score, and at 0 % one jumps for joy and the other tips over in tears."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Match"
            options={MATCH_NAMES}
            value={match}
            onChange={(next) => settings.set('match', next)}
          />
          <DemoControlGroup
            title="Damage"
            options={[10, 20, 50] as const}
            value={damage as 10 | 20 | 50}
            onChange={(next) => settings.set('damage', next)}
            format={(next) => `${next} %`}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/buddy-versus/'], usage, props: PROPS }}
    >
      <BuddyVersus key={match} players={MATCHES[match]} damage={damage} />
    </DemoPage>
  )
}
