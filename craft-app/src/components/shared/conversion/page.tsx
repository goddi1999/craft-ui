import { useEffect, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  CurrencyConversion,
  LanguageConversion,
  UnitConversion,
  UNITS,
  type Amount,
  type Pair,
  type UnitKind,
} from '@/components/ui/conversion'

import { CURRENCIES, LANGUAGES, PHRASES, RATES, toHistory } from './conversion.data'

/** How long the made-up translator takes. */
const PENDING_MS = 700

const KINDS = ['Language', 'Currency', ...(Object.keys(UNITS) as UnitKind[])] as const
type Kind = (typeof KINDS)[number]

const DEFAULTS = {
  kind: 'Language' as Kind,
  reading: true,
  pair: { from: 'en', to: 'ja' } as Pair,
  money: { value: 50, from: 'EUR', to: 'USD' } as Amount,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'from, to',
    type: 'string',
    description: 'The ids of the two languages, currencies or units.',
  },
  {
    name: 'source, translation',
    type: 'Phrase',
    description: 'LanguageConversion: { text, reading? } on either side.',
  },
  {
    name: 'onPairChange',
    type: '({ from, to }) => void',
    description: 'LanguageConversion: a language was chosen, or the two traded places.',
  },
  {
    name: 'pending',
    type: 'boolean',
    default: 'false',
    description: 'LanguageConversion: the translation is on its way.',
  },
  {
    name: 'value, onAmountChange',
    type: 'number, ({ value, from, to }) => void',
    description: 'UnitConversion and CurrencyConversion: the amount on the first side.',
  },
  {
    name: 'kind',
    type: 'UnitKind',
    description: 'UnitConversion: Length, Area, Volume, Mass, Temperature and seven more.',
  },
  {
    name: 'rates, history',
    type: 'Record<string, number>, Record<string, RatePoint[]>',
    description: 'CurrencyConversion: the rates by currency, and a chart of them if given.',
  },
]

const USAGE = toUsageSnippet({
  component: 'UnitConversion',
  from: '@/components/ui/conversion',
  props: {
    kind: 'Length',
    value: { expression: 'amount.value' },
    from: { expression: 'amount.from' },
    to: { expression: 'amount.to' },
    onAmountChange: { expression: 'setAmount' },
  },
})

export function ConversionPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { kind, reading, pair, money } = settings.values

  return (
    <DemoPage
      eyebrow="ui / conversion"
      title="Conversion"
      description="A translation, a price or a measure as an answer in a chat. The pill grows into a search field, the two halves trade places, and the sum behind the result is always there."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Kind"
            options={KINDS}
            value={kind}
            onChange={(next) => settings.set('kind', next)}
          />
          {kind === 'Language' && (
            <DemoSwitch
              label="Pronunciation"
              checked={reading}
              onCheckedChange={(next) => settings.set('reading', next)}
            />
          )}
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/conversion/'], usage: USAGE, props: PROPS }}
    >
      <div className="mx-auto w-full max-w-120 py-4">
        {kind === 'Language' && (
          <Translator
            pair={pair}
            onPairChange={(next) => settings.set('pair', next)}
            reading={reading}
          />
        )}
        {kind === 'Currency' && (
          <CurrencyConversion
            {...money}
            currencies={CURRENCIES}
            rates={RATES}
            history={toHistory(RATES[money.to] / RATES[money.from])}
            onAmountChange={(next) => settings.set('money', next)}
            asOf="Sample rates, not for real money"
          />
        )}
        {kind !== 'Language' && kind !== 'Currency' && <Measure key={kind} kind={kind} />}
      </div>
    </DemoPage>
  )
}

type TranslatorProps = { pair: Pair; onPairChange: (pair: Pair) => void; reading: boolean }

/** Looks the phrase up in a table, after the wait a real translator would need. */
function Translator({ pair, onPairChange, reading }: TranslatorProps) {
  const [answer, setAnswer] = useState(pair.to)
  const swapped = answer === pair.from
  const pending = answer !== pair.to && !swapped

  useEffect(() => {
    const timer = window.setTimeout(() => setAnswer(pair.to), PENDING_MS)
    return () => window.clearTimeout(timer)
  }, [pair.to])

  return (
    <LanguageConversion
      {...pair}
      languages={LANGUAGES}
      source={PHRASES[pair.from]}
      translation={PHRASES[pending ? answer : pair.to]}
      onPairChange={onPairChange}
      pending={pending}
      showReading={reading}
    />
  )
}

function Measure({ kind }: { kind: UnitKind }) {
  const [amount, setAmount] = useState<Amount>({
    value: 30,
    from: UNITS[kind][0].id,
    to: UNITS[kind][1].id,
  })
  return <UnitConversion kind={kind} {...amount} onAmountChange={setAmount} />
}
