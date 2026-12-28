import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { motion, useTransform } from 'motion/react'
import { ArrowBigUp, Delete } from 'lucide-react'

import { cn } from '@/lib/utils'

import { MessageField } from './MessageField'
import { ScrubTrack } from './ScrubTrack'
import { KEY_STAGGER, ROWS } from './swipe-backspace.constants'
import type { KeyLayout, SwipeBackspaceProps } from './swipe-backspace.types'
import { useWordScrub } from './use-word-scrub'

const KEY =
  'grid h-11 min-w-0 flex-1 touch-manipulation place-items-center rounded-md text-xl shadow-[0_1px_0_rgb(0_0_0/0.28)] outline-none select-none'
const LIGHT =
  'bg-white text-[#111] active:bg-[#cfd6da] dark:bg-[#5b6067] dark:text-white dark:active:bg-[#41454b]'
const DARK =
  'bg-[#bcc4c9] text-[#111] active:bg-[#cdd4d8] dark:bg-[#383c42] dark:text-white dark:active:bg-[#4a4f56]'

type KeyProps = {
  label?: string
  onPress: () => void
  pressed?: boolean
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/** A key of the board. Not a Tab stop: with a real keyboard one types into the field itself. */
function Key({ label, onPress, pressed, className, style, children }: KeyProps) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      aria-pressed={pressed}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onPress}
      style={style}
      className={cn(KEY, LIGHT, className)}
    >
      {children}
    </button>
  )
}

/** A message field with a keyboard whose Backspace takes words out and gives them back. */
export function SwipeBackspace({
  label = 'Message',
  value,
  defaultValue = '',
  onValueChange,
  onSend,
  placeholder,
  holdDelay = 380,
  wordDistance = 56,
  className,
  ...props
}: SwipeBackspaceProps) {
  const hintId = useId()
  const [inner, setInner] = useState(defaultValue)
  const [layout, setLayout] = useState<KeyLayout>('letters')
  const [upper, setUpper] = useState(false)
  const text = value ?? inner

  const change = (next: string) => {
    setInner(next)
    onValueChange?.(next)
  }

  const { rowRef, keyRef, x, active, travel, keyWidth, step, kept, struck, keyHandlers } =
    useWordScrub({ text, onChange: change, holdDelay, wordDistance })
  const transform = useTransform(x, (at) => `translateX(${at}px)`)
  const [top, middle, bottom] = ROWS[layout].map((row) => Array.from(row))

  const type = (character: string) => {
    change(text + (upper ? character.toUpperCase() : character))
    setUpper(false)
  }

  const toKeys = (row: string[], toProps?: (index: number) => Partial<KeyProps>) =>
    row.map((character, index) => (
      <Key key={character} onPress={() => type(character)} {...toProps?.(index)}>
        {upper ? character.toUpperCase() : character}
      </Key>
    ))

  // out from the key to the left, and back in from the left
  const fade = (place: number): CSSProperties => ({
    opacity: active ? 0 : 1,
    transition: 'opacity 90ms ease',
    transitionDelay: `${(active ? bottom.length - place : 4 + place) * KEY_STAGGER}ms`,
  })

  return (
    <div
      data-slot="swipe-backspace"
      data-scrubbing={active || undefined}
      className={cn('flex w-full max-w-sm flex-col gap-3', className)}
      {...props}
    >
      <MessageField
        label={label}
        value={text}
        placeholder={placeholder}
        scrub={{ active, kept, struck }}
        onChange={change}
        onSend={onSend && (() => onSend(text))}
      />

      <div
        role="group"
        aria-label="Keyboard"
        className="flex flex-col gap-2 rounded-2xl bg-[#dde2e5] p-1.5 dark:bg-[#1d2024]"
      >
        <div className="flex gap-1.5">{toKeys(top)}</div>
        <div className="flex gap-1.5 px-[5%]">{toKeys(middle)}</div>
        <div ref={rowRef} className="relative flex gap-1.5">
          <Key
            label="Shift"
            pressed={upper}
            onPress={() => setUpper((current) => !current)}
            className={cn(DARK, 'flex-[1.35]', upper && 'bg-white dark:bg-[#8b9199]')}
            style={fade(-1)}
          >
            <ArrowBigUp className="size-5" aria-hidden="true" />
          </Key>
          {toKeys(bottom, (index) => ({ style: fade(index) }))}
          <ScrubTrack active={active} x={x} travel={travel} step={step} keyWidth={keyWidth} />
          <motion.button
            ref={keyRef}
            type="button"
            aria-label="Delete"
            aria-describedby={hintId}
            style={{ transform }}
            className={cn(
              KEY,
              DARK,
              'relative z-10 flex-[1.35] touch-none cursor-grab transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#1a6dff] focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              active ||
                // blue until it is home
                'not-active:delay-150',
              active &&
                'cursor-grabbing bg-[#1a6dff] text-white active:bg-[#1a6dff] dark:bg-[#1a6dff] dark:active:bg-[#1a6dff]',
            )}
            {...keyHandlers}
          >
            <Delete className="size-5" aria-hidden="true" />
          </motion.button>
        </div>
        <div className="flex gap-1.5">
          <Key
            label={layout === 'letters' ? '123, numbers and symbols' : 'ABC, letters'}
            onPress={() => setLayout(layout === 'letters' ? 'symbols' : 'letters')}
            className={cn(DARK, 'flex-[2.1] text-base')}
          >
            {layout === 'letters' ? '123' : 'ABC'}
          </Key>
          <Key onPress={() => type(' ')} className="flex-[5.5] text-base">
            space
          </Key>
          <Key onPress={() => onSend?.(text)} className={cn(DARK, 'flex-[2.1] text-base')}>
            return
          </Key>
        </div>
      </div>

      <p id={hintId} className="sr-only">
        Press for one character. Use the left and right arrow keys to choose whole words, Enter to
        delete them, Escape to keep them.
      </p>
      <p role="status" className="sr-only">
        {struck && `Selected to delete: ${struck.trim()}`}
      </p>
    </div>
  )
}
