import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, Ellipsis, Pause, Play, Share, ThumbsUp, Trash2, Volume2, VolumeX } from 'lucide-react'
import { useRef, useState } from 'react'

import { GLASS, SYSTEM_BLUE } from '@/components/ui/photos-viewer/photos-viewer.constants'
import { cn } from '@/lib/utils'

import { Filmstrip, Scrubber } from './shared-album-player-parts'
import { DEFAULT_DURATION, EASE_OUT, GLASS_TINT, POP, SCREEN_BG } from './shared-album-player.constants'
import type { SharedAlbumPlayerProps } from './shared-album-player.types'
import { usePlayback } from './use-playback'

const isVideo = (src?: string) => !!src && /\.(mp4|webm)(\?|#|$)/i.test(src)
const ROUND = cn('grid place-items-center rounded-full transition-[background-color,scale] duration-150 ease-out active:scale-[0.94]', GLASS, GLASS_TINT)
// white controls over the light screen, lifted by a soft grey halo as in iOS
const HALO = 'drop-shadow-[0_0_1.6cqw_rgb(0_0_0/.22)]'

/**
 * The iOS shared-album video viewer. Play runs the media (a real video, or a fake clock for an
 * image or card), the scrubber drags, thumbnails switch, and the thumbs-up fills. Sized from
 * the screen's own width.
 */
export function SharedAlbumPlayer({
  media,
  src,
  alt = '',
  title = '25. June',
  time = '08:34',
  thumbnails = [],
  defaultIndex = 0,
  onSelect,
  duration = DEFAULT_DURATION,
  defaultProgress = 0,
  defaultPlaying = false,
  loop = true,
  defaultMuted = true,
  defaultLiked = false,
  onPlayingChange,
  onLikeChange,
  onBack,
  onDelete,
  onMore,
  onShare,
  onComment,
  className,
}: SharedAlbumPlayerProps) {
  const reduced = useReducedMotion() ?? false
  const video = !media && isVideo(src)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [index, setIndex] = useState(() => Math.min(defaultIndex, Math.max(thumbnails.length - 1, 0)))
  const [muted, setMuted] = useState(defaultMuted)
  const [liked, setLiked] = useState(defaultLiked)

  const playback = usePlayback({
    videoRef,
    isVideo: video,
    duration,
    loop,
    defaultProgress,
    defaultPlaying,
    onPlayingChange,
  })

  const pick = (next: number) => {
    const clamped = Math.max(0, Math.min(thumbnails.length - 1, next))
    setIndex(clamped)
    onSelect?.(clamped)
  }

  return (
    <section
      data-slot="shared-album-player"
      aria-label="Shared album"
      className={cn(
        'relative aspect-[924/1905] w-full max-w-[24rem] select-none overflow-hidden rounded-[5cqw] font-sans text-black [container-type:inline-size]',
        className,
      )}
      style={{ backgroundColor: SCREEN_BG, color: SYSTEM_BLUE }}
    >
      {/* top bar: back, date and time, delete, more */}
      <header className="absolute inset-x-[3cqw] top-[3.4cqw] flex items-center">
        <button type="button" aria-label="Back" onClick={onBack} className={cn('size-[7.1cqw]', ROUND)}>
          <ChevronLeft className="size-[4.6cqw] stroke-[2.4]" />
        </button>
        <div className="pointer-events-none absolute inset-x-0 text-center leading-tight">
          <p className="m-0 text-[3.3cqw] font-semibold text-black">{title}</p>
          {time ? <p className="m-0 mt-[.2cqw] text-[2.6cqw] text-[#8a8a8e] tabular-nums">{time}</p> : null}
        </div>
        <div className="ml-auto flex items-center gap-[3cqw]">
          <button type="button" aria-label="Delete" onClick={onDelete} className={cn('size-[7.1cqw]', ROUND)}>
            <Trash2 className="size-[4.2cqw] stroke-[2]" />
          </button>
          <button type="button" aria-label="More" onClick={onMore} className={cn('size-[7.1cqw]', ROUND)}>
            <Ellipsis className="size-[4.6cqw] stroke-[2.8]" />
          </button>
        </div>
      </header>

      {/* the media, centred in the space between the bars */}
      <div className="absolute inset-x-0 top-[14cqw] flex h-[136cqw] items-center justify-center">
        {media ??
          (video ? (
            <video
              ref={videoRef}
              src={src}
              aria-label={alt}
              muted={muted}
              loop={loop}
              playsInline
              preload="metadata"
              className="max-h-full w-[84cqw] rounded-[2.4cqw] object-cover"
            />
          ) : src ? (
            <img src={src} alt={alt} draggable={false} className="max-h-full w-[84cqw] rounded-[2.4cqw] object-cover" />
          ) : null)}
      </div>

      {/* play and mute over the scrubber */}
      <div className="absolute inset-x-[5.2cqw] top-[151cqw] flex items-center justify-between text-white">
        <button
          type="button"
          aria-label={playback.playing ? 'Pause' : 'Play'}
          aria-pressed={playback.playing}
          onClick={playback.toggle}
          className={cn('-ml-[1.4cqw] grid size-[8cqw] place-items-center transition-[scale] duration-150 ease-out active:scale-[0.88]', HALO)}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={playback.playing ? 'pause' : 'play'}
              initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'scale(.6)', filter: 'blur(2px)' }}
              animate={{ opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, transform: 'scale(.6)', filter: 'blur(2px)' }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="grid place-items-center"
            >
              {playback.playing ? (
                <Pause className="size-[5cqw]" fill="currentColor" strokeWidth={0} />
              ) : (
                <Play className="size-[5cqw]" fill="currentColor" strokeWidth={0} />
              )}
            </motion.span>
          </AnimatePresence>
        </button>
        <button
          type="button"
          aria-label={muted ? 'Unmute' : 'Mute'}
          aria-pressed={!muted}
          onClick={() => setMuted(!muted)}
          className={cn('-mr-[1.4cqw] grid size-[8cqw] place-items-center transition-[scale] duration-150 ease-out active:scale-[0.88]', HALO)}
        >
          {muted ? <VolumeX className="size-[5cqw] stroke-[2.2]" /> : <Volume2 className="size-[5cqw] stroke-[2.2]" />}
        </button>
      </div>
      <Scrubber
        progress={playback.progress}
        second={playback.second}
        length={playback.length}
        onSeek={playback.seek}
        onScrubChange={playback.setScrubbing}
        className="absolute inset-x-[5.2cqw] top-[160.2cqw]"
      />

      {thumbnails.length ? (
        <Filmstrip items={thumbnails} index={index} onPick={pick} className="absolute inset-x-0 top-[174.2cqw] h-[7.6cqw]" />
      ) : null}

      {/* bottom bar: share, comment, thumbs-up */}
      <footer className="absolute inset-x-[8.6cqw] top-[186.3cqw] flex items-center justify-between">
        <button type="button" aria-label="Share" onClick={onShare} className={cn('size-[11cqw]', ROUND)}>
          <Share className="size-[5.2cqw] stroke-[1.9]" />
        </button>
        <button
          type="button"
          onClick={onComment}
          className={cn('h-[11cqw] w-[43.7cqw] rounded-full text-[3.9cqw] font-medium tracking-[-.01em]', ROUND)}
        >
          Add a Comment…
        </button>
        <button
          type="button"
          aria-label={liked ? 'Remove like' : 'Like'}
          aria-pressed={liked}
          onClick={() => {
            setLiked(!liked)
            onLikeChange?.(!liked)
          }}
          className={cn('size-[11cqw]', ROUND)}
        >
          <motion.span
            key={liked ? 'on' : 'off'}
            initial={reduced || !liked ? false : { transform: 'scale(0.7) rotate(-12deg)' }}
            animate={{ transform: 'scale(1) rotate(0deg)' }}
            transition={POP}
            className="grid place-items-center"
          >
            <ThumbsUp className="size-[5.4cqw] stroke-[1.9]" fill={liked ? 'currentColor' : 'none'} />
          </motion.span>
        </button>
      </footer>

      {/* home indicator */}
      <span aria-hidden="true" className="absolute top-[203cqw] left-1/2 h-[1.1cqw] w-[35.7cqw] -translate-x-1/2 rounded-full bg-black" />
    </section>
  )
}
