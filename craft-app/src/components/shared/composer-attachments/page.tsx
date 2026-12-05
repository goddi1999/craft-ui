import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ComposerPanel, type ComposerAttachment } from '@/components/ui/composer-panel'

type DemoFile = Omit<ComposerAttachment, 'id' | 'progress'>

const IMAGES: readonly DemoFile[] = [
  {
    name: 'classroom.jpg',
    kind: 'image',
    src: '/photo-splat/classroom-thumb.jpg',
    size: 2_800_000,
  },
  { name: 'mood-board.webp', kind: 'image', src: '/lightbox/2-640w.webp', size: 1_100_000 },
  { name: 'launch-post.jpg', kind: 'image', src: '/instagram-post/post.jpg', size: 3_600_000 },
  {
    name: 'reading-nook.jpg',
    kind: 'image',
    src: '/photo-splat/reading-nook-thumb.jpg',
    size: 2_200_000,
  },
  { name: 'team-offsite.jpg', kind: 'image', src: '/photo-splat/team-thumb.jpg', size: 4_100_000 },
  { name: 'cover.webp', kind: 'image', src: '/lightbox/4-640w.webp', size: 900_000 },
  { name: 'facetime.jpg', kind: 'image', src: '/photo-splat/facetime-thumb.jpg', size: 1_700_000 },
  { name: 'interior.webp', kind: 'image', src: '/lightbox/6-640w.webp', size: 1_300_000 },
  { name: 'swatches.jpg', kind: 'image', src: '/photo-splat/colors-thumb.jpg', size: 2_000_000 },
  { name: 'detail.webp', kind: 'image', src: '/lightbox/1-640w.webp', size: 800_000 },
]

const FILES: readonly DemoFile[] = [
  { name: 'payroll.docx', kind: 'document', size: 420_000 },
  { name: 'timetable.xlsx', kind: 'spreadsheet', size: 180_000 },
  { name: 'brief.pdf', kind: 'pdf', size: 3_400_000 },
  { name: 'api-client.ts', kind: 'code', size: 14_000 },
  { name: 'budget-2027.csv', kind: 'spreadsheet', size: 60_000 },
  { name: 'release-notes.md', kind: 'document', size: 9_000 },
  { name: 'contract-v3.pdf', kind: 'pdf', size: 1_900_000 },
  { name: 'export.zip', kind: 'other', size: 12_000_000 },
]

const KINDS = ['mixed', 'images', 'files'] as const
type Kinds = (typeof KINDS)[number]

/** Images and files taking turns, so a mixed strip shows both from the start. */
const MIXED: readonly DemoFile[] = IMAGES.flatMap((image, index) =>
  FILES[index] ? [image, FILES[index]] : [image],
)
const POOLS: Record<Kinds, readonly DemoFile[]> = { mixed: MIXED, images: IMAGES, files: FILES }

const DEFAULTS = { count: 6, kinds: 'mixed' as Kinds }
// how many tiles "Add files" drops in at once
const ADD_BATCH = 2

const PROMPT = "Compare these with last month's payroll and flag anything that looks off."

const PROPS: DemoPropDoc[] = [
  {
    name: 'attachments',
    type: 'ComposerAttachment[]',
    description:
      'Tiles above the prompt: `{ id, name, kind, src?, progress, size? }`. Pair with `onAttachmentsChange`, or use `defaultAttachments`.',
  },
  {
    name: 'onAttachmentsChange',
    type: '(attachments: ComposerAttachment[]) => void',
    description:
      'Fires when files are picked, pasted or dropped, when a tile is removed, and once per finished upload.',
  },
  {
    name: 'kind',
    type: "'image' | 'document' | 'spreadsheet' | 'pdf' | 'code' | 'other'",
    description:
      'Per tile. Images show `src` as a thumbnail; other kinds a tinted file icon and the name.',
  },
  {
    name: 'progress',
    type: 'number',
    description:
      'Per tile, 0–100. Below 100 the tile is queued or uploading; at 100 its dismiss appears.',
  },
  {
    name: 'simulateProgress',
    type: 'boolean',
    default: 'true',
    description:
      'Upload unfinished tiles one after another with a paced fake (1–2.5 s by `size`). Turn off and pass real `progress` instead.',
  },
  {
    name: 'onSubmit',
    type: '(payload: ComposerSubmitPayload) => void',
    description: 'Send is disabled until every upload has landed.',
  },
]

const createIds = () => {
  let next = 0
  return () => `file-${next++}`
}

const toAttachments = (files: readonly DemoFile[], nextId: () => string): ComposerAttachment[] =>
  files.map((file) => ({ ...file, id: nextId(), progress: 0 }))

export function ComposerAttachmentsPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { count, kinds } = settings.values
  const [nextId] = useState(createIds)
  const [attachments, setAttachments] = useState(() =>
    toAttachments(POOLS[DEFAULTS.kinds].slice(0, DEFAULTS.count), nextId),
  )
  const [added, setAdded] = useState(0)

  const rebuild = (nextCount: number, nextKinds: Kinds) => {
    setAttachments(toAttachments(POOLS[nextKinds].slice(0, nextCount), nextId))
    setAdded(0)
  }

  const handleReplay = () => {
    setAttachments((previous) => previous.map((attachment) => ({ ...attachment, progress: 0 })))
  }

  const handleAdd = () => {
    const pool = POOLS[kinds]
    const start = count + added
    const batch = Array.from(
      { length: ADD_BATCH },
      (_, index) => pool[(start + index) % pool.length],
    )
    setAttachments((previous) => [...previous, ...toAttachments(batch, nextId)])
    setAdded((previous) => previous + ADD_BATCH)
  }

  const handleReset = () => {
    settings.reset()
    rebuild(DEFAULTS.count, DEFAULTS.kinds)
  }

  const usage = toUsageSnippet({
    component: 'ComposerPanel',
    from: '@/components/ui/composer-panel',
    props: {
      attachments: { expression: 'files' },
      onAttachmentsChange: { expression: 'setFiles' },
      onSubmit: { expression: 'send' },
    },
  })

  const pending = attachments.filter((attachment) => attachment.progress < 100).length
  let caption = `${attachments.length} ${attachments.length === 1 ? 'file' : 'files'} ready to send.`
  if (attachments.length === 0) caption = 'No files. Use + or drop some on the card.'
  else if (pending > 0)
    caption = `Uploading ${attachments.length - pending + 1} of ${attachments.length}…`

  return (
    <DemoPage
      eyebrow="ui / composer-attachments"
      title="Composer Attachments"
      description="Files land in the composer one after another. The uploading tile draws a ring clockwise around its edge while its percentage counts up; at 100 the number blurs away into a dismiss button. Pick, paste or drop real files too: images show their own thumbnail. With reduced motion the ring becomes a plain progress bar."
      align="stretch"
      settings={
        <DemoSettings onReset={handleReset} canReset={settings.isDirty}>
          <DemoSlider
            label="Tiles"
            value={count}
            onValueChange={(next) => {
              settings.set('count', next)
              rebuild(next, kinds)
            }}
            min={1}
            max={10}
          />
          <DemoControlGroup
            title="Kinds"
            options={KINDS}
            value={kinds}
            onChange={(next) => {
              settings.set('kinds', next)
              rebuild(count, next)
            }}
          />
          <DemoAction onClick={handleAdd}>Add files</DemoAction>
          <DemoAction onClick={handleReplay} disabled={attachments.length === 0}>
            Replay upload
          </DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/composer-panel/'], usage, props: PROPS }}
    >
      <div className="mx-auto flex min-h-[22rem] w-full max-w-xl flex-col justify-center gap-3 py-4">
        <ComposerPanel
          attachments={attachments}
          onAttachmentsChange={setAttachments}
          defaultValue={PROMPT}
          defaultPermission="manual"
          defaultModel="claude-sonnet-5-5"
          branch="ops/payroll-check"
          folder="finance"
          context={{ used: 152_000, limit: 200_000 }}
          onSubmit={() => setAttachments([])}
        />
        <p aria-live="polite" className="text-center text-xs text-muted-foreground">
          {caption}
        </p>
      </div>
    </DemoPage>
  )
}
