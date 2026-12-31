import type { ReactNode } from 'react'

import type { DemoPropDoc, UsagePropValue } from '@/components/shared/demo-docs'
import {
  BlockType,
  CellText,
  GuideText,
  HangingText,
  LineWheel,
  MorphText,
  SelectText,
  TextCaret,
  TofuText,
  type TextBlockProps,
  type WheelLine,
} from '@/components/ui/text-dna'

type Shared = Pick<TextBlockProps, 'accent' | 'speed' | 'loop' | 'play'>

export type BlockDemo = {
  component: string
  /** What it does, in a few words. */
  note: string
  text: string
  /** The choice that changes it most. */
  option: { name: string; label: string; values: readonly string[] }
  render: (text: string, option: string, shared: Shared) => ReactNode
  /** What the snippet shows besides the shared props. */
  usage: (text: string, option: string) => { props?: Record<string, UsagePropValue>; children?: string }
  props: DemoPropDoc[]
}

const LINES: readonly WheelLine[] = [
  ['print("', '")'],
  ['echo "', '"'],
  ['<h1>', '</h1>'],
  ["SELECT '", "';"],
  ['puts "', '"'],
  ['alert("', '")'],
]

const text: DemoPropDoc = { name: 'children', type: 'string', description: 'The text.' }
const doc = (name: string, type: string, fallback: string | undefined, description: string): DemoPropDoc => ({
  name,
  type,
  default: fallback,
  description,
})

const demo = <const Block extends BlockDemo>(block: Block): BlockDemo => block
const pick = <T extends string>(value: string) => value as T

export const BLOCKS = {
  caret: demo({
    component: 'TextCaret',
    note: 'A caret that can carry a flag',
    text: 'Hello',
    option: { name: 'shape', label: 'Shape', values: ['bar', 'block', 'underline'] },
    render: (value, shape, { accent }) => (
      <span>
        {value}
        <TextCaret blink tag="en" shape={pick<'bar' | 'block' | 'underline'>(shape)} accent={accent} />
      </span>
    ),
    usage: (_, shape) => ({ props: { blink: true, tag: 'en', shape: shape === 'bar' ? undefined : shape } }),
    props: [
      doc('shape', "'bar' | 'block' | 'underline'", "'bar'", 'Its form.'),
      doc('tag', 'string', undefined, 'A flag on the caret, for a language or a name.'),
      doc('tagSide', "'top' | 'bottom'", "'top'", 'Where the flag sits.'),
      doc('blink', 'boolean', 'false', 'Blinks. Stands still with reduced motion.'),
    ],
  }),
  block: demo({
    component: 'BlockType',
    note: 'Solid blocks leave words behind',
    text: 'Every word lands first',
    option: { name: 'tone', label: 'Block', values: ['ink', 'accent'] },
    render: (value, tone, shared) => (
      <BlockType tone={pick<'ink' | 'accent'>(tone)} {...shared}>
        {value}
      </BlockType>
    ),
    usage: (value, tone) => ({ props: { tone: tone === 'ink' ? undefined : tone }, children: value }),
    props: [
      text,
      doc('tone', "'ink' | 'accent'", "'ink'", 'Blocks in the colour of the text, or in the accent.'),
      doc('highlight', 'readonly number[]', '[]', 'Places of the words written in the accent, from 0.'),
      doc('pace', 'number', '0.125', 'Seconds from one word to the next.'),
      doc('caret', 'boolean', 'true', 'Shows the caret behind the current word.'),
    ],
  }),
  select: demo({
    component: 'SelectText',
    note: 'Selects, deletes or replaces',
    text: 'Made for English',
    option: { name: 'action', label: 'Action', values: ['replace', 'delete', 'select'] },
    render: (value, action, shared) => (
      <SelectText action={pick<'replace' | 'delete' | 'select'>(action)} replacement="everyone" {...shared}>
        {value}
      </SelectText>
    ),
    usage: (value, action) => ({
      props: {
        action: action === 'select' ? undefined : action,
        replacement: action === 'replace' ? 'everyone' : undefined,
      },
      children: value,
    }),
    props: [
      text,
      doc('target', 'string', undefined, 'The part that is selected. Without it, the last word.'),
      doc('action', "'select' | 'delete' | 'replace'", "'select'", 'What happens to the selection.'),
      doc('replacement', 'string', "''", 'What is written in its place.'),
      doc('caret', 'boolean', 'true', 'Shows the caret when something is deleted.'),
    ],
  }),
  tofu: demo({
    component: 'TofuText',
    note: 'Letters become empty boxes',
    text: 'hello, world',
    option: { name: 'box', label: 'Box', values: ['empty', 'code'] },
    render: (value, box, shared) => (
      <TofuText box={pick<'empty' | 'code'>(box)} {...shared}>
        {value}
      </TofuText>
    ),
    usage: (value, box) => ({ props: { box: box === 'empty' ? undefined : box }, children: value }),
    props: [
      text,
      doc('box', "'empty' | 'code'", "'empty'", 'An empty box, or the Unicode of the letter in it.'),
      doc('direction', "'break' | 'restore'", "'break'", 'Into boxes, or back to letters.'),
      doc('order', "'start' | 'end' | 'random'", "'start'", 'Which letter goes first.'),
      doc('stagger', 'number', '0.045', 'Seconds from one letter to the next.'),
    ],
  }),
  morph: demo({
    component: 'MorphText',
    note: 'Outlines bend into other letters',
    text: 'people',
    option: { name: 'to', label: 'Into', values: ['boxes', 'menschen', 'gente'] },
    render: (value, to, shared) => <MorphText from={value} to={to === 'boxes' ? undefined : to} {...shared} />,
    usage: (value, to) => ({ props: { from: value, to: to === 'boxes' ? undefined : to } }),
    props: [
      doc('from', 'string', undefined, 'The word at the start.'),
      doc('to', 'string', undefined, 'The word at the end. Without it, empty boxes.'),
      doc('face', "'mono' | 'sans'", "'mono'", 'JetBrains Mono or Inter Medium. Both come with the block. A letter they lack is a box.'),
      doc('align', "'start' | 'middle' | 'end'", "'middle'", 'Where the shorter word stands.'),
      doc('origin', "'start' | 'end'", "'end'", 'Which letter bends first.'),
      doc('length', 'number', '0.4', 'Seconds one letter takes.'),
      doc('stagger', 'number', '0.035', 'Seconds from one letter to the next.'),
    ],
  }),
  wheel: demo({
    component: 'LineWheel',
    note: 'Lines turn around fixed text',
    text: 'hello',
    option: { name: 'reach', label: 'Lines around it', values: ['1', '2'] },
    render: (value, reach, shared) => (
      <LineWheel lines={LINES} reach={Number(reach)} className="font-mono text-[0.6em]" {...shared}>
        {value}
      </LineWheel>
    ),
    usage: (value, reach) => ({
      props: {
        lines: { expression: `[['print("', '")'], ['<h1>', '</h1>'], ['echo "', '"']]` },
        reach: reach === '2' ? undefined : Number(reach),
      },
      children: value,
    }),
    props: [
      doc('children', 'string', undefined, 'The text in the middle, which stays.'),
      doc('lines', 'readonly [before: string, after?: string][]', undefined, 'What turns past it, line by line.'),
      doc('hold', 'number', '0.6', 'Seconds each line stands, its turn included.'),
      doc('reach', 'number', '2', 'Lines that show above and below.'),
      doc('repeat', 'boolean', 'true', 'Repeats the fixed text in the other lines.'),
    ],
  }),
  guide: demo({
    component: 'GuideText',
    note: 'Letters land on their guides',
    text: 'Hola',
    option: { name: 'guides', label: 'Guides', values: ['all', 'lines', 'letters', 'none'] },
    render: (value, guides, shared) => (
      <GuideText ring={1} guides={pick<'all' | 'lines' | 'letters' | 'none'>(guides)} className="text-[1.6em] font-medium" {...shared}>
        {value}
      </GuideText>
    ),
    usage: (value, guides) => ({ props: { ring: 1, guides: guides === 'all' ? undefined : guides }, children: value }),
    props: [
      text,
      doc('guides', "'all' | 'lines' | 'letters' | 'none'", "'all'", 'Which construction lines are drawn. They follow the font that is really there.'),
      doc('ring', 'number', '-1', 'The place of the letter with a ring, from 0. -1 draws none.'),
      doc('stagger', 'number', '0.07', 'Seconds from one letter to the next.'),
    ],
  }),
  hanging: demo({
    component: 'HangingText',
    note: 'Drops out of an edge and hangs',
    text: 'नमस्ते',
    option: { name: 'edge', label: 'Edge', values: ['0.3', '0.45', '0.6'] },
    render: (value, edge, shared) => (
      <HangingText edge={Number(edge)} className="text-[1.6em] font-semibold" {...shared}>
        {value}
      </HangingText>
    ),
    usage: (value, edge) => ({ props: { edge: Number(edge) }, children: value }),
    props: [
      text,
      doc('edge', 'number', '0.36', 'Where the edge cuts the line: 0 is its top, 1 its bottom.'),
      doc('by', "'letter' | 'word'", "'letter'", 'What falls as one piece. Arabic always falls by the word.'),
      doc('stagger', 'number', '0.045', 'Seconds from one piece to the next.'),
    ],
  }),
  cell: demo({
    component: 'CellText',
    note: 'Ink fills cell after cell',
    text: 'こんにちは',
    option: { name: 'direction', label: 'Direction', values: ['row', 'column'] },
    render: (value, direction, shared) => (
      <CellText direction={pick<'row' | 'column'>(direction)} {...shared}>
        {value}
      </CellText>
    ),
    usage: (value, direction) => ({ props: { direction: direction === 'row' ? undefined : direction }, children: value }),
    props: [
      text,
      doc('direction', "'row' | 'column'", "'row'", 'Across or down.'),
      doc('pace', 'number', '0.13', 'Seconds the ink stays in one cell.'),
      doc('grid', 'boolean', 'true', 'Draws the lines of the paper.'),
    ],
  }),
}

export type BlockId = keyof typeof BLOCKS
export const BLOCK_IDS = Object.keys(BLOCKS) as BlockId[]

export const SHARED_PROPS: DemoPropDoc[] = [
  doc('accent', 'PaletteColor', undefined, 'Colour of caret, blocks and flash. Without it the primary colour of the theme, or `--text-accent` from any parent.'),
  doc('play', 'boolean', 'true', 'Runs while on screen, waits when false.'),
  doc('loop', 'boolean', 'false', 'Starts over after a short rest.'),
  doc('speed', 'number', '1', 'How fast it runs.'),
  doc('delay', 'number', '0', 'Seconds before it begins.'),
  doc('progress', 'number', undefined, '0 to 1. Takes over from the clock, for example to follow the scroll.'),
  doc('...props', "ComponentProps<'span'>", undefined, 'Any other span attribute. Font, size and colour come from the text around it.'),
]
