import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { pickColors } from '@/lib/colors'

import { BLOCK_IDS, BLOCKS, SHARED_PROPS, type BlockId } from './text-dna.blocks'

const ACCENTS = pickColors(['royal', 'purple', 'pink', 'coral', 'tangerine', 'green', 'turquoise', 'sky'])
type Accent = keyof typeof ACCENTS

const VIEWS: readonly (BlockId | 'all')[] = ['all', ...BLOCK_IDS]
const nameOf = (view: BlockId | 'all') => (view === 'all' ? 'All' : BLOCKS[view].component)

const DEFAULTS = {
  view: 'all' as BlockId | 'all',
  // empty means: the example of the block itself
  text: '',
  option: '',
  accent: 'royal' as Accent,
  speed: 1,
  loop: true,
}

export function TextDnaPage() {
  const settings = useDemoSettings(DEFAULTS)
  const [run, setRun] = useState(0)
  const { view, accent, speed, loop } = settings.values
  const shared = { accent, speed, loop }

  const show = (next: BlockId | 'all') => {
    settings.set('view', next)
    settings.set('text', '')
    settings.set('option', '')
  }

  const id = view === 'all' ? 'block' : view
  const block = BLOCKS[id]
  const text = (view !== 'all' && settings.values.text) || block.text
  const option = (view !== 'all' && settings.values.option) || block.option.values[0]
  const usage = block.usage(text, option)
  const hasClock = id !== 'caret'

  return (
    <DemoPage
      eyebrow="ui / text-dna"
      title="Text DNA"
      description="Nine small blocks of moving text. Each stands alone, takes font, size and colour from the text around it, and is changed through its props."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup title="Block" options={VIEWS} value={view} onChange={show} format={nameOf} />
          {view !== 'all' && (
            <>
              <DemoTextField
                label="Text"
                value={settings.values.text}
                onValueChange={(next) => settings.set('text', next)}
                placeholder={block.text}
                maxLength={32}
              />
              <DemoControlGroup
                title={block.option.label}
                options={block.option.values}
                value={option}
                onChange={(next) => settings.set('option', next)}
              />
            </>
          )}
          <DemoSwatches label="Accent" colors={ACCENTS} value={accent} onChange={(next) => settings.set('accent', next)} />
          <DemoSlider label="Speed" value={speed} onValueChange={(next) => settings.set('speed', next)} min={0.25} max={2} step={0.25} unit="×" />
          <DemoSwitch label="Loop" checked={loop} onCheckedChange={(next) => settings.set('loop', next)} />
          <DemoAction onClick={() => setRun(run + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/text-dna/', 'src/hooks/use-playhead.ts', 'src/lib/film.ts', 'src/lib/colors.ts'],
        usage: toUsageSnippet({
          component: block.component,
          from: '@/components/ui/text-dna',
          props: { ...usage.props, accent, ...(hasClock && { speed, loop }) },
          defaults: { speed: 1, loop: false },
          children: usage.children,
        }),
        props: [...block.props, ...SHARED_PROPS.filter(({ name }) => hasClock || name === 'accent' || name === '...props')],
      }}
    >
      {view === 'all' ? (
        <ul className="grid w-full grid-cols-1 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {BLOCK_IDS.map((each) => {
            const { component, note, text, option, render } = BLOCKS[each]
            return (
              <li key={each} className="flex min-w-0 flex-col bg-card">
                <div className="grid h-44 place-items-center overflow-hidden px-4 text-2xl font-medium">
                  <div key={run} className="max-w-full text-center">{render(text, option.values[0], shared)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => show(each)}
                  className="border-t px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-muted [@media(hover:hover)]:hover:bg-muted/60"
                >
                  <span className="block text-sm font-medium">{component}</span>
                  <span className="block text-xs text-muted-foreground">{note}</span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <div key={`${view} ${text} ${option} ${loop} ${run}`} className="grid min-h-72 w-full place-items-center overflow-hidden text-4xl font-medium sm:text-5xl">
          <div className="max-w-full text-center">{block.render(text, option, shared)}</div>
        </div>
      )}
    </DemoPage>
  )
}
