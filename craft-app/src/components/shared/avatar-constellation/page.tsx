import { Calendar, Camera, Cloud, Images, Mail, MapPin, Music, StickyNote } from 'lucide-react'
import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoControlLabel,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DEMO_AVATARS } from '@/components/shared/demo-media'
import { DemoPage } from '@/components/shared/demo-page'
import {
  AvatarConstellation,
  CONSTELLATION_COLOR_NAMES,
  CONSTELLATION_COLORS,
  type AvatarConstellationSatellite,
  type AvatarConstellationShape,
  type AvatarConstellationTileTone,
  type AvatarConstellationTone,
} from '@/components/ui/avatar-constellation'
import { cn } from '@/lib/utils'

type PaletteColor = (typeof CONSTELLATION_COLOR_NAMES)[number]

const TONES: AvatarConstellationTone[] = ['soft', 'solid']
const TILE_TONES: AvatarConstellationTileTone[] = ['plain', 'soft', 'solid']
const TILE_SHAPES: AvatarConstellationShape[] = ['circle', 'rounded', 'square']

/** A run of neighbouring palette colours, one per tile, starting `shuffle` runs in. */
const tileColor = (index: number, shuffle: number) =>
  CONSTELLATION_COLOR_NAMES[(index * 5 + shuffle * 3) % CONSTELLATION_COLOR_NAMES.length]

const ALL_AVATARS = DEMO_AVATARS
const STEP = Math.max(1, Math.floor(ALL_AVATARS.length / 6))
const AVATARS = Array.from({ length: 6 }, (_, i) => ALL_AVATARS[i * STEP]).filter(Boolean)

const SATELLITES: AvatarConstellationSatellite[] = [
  {
    id: 'cloud',
    label: 'Cloud',
    color: 'sky',
    node: <Cloud />,
    x: 34,
    y: 17,
    size: 19,
    depth: 0.7,
  },
  { id: 'mail', label: 'Mail', color: 'blue', node: <Mail />, x: 78, y: 44, size: 26, depth: 0.35 },
  {
    id: 'photos',
    label: 'Photos',
    color: 'pink',
    node: <Images />,
    x: 22,
    y: 56,
    size: 26,
    depth: 0.4,
  },
  {
    id: 'notes',
    label: 'Notes',
    color: 'amber',
    node: <StickyNote />,
    x: 66,
    y: 28,
    size: 17,
    depth: 0.3,
  },
  {
    id: 'places',
    label: 'Places',
    color: 'green',
    node: <MapPin />,
    x: 40,
    y: 76,
    size: 14,
    depth: 0.8,
  },
  {
    id: 'calendar',
    label: 'Calendar',
    color: 'red',
    node: <Calendar />,
    x: 64,
    y: 75,
    size: 18,
    depth: 0.6,
  },
  {
    id: 'camera',
    label: 'Camera',
    color: 'purple',
    node: <Camera />,
    x: 12,
    y: 26,
    size: 13,
    depth: 0.9,
  },
  {
    id: 'music',
    label: 'Music',
    color: 'orange',
    node: <Music />,
    x: 90,
    y: 74,
    size: 12,
    depth: 0.8,
  },
]

const DEFAULTS = {
  avatarId: AVATARS[0]?.id ?? '',
  tint: 'lavender' as PaletteColor,
  tone: 'soft' as AvatarConstellationTone,
  tileTone: 'plain' as AvatarConstellationTileTone,
  tileShape: 'circle' as AvatarConstellationShape,
  shuffle: 0,
  centerSize: 38,
  spread: 1,
  rings: false,
  driftSpeed: 1,
  drift: true,
  parallax: true,
  count: 6,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'center',
    type: '{ src: string; name: string }',
    description: 'The avatar in the middle disc. name becomes its alt text. Required.',
  },
  {
    name: 'satellites',
    type: '{ id, node, x, y, size, depth?, color?, label? }[]',
    description:
      'Tiles around the disc. x, y and size are percentages of the stage; node is any icon or element; color is a palette name or any CSS colour. Required.',
  },
  {
    name: 'tint',
    type: `${CONSTELLATION_COLOR_NAMES.map((name) => `'${name}'`).join(' | ')} | string`,
    default: "'lavender'",
    description: 'Colour of the centre disc: any agent bot colour, or any CSS colour.',
  },
  {
    name: 'tone',
    type: "'soft' | 'solid'",
    default: "'soft'",
    description: 'A pastel of the centre colour, or the flat colour itself.',
  },
  {
    name: 'tileTone',
    type: "'plain' | 'soft' | 'solid'",
    default: "'plain'",
    description: 'How tiles wear their color: on the icon only, as a pastel, or filled.',
  },
  {
    name: 'tileShape',
    type: "'circle' | 'rounded' | 'square'",
    default: "'circle'",
    description: 'Outline of the tiles.',
  },
  {
    name: 'spread',
    type: 'number',
    default: '1',
    description: 'How far the tiles sit from the centre. Below 1 pulls them in.',
  },
  {
    name: 'rings',
    type: 'boolean',
    default: 'false',
    description: 'Faint orbit rings in the centre colour.',
  },
  {
    name: 'driftSpeed',
    type: 'number',
    default: '1',
    description: 'Drift speed; 2 is twice as fast.',
  },
  {
    name: 'centerSize',
    type: 'number',
    default: '38',
    description: 'Diameter of the centre disc, as a percentage of the stage.',
  },
  {
    name: 'drift',
    type: 'boolean',
    default: 'true',
    description: 'Slow, desynced circular drift per tile. Off for reduced motion.',
  },
  {
    name: 'parallax',
    type: 'boolean',
    default: 'true',
    description: 'Tiles follow the pointer; higher depth moves more.',
  },
  {
    name: 'onCenterClick',
    type: '() => void',
    description: 'Called when the avatar is clicked, as the wave starts.',
  },
  {
    name: 'onSatelliteClick',
    type: '(satellite) => void',
    description: 'Makes every tile a button.',
  },
  { name: 'header / children', type: 'ReactNode', description: 'Slots above and below the stage.' },
  {
    name: 'stageClassName',
    type: 'string',
    description: 'Classes for the square stage (default max-w-lg).',
  },
]

export function AvatarConstellationPage() {
  const settings = useDemoSettings(DEFAULTS)
  const {
    avatarId,
    tint,
    tone,
    tileTone,
    tileShape,
    shuffle,
    centerSize,
    spread,
    rings,
    drift,
    driftSpeed,
    parallax,
    count,
  } = settings.values
  const satellites = SATELLITES.slice(0, count).map((satellite, index) =>
    shuffle ? { ...satellite, color: tileColor(index, shuffle) } : satellite,
  )
  const [run, setRun] = useState(0)
  const [waves, setWaves] = useState(0)

  const avatar = AVATARS.find((item) => item.id === avatarId) ?? AVATARS[0]

  const usage = toUsageSnippet({
    component: 'AvatarConstellation',
    from: '@/components/ui/avatar-constellation',
    props: {
      center: { expression: '{ src: avatar.imageUrl, name: avatar.name }' },
      satellites: { expression: 'satellites' },
      tint,
      tone,
      tileTone,
      tileShape,
      centerSize,
      spread,
      rings,
      drift,
      driftSpeed,
      parallax,
    },
    defaults: {
      tint: 'lavender',
      tone: 'soft',
      tileTone: 'plain',
      tileShape: 'circle',
      centerSize: 38,
      spread: 1,
      rings: false,
      drift: true,
      driftSpeed: 1,
      parallax: true,
    },
    children: '<h2 className="text-4xl font-semibold">Your space</h2>',
  })

  return (
    <DemoPage
      eyebrow="ui / avatar-constellation"
      title="Avatar Constellation"
      description="A big avatar disc ringed by app tiles. The tiles spring out from behind it, drift in slow circles, lean with the pointer by depth, and pulse outward when you click the avatar."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <div className="flex flex-col gap-2.5">
            <DemoControlLabel>Avatar</DemoControlLabel>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Avatar">
              {AVATARS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.name}
                  aria-pressed={item.id === avatarId}
                  onClick={() => settings.set('avatarId', item.id)}
                  className={cn(
                    'size-11 overflow-hidden rounded-full bg-muted ring-1 ring-border transition-transform active:scale-95',
                    'outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    item.id === avatarId && 'ring-2 ring-primary',
                  )}
                >
                  <img src={item.imageUrl} alt="" className="size-full object-contain p-0.5" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            <DemoControlLabel>Centre colour</DemoControlLabel>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Centre colour">
              {CONSTELLATION_COLOR_NAMES.map((name) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  aria-label={name}
                  aria-pressed={name === tint}
                  onClick={() => settings.set('tint', name)}
                  className={cn(
                    'size-7 rounded-full ring-1 ring-foreground/10 transition-transform active:scale-95',
                    'outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    name === tint && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
                  )}
                  style={{ backgroundColor: CONSTELLATION_COLORS[name] }}
                />
              ))}
            </div>
          </div>
          <DemoControlGroup
            title="Centre tone"
            options={TONES}
            value={tone}
            onChange={(next) => settings.set('tone', next)}
          />
          <DemoControlGroup
            title="Tile tone"
            options={TILE_TONES}
            value={tileTone}
            onChange={(next) => settings.set('tileTone', next)}
          />
          <DemoControlGroup
            title="Tile shape"
            options={TILE_SHAPES}
            value={tileShape}
            onChange={(next) => settings.set('tileShape', next)}
          />
          <DemoSwitch
            label="Drift"
            checked={drift}
            onCheckedChange={(next) => settings.set('drift', next)}
          />
          <DemoSwitch
            label="Orbit rings"
            checked={rings}
            onCheckedChange={(next) => settings.set('rings', next)}
          />
          <DemoSwitch
            label="Parallax"
            checked={parallax}
            onCheckedChange={(next) => settings.set('parallax', next)}
          />
          <DemoSlider
            label="Satellites"
            value={count}
            onValueChange={(next) => settings.set('count', next)}
            min={3}
            max={8}
          />
          <DemoSlider
            label="Centre size"
            value={centerSize}
            onValueChange={(next) => settings.set('centerSize', next)}
            min={24}
            max={56}
          />
          <DemoSlider
            label="Spread"
            value={spread}
            onValueChange={(next) => settings.set('spread', next)}
            min={0.7}
            max={1.1}
            step={0.05}
          />
          <DemoSlider
            label="Drift speed"
            value={driftSpeed}
            onValueChange={(next) => settings.set('driftSpeed', next)}
            min={0.5}
            max={4}
            step={0.5}
          />
          <DemoAction
            onClick={() => {
              settings.set('shuffle', shuffle + 1)
              if (tileTone === 'plain') settings.set('tileTone', 'solid')
            }}
          >
            Shuffle tile colours
          </DemoAction>
          <DemoAction onClick={() => setRun((n) => n + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/avatar-constellation/'], usage, props: PROPS }}
    >
      <AvatarConstellation
        key={run}
        center={{ src: avatar?.imageUrl ?? '', name: avatar?.name ?? 'Avatar' }}
        satellites={satellites}
        tint={tint}
        tone={tone}
        tileTone={tileTone}
        tileShape={tileShape}
        centerSize={centerSize}
        spread={spread}
        rings={rings}
        drift={drift}
        driftSpeed={driftSpeed}
        parallax={parallax}
        onCenterClick={() => setWaves((n) => n + 1)}
        header={
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Your space
          </p>
        }
      >
        <h2 className="pb-4 text-center text-4xl font-semibold tracking-tight sm:text-5xl">
          Everything, in orbit
        </h2>
        <p className="sr-only" aria-live="polite">
          {waves > 0 ? `Waved ${waves} times` : ''}
        </p>
      </AvatarConstellation>
    </DemoPage>
  )
}
