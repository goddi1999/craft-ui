import {
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuddyCard, CARD_ACCENTS, type CardAccent } from '@/components/ui/buddy-card'
import {
  BUDDY_COLORS,
  BUDDY_EXPRESSIONS,
  BUDDY_EYE_COLORS,
  BUDDY_SKINS,
  type BuddyExpression,
  type BuddyEyeColor,
  type BuddySkin,
} from '@/components/ui/mushroom-buddy'

const ACCENTS = Object.keys(CARD_ACCENTS) as CardAccent[]
const SWATCHES = Object.fromEntries(
  ACCENTS.map((accent) => [accent, BUDDY_COLORS[accent]]),
) as Record<CardAccent, string>

const DEFAULTS = {
  accent: 'red' as CardAccent,
  expression: 'happy' as BuddyExpression,
  skin: 'ink' as BuddySkin,
  eyeColor: 'auto' as BuddyEyeColor,
}

const PROPS: DemoPropDoc[] = [
  { name: 'title', type: 'string', description: 'The big name on the coloured part.' },
  {
    name: 'accent, defaultAccent',
    type: ACCENTS.map((name) => `'${name}'`).join(' | '),
    default: "'red'",
    description: 'Colours the card, the hat and the bill. Use `accent` to control it yourself.',
  },
  {
    name: 'onAccentChange',
    type: '(accent: CardAccent) => void',
    description: 'Called when somebody picks another colour on the card.',
  },
  {
    name: 'accents',
    type: 'CardAccent[]',
    default: 'all nine',
    description: 'The colours to choose from. An empty list hides the choice.',
  },
  { name: 'heading, subtitle', type: 'string', description: 'Text above and below the title.' },
  {
    name: 'details, detailsLabel',
    type: 'ReactNode, string',
    description: 'Text that opens under the subtitle, and the button that opens it.',
  },
  { name: 'onBack', type: '() => void', description: 'Shows a back button at the top.' },
  {
    name: 'expression, skin, eyeColor',
    type: 'BuddyExpression, BuddySkin, BuddyEyeColor',
    default: "'happy', 'ink', 'auto'",
    description: 'Mood, skin and eye colour of the buddy.',
  },
]

export function BuddyCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings

  return (
    <DemoPage
      eyebrow="ui / buddy-card"
      title="Buddy Card"
      description="A tall card with a 3D buddy in a knitted wool hat stepping out of its coloured part. Pick an accent and the card, the hat and the bill change together while he jumps for joy."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Accent"
            colors={SWATCHES}
            value={values.accent}
            onChange={(next) => set('accent', next)}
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
            title="Expression"
            options={BUDDY_EXPRESSIONS}
            value={values.expression}
            onChange={(next) => set('expression', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/buddy-card/', 'src/components/ui/mushroom-buddy/'],
        usage: toUsageSnippet({
          component: 'BuddyCard',
          from: '@/components/ui/buddy-card',
          props: { title: 'wool buddy', subtitle: 'knitted by hand', ...values },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full justify-center bg-[#aeacb9] px-4 py-10 dark:bg-[#3a3942]">
        <BuddyCard
          {...values}
          onAccentChange={(next) => set('accent', next)}
          onBack={() => window.history.back()}
          heading="buddies"
          title="wool buddy"
          subtitle="knitted by hand"
          details="His hat is thick ribbed wool with a folded cuff. It sits loosely, so it swings along when he moves his head."
        />
      </div>
    </DemoPage>
  )
}
