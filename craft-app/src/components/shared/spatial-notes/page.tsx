import { useMemo, useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  SpatialImageCard,
  SpatialNoteCard,
  SpatialNoteDocument,
  SpatialNotes,
  type SpatialDoc,
  type SpatialImageFit,
  type SpatialNote,
} from '@/components/ui/spatial-notes'

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'

const buildDoc = (title: string): SpatialDoc => ({
  title,
  lede: 'Capture ideas, thoughts and inspiration in a way that promotes clear thinking. Notes are automatically beautiful. Keep to-dos and stickies to the side, but close at hand while writing.',
  todos: ['Listed thing one', 'Listed thing two', 'Listed thing three'],
  sections: [
    { heading: 'Lorem ipsum', text: LOREM },
    { heading: 'Dolor sit amet', text: LOREM },
    { heading: 'Consectetur', text: LOREM },
  ],
})

const PHOTO = {
  src: '/lightbox/1-640w.webp',
  alt: 'A bay of limestone islands with boats',
  caption: 'Ha Long Bay, morning',
}

const buildNotes = (title: string): SpatialNote[] => [
  { id: 'spatial', kind: 'doc', x: -380, y: -190, doc: buildDoc(title) },
  {
    id: 'free-flow',
    kind: 'doc',
    x: -196,
    y: -170,
    doc: {
      title: 'Free flowing organisation to collect your thoughts',
      lede: 'A canvas where nothing has to be in its place yet.',
      sections: [
        { heading: 'Why a canvas', text: LOREM },
        { heading: 'What goes here', text: LOREM },
      ],
    },
  },
  { id: 'draft', kind: 'sticky', tone: 'grey', text: 'Draft version', x: -96, y: -60 },
  {
    id: 'meeting',
    kind: 'doc',
    x: -330,
    y: 40,
    doc: {
      title: 'Meeting notes',
      lede: 'Thursday sync, design and engineering.',
      todos: ['Share the outline', 'Book the review', 'Collect feedback'],
      sections: [{ heading: 'Notes', text: LOREM }],
    },
  },
  {
    id: 'change',
    kind: 'sticky',
    tone: 'lime',
    text: 'Change it up, then sleep on it',
    x: -170,
    y: 92,
    rotate: -3,
  },
  { id: 'final', kind: 'sticky', tone: 'mint', text: 'Final version', x: -122, y: 150, rotate: 4 },
  { id: 'bay', kind: 'photo', src: PHOTO.src, alt: PHOTO.alt, x: 70, y: -210, rotate: -4 },
  {
    id: 'trees',
    kind: 'photo',
    src: '/lightbox/2-640w.webp',
    alt: 'A river under arching trees',
    x: 250,
    y: -120,
    rotate: 3,
  },
  {
    id: 'temple',
    kind: 'photo',
    src: '/lightbox/3-640w.webp',
    alt: 'A temple among green cliffs on a river',
    x: 40,
    y: 10,
    rotate: 2,
  },
  {
    id: 'city',
    kind: 'photo',
    src: '/lightbox/6-640w.webp',
    alt: 'A city skyline at sunset over a river',
    x: 230,
    y: 90,
    rotate: -5,
  },
]

const VIEWS = ['board', 'note', 'image', 'together'] as const
type View = (typeof VIEWS)[number]
const VIEW_NAMES: Record<View, string> = {
  board: 'Board',
  note: 'Note',
  image: 'Image',
  together: 'Note + image',
}

const SHAPES = ['card', 'page'] as const
const SHAPE_NAMES: Record<(typeof SHAPES)[number], string> = { card: 'Card', page: 'Open page' }

const SCALES = [1, 1.5, 2] as const
const SCALE_NAMES: Record<number, string> = { 1: 'Small', 1.5: 'Medium', 2: 'Large' }
const FITS: readonly SpatialImageFit[] = ['cover', 'contain']
const FIT_NAMES: Record<SpatialImageFit, string> = { cover: 'Fill', contain: 'Whole picture' }

// the components' own default sizes, which the Size setting multiplies
const NOTE_SIZE = { width: 168, height: 212, padding: 14 }
const IMAGE_SIZE = { width: 184, height: 124 }

const DEFAULTS = {
  view: 'board' as View,
  title: 'Spatial organisation for thoughts, notes and other things.',
  label: 'Untitled',
  draggable: true,
  archivable: true,
  tilt: true,
  showTitle: true,
  showToolbar: true,
  shape: 'card' as (typeof SHAPES)[number],
  scale: 1 as (typeof SCALES)[number],
  fade: true,
  elevated: true,
  fit: 'cover' as SpatialImageFit,
  frame: true,
  caption: false,
}

const LABEL_PROP: DemoPropDoc = {
  name: 'label',
  type: 'string | null',
  default: "'Untitled'",
  description: 'The small line above the title. null leaves it out.',
}
const ELEVATED_PROP: DemoPropDoc = {
  name: 'elevated',
  type: 'boolean',
  default: 'true',
  description: 'Drop shadow under the card.',
}

const BOARD_PROPS: DemoPropDoc[] = [
  {
    name: 'notes',
    type: 'SpatialNote[]',
    description:
      "Cards: { kind: 'doc', doc } | { kind: 'sticky', text, tone? } | { kind: 'photo', src, alt, caption? }, each with id, x, y, rotate?.",
  },
  {
    name: 'title',
    type: 'string',
    default: "'Board'",
    description: 'Board name, top left and in the region label.',
  },
  { name: 'showTitle', type: 'boolean', default: 'true', description: 'Shows the title top left.' },
  {
    name: 'showToolbar',
    type: 'boolean',
    default: 'true',
    description: 'Shows the Tidy and Archive pill at the bottom.',
  },
  {
    name: 'draggable',
    type: 'boolean',
    default: 'true',
    description: 'Cards can be dragged and nudged with the arrow keys.',
  },
  {
    name: 'archivable',
    type: 'boolean',
    default: 'true',
    description: 'Cards can be archived with Delete or the toolbar.',
  },
  {
    name: 'tilt',
    type: 'boolean',
    default: 'true',
    description: 'Cards keep their rotate. Off, every card sits square.',
  },
  {
    name: 'noteLabel',
    type: 'string | null',
    default: "'Untitled'",
    description: 'The small line above every note’s title, on the card and the open page.',
  },
  {
    name: 'backLabel',
    type: 'string',
    default: "'Board'",
    description: 'The button that closes an open note.',
  },
  {
    name: 'imageFit',
    type: "'cover' | 'contain'",
    default: "'cover'",
    description: 'Photos fill their cards and crop, or show the whole picture.',
  },
  {
    name: 'imageFrame',
    type: 'boolean',
    default: 'true',
    description: 'White border around photos.',
  },
  {
    name: 'toastDuration',
    type: 'number',
    default: '3600',
    description: 'How long the “Archived note” toast stays, in ms.',
  },
  {
    name: 'onArchiveChange',
    type: '(archivedIds) => void',
    description: 'Called when a card is archived or the toast’s Undo restores it.',
  },
  {
    name: 'onOpenChange',
    type: '(openId | null) => void',
    description: 'Called with a note’s id when it opens, and with null once it has closed.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the board. Set a height; the board fills it.',
  },
]

const NOTE_CARD_PROPS: DemoPropDoc[] = [
  {
    name: 'doc',
    type: 'SpatialDoc',
    description: '{ title, lede?, todos?, sections? }. The card shows it scaled down.',
  },
  LABEL_PROP,
  { name: 'width', type: 'number', default: '168', description: 'In px. The text scales with it.' },
  { name: 'height', type: 'number', default: '212', description: 'In px.' },
  {
    name: 'padding',
    type: 'number',
    default: '14',
    description: 'Space between the paper’s edge and the text, in px.',
  },
  { name: 'radius', type: 'number', default: '14', description: 'Corner radius in px.' },
  {
    name: 'fade',
    type: 'boolean',
    default: 'true',
    description: 'Fades the text out at the bottom edge.',
  },
  ELEVATED_PROP,
  {
    name: 'onOpen',
    type: '() => void',
    description: 'Makes the card a button: click, Enter or Space call this.',
  },
  {
    name: 'columnRef',
    type: 'Ref<HTMLDivElement>',
    description: 'The scaled text column, for measuring a morph into an open page.',
  },
]

const NOTE_DOCUMENT_PROPS: DemoPropDoc[] = [
  {
    name: 'doc',
    type: 'SpatialDoc',
    description: '{ title, lede?, todos?, sections? }, laid out at reading size.',
  },
  LABEL_PROP,
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the column. Give it a width; 480px is the reading width.',
  },
]

const IMAGE_CARD_PROPS: DemoPropDoc[] = [
  { name: 'src', type: 'string', description: 'The picture.' },
  {
    name: 'alt',
    type: 'string',
    description: 'Describes the picture. Pass an empty string when something around it does.',
  },
  { name: 'caption', type: 'string', description: 'One line under the picture.' },
  { name: 'width', type: 'number', default: '184', description: 'In px.' },
  { name: 'height', type: 'number', default: '124', description: 'In px.' },
  {
    name: 'fit',
    type: "'cover' | 'contain'",
    default: "'cover'",
    description: 'Fill the card and crop, or show the whole picture.',
  },
  {
    name: 'frame',
    type: 'boolean',
    default: 'true',
    description: 'White border around the picture.',
  },
  { name: 'radius', type: 'number', default: '14', description: 'Corner radius in px.' },
  ELEVATED_PROP,
]

const prefixed = (component: string, props: DemoPropDoc[]) =>
  props.map((prop) => ({ ...prop, name: `${component}.${prop.name}` }))

const STAGE =
  'flex h-[34rem] w-full items-center justify-center overflow-hidden rounded-[18px] bg-[#e3e5e8]'

export function SpatialNotesPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values } = settings
  const { view, title, scale, fade, elevated, fit, frame } = values
  const [run, setRun] = useState(0)
  const notes = useMemo(() => buildNotes(title), [title])
  const doc = useMemo(() => buildDoc(title), [title])

  // an emptied field means no label at all
  const label = values.label.trim() ? values.label : null
  const caption = values.caption ? PHOTO.caption : undefined
  const isPage = view === 'note' && values.shape === 'page'
  const noteSize = {
    width: Math.round(NOTE_SIZE.width * scale),
    height: Math.round(NOTE_SIZE.height * scale),
    padding: Math.round(NOTE_SIZE.padding * scale),
  }
  const imageSize = {
    width: Math.round(IMAGE_SIZE.width * scale),
    height: Math.round(IMAGE_SIZE.height * scale),
  }

  const handleOpenNote = () => settings.set('shape', 'page')

  const noteCard = (
    <SpatialNoteCard
      doc={doc}
      label={label}
      {...noteSize}
      fade={fade}
      elevated={elevated}
      onOpen={view === 'note' ? handleOpenNote : undefined}
    />
  )
  const imageCard = (
    <SpatialImageCard
      src={PHOTO.src}
      alt={PHOTO.alt}
      caption={caption}
      {...imageSize}
      fit={fit}
      frame={frame}
      elevated={elevated}
    />
  )

  const labelUsage = label === null ? { expression: 'null' } : label
  const noteUsage = toUsageSnippet({
    component: 'SpatialNoteCard',
    from: '@/components/ui/spatial-notes',
    props: { doc: { expression: 'doc' }, label: labelUsage, ...noteSize, fade, elevated },
    defaults: { label: 'Untitled', ...NOTE_SIZE, fade: true, elevated: true },
  })
  const imageUsage = toUsageSnippet({
    component: 'SpatialImageCard',
    from: '@/components/ui/spatial-notes',
    props: { src: PHOTO.src, alt: PHOTO.alt, caption, ...imageSize, fit, frame, elevated },
    defaults: { ...IMAGE_SIZE, fit: 'cover', frame: true, elevated: true },
  })
  const usageByView: Record<View, string> = {
    board: toUsageSnippet({
      component: 'SpatialNotes',
      from: '@/components/ui/spatial-notes',
      props: {
        notes: { expression: 'notes' },
        title: 'Untitled board',
        showTitle: values.showTitle,
        showToolbar: values.showToolbar,
        draggable: values.draggable,
        archivable: values.archivable,
        tilt: values.tilt,
        noteLabel: labelUsage,
        imageFit: fit,
        imageFrame: frame,
        className: 'h-[34rem]',
      },
      defaults: {
        showTitle: true,
        showToolbar: true,
        draggable: true,
        archivable: true,
        tilt: true,
        noteLabel: 'Untitled',
        imageFit: 'cover',
        imageFrame: true,
      },
    }),
    note: isPage
      ? toUsageSnippet({
          component: 'SpatialNoteDocument',
          from: '@/components/ui/spatial-notes',
          props: { doc: { expression: 'doc' }, label: labelUsage, className: 'w-[480px]' },
          defaults: { label: 'Untitled' },
        })
      : noteUsage,
    image: imageUsage,
    together: `${noteUsage.replace('SpatialNoteCard }', 'SpatialImageCard, SpatialNoteCard }')}\n${imageUsage.split('\n\n')[1]}`,
  }
  const propsByView: Record<View, DemoPropDoc[]> = {
    board: BOARD_PROPS,
    note: isPage ? NOTE_DOCUMENT_PROPS : NOTE_CARD_PROPS,
    image: IMAGE_CARD_PROPS,
    together: [
      ...prefixed('SpatialNoteCard', NOTE_CARD_PROPS),
      ...prefixed('SpatialImageCard', IMAGE_CARD_PROPS),
    ],
  }

  const showsNote = view !== 'image'
  const showsImage = view !== 'note'
  const showsCard = view !== 'board' && !isPage

  return (
    <DemoPage
      eyebrow="ui / spatial-notes"
      title="Spatial Notes"
      description="A board of notes, stickies and photos you can drag anywhere. Click a document card and its paper grows to fill the board while the text scales up into the reading column; Back or Escape shrinks it home. Delete or Archive a card for an “Archived note” toast with Undo, and Tidy snaps the photos into a grid. The note and the image are components of their own: pick Note, Image or Note + image under Show to use them without the board. The usage and the props below follow what is shown."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
            format={(option) => VIEW_NAMES[option]}
          />
          {view === 'note' ? (
            <DemoControlGroup
              title="Note as"
              options={SHAPES}
              value={values.shape}
              onChange={(next) => settings.set('shape', next)}
              format={(option) => SHAPE_NAMES[option]}
            />
          ) : null}
          {showsNote ? (
            <>
              <DemoTextField
                label={view === 'board' ? 'First document' : 'Title'}
                value={title}
                onValueChange={(next) => settings.set('title', next)}
                maxLength={70}
              />
              <DemoTextField
                label="Note label"
                value={values.label}
                onValueChange={(next) => settings.set('label', next)}
                placeholder="No label"
                maxLength={24}
              />
            </>
          ) : null}
          {showsCard ? (
            <DemoControlGroup
              title="Size"
              options={SCALES}
              value={scale}
              onChange={(next) => settings.set('scale', next)}
              format={(option) => SCALE_NAMES[option]}
            />
          ) : null}
          {showsCard && showsNote ? (
            <DemoSwitch
              label="Fade at the bottom"
              checked={fade}
              onCheckedChange={(next) => settings.set('fade', next)}
            />
          ) : null}
          {showsImage ? (
            <>
              <DemoControlGroup
                title="Image fit"
                options={FITS}
                value={fit}
                onChange={(next) => settings.set('fit', next)}
                format={(option) => FIT_NAMES[option]}
              />
              <DemoSwitch
                label="Image frame"
                checked={frame}
                onCheckedChange={(next) => settings.set('frame', next)}
              />
            </>
          ) : null}
          {showsCard && showsImage ? (
            <DemoSwitch
              label="Caption"
              checked={values.caption}
              onCheckedChange={(next) => settings.set('caption', next)}
            />
          ) : null}
          {showsCard ? (
            <DemoSwitch
              label="Shadow"
              checked={elevated}
              onCheckedChange={(next) => settings.set('elevated', next)}
            />
          ) : null}
          {view === 'board' ? (
            <>
              <DemoSwitch
                label="Drag cards"
                checked={values.draggable}
                onCheckedChange={(next) => settings.set('draggable', next)}
              />
              <DemoSwitch
                label="Archive cards"
                checked={values.archivable}
                onCheckedChange={(next) => settings.set('archivable', next)}
              />
              <DemoSwitch
                label="Tilted cards"
                checked={values.tilt}
                onCheckedChange={(next) => settings.set('tilt', next)}
              />
              <DemoSwitch
                label="Board title"
                checked={values.showTitle}
                onCheckedChange={(next) => settings.set('showTitle', next)}
              />
              <DemoSwitch
                label="Toolbar"
                checked={values.showToolbar}
                onCheckedChange={(next) => settings.set('showToolbar', next)}
              />
              <DemoAction onClick={() => setRun((current) => current + 1)}>Reset board</DemoAction>
            </>
          ) : null}
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/spatial-notes/'],
        usage: usageByView[view],
        props: propsByView[view],
      }}
    >
      <div data-testid="stage" className="w-full">
        {view === 'board' ? (
          <SpatialNotes
            key={`${run}-${title}`}
            notes={notes}
            title="Untitled board"
            showTitle={values.showTitle}
            showToolbar={values.showToolbar}
            draggable={values.draggable}
            archivable={values.archivable}
            tilt={values.tilt}
            noteLabel={label}
            imageFit={fit}
            imageFrame={frame}
            className="h-[34rem]"
          />
        ) : null}
        {isPage ? (
          <div className="h-[34rem] w-full overflow-y-auto rounded-[18px] bg-[#fbfbfc] px-6">
            <SpatialNoteDocument
              doc={doc}
              label={label}
              className="mx-auto mt-[72px] w-[480px] max-w-full pb-24"
            />
          </div>
        ) : null}
        {view === 'note' && !isPage ? <div className={STAGE}>{noteCard}</div> : null}
        {view === 'image' ? <div className={STAGE}>{imageCard}</div> : null}
        {view === 'together' ? (
          <div className={STAGE}>
            <div className="flex items-center">
              {noteCard}
              <div className="-ml-6 rotate-3">{imageCard}</div>
            </div>
          </div>
        ) : null}
      </div>
    </DemoPage>
  )
}
