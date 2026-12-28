import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Mic, Square } from 'lucide-react'

import { cn } from '@/lib/utils'

import { SandText } from './SandText'
import { useSandCanvas } from './use-sand-canvas'
import { SANDS } from './voice-sand.constants'
import type { TextHead, VoiceSandProps } from './voice-sand.types'

/** Seconds since it started to listen. Stands still once it stops, and starts from 0 again. */
function useSeconds(listening: boolean) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!listening) return
    const start = Date.now()
    const tick = () => setSeconds(Math.floor((Date.now() - start) / 1000))
    const first = window.setTimeout(tick, 0)
    const timer = window.setInterval(tick, 250)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [listening])

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** A dictation panel: a pile of sand moves with the voice, and blows its grains into words. */
export function VoiceSand({
  transcript,
  listening,
  level = 0.4,
  grain = 'glyph',
  color = 'white',
  placeholder = 'Listening…',
  onToggle,
  className,
  ...props
}: VoiceSandProps) {
  const still = useReducedMotion() ?? false
  const time = useSeconds(listening)
  const headRef = useRef<TextHead | null>(null)
  const canvas = useSandCanvas({ listening, level, grain, color, head: headRef, still })
  const sand = SANDS[color]
  const isLight = 'light' in sand

  return (
    <div
      data-slot="voice-sand"
      data-listening={listening || undefined}
      className={cn(
        'relative h-64 w-full sm:h-44 max-w-lg overflow-hidden rounded-3xl font-mono text-sm transition-colors duration-300',
        isLight ? 'bg-[#e4e3e8] text-[#242428]' : 'bg-[#1e1e1f] text-white',
        className,
      )}
      {...props}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 size-full',
          !isLight && 'drop-shadow-[0_0_3px_rgb(255_255_255/0.35)]',
        )}
      />
      {/* its own box from the panel's corner, so a letter's place is also its place on the canvas */}
      <p className="absolute inset-x-0 top-0 pt-5 pr-20 pl-5 sm:pr-24 leading-relaxed">
        {transcript ? (
          <SandText text={transcript} still={still} headRef={headRef} />
        ) : (
          <span className="opacity-70">{listening && placeholder}</span>
        )}
      </p>
      <p role="log" aria-label="Transcript" className="sr-only">
        {transcript}
      </p>
      <p className="absolute top-5 right-5 flex items-center gap-2 leading-relaxed tabular-nums">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full transition-opacity duration-200"
          style={{ backgroundColor: `rgb(${sand.top.join(' ')})`, opacity: listening ? 1 : 0.4 }}
        />
        <span className="opacity-75">{time}</span>
      </p>
      {onToggle && (
        <button
          type="button"
          aria-label={listening ? 'Stop listening' : 'Start listening'}
          onClick={onToggle}
          className={cn(
            'absolute right-4 bottom-4 grid size-12 place-items-center rounded-full transition-[transform,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-current active:scale-[0.95]',
            isLight ? 'bg-[#c9c8cf] hover:bg-[#bdbcc4]' : 'bg-[#343436] hover:bg-[#404043]',
          )}
        >
          {listening ? (
            <Square className="size-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Mic className="size-4.5" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  )
}
