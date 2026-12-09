import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { galleryPhotos } from '@/components/shared/masonry-gallery'
import {
  Lightbox,
  LightboxCaption,
  LightboxClose,
  LightboxContent,
  LightboxFooter,
  LightboxHeader,
  LightboxItem,
  LightboxMedia,
  LightboxNext,
  LightboxPrevious,
  LightboxSlide,
  LightboxSlides,
  LightboxZoom,
  createLightboxHandle,
} from '@/components/ui/lightbox'
import { SphereGallery, type SphereGalleryItem } from '@/components/ui/sphere-gallery'

const PHOTOS: SphereGalleryItem[] = galleryPhotos('wide').map((photo) => ({
  id: photo.id,
  src: photo.src,
  title: photo.title,
  subtitle: photo.author,
}))
const viewer = createLightboxHandle()

const DEFAULTS = { radius: 460, rows: 5, autoRotate: 6, showCaption: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'SphereGalleryItem[]',
    description:
      '{ id, src, title, subtitle? }. Dealt around the sphere and repeated until every tile has an image.',
  },
  {
    name: 'radius / rows',
    type: 'number',
    default: '460 / 5',
    description:
      'The sphere’s size and how many rings of tiles it has. Each ring holds as many tiles as fit, so tiles keep their size towards the top.',
  },
  {
    name: 'tileWidth / tileHeight / gap',
    type: 'number',
    default: '156 / 104 / 12',
    description: 'Tile size and spacing in px, before the sphere is fitted to the container.',
  },
  {
    name: 'autoRotate',
    type: 'number',
    default: '6',
    description:
      'Idle spin in degrees per second, easing back in a moment after you let go. 0 stops it; it is off under reduced motion.',
  },
  {
    name: 'onItemOpen',
    type: '(item) => void',
    description:
      'A tile was pressed (it turns to the front first), or Enter was pressed with the sphere focused.',
  },
  {
    name: 'showCaption',
    type: 'boolean',
    default: 'true',
    description: 'The front tile’s title and subtitle under the sphere.',
  },
]

const USAGE = `import { SphereGallery } from '@/components/ui/sphere-gallery'

<SphereGallery
  items={photos}
  onItemOpen={(photo) => openViewer(photo.id)}
/>`

export function SphereGalleryPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { radius, rows, autoRotate, showCaption } = settings.values

  return (
    <DemoPage
      eyebrow="ui / sphere-gallery"
      title="Sphere Gallery"
      description="Photos on a globe, after the visionOS photo sphere. Drag to turn it: the surface stays under your finger and a flick glides out. Tiles light up as they face you, the front one is named underneath, and pressing a tile turns it to the front and opens it. Arrow keys step tile by tile, Enter opens."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Radius"
            value={radius}
            onValueChange={(next) => settings.set('radius', next)}
            min={320}
            max={620}
            step={20}
            unit="px"
          />
          <DemoSlider
            label="Rings"
            value={rows}
            onValueChange={(next) => settings.set('rows', next)}
            min={3}
            max={7}
            step={1}
          />
          <DemoSlider
            label="Idle spin"
            value={autoRotate}
            onValueChange={(next) => settings.set('autoRotate', next)}
            min={0}
            max={20}
            step={1}
            unit="°/s"
          />
          <DemoSwitch
            label="Caption"
            checked={showCaption}
            onCheckedChange={(next) => settings.set('showCaption', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/sphere-gallery/'], usage: USAGE, props: PROPS }}
    >
      <div className="dark w-full overflow-hidden rounded-3xl bg-black px-4 py-8 text-foreground">
        <SphereGallery
          items={PHOTOS}
          radius={radius}
          rows={rows}
          autoRotate={autoRotate}
          showCaption={showCaption}
          label="Photos"
          onItemOpen={(item) => viewer.open(PHOTOS.findIndex((photo) => photo.id === item.id))}
        />
      </div>

      <Lightbox handle={viewer}>
        <LightboxContent aria-label="Photos">
          <LightboxSlides aria-label="Photos" aria-roledescription="carousel">
            {PHOTOS.map((photo, index) => (
              <LightboxSlide key={photo.id}>
                <LightboxItem index={index} caption={photo.title}>
                  <LightboxZoom>
                    <LightboxMedia width={900} height={506}>
                      <img src={photo.src} alt={photo.title} draggable={false} />
                    </LightboxMedia>
                  </LightboxZoom>
                </LightboxItem>
              </LightboxSlide>
            ))}
          </LightboxSlides>
          <LightboxHeader>
            <LightboxClose />
          </LightboxHeader>
          <LightboxPrevious />
          <LightboxNext />
          <LightboxFooter>
            <LightboxCaption />
          </LightboxFooter>
        </LightboxContent>
      </Lightbox>
    </DemoPage>
  )
}
