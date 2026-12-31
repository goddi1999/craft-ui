import { PanelRight, Pause, Play } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { ChapterPlayer } from '@/components/ui/chapter-player'
import { Segmented } from '@/components/ui/segmented-control'
import { cn } from '@/lib/utils'

import { CameraBar } from './CameraBar'
import { DisplayPicker } from './DisplayPicker'
import { FINISH_NAMES, MACBOOK_FINISHES, MACBOOK_SIZES } from './macbook-pro.constants'
import { PARTS, specsOf } from './macbook-pro.specs'
import type {
  MacBookFilm,
  MacBookFinish,
  MacBookModelHandle,
  MacBookShowcaseProps,
  MacBookSize,
  MacBookView,
} from './macbook-pro.types'
import { cameraLine } from './macbook-pro.utils'
import { MacBookModel } from './MacBookModel'
import { FILMS } from './stage/films'

const SWATCHES: Record<MacBookFinish, string> = {
  'space-black': 'linear-gradient(145deg, #4a4b50, #1b1b1e)',
  silver: 'linear-gradient(145deg, #f1f1f2, #a9aaad)',
}
const SIZE_OPTIONS = MACBOOK_SIZES.map((value) => ({ value, label: `${value}″` }))
const FILM_LABELS: Record<MacBookFilm, string> = { film: 'Play film', reveal: 'Play reveal' }
const FILM_NAMES = Object.keys(FILM_LABELS) as MacBookFilm[]
/** From here the display is in the picture. */
const SEES_DISPLAY: readonly MacBookView[] = ['hero', 'display', 'keyboard']
const press =
  'transition-transform duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none'
const ring = 'outline-none focus-visible:ring-2 focus-visible:ring-white/70'

/**
 * The model with its controls: size, finish, a button for every part, the spec sheet of that part
 * in a panel that slides in from the side, and the two films with their steps on a ruler. It is dark whatever the page around it is.
 */
export function MacBookShowcase({
  defaultSize = '14',
  defaultFinish = 'space-black',
  defaultSpecsOpen = false,
  displays = [],
  defaultDisplay,
  wallpaper,
  logo,
  animated,
  className,
  ...props
}: MacBookShowcaseProps) {
  const [size, setSize] = useState<MacBookSize>(defaultSize)
  const [finish, setFinish] = useState<MacBookFinish>(defaultFinish)
  const [view, setView] = useState<MacBookView>('hero')
  const [playing, setPlaying] = useState<MacBookFilm | null>(null)
  const [specsOpen, setSpecsOpen] = useState(defaultSpecsOpen)
  const [displayId, setDisplayId] = useState(defaultDisplay)
  const display = displays.find(({ id }) => id === displayId) ?? displays[0]
  const specsId = useId()
  const model = useRef<MacBookModelHandle>(null)
  const cameraText = useRef<HTMLSpanElement>(null)

  const [part, setPart] = useState(PARTS[0])
  const handleView = (next: MacBookView) => {
    // the same part again: back to its own angle after a drag or a zoom
    if (next === view && !playing) model.current?.reset()
    setView(next)
    const match = PARTS.find((entry) => entry.view === next)
    if (match) setPart(match)
  }

  const handleDisplay = (id: string) => {
    setDisplayId(id)
    // a new picture on a display nobody sees would look like a button that does nothing
    if (!playing && !SEES_DISPLAY.includes(view)) handleView('hero')
  }

  const handleFilm = (name: MacBookFilm) => {
    if (playing === name) return model.current?.stop()
    setPlaying(name)
  }

  return (
    <div
      data-slot="macbook-showcase"
      className={cn(
        'dark @container relative isolate overflow-hidden bg-black text-neutral-100',
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 @2xl:p-6">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">MacBook Pro</h2>
          <p className="text-sm text-neutral-400">
            {size}-inch · {FINISH_NAMES[finish]}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div role="radiogroup" aria-label="Finish" className="flex gap-2">
            {MACBOOK_FINISHES.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={finish === name}
                aria-label={FINISH_NAMES[name]}
                onClick={() => setFinish(name)}
                className={cn('grid size-11 place-items-center rounded-full', press, ring)}
              >
                <span
                  className={cn(
                    'size-6 rounded-full ring-1 ring-white/25 ring-offset-2 ring-offset-black',
                    finish === name && 'ring-2 ring-white',
                  )}
                  style={{ background: SWATCHES[name] }}
                />
              </button>
            ))}
          </div>
          <Segmented<MacBookSize>
            label="Size"
            options={SIZE_OPTIONS}
            value={size}
            onValueChange={setSize}
          />
        </div>
      </div>

      <div className="relative overflow-hidden">
        <MacBookModel
          ref={model}
          size={size}
          finish={finish}
          view={view}
          onViewChange={handleView}
          onPlayingChange={(on) => !on && setPlaying(null)}
          onCameraChange={(camera) => {
            if (cameraText.current) cameraText.current.textContent = cameraLine(camera)
          }}
          wallpaper={display ? display.wallpaper : wallpaper}
          screen={display?.screen}
          logo={logo}
          animated={animated}
          className={cn(
            'max-sm:aspect-square',
            // the model makes room for the sheet beside it
            '@3xl:transition-[translate] @3xl:duration-250 @3xl:ease-[cubic-bezier(0.23,1,0.32,1)]',
            'motion-reduce:transition-none',
            specsOpen && '@3xl:-translate-x-36',
          )}
        />
        {/* closed, the sheet is out of the way: beside the model on a wide card, gone on a narrow one */}
        <div
          id={specsId}
          inert={!specsOpen}
          className={cn(
            'border-white/10 @3xl:absolute @3xl:inset-y-0 @3xl:right-0 @3xl:w-72 @3xl:border-l',
            '@3xl:bg-black/70 @3xl:backdrop-blur-md',
            '@3xl:transition-[translate,opacity] @3xl:duration-250 @3xl:ease-[cubic-bezier(0.23,1,0.32,1)]',
            'motion-reduce:transition-none',
            !specsOpen && '@max-3xl:hidden @3xl:translate-x-full @3xl:opacity-0',
          )}
        >
          <section
            aria-live="polite"
            className="flex flex-col gap-4 overflow-y-auto p-4 @2xl:p-6 @3xl:absolute @3xl:inset-0"
          >
            <div>
              <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
                Spec sheet · {size}-inch
              </p>
              <h3 className="mt-1 text-base font-semibold">{part.title}</h3>
            </div>
            <dl key={`${part.view}-${size}`} className="grid gap-2.5 text-[0.8125rem] leading-snug">
              {specsOf(part.view, size).map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[5.5rem_1fr] gap-3">
                  <dt className="text-neutral-400">{label}</dt>
                  <dd className="text-neutral-100 tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-auto text-xs text-neutral-400">
              Drag to look round it. Pinch, or scroll with ⌘ or Ctrl, to zoom.
            </p>
          </section>
        </div>
      </div>

      {playing && (
        <ChapterPlayer
          key={playing}
          label={FILM_LABELS[playing].replace('Play ', 'The ')}
          stage={false}
          precise
          chapters={FILMS[playing].chapters}
          duration={FILMS[playing].seconds}
          autoPlay={animated !== false}
          onTimeChange={(seconds) => model.current?.seek(playing, seconds)}
          className="max-w-none animate-in border-t border-white/10 px-4 pb-3 duration-200 fade-in-0 @2xl:px-6"
        />
      )}
      {displays.length > 1 && display ? (
        <DisplayPicker displays={displays} value={display.id} onValueChange={handleDisplay} />
      ) : null}
      <CameraBar
        lineRef={cameraText}
        onZoom={(factor) => model.current?.zoomBy(factor)}
        onReset={() => model.current?.reset()}
        getCamera={() => model.current?.getCamera()}
      />

      <div className="flex items-center gap-2 overflow-x-auto border-t border-white/10 p-4 @2xl:px-6">
        {FILM_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => handleFilm(name)}
            className={cn(
              'flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium',
              name === 'film' ? 'bg-white text-black' : 'bg-white/12 text-white',
              press,
              ring,
            )}
          >
            {playing === name ? <Pause className="size-4" /> : <Play className="size-4" />}
            {playing === name ? 'Stop' : FILM_LABELS[name]}
          </button>
        ))}
        <div role="tablist" aria-label="Parts" className="flex gap-1">
          {PARTS.map((entry) => (
            <button
              key={entry.view}
              type="button"
              role="tab"
              aria-selected={part.view === entry.view && view === entry.view}
              onClick={() => handleView(entry.view)}
              className={cn(
                'h-11 shrink-0 rounded-full px-4 text-sm text-neutral-400 transition-colors duration-150',
                'hover:text-white aria-selected:bg-white/12 aria-selected:text-white',
                press,
                ring,
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={specsOpen}
          aria-controls={specsId}
          onClick={() => setSpecsOpen((open) => !open)}
          className={cn(
            'ml-auto flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm text-neutral-400',
            'transition-colors duration-150 hover:text-white aria-expanded:bg-white/12 aria-expanded:text-white',
            press,
            ring,
          )}
        >
          <PanelRight className="size-4" />
          Specs
        </button>
      </div>
    </div>
  )
}
