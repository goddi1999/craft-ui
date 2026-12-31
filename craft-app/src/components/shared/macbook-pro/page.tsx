import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { MacBookShowcase } from '@/components/ui/macbook-pro'

// The wallpaper and the mark on the lid are not ours to publish, so the folder is ignored by git.
// Where the files are missing, the display shows its own light and the lid is plain.
const local = import.meta.glob<string>('./local/*.{jpg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const PROPS: DemoPropDoc[] = [
  {
    name: 'size',
    type: "'14' | '16'",
    default: "'14'",
    description: 'MacBookModel. Which of the two models is built, each from its own measurements.',
  },
  {
    name: 'finish',
    type: "'space-black' | 'silver'",
    default: "'space-black'",
    description: 'MacBookModel. Colour of the aluminium. A change blends over.',
  },
  {
    name: 'view',
    type: 'MacBookView',
    default: "'hero'",
    description:
      'MacBookModel. Where the camera is: the front, the display, the keyboard, a side with its ports, the lid, the closing lid or the measurements.',
  },
  {
    name: 'wallpaper, logo',
    type: 'string',
    description:
      'Both. A picture for the display, and a white-on-black mark for the lid. Without them the display shows its own light and the lid is plain.',
  },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description: 'Both. Off, the camera jumps and the wallpaper stands still.',
  },
  {
    name: 'ref',
    type: 'MacBookModelHandle',
    description:
      "MacBookModel. play('film' | 'reveal'), stop(), zoomBy(factor), reset(), and getCamera() for the coordinates.",
  },
  {
    name: 'onCameraChange',
    type: '(camera: MacBookCamera) => void',
    description:
      'MacBookModel. Called while the camera moves, with its position and target in millimetres, its angles, the zoom and the lid.',
  },
  {
    name: 'defaultSize, defaultFinish',
    type: 'MacBookSize, MacBookFinish',
    default: "'14', 'space-black'",
    description: 'MacBookShowcase. What it starts with.',
  },
]

export function MacBookProPage() {
  return (
    <DemoPage
      eyebrow="ui / macbook-pro"
      title="MacBook Pro"
      description="The 14 and 16 inch MacBook Pro modelled in three.js from the tech specs, in Space Black and Silver. Drag it to look round it, zoom in, copy the camera coordinates, open a part, or play one of the films."
      align="stretch"
      bleed
      docs={{
        paths: [
          'src/components/ui/macbook-pro/',
          'src/components/ui/segmented-control/',
          'src/hooks/use-copy.ts',
        ],
        usage: toUsageSnippet({
          component: 'MacBookShowcase',
          from: '@/components/ui/macbook-pro',
          props: {},
          defaults: {},
        }),
        props: PROPS,
      }}
    >
      <MacBookShowcase
        wallpaper={local['./local/wallpaper.jpg']}
        logo={local['./local/logo.png']}
      />
    </DemoPage>
  )
}
