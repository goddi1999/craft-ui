import { useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import type { KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { useHighlights } from './highlights-carousel.context'
import type { HighlightsControlsProps, HighlightsStatus } from './highlights-carousel.types'
import { useControlsIntro } from './use-controls-intro'

const RING =
  'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--highlights-ring)'

function Bubble({ part }: { part: string }) {
  return (
    <span
      aria-hidden
      data-slot="highlights-bubble"
      data-part={part}
      className="absolute top-1/2 left-1/2 -z-1 rounded-[28px]"
    />
  )
}

/** The button shows what a press does. */
function StatusIcon({ status }: { status: HighlightsStatus }) {
  return (
    <svg
      aria-hidden
      data-slot="highlights-play-icon"
      viewBox="0 0 56 56"
      className="size-14"
      fill="currentColor"
      stroke="currentColor"
      strokeLinejoin="round"
    >
      {status === 'playing' ? (
        <path d="M21.4 20.7h3.2v14.6h-3.2zM31.4 20.7h3.2v14.6h-3.2z" strokeWidth="2.8" />
      ) : null}
      {status === 'paused' ? <path d="M23.4 20.8v14.4L35.8 28z" strokeWidth="2.8" /> : null}
      {status === 'ended' ? (
        <>
          <path
            d="M36.3 28.6A8.3 8.3 0 1 1 28 20.3h1.6"
            fill="none"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M26.6 15.4l4.9 4.9-4.9 4.9"
            fill="none"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        </>
      ) : null}
    </svg>
  )
}

function getTarget(key: string, index: number, count: number) {
  if (key === 'ArrowRight') return (index + 1) % count
  if (key === 'ArrowLeft') return (index - 1 + count) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}

function Dots() {
  const { id, labels, index: chosen, fillRef, goTo } = useHighlights()

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = getTarget(event.key, chosen, labels.length)
    if (target === null) return
    event.preventDefault()
    goTo(target)
    event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus()
  }

  return (
    <div role="tablist" className="flex items-center gap-4" onKeyDown={handleKeyDown}>
      {labels.map((label, index) => {
        const isChosen = index === chosen
        return (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${id}-dot-${index}`}
            aria-controls={`${id}-card-${index}`}
            aria-selected={isChosen}
            aria-label={label}
            tabIndex={isChosen ? 0 : -1}
            data-slot="highlights-dot"
            data-part="dot"
            onClick={() => goTo(index)}
            className={cn(
              'group/dot relative h-2 shrink-0 rounded-full after:absolute after:-inset-2',
              isChosen ? 'cursor-default' : 'cursor-pointer',
              RING,
            )}
          >
            <span
              className={cn(
                'block size-full overflow-hidden rounded-full bg-(--highlights-dot) transition-colors duration-250 ease-linear',
                !isChosen && 'group-hover/dot:bg-(--highlights-dot-hover)',
              )}
            >
              {isChosen ? (
                <span
                  ref={fillRef}
                  className="block size-full [transform:translateX(-101%)] rounded-full bg-(--highlights-dot-active)"
                />
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** The pill with one dot per slide and the round play button beside it. */
export function HighlightsControls({
  playLabel = 'Play highlights',
  pauseLabel = 'Pause highlights',
  replayLabel = 'Replay highlights',
  className,
  ...props
}: HighlightsControlsProps) {
  const { status, toggle, viewportRef } = useHighlights()
  const controlsRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const hasArrived = useInView(viewportRef, { amount: 0.5, once: true })
  const intro = useControlsIntro(controlsRef, hasArrived, prefersReducedMotion)
  const buttonLabel = { playing: pauseLabel, paused: playLabel, ended: replayLabel }[status]

  return (
    <div
      ref={controlsRef}
      data-slot="highlights-controls"
      data-part="controls"
      data-intro={intro}
      className={cn(
        'pointer-events-none sticky bottom-8 z-2 mt-12 flex justify-center gap-4 @max-[1068px]:mt-10 @max-[734px]:bottom-5 @max-[734px]:mt-8 @max-[734px]:[--highlights-dot-width:32px]',
        className,
      )}
      {...props}
    >
      {intro === 'playing' ? (
        <span
          aria-hidden
          data-slot="highlights-drop"
          data-part="drop"
          className="absolute top-0 left-1/2 rounded-full bg-(--highlights-control)"
        />
      ) : null}
      <div
        data-part="pill"
        className="pointer-events-auto relative isolate flex h-14 items-center px-6"
      >
        <Bubble part="pill-bubble" />
        <Dots />
      </div>
      <div data-part="button" className="pointer-events-auto relative isolate size-14">
        <Bubble part="button-bubble" />
        <button
          type="button"
          aria-label={buttonLabel}
          data-slot="highlights-play-button"
          onClick={toggle}
          className={cn(
            'size-14 cursor-pointer rounded-full text-(--highlights-control-foreground) transition-colors duration-100 ease-linear active:bg-(--highlights-control-pressed) hover:not-active:bg-(--highlights-control-hover)',
            RING,
          )}
        >
          <StatusIcon status={status} />
        </button>
      </div>
    </div>
  )
}
