import { X } from 'lucide-react'
import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import {
  VIEWER_CLOSE_MS,
  VIEWER_EASE,
  VIEWER_FILL,
  VIEWER_MAX_WIDTH,
  VIEWER_OPEN_MS,
} from './tunnel-gallery.constants'
import type { TunnelGalleryItem } from './tunnel-gallery.types'

type TunnelViewerProps = {
  item: TunnelGalleryItem
  /** Width over height of the screen it came from. */
  ratio: number
  /** Where the screen is now, on screen; read again on close, so it flies back to the right spot. */
  source: () => DOMRect | null
  reduced: boolean
  closing: boolean
  onRequestClose: () => void
  onClosed: () => void
}

/** The centred box for a photo of `ratio`, filling `VIEWER_FILL` of the viewport at most. */
function targetBox(ratio: number) {
  const maxWidth = Math.min(window.innerWidth * VIEWER_FILL, VIEWER_MAX_WIDTH)
  const maxHeight = window.innerHeight * VIEWER_FILL
  const width = Math.min(maxWidth, maxHeight * ratio)
  const height = width / ratio
  return {
    left: (window.innerWidth - width) / 2,
    top: (window.innerHeight - height) / 2,
    width,
    height,
  }
}

/** The transform that puts the centred box exactly over `rect`. */
function fromRect(rect: DOMRect, box: ReturnType<typeof targetBox>) {
  const dx = rect.left + rect.width / 2 - (box.left + box.width / 2)
  const dy = rect.top + rect.height / 2 - (box.top + box.height / 2)
  return `translate(${dx}px, ${dy}px) scale(${rect.width / box.width}, ${rect.height / box.height})`
}

/**
 * A pressed screen's photo, flown from its spot in the corridor to the middle of the viewport
 * on an S-curve, and back to the same screen when closed (×, Escape or the backdrop). Only
 * transform and opacity move; under reduced motion it fades instead.
 */
export function TunnelViewer({
  item,
  ratio,
  source,
  reduced,
  closing,
  onRequestClose,
  onClosed,
}: TunnelViewerProps) {
  const frame = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const [box] = useState(() => targetBox(ratio))
  const readSource = useEffectEvent(source)
  const finish = useEffectEvent(onClosed)

  // open: from the screen to the centre
  useLayoutEffect(() => {
    const el = frame.current
    const rect = readSource()
    close.current?.focus({ preventScroll: true })
    backdrop.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: VIEWER_OPEN_MS,
      easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    })
    if (!el) return
    if (reduced || !rect) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' })
      return
    }
    el.animate([{ transform: fromRect(rect, box) }, { transform: 'none' }], {
      duration: VIEWER_OPEN_MS,
      easing: VIEWER_EASE,
    })
  }, [box, reduced])

  // close: back to wherever the screen is now
  useLayoutEffect(() => {
    if (!closing) return
    const el = frame.current
    const rect = readSource()
    backdrop.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: VIEWER_CLOSE_MS,
      easing: 'ease',
      fill: 'forwards',
    })
    if (!el) return finish()
    const animation =
      reduced || !rect
        ? el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' })
        : el.animate([{ transform: 'none' }, { transform: fromRect(rect, box) }], {
            duration: VIEWER_CLOSE_MS,
            easing: VIEWER_EASE,
            fill: 'forwards',
          })
    animation.onfinish = () => finish()
    return () => {
      animation.onfinish = null
    }
  }, [box, closing, reduced])

  const { left, top, width, height } = box

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          onRequestClose()
        }
      }}
    >
      <div
        ref={backdrop}
        aria-hidden
        onClick={onRequestClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />
      <div
        ref={frame}
        className="pointer-events-none absolute origin-center"
        style={{ left, top, width, height }}
      >
        <img
          src={item.src}
          alt={item.title}
          draggable={false}
          className="pointer-events-auto size-full rounded-xl object-cover shadow-[0_0_80px_-10px_rgb(200_215_255/0.45)] ring-1 ring-white/10"
        />
        <button
          ref={close}
          type="button"
          onClick={onRequestClose}
          aria-label="Close"
          className="pointer-events-auto absolute -top-3 -right-3 grid size-9 place-items-center rounded-full bg-white text-neutral-900 shadow-lg outline-none transition-[scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.94]"
        >
          <X className="size-4" aria-hidden />
        </button>
        <div className="pointer-events-none absolute inset-x-0 top-full mt-3 text-center">
          <p className="text-sm font-semibold text-white">{item.title}</p>
          {item.subtitle ? <p className="text-xs text-white/60">{item.subtitle}</p> : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}
