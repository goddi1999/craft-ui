import { Diamond, Music, Pause, Play, SkipBack, Type, X } from 'lucide-react'
import type { MotionValue } from 'motion/react'
import { useMotionValueEvent } from 'motion/react'
import { useRef, type ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { formatTime } from './buddy-lip-sync.utils'

type LipSyncTransportProps = {
  time: MotionValue<number>
  duration: number
  playing: boolean
  onToggle: () => void
  onRestart: () => void
  /** A pose is set by hand and can be kept. */
  canAddKey: boolean
  onAddKey: () => void
  keyCount: number
  onClearKeys: () => void
  editing: boolean
  onEditingChange: (editing: boolean) => void
  /** Name of the sound file in use. */
  sound?: string
  onSoundPick: (file: File) => void
  onSoundClear: () => void
  className?: string
}

function Chip({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-muted/60 px-2.5 text-xs text-foreground outline-none transition-[transform,background-color] duration-150 ease-out hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-foreground aria-pressed:text-background [&_svg]:size-3.5',
        className,
      )}
      {...props}
    />
  )
}

/** Play and pause, keys set by hand, the text and a sound file, and the time. */
export function LipSyncTransport({
  time,
  duration,
  playing,
  onToggle,
  onRestart,
  canAddKey,
  onAddKey,
  keyCount,
  onClearKeys,
  editing,
  onEditingChange,
  sound,
  onSoundPick,
  onSoundClear,
  className,
}: LipSyncTransportProps) {
  const clock = useRef<HTMLSpanElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  useMotionValueEvent(time, 'change', (seconds) => {
    if (clock.current) clock.current.textContent = formatTime(seconds)
  })

  return (
    <div
      data-slot="lip-sync-transport"
      className={cn('flex flex-wrap items-center gap-1.5', className)}
    >
      <Chip
        onClick={onToggle}
        aria-label={playing ? 'Pause' : 'Play'}
        className="w-8 justify-center px-0"
      >
        {playing ? <Pause /> : <Play />}
      </Chip>
      <Chip onClick={onRestart} aria-label="Back to the start" className="w-8 justify-center px-0">
        <SkipBack />
      </Chip>
      <Chip onClick={onAddKey} disabled={!canAddKey} title="Keeps the pose set with the sliders">
        <Diamond className="fill-(--lip-accent) text-(--lip-accent)" />
        Add key
      </Chip>
      {keyCount > 0 && (
        <Chip onClick={onClearKeys} aria-label={`Remove ${keyCount} keys`}>
          <X />
          {keyCount}
        </Chip>
      )}
      <Chip aria-pressed={editing} onClick={() => onEditingChange(!editing)}>
        <Type />
        Text
      </Chip>
      <Chip onClick={() => (sound ? onSoundClear() : picker.current?.click())}>
        {sound ? <X /> : <Music />}
        <span className="max-w-24 truncate">{sound ?? 'Sound'}</span>
      </Chip>
      <input
        ref={picker}
        type="file"
        accept="audio/*"
        hidden
        onChange={(event) => {
          const [file] = event.target.files ?? []
          if (file) onSoundPick(file)
          event.target.value = ''
        }}
      />
      <span className="ml-auto font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
        <span ref={clock} className="text-foreground">
          {formatTime(0)}
        </span>{' '}
        / {formatTime(duration)}
      </span>
    </div>
  )
}
