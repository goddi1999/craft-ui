import { useState } from 'react'

import { DemoSettings, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PhotosViewer, type PhotosViewerPhoto } from '@/components/ui/photos-viewer'

const ALTS = [
  'App icons in a dock with a PowerPoint tooltip',
  'A laptop running apps, seen from the front',
  'A laptop on a desk, seen from the side',
  'Messages open on a Mac and an iPhone side by side',
  'A macOS desktop with open windows',
  'A student working on a laptop in a classroom',
]
const TIMES = ['9:12 AM', '11:40 AM', '1:05 PM', '2:27 PM', '4:38 PM', '6:51 PM']

const DEFAULTS = { title: 'Today' }

const PROPS: DemoPropDoc[] = [
  { name: 'photos', type: 'PhotosViewerPhoto[]', description: '{ src, alt, title?, time? } for each photo, in filmstrip order.' },
  { name: 'defaultIndex', type: 'number', default: '0', description: 'Photo showing first.' },
  { name: 'menuItems', type: 'string[]', default: "['Paste', 'Add Sticker', 'Share…']", description: 'Labels in the press-and-hold menu.' },
  { name: 'onMenuSelect', type: '(label, index) => void', description: 'Called with the picked menu item.' },
  { name: 'onBack / onShare / onInfo / onAdjust / onDelete', type: '(index) => void', description: 'Called from the top and bottom bar buttons.' },
  { name: 'className', type: 'string', description: 'Merged onto the screen. Set a width; every size scales with it.' },
]

export function PhotosViewerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { title } = settings.values
  const [picked, setPicked] = useState<string | null>(null)

  const photos: PhotosViewerPhoto[] = ALTS.map((alt, index) => ({
    src: `/photos-viewer/${index + 1}.jpg`,
    alt,
    title,
    time: TIMES[index],
  }))

  const usage = toUsageSnippet({
    component: 'PhotosViewer',
    from: '@/components/ui/photos-viewer',
    props: { photos: { expression: 'photos' }, defaultIndex: 4 },
    defaults: { defaultIndex: 0 },
  })

  return (
    <DemoPage
      eyebrow="ui / photos-viewer"
      title="Photos Viewer"
      description="The iOS Photos single-photo screen: glass back and more buttons around the date, the photo centred, a filmstrip where the current photo opens wider, and the share · favourite · info · adjust · delete bar. Press and hold or right-click the photo for the copy menu, tap thumbnails or use the arrow keys to change photo."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Title" value={title} onValueChange={(next) => settings.set('title', next)} maxLength={20} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/photos-viewer/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center gap-3">
        <PhotosViewer
          photos={photos}
          defaultIndex={4}
          onMenuSelect={(label) => setPicked(label)}
          className="w-[22rem] shadow-[0_0_0_1px_rgb(0_0_0/.06),0_24px_60px_-20px_rgb(0_0_0/.25)]"
        />
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {picked ? `Picked “${picked}”` : 'Press and hold the photo'}
        </p>
      </div>
    </DemoPage>
  )
}
