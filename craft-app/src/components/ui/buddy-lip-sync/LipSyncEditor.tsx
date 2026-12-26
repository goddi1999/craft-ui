import { useMotionValueEvent, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'

import { BUDDY_COLORS } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { AnglePicker } from './AnglePicker'
import { DEFAULT_SPEED, SAMPLE_TEXT } from './buddy-lip-sync.constants'
import type {
  LipSyncAngle,
  LipSyncEditorProps,
  LipSyncKey,
  MouthShapeName,
  MouthValues,
} from './buddy-lip-sync.types'
import { BuddyLipSync } from './BuddyLipSync'
import { LipSyncBubble } from './LipSyncBubble'
import { LipSyncTimeline } from './LipSyncTimeline'
import { LipSyncTransport } from './LipSyncTransport'
import { LipSyncWords } from './LipSyncWords'
import { ShapePanel, type ShapePanelHandle } from './ShapePanel'
import { restValues, textToTrack, withKeys, wordAt } from './speech/track'
import { loudnessAt, useAudioFile } from './use-audio-file'
import { useLipSyncPlayer } from './use-lip-sync-player'
import { useMouthBubble } from './use-mouth-bubble'

/** The yellow of a photo studio backdrop. */
const STAGE_COLOR = '#f6c92f'

/**
 * A small lip-sync studio: the head on a coloured stage, its words along a timeline, and the
 * sliders of the mouth in percent. Any text can be pasted; the mouths are read off its letters.
 */
export function LipSyncEditor({
  text: textProp,
  defaultText = SAMPLE_TEXT,
  onTextChange,
  speed = DEFAULT_SPEED,
  loop = true,
  autoPlay = false,
  angle: angleProp,
  onAngleChange,
  apart = false,
  parts,
  expression,
  color = 'amber',
  skin = 'ink',
  eyeColor = 'auto',
  intensity,
  animated,
  bubble = 'none',
  bubbleSide = 'auto',
  bubbleTone,
  bubbleSize,
  bubbleContent,
  controls = true,
  stageColor = STAGE_COLOR,
  className,
  style,
  ...props
}: LipSyncEditorProps) {
  const reduced = useReducedMotion() === true
  const [ownText, setOwnText] = useState(defaultText)
  const text = textProp ?? ownText
  const [ownAngle, setOwnAngle] = useState<LipSyncAngle>('front')
  const angle = angleProp ?? ownAngle
  const [keys, setKeys] = useState<LipSyncKey[]>([])
  /** A pose set with the sliders. While there is one, the track waits. */
  const [manual, setManual] = useState<MouthValues | null>(null)
  const [editing, setEditing] = useState(false)
  const [current, setCurrent] = useState(-1)
  const sound = useAudioFile()

  const track = useMemo(() => {
    const file = sound.file
    const spoken = textToTrack(
      text,
      file
        ? { duration: file.duration, loudness: (seconds) => loudnessAt(file, seconds) }
        : { speed },
    )
    return withKeys(spoken, keys)
  }, [text, speed, sound.file, keys])

  const player = useLipSyncPlayer({
    duration: track.duration,
    loop,
    audio: sound.file?.element ?? null,
  })
  const { time, seek, pause, play } = player
  useMotionValueEvent(time, 'change', (seconds) => setCurrent(wordAt(track, seconds)))

  const started = useRef(false)
  useEffect(() => {
    if (!autoPlay || reduced || started.current) return
    started.current = true
    play()
  })

  const { ref: bubbleRef, follow, side: hangs } = useMouthBubble(bubbleSide)

  const panel = useRef<ShapePanelHandle>(null)
  const live = useRef(restValues())
  const handleFrame = (values: MouthValues) => {
    live.current = values
    panel.current?.show(values)
  }

  const handleShapeChange = (name: MouthShapeName, value: number) => {
    pause()
    setManual({ ...(manual ?? live.current), [name]: value })
  }
  const handleSeek = (seconds: number) => {
    setManual(null)
    seek(seconds)
  }
  const handleToggle = () => {
    setManual(null)
    player.toggle()
  }
  const handleAddKey = () => {
    if (!manual) return
    const at = time.get()
    setKeys([...keys.filter((key) => Math.abs(key.time - at) > 0.02), { time: at, values: manual }])
    setManual(null)
  }
  const handleTextChange = (next: string) => {
    setOwnText(next)
    onTextChange?.(next)
    setKeys([])
    seek(0)
  }

  return (
    <div
      data-slot="lip-sync-editor"
      data-playing={player.playing}
      className={cn('w-full overflow-hidden rounded-2xl border', className)}
      style={{ '--lip-accent': BUDDY_COLORS[color], ...style } as CSSProperties}
      {...props}
    >
      <div
        data-slot="lip-sync-stage"
        // where the stage is narrow the bubble needs room of its own under the mouth
        className={cn('relative', bubble !== 'none' && 'pb-16 sm:pb-10 lg:pb-0')}
        style={{ backgroundColor: stageColor }}
      >
        <BuddyLipSync
          track={track}
          time={time}
          shapes={manual ?? undefined}
          angle={angle}
          apart={apart}
          parts={parts}
          expression={expression}
          color={color}
          skin={skin}
          eyeColor={eyeColor}
          intensity={intensity}
          animated={animated}
          onFrame={handleFrame}
          onMouthMove={follow}
          className="mx-auto aspect-[4/3] max-h-[26rem] sm:aspect-[16/9]"
        />
        {!controls && (
          <button
            type="button"
            aria-label={player.playing ? 'Pause' : 'Play'}
            onClick={handleToggle}
            className="absolute inset-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          />
        )}
        {bubble !== 'none' && !apart && (
          // hangs under the mouth, so it never covers the eyes; `useMouthBubble` moves it along
          <div
            ref={bubbleRef}
            data-slot="lip-sync-mouth-bubble"
            className="pointer-events-none absolute top-0 left-0 z-10 w-max transition-[translate] duration-200 ease-out motion-reduce:transition-none"
          >
            <LipSyncBubble
              words={track.words}
              current={current}
              kind={bubble}
              side={hangs}
              tail="top"
              tone={bubbleTone}
              size={bubbleSize}
              content={bubbleContent}
            />
          </div>
        )}
      </div>
      {controls && (
        <div className="dark grid gap-4 bg-background p-3 text-foreground sm:p-4 md:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex items-start gap-3">
              <AnglePicker
                value={angle}
                onChange={(next) => {
                  setOwnAngle(next)
                  onAngleChange?.(next)
                }}
                color={color}
                skin={skin}
                eyeColor={eyeColor}
                className="shrink-0"
              />
              <p className="hidden pt-1 text-xs text-pretty text-muted-foreground sm:block">
                {manual
                  ? 'A pose set by hand. Add key keeps it at the playhead; Play lets it go.'
                  : 'Drag a slider to pose the mouth by hand, or the timeline to move through the words.'}
              </p>
            </div>
            {editing ? (
              <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                Any words. The mouths are read off the letters; a sound file stays on this device.
                <textarea
                  value={text}
                  rows={4}
                  spellCheck={false}
                  onChange={(event) => handleTextChange(event.target.value)}
                  className="resize-y rounded-lg border bg-muted/40 p-2.5 text-base leading-snug text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                />
              </label>
            ) : (
              <LipSyncWords words={track.words} current={current} onSeek={handleSeek} />
            )}
            {sound.failed && (
              <p role="alert" className="text-xs text-destructive">
                This file could not be read as sound.
              </p>
            )}
            <LipSyncTransport
              time={time}
              duration={track.duration}
              playing={player.playing}
              onToggle={handleToggle}
              onRestart={() => handleSeek(0)}
              canAddKey={manual !== null}
              onAddKey={handleAddKey}
              keyCount={keys.length}
              onClearKeys={() => setKeys([])}
              editing={editing}
              onEditingChange={setEditing}
              sound={sound.file?.name}
              onSoundPick={(file) => {
                pause()
                seek(0)
                void sound.load(file)
              }}
              onSoundClear={() => {
                pause()
                sound.clear()
                seek(0)
              }}
            />
            <LipSyncTimeline
              track={track}
              time={time}
              onSeek={handleSeek}
              levels={sound.file?.levels}
            />
          </div>
          <ShapePanel handleRef={panel} onChange={handleShapeChange} />
        </div>
      )}
    </div>
  )
}
