import { Tooltip } from '@base-ui/react/tooltip'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'

import { cn } from '@/lib/utils'

import {
  CaptionsIcon,
  FullscreenIcon,
  MiniplayerIcon,
  PlayPauseIcon,
  VolumeIcon,
  YouTubeMark,
} from './video-player-icons'
import { BarTip, PlayClock, SeekSlider, SpeedLabel, TipButton, Tuck } from './video-player-parts'
import {
  CAPTION_SIZES,
  CHIP,
  IDLE,
  NEAR,
  NEAR_SLACK,
  NO_AIM,
  PRESS,
  RESTART,
  SCALED,
  SEEK,
  SPEEDS,
} from './video-player.constants'
import type { VideoPlayerProps } from './video-player.types'
import { createLive, indexAt, sectionsOf, useCoarsePointer } from './video-player.utils'

import './video-player.css'

/**
 * A native `<video>` with its own controls: play, mute, a clock, playback speed, captions with
 * adjustable size, miniplayer, fullscreen, and a chaptered seek bar with a tooltip that follows
 * the pointer. The side buttons tuck away until the pointer nears the bottom row, and the whole
 * bar hides after a moment of stillness while playing.
 *
 * Keys, with focus inside the player: Space or K play/pause, M mute, C captions, + and − caption
 * size, F fullscreen, ← and → seek 5 s, Shift+← and Shift+→ jump by chapter.
 */
export function VideoPlayer({
  className,
  captions = [],
  chapters = [],
  title,
  youtubeUrl,
  ...props
}: VideoPlayerProps) {
  const frame = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const row = useRef<HTMLDivElement>(null)

  const [barTip] = useState(() => Tooltip.createHandle<string>())
  /* its own view-transition name, so a page transition leaves a playing video alone */
  const sitOut = `video-player-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`
  const [playhead] = useState(() => createLive(0))
  const [aim] = useState(() => createLive(NO_AIM))

  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(Boolean(props.muted))
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState<number>(1)
  const [fullscreen, setFullscreen] = useState(false)
  const [miniplayer, setMiniplayer] = useState(false)
  const [captionsOn, setCaptionsOn] = useState(captions.some((track) => track.default))
  const [cue, setCue] = useState('')
  const [captionSize, setCaptionSize] = useState(1)
  const [idle, setIdle] = useState(false)
  const [scrubbing, setScrubbing] = useState(false)
  /* why the side buttons are out: the pointer is near the row, a key moved focus into it, or
     it is a touch screen with no pointer to come near */
  const [near, setNear] = useState(false)
  const [keyed, setKeyed] = useState(false)
  const touch = useCoarsePointer()
  const idleTimer = useRef(0)

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  /* the browser draws no captions: the track stays hidden and its cue is drawn over the picture */
  useEffect(() => {
    const track = video.current?.textTracks[0]
    if (!track) return
    track.mode = 'hidden'
    const read = () => {
      const active = track.activeCues?.[0]
      setCue(active instanceof VTTCue ? active.text : '')
    }
    track.addEventListener('cuechange', read)
    return () => track.removeEventListener('cuechange', read)
  }, [captions.length])

  useEffect(() => {
    const element = video.current
    if (!element) return
    const enter = () => setMiniplayer(true)
    const leave = () => setMiniplayer(false)
    element.addEventListener('enterpictureinpicture', enter)
    element.addEventListener('leavepictureinpicture', leave)
    return () => {
      element.removeEventListener('enterpictureinpicture', enter)
      element.removeEventListener('leavepictureinpicture', leave)
    }
  }, [])

  useEffect(() => () => window.clearTimeout(idleTimer.current), [])

  const wake = () => {
    setIdle(false)
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setIdle(true), IDLE)
  }
  const hidden = playing && idle && !scrubbing
  const full = near || keyed || scrubbing || touch

  const reach = (event: PointerEvent<HTMLDivElement>) => {
    const top = row.current?.getBoundingClientRect().top
    if (top === undefined) return
    setNear(event.clientY > top - NEAR - (near ? NEAR_SLACK : 0))
  }

  const toggle = () => {
    const element = video.current
    if (!element) return
    setPlaying(element.paused)
    if (element.paused) void element.play().catch(() => setPlaying(false))
    else element.pause()
  }
  const toggleMute = () => {
    const element = video.current
    if (!element) return
    element.muted = !element.muted
    setMuted(element.muted)
  }
  const nextSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed as (typeof SPEEDS)[number]) + 1) % SPEEDS.length]
    if (video.current) video.current.playbackRate = next
    setSpeed(next)
  }
  const toggleFullscreen = () => {
    const element = frame.current
    if (!element) return
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    else if (element.requestFullscreen) void element.requestFullscreen().catch(() => {})
    /* iPhone Safari: only the video element itself can go fullscreen */ else
      (
        video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
      )?.webkitEnterFullscreen?.()
  }
  const toggleMiniplayer = () => {
    const element = video.current
    if (!element) return
    if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => {})
    else void element.requestPictureInPicture?.().catch(() => {})
  }

  const seekTo = (seconds: number, fast = false) => {
    const element = video.current
    if (!element || !Number.isFinite(element.duration)) return
    const target = Math.min(element.duration, Math.max(0, seconds))
    if (fast && element.fastSeek) element.fastSeek(target)
    else element.currentTime = target
    playhead.set(target, true)
  }

  /* scrubbing seeks once a frame at most, and lands exactly on release */
  const scrubTarget = useRef(0)
  const scrubFrame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(scrubFrame.current), [])

  const fractionAt = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    return Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
  }
  const scrubAt = (event: PointerEvent<HTMLDivElement>) => {
    scrubTarget.current = fractionAt(event) * duration
    if (scrubFrame.current) return
    scrubFrame.current = requestAnimationFrame(() => {
      scrubFrame.current = 0
      seekTo(scrubTarget.current, true)
    })
  }
  const endScrub = () => {
    if (!scrubbing) return
    cancelAnimationFrame(scrubFrame.current)
    scrubFrame.current = 0
    seekTo(scrubTarget.current)
    setScrubbing(false)
  }
  const aimAt = (event: PointerEvent<HTMLDivElement>, now = false) => {
    const box = event.currentTarget.getBoundingClientRect()
    aim.set(
      {
        at: fractionAt(event),
        shift: event.clientX - box.left - box.width / 2,
        hovering: true,
      },
      now,
    )
  }

  const sections = sectionsOf(chapters, duration)
  const chaptered = sections.length > 1

  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const time = playhead.get()
    const playingIndex = indexAt(sections, time)
    if (event.target instanceof HTMLButtonElement && (event.key === ' ' || event.key === 'Enter'))
      return
    if (chaptered && event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      wake()
      const start = sections[playingIndex].start
      if (event.key === 'ArrowRight') seekTo(sections[playingIndex + 1]?.start ?? duration)
      else seekTo(time - start > RESTART ? start : (sections[playingIndex - 1]?.start ?? 0))
      return
    }
    const bigger = () => setCaptionSize(Math.min(CAPTION_SIZES.length - 1, captionSize + 1))
    const action = {
      ' ': toggle,
      k: toggle,
      m: toggleMute,
      c: () => setCaptionsOn(!captionsOn),
      '+': bigger,
      '=': bigger,
      '-': () => setCaptionSize(Math.max(0, captionSize - 1)),
      f: toggleFullscreen,
      ArrowLeft: () => seekTo(time - SEEK),
      ArrowRight: () => seekTo(time + SEEK),
    }[event.key]
    if (!action) return
    event.preventDefault()
    wake()
    action()
  }

  return (
    <div data-slot="video-player" className={cn('relative aspect-video w-full', className)}>
      <div
        ref={frame}
        dir="ltr"
        data-slot="video-player-frame"
        data-playing={playing || undefined}
        data-fullscreen={fullscreen || undefined}
        role="region"
        aria-label={title ?? 'Video player'}
        tabIndex={-1}
        onPointerMove={(event) => {
          wake()
          reach(event)
        }}
        onPointerLeave={() => {
          setNear(false)
          if (playing) setIdle(true)
        }}
        onFocusCapture={wake}
        onKeyDown={keys}
        style={{ viewTransitionName: sitOut, viewTransitionClass: 'video-player' } as CSSProperties}
        className={cn(
          'group/video @container absolute inset-0 isolate overflow-hidden rounded-xl bg-black outline-none',
          /* fullscreen: the controls grow with the screen */
          'data-fullscreen:rounded-none data-fullscreen:[--video-scale:1.25] data-fullscreen:lg:[--video-scale:1.5] data-fullscreen:2xl:[--video-scale:1.75]',
          hidden && 'cursor-none',
        )}
      >
        <video
          ref={video}
          playsInline
          preload="metadata"
          {...props}
          onClick={(event) => {
            toggle()
            /* keys keep working after a click on the picture */
            frame.current?.focus({ preventScroll: true })
            props.onClick?.(event)
          }}
          onDoubleClick={(event) => {
            toggleFullscreen()
            props.onDoubleClick?.(event)
          }}
          onPlay={(event) => {
            setPlaying(true)
            wake()
            props.onPlay?.(event)
          }}
          onPause={(event) => {
            setPlaying(false)
            setIdle(false)
            props.onPause?.(event)
          }}
          onTimeUpdate={(event) => {
            if (!scrubbing) playhead.set(event.currentTarget.currentTime, true)
            props.onTimeUpdate?.(event)
          }}
          onLoadedMetadata={(event) => {
            setDuration(event.currentTarget.duration)
            props.onLoadedMetadata?.(event)
          }}
          onDurationChange={(event) => {
            setDuration(event.currentTarget.duration)
            props.onDurationChange?.(event)
          }}
          onVolumeChange={(event) => {
            setMuted(event.currentTarget.muted)
            props.onVolumeChange?.(event)
          }}
          className="size-full object-cover"
        >
          {captions.map((track) => (
            <track
              key={track.src}
              kind="subtitles"
              src={track.src}
              srcLang={track.srcLang}
              label={track.label}
              default={track.default}
            />
          ))}
        </video>

        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-black/50 to-transparent transition-opacity duration-300 ease-out',
            hidden && 'opacity-0',
          )}
        />
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/60 to-transparent transition-opacity duration-300 ease-out',
            hidden && 'opacity-0',
          )}
        />

        <div
          data-slot="video-player-top"
          className={cn(
            SCALED,
            'pointer-events-none absolute inset-x-0 top-0 flex items-center gap-3 px-3.5 pt-3.5 pb-6 transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-opacity sm:px-4 sm:pt-4',
            hidden && '-translate-y-1 opacity-0',
          )}
        >
          {title ? (
            <p className="min-w-0 truncate text-base font-medium text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.4)]">
              {title}
            </p>
          ) : null}
          <div className="pointer-events-auto ms-auto flex items-center gap-2">
            {youtubeUrl ? (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className={cn(CHIP, 'px-2.5', hidden && 'pointer-events-none')}
              >
                <YouTubeMark />
                <span className="max-sm:sr-only">Watch on YouTube</span>
              </a>
            ) : null}
          </div>
        </div>

        {captionsOn && cue ? (
          <p
            dir="auto"
            className={cn(
              SCALED,
              'pointer-events-none absolute inset-x-6 bottom-4 mx-auto w-fit max-w-[80%] rounded-md bg-black/70 px-2.5 py-1 text-center leading-snug text-balance whitespace-pre-line text-white transition-transform duration-300 ease-out motion-reduce:transition-none',
              CAPTION_SIZES[captionSize],
              /* clear of the controls while they show */
              !hidden && '-translate-y-17',
            )}
          >
            {cue}
          </p>
        ) : null}

        <div
          data-slot="video-player-controls"
          className={cn(
            SCALED,
            'absolute inset-x-0 bottom-0 flex flex-col gap-3 px-3.5 pt-6 pb-3.5 transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-opacity sm:px-4 sm:pb-4',
            hidden && 'pointer-events-none translate-y-1 opacity-0',
          )}
          onFocus={(event) => setKeyed(event.target.matches(':focus-visible'))}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setKeyed(false)
          }}
        >
          <div ref={row} className="flex items-center">
            <TipButton
              handle={barTip}
              tip={playing ? 'Pause' : 'Play'}
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={toggle}
              className={cn(CHIP, 'w-8')}
            >
              <PlayPauseIcon playing={playing} transition={PRESS} size={14} />
            </TipButton>
            <Tuck shown={full} side="start">
              <TipButton
                handle={barTip}
                tip={muted ? 'Unmute' : 'Mute'}
                aria-label={muted ? 'Unmute' : 'Mute'}
                onClick={toggleMute}
                className={cn(CHIP, 'w-8')}
              >
                <VolumeIcon muted={muted} size={16} />
              </TipButton>
            </Tuck>
            <PlayClock playhead={playhead} duration={duration} />
            <div className="ms-auto flex items-center">
              <Tuck shown={full} side="end">
                <TipButton
                  handle={barTip}
                  tip="Playback speed"
                  aria-label={`Playback speed, ${String(speed)}×`}
                  onClick={nextSpeed}
                  className={cn(CHIP, 'px-2.5 tabular-nums')}
                >
                  <SpeedLabel speed={speed} />
                </TipButton>
              </Tuck>
              {captions.length > 0 ? (
                <Tuck shown={full} side="end">
                  <TipButton
                    handle={barTip}
                    tip={captionsOn ? 'Captions off' : 'Captions'}
                    aria-label="Captions"
                    aria-pressed={captionsOn}
                    onClick={() => setCaptionsOn(!captionsOn)}
                    className={cn(CHIP, 'w-8')}
                  >
                    <CaptionsIcon on={captionsOn} />
                  </TipButton>
                </Tuck>
              ) : null}
              <Tuck shown={full} side="end">
                <TipButton
                  handle={barTip}
                  tip={miniplayer ? 'Exit miniplayer' : 'Miniplayer'}
                  aria-label={miniplayer ? 'Exit miniplayer' : 'Miniplayer'}
                  aria-pressed={miniplayer}
                  onClick={toggleMiniplayer}
                  className={cn(CHIP, 'w-8')}
                >
                  <MiniplayerIcon />
                </TipButton>
              </Tuck>
              <button
                type="button"
                aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                aria-pressed={fullscreen}
                onClick={toggleFullscreen}
                className={cn(CHIP, 'px-2.5 max-sm:w-8 max-sm:px-0')}
              >
                <FullscreenIcon on={fullscreen} />
                <span aria-hidden className="max-sm:hidden">
                  Fullscreen
                </span>
              </button>
            </div>
          </div>

          <SeekSlider
            handle={barTip}
            playhead={playhead}
            aim={aim}
            sections={sections}
            duration={duration}
            scrubbing={scrubbing}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              setScrubbing(true)
              scrubAt(event)
            }}
            onPointerEnter={(event) => aimAt(event, true)}
            onPointerMove={(event) => {
              aimAt(event)
              if (scrubbing) scrubAt(event)
            }}
            onPointerLeave={() => aim.set({ ...aim.get(), hovering: false }, true)}
            onPointerUp={endScrub}
            onPointerCancel={endScrub}
          />
        </div>
      </div>

      {/* in fullscreen only the frame is drawn, so the tooltip has to live inside it */}
      <BarTip
        handle={barTip}
        aim={aim}
        playhead={playhead}
        duration={duration}
        container={fullscreen ? frame : undefined}
      />
    </div>
  )
}
