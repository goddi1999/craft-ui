import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ButterflyBloom } from '@/components/ui/butterfly-bloom'
import { MacBookShowcase, type MacBookDisplay } from '@/components/ui/macbook-pro'
import { PixelDive } from '@/components/ui/pixel-dive'

// The wallpaper and the mark on the lid are not ours to publish, so the folder is ignored by git.
// Where the files are missing, the display shows its own light and the lid is plain.
const local = import.meta.glob<string>('./local/*.{jpg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const wing = local['./local/wing.webp']

const DISPLAYS: MacBookDisplay[] = [
  {
    id: 'butterfly-bloom',
    label: 'Bloom',
    thumbnail: '/previews/butterfly-bloom.jpg',
    wallpaper: '/butterfly-bloom/still.webp',
    screen: (props) => <ButterflyBloom room={false} {...props} />,
  },
  {
    id: 'pixel-dive',
    label: 'Dive',
    thumbnail: '/previews/pixel-dive.jpg',
    wallpaper: '/pixel-dive/still.webp',
    screen: (props) => <PixelDive room={false} {...props} />,
  },
  { id: 'butterfly', label: 'Butterfly', wallpaper: '/butterfly-bloom/still.webp' },
  { id: 'shapes', label: 'Shapes', wallpaper: '/pixel-dive/still.webp' },
  ...(wing ? [{ id: 'wing', label: 'Wing', wallpaper: wing }] : []),
  { id: 'light', label: 'Light', wallpaper: local['./local/wallpaper.jpg'] },
]

const USAGE = `import { ButterflyBloom } from '@/components/ui/butterfly-bloom'
import { MacBookShowcase, type MacBookDisplay } from '@/components/ui/macbook-pro'
import { PixelDive } from '@/components/ui/pixel-dive'

const displays: MacBookDisplay[] = [
  {
    id: 'bloom',
    label: 'Bloom',
    thumbnail: '/butterfly-bloom/still.webp',
    screen: (props) => <ButterflyBloom room={false} {...props} />,
  },
  {
    id: 'dive',
    label: 'Dive',
    thumbnail: '/pixel-dive/still.webp',
    screen: (props) => <PixelDive room={false} {...props} />,
  },
  { id: 'photo', label: 'Photo', wallpaper: '/pixel-dive/still.webp' },
]

<MacBookShowcase displays={displays} defaultDisplay="bloom" />`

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
    name: 'screen',
    type: '(props: MacBookScreenProps) => ReactNode',
    description:
      'MacBookModel. A component that draws on a canvas, shown live on the display. Spread the props onto it; it has to call onFrame after each frame.',
  },
  {
    name: 'displays, defaultDisplay',
    type: 'MacBookDisplay[], string',
    description:
      'MacBookShowcase. What the display can show: each has an id, a label, and a wallpaper or a screen. With two or more there is a row to choose from.',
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
      "MacBookModel. play('film' | 'reveal'), stop(), seek(film, seconds), zoomBy(factor), reset(), and getCamera() for the coordinates.",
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
      description="The 14 and 16 inch MacBook Pro modelled in three.js from the tech specs, in Space Black and Silver. Drag it to look round it, zoom in, copy the camera coordinates, open a part, choose what the display shows, or play one of the films."
      align="stretch"
      bleed
      docs={{
        paths: [
          'src/components/ui/macbook-pro/',
          'src/components/ui/chapter-player/',
          'src/components/ui/pixel-dive/',
          'src/components/ui/butterfly-bloom/',
          'public/pixel-dive/',
          'public/butterfly-bloom/',
          'src/components/ui/segmented-control/',
          'src/hooks/use-copy.ts',
        ],
        usage: USAGE,
        props: PROPS,
      }}
    >
      <MacBookShowcase displays={DISPLAYS} logo={local['./local/logo.png']} />
    </DemoPage>
  )
}
