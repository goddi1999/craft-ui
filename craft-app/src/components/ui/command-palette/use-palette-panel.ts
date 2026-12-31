import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject, TransitionEvent } from 'react'

import { SEARCH_ID } from './command-palette.constants'

type PanelState = {
  openId: string | null
  /** What the panel draws. It outlives `openId` until the panel is back in the bar. */
  viewId: string | null
  /** Opened by keyboard: it is there at once. */
  isInstant: boolean
  /** One panel took over from another: the shape stays and only its height changes. */
  isSwitching: boolean
}

const CLOSED: PanelState = { openId: null, viewId: null, isInstant: false, isSwitching: false }

/** Opens and closes the panel, keeps focus right, and tells it which button it comes from. */
export function usePalettePanel(
  rootRef: RefObject<HTMLDivElement | null>,
  panelRef: RefObject<HTMLDivElement | null>,
  fieldRef: RefObject<HTMLInputElement | null>,
) {
  const [state, setState] = useState(CLOSED)
  const { openId, viewId } = state
  const returnFocusRef = useRef<HTMLElement | null>(null)

  const getButton = (id: string) =>
    rootRef.current?.querySelector<HTMLElement>(`[data-command-item="${CSS.escape(id)}"]`)

  const aimAt = (id: string) => {
    const panel = panelRef.current
    const button = getButton(id)
    if (!panel || !button) return
    const box = panel.getBoundingClientRect()
    const from = button.getBoundingClientRect()
    const half = button.offsetHeight / 2
    const origin = Math.min(box.width - half, Math.max(half, from.left + from.width / 2 - box.left))
    panel.style.setProperty('--origin', `${origin}px`)
    // reading it commits the start, so the panel leaves from this button and not the last one
    void getComputedStyle(panel).clipPath
  }

  const open = (id: string, isInstant: boolean) => {
    const isSwitching = openId !== null
    if (!isSwitching) {
      const focused = document.activeElement
      returnFocusRef.current =
        focused instanceof HTMLElement && focused !== document.body ? focused : null
    }
    aimAt(id)
    setState({ openId: id, viewId: id, isInstant, isSwitching })
  }

  const close = ({ restoresFocus = true } = {}) => {
    if (openId === null) return
    const focused = document.activeElement
    const hasFocus = focused === fieldRef.current || panelRef.current?.contains(focused)
    if (restoresFocus && hasFocus) {
      const target = returnFocusRef.current?.isConnected
        ? returnFocusRef.current
        : getButton(openId)
      target?.focus({ preventScroll: true })
    }
    setState({ openId: null, viewId, isInstant: false, isSwitching: false })
  }

  const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && event.propertyName === 'visibility') {
      setState((current) => (current.openId === null ? CLOSED : current))
    }
  }

  // the panel takes the height of its view
  useLayoutEffect(() => {
    const panel = panelRef.current
    const view = panel?.querySelector<HTMLElement>('[data-slot="command-palette-view"]')
    if (!panel || !view) return
    const measure = () => panel.style.setProperty('--panel-height', `${view.offsetHeight}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(view)
    return () => observer.disconnect()
  }, [panelRef, viewId])

  useEffect(() => {
    const panel = panelRef.current
    if (openId === null || !panel) return
    const target =
      openId === SEARCH_ID
        ? fieldRef.current
        : (panel.querySelector<HTMLElement>('[data-autofocus]') ?? panel)
    target?.focus({ preventScroll: true })
  }, [fieldRef, openId, panelRef])

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // `defaultPrevented` says nothing here: a tooltip that fades out also prevents Escape
    if (event.key !== 'Escape' || event.isComposing) return
    close()
  })
  const handlePointerDown = useEffectEvent((event: PointerEvent) => {
    if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
      close({ restoresFocus: false })
    }
  })

  useEffect(() => {
    if (openId === null) return
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event)
    const onPointerDown = (event: PointerEvent) => handlePointerDown(event)
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [openId])

  return { ...state, open, close, handleTransitionEnd }
}
