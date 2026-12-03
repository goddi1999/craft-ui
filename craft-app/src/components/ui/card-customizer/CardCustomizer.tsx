import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { CardMark, CopyAddressButton, SwatchGrid } from './card-customizer-parts'
import { CARD_COLORS, COPIED_MS, DEFAULT_COLOR, EASE_OUT, LAYOUT_TRANSITION, RECOLOR_MS } from './card-customizer.constants'
import type { CardCustomizerProps } from './card-customizer.types'

const pillClass = cn(
  'inline-flex h-8 items-center rounded-full bg-white/20 px-3.5 text-[13px] font-semibold whitespace-nowrap text-white outline-none',
  'transition-[background-color,transform] duration-150 ease-out hover:bg-white/30 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-white/70',
)

/**
 * A coloured wallet card. Customize opens a colour grid under it and the card recolours as you
 * pick; Save keeps the colour and nickname, Escape puts them back.
 */
export function CardCustomizer({
  defaultName = 'Mara',
  balance = '€12,480',
  address = '0x4f2a…9c1e',
  defaultColor = DEFAULT_COLOR,
  colors = CARD_COLORS,
  onSave,
  className,
  ...props
}: CardCustomizerProps) {
  const reduced = useReducedMotion() ?? false
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState(defaultColor)
  const [saved, setSaved] = useState({ color: defaultColor, name: defaultName })
  const [name, setName] = useState(defaultName)
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [focusIndex, setFocusIndex] = useState(0)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const swatchRefs = useRef<(HTMLButtonElement | null)[]>([])
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(copyTimer.current), [])

  const openPanel = () => {
    const index = Math.max(0, colors.findIndex((entry) => entry.value === color))
    setFocusIndex(index)
    setOpen(true)
    requestAnimationFrame(() => swatchRefs.current[index]?.focus({ preventScroll: true }))
  }

  const closePanel = (keep: boolean) => {
    if (keep) {
      setSaved({ color, name })
      onSave?.({ color, name })
    } else {
      setColor(saved.color)
      setName(saved.name)
    }
    setEditing(false)
    setOpen(false)
    requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }))
  }

  const copy = () => {
    navigator.clipboard?.writeText(address).catch(() => undefined)
    setCopied(true)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), COPIED_MS)
  }

  const onRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open && !editing) {
      event.preventDefault()
      closePanel(false)
    }
  }

  const layout = reduced ? false : 'position'

  return (
    <div
      data-slot="card-customizer"
      className={cn('flex w-[22rem] max-w-full flex-col items-center gap-6', className)}
      onKeyDown={onRootKeyDown}
      {...props}
    >
      <motion.div
        layout={layout}
        transition={LAYOUT_TRANSITION}
        className="relative z-10 flex aspect-[1.72] w-full flex-col justify-between rounded-[22px] p-4 text-white shadow-[0_14px_34px_-18px_rgb(0_0_0/.45)]"
        style={{ backgroundColor: color, transition: `background-color ${reduced ? 0 : RECOLOR_MS}ms ease` }}
      >
        <div className="flex items-start justify-between">
          <CardMark />
          <CopyAddressButton copied={copied} onCopy={copy} />
        </div>
        <div className="flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            {editing ? (
              <input
                // focus lands here because the user just pressed Edit Nickname
                autoFocus
                aria-label="Nickname"
                value={name}
                maxLength={24}
                onChange={(event) => setName(event.target.value)}
                onBlur={() => setEditing(false)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') setEditing(false)
                  if (event.key === 'Escape') {
                    event.stopPropagation()
                    setName(saved.name)
                    setEditing(false)
                  }
                }}
                className="-mx-1 w-40 rounded-md bg-white/20 px-1 text-[15px] leading-tight font-semibold text-white outline-none placeholder:text-white/60"
              />
            ) : (
              <span className="truncate text-[15px] leading-tight font-semibold">{name || 'Untitled'}</span>
            )}
            <span className="text-[14px] leading-tight font-medium text-white/70 tabular-nums">{balance}</span>
          </div>
          {open ? (
            <button type="button" className={pillClass} onClick={() => setEditing(true)}>
              Edit Nickname
            </button>
          ) : (
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={open}
              className={pillClass}
              onClick={openPanel}
            >
              Customize
            </button>
          )}
        </div>
      </motion.div>

      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.div
            key="panel"
            layout={layout}
            className="flex flex-col items-center gap-5"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_OUT } }}
          >
            <SwatchGrid
              colors={colors}
              value={color}
              reduced={reduced}
              focusIndex={focusIndex}
              onFocusMove={(index) => {
                setFocusIndex(index)
                swatchRefs.current[index]?.focus()
              }}
              onPick={setColor}
              buttonRef={(index, node) => {
                swatchRefs.current[index] = node
              }}
            />
            <motion.button
              type="button"
              onClick={() => closePanel(true)}
              initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-4px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              transition={{ duration: 0.2, ease: EASE_OUT, delay: reduced ? 0 : 0.12 }}
              className="h-9 w-full rounded-full text-[13px] font-semibold text-white outline-none transition-[background-color] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-black/40 focus-visible:ring-offset-2"
              style={{ backgroundColor: color }}
            >
              Save
            </motion.button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
