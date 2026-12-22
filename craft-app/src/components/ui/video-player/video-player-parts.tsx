import { Tooltip } from '@base-ui/react/tooltip'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from 'react'

import { cn } from '@/lib/utils'

import {
  ARRIVE,
  NO_AIM,
  RISE,
  RISE_IN,
  SEEK_TIP,
  SINK_OUT,
  SPEED_IN,
  SPEED_OUT,
  TIP_IN,
  TIP_OUT,
  TUCK_GAP,
  TUCK_IN,
  TUCK_OUT,
} from './video-player.constants'
import type { Aim, Section } from './video-player.types'
import { clock, indexAt, useLive, type Live } from './video-player.utils'

export type AimStore = Live<Aim>
export type BarTipHandle = ReturnType<typeof Tooltip.createHandle<string>>

const useAim = (store: AimStore) => useLive(store, NO_AIM)

/** A label that rolls up out of a blur when it changes, and eases its width to the new text. */
export function SpeedLabel({ speed }: { speed: number }) {
  const still = useReducedMotion()
  const sizer = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState<number>()
  /* no width transition on the first measure, or it would grow in from nothing */
  const [settled, setSettled] = useState(false)
  const label = `${String(speed)}×`
  const rise = still ? 0 : 6
  const blur = still ? 'blur(0px)' : 'blur(2px)'

  useEffect(() => {
    const element = sizer.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.borderBoxSize[0].inlineSize))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (width === undefined || settled) return
    const frame = requestAnimationFrame(() => setSettled(true))
    return () => cancelAnimationFrame(frame)
  }, [width, settled])

  return (
    <span
      className={cn(
        'relative inline-grid',
        settled &&
          'transition-[width] duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
      )}
      style={{ width }}
    >
      <span
        ref={sizer}
        aria-hidden
        className="invisible col-start-1 row-start-1 w-max whitespace-nowrap"
      >
        {label}
      </span>
      <AnimatePresence initial={false}>
        <motion.span
          key={label}
          className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
          initial={{ opacity: 0, y: rise, filter: blur }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: SPEED_IN }}
          exit={{ opacity: 0, y: -rise, filter: blur, transition: SPEED_OUT }}
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** The tooltip's text, rolling between the labels of the buttons it moves across. */
function TipLabel({ text }: { text: string }) {
  const still = useReducedMotion()
  const rise = still ? 0 : 5
  const blur = still ? 'blur(0px)' : 'blur(2px)'
  return (
    <span className="relative inline-grid">
      <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-nowrap">
        {text}
      </span>
      <AnimatePresence initial={false}>
        <motion.span
          key={text}
          className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
          initial={{ opacity: 0, y: rise, filter: blur }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: TIP_IN }}
          exit={{ opacity: 0, y: -rise, filter: blur, transition: TIP_OUT }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** A slot that folds to nothing, its content sinking into a blur, when `shown` is false. */
export function Tuck({
  shown,
  side,
  children,
}: {
  shown: boolean
  side: 'start' | 'end'
  children: ReactNode
}) {
  const still = useReducedMotion()
  const slot = still ? { duration: 0 } : shown ? TUCK_IN : TUCK_OUT
  const margin = side === 'start' ? 'marginInlineStart' : 'marginInlineEnd'
  /* while the slot is narrower than its button, the button spills over its neighbours and
     would catch a click meant for them (a press on Play that lands on Mute as it unfolds), so
     the slot clips until it is fully open; open, it lets the focus ring show */
  const [open, setOpen] = useState(shown)
  return (
    <motion.div
      data-slot="video-tucked"
      initial={false}
      animate={{ width: shown ? 'auto' : 0, [margin]: shown ? TUCK_GAP : 0 }}
      transition={slot}
      onAnimationStart={() => setOpen(false)}
      onAnimationComplete={() => setOpen(shown)}
      className={cn('flex shrink-0 justify-center', !open && 'overflow-hidden')}
    >
      <motion.div
        /* folded, it ignores the pointer; focus still reaches it, and focus brings it out */
        className={cn('flex shrink-0', !shown && 'pointer-events-none')}
        initial={false}
        animate={
          shown
            ? { opacity: 1, y: 0, filter: 'blur(0px)' }
            : { opacity: 0, y: still ? 0 : RISE, filter: still ? 'blur(0px)' : 'blur(2px)' }
        }
        transition={shown ? RISE_IN : SINK_OUT}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

/** A control-bar button that shares the one tooltip, which glides to it and rolls its label. */
export function TipButton({
  handle,
  tip,
  ...props
}: { handle: BarTipHandle; tip: string } & ComponentProps<'button'>) {
  return (
    <Tooltip.Trigger handle={handle} payload={tip} closeOnClick={false} delay={400} {...props} />
  )
}

/** The seek bar: one segment per chapter, filled to the playhead, with an aim line and thumb. */
function SeekTrack({
  aim,
  playhead,
  sections,
  duration,
  scrubbing,
}: {
  aim: AimStore
  playhead: Live<number>
  sections: Section[]
  duration: number
  scrubbing: boolean
}) {
  const { at, hovering } = useAim(aim)
  const time = useLive(playhead, 0)
  const aimIndex = hovering && at !== null ? indexAt(sections, at * duration) : null
  const playingIndex = indexAt(sections, time)
  const progress = duration > 0 ? Math.min(1, time / duration) : 0
  return (
    <div className="relative flex h-[5px] items-center gap-0.5 rounded-full group-focus-visible/seek:ring-2 group-focus-visible/seek:ring-white/70">
      {sections.map((section, i) => {
        const length = section.end - section.start
        const fill = length > 0 ? Math.min(1, Math.max(0, (time - section.start) / length)) : 0
        return (
          <div
            key={section.start}
            data-slot="video-seek-chapter"
            className={cn(
              'h-[3px] min-w-0 basis-0 overflow-hidden rounded-full bg-white/25 transition-[height] duration-150 ease-out group-focus-visible/seek:h-[5px] motion-reduce:transition-none',
              (aimIndex === i || (scrubbing && playingIndex === i)) && 'h-[5px]',
            )}
            style={{ flexGrow: length > 0 ? length : 1 }}
          >
            <div
              className="h-full origin-left rounded-full bg-white"
              style={{ transform: `scaleX(${String(fill)})` }}
            />
          </div>
        )
      })}
      {hovering && at !== null ? (
        <div
          aria-hidden
          data-slot="video-seek-aim"
          className="pointer-events-none absolute top-1/2 h-3.5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          style={{ left: `${String(at * 100)}%` }}
        />
      ) : null}
      <div
        aria-hidden
        data-slot="video-seek-thumb"
        className={cn(
          'pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-white shadow-sm transition-[scale] duration-150 ease-out group-hover/seek:scale-100 group-focus-visible/seek:scale-100 motion-reduce:transition-none',
          scrubbing && 'scale-100',
        )}
        style={{ left: `${String(progress * 100)}%` }}
      />
    </div>
  )
}

export function PlayClock({ playhead, duration }: { playhead: Live<number>; duration: number }) {
  const time = useLive(playhead, 0)
  return (
    <p
      /* a narrow player has no room for it beside every button; the seek bar still tells
         the time */
      className="ms-3.5 font-mono text-[0.8125rem] whitespace-nowrap text-white/80 tabular-nums @max-sm:hidden"
    >
      {clock(time)} / {clock(duration)}
    </p>
  )
}

/** The seek slider: a tooltip trigger whose tooltip shows the aimed time and follows the
 *  pointer. */
export function SeekSlider({
  handle,
  playhead,
  aim,
  sections,
  duration,
  scrubbing,
  ...handlers
}: {
  handle: BarTipHandle
  playhead: Live<number>
  aim: AimStore
  sections: Section[]
  duration: number
  scrubbing: boolean
} & Pick<
  ComponentProps<'div'>,
  | 'onPointerDown'
  | 'onPointerEnter'
  | 'onPointerMove'
  | 'onPointerLeave'
  | 'onPointerUp'
  | 'onPointerCancel'
>) {
  const time = useLive(playhead, 0)
  const chapter = sections.length > 1 ? sections[indexAt(sections, time)].title : ''
  return (
    <Tooltip.Trigger
      handle={handle}
      payload={SEEK_TIP}
      closeOnClick={false}
      delay={0}
      render={
        <div
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${clock(time)} of ${clock(duration)}${chapter ? `, ${chapter}` : ''}`}
          onFocus={() => {
            if (!aim.get().hovering) aim.set(NO_AIM, true)
          }}
          {...handlers}
          className="group/seek -my-2 cursor-crosshair touch-none py-2 outline-none"
        />
      }
    >
      <SeekTrack
        aim={aim}
        playhead={playhead}
        sections={sections}
        duration={duration}
        scrubbing={scrubbing}
      />
    </Tooltip.Trigger>
  )
}

function SeekLabel({
  aim,
  playhead,
  duration,
}: {
  aim: AimStore
  playhead: Live<number>
  duration: number
}) {
  const { at } = useAim(aim)
  const time = useLive(playhead, 0)
  return (
    <span className="font-mono tabular-nums">
      {clock(at === null ? time : at * duration)}
      <span className="text-white/55"> / {clock(duration)}</span>
    </span>
  )
}

/** The popup for one payload. Over the seek bar it shifts to follow the pointer; arriving there
 *  from a button it glides first, then tracks without easing. */
function BarTipPopup({
  payload,
  aim,
  container,
  children,
}: {
  payload: string | undefined
  aim: AimStore
  container: RefObject<HTMLElement | null> | undefined
  children: ReactNode
}) {
  const { shift } = useAim(aim)
  const [last, setLast] = useState(payload)
  const [arriving, setArriving] = useState(false)
  if (payload !== last) {
    setLast(payload)
    setArriving(payload === SEEK_TIP && last !== undefined && last !== SEEK_TIP)
  }
  useEffect(() => {
    if (!arriving) return
    const timer = window.setTimeout(() => setArriving(false), ARRIVE)
    return () => window.clearTimeout(timer)
  }, [arriving])
  const seeking = payload === SEEK_TIP
  return (
    <Tooltip.Portal container={container}>
      <Tooltip.Positioner
        side="top"
        sideOffset={seeking ? 10 : 8}
        alignOffset={seeking ? shift : 0}
        collisionPadding={8}
        data-tracking={(seeking && !arriving) || undefined}
        className="z-50 transition-[top,left,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none data-tracking:transition-none motion-reduce:transition-none"
      >
        <Tooltip.Popup className="pointer-events-none origin-(--transform-origin) rounded-[calc(var(--radius-md)*var(--video-scale,1))] bg-black/85 px-[calc(0.5rem*var(--video-scale,1))] py-[calc(0.25rem*var(--video-scale,1))] text-[length:calc(0.75rem*var(--video-scale,1))] text-white ring-1 ring-white/10 transition-[opacity,scale] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          {children}
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  )
}

/** The one tooltip every control shares. */
export function BarTip({
  handle,
  aim,
  playhead,
  duration,
  container,
}: {
  handle: BarTipHandle
  aim: AimStore
  playhead: Live<number>
  duration: number
  container: RefObject<HTMLElement | null> | undefined
}) {
  return (
    <Tooltip.Root handle={handle} disableHoverablePopup>
      {({ payload }) => (
        <BarTipPopup payload={payload} aim={aim} container={container}>
          {payload === SEEK_TIP ? (
            <SeekLabel aim={aim} playhead={playhead} duration={duration} />
          ) : (
            <TipLabel text={payload ?? ''} />
          )}
        </BarTipPopup>
      )}
    </Tooltip.Root>
  )
}
