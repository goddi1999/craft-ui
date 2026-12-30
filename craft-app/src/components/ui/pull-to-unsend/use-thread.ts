import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { useReducedMotion } from 'motion/react'

import { DISARM_GAP, DRAG_SLOP } from './pull-to-unsend.constants'
import type { Flight, PullToUnsendProps, ThreadMessage } from './pull-to-unsend.types'
import { measureFlight, resist } from './pull-to-unsend.utils'
import { useFlight } from './use-flight'

type Options = Pick<PullToUnsendProps, 'onSend' | 'onUnsend'> & {
  defaultMessages: readonly ThreadMessage[]
  threshold: number
}

type Press = { id: number; x: number; y: number; flight: Flight | null; isArmed: boolean }

/** The thread, the draft, and the pull that takes the last message back into the field. */
export function useThread({ defaultMessages, threshold, onSend, onUnsend }: Options) {
  const reduced = useReducedMotion()
  const id = useId()
  const count = useRef(0)
  const rootRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const press = useRef<Press | null>(null)

  const [messages, setMessages] = useState(() => [...defaultMessages])
  const [draft, setDraft] = useState('')
  const [isArmed, setIsArmed] = useState(false)
  const { flight, motion, ...fly } = useFlight()

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  const measure = (phase: Flight['phase'], message: ThreadMessage) => {
    const root = rootRef.current
    const bubble = bubbleRef.current
    const field = fieldRef.current
    const input = inputRef.current
    if (!root || !bubble || !field || !input) return null
    return measureFlight({ root, bubble, field, input }, phase, message)
  }

  const putInField = (text: string) => {
    flushSync(() => {
      // words that were already typed stay behind the ones that come back
      setDraft((current) => (current ? `${text} ${current}` : text))
    })
    inputRef.current?.focus({ preventScroll: true })
    inputRef.current?.setSelectionRange(0, text.length)
  }

  const takeBack = (message: ThreadMessage, from: Flight | null) => {
    setMessages((current) =>
      current.map((entry) => (entry.id === message.id ? { ...entry, kind: 'unsent' } : entry)),
    )
    setIsArmed(false)
    onUnsend?.(message)
    if (from && !reduced) {
      fly.goIntoField(from, () => putInField(message.text))
      return
    }
    fly.stop()
    putInField(message.text)
  }

  /** The way without pulling, for the keyboard and for a single press. */
  const unsend = (message: ThreadMessage) => {
    if (flight) return
    const from = measure('unsend', message)
    if (from) fly.lift(from)
    takeBack(message, from)
  }

  const send = () => {
    const text = draft.trim()
    if (!text || flight) return
    count.current += 1
    const message: ThreadMessage = { id: `${id}-${count.current}`, kind: 'sent', text }
    // the message has to stand in the thread before its place there can be measured
    flushSync(() => {
      setMessages((current) => [...current, message])
      setDraft('')
    })
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
    onSend?.(message)
    const next = measure('send', message)
    if (next && !reduced) fly.goIntoThread(next)
    inputRef.current?.focus({ preventScroll: true })
  }

  const pullHandlers = (message: ThreadMessage) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || press.current || flight) return
      event.currentTarget.setPointerCapture(event.pointerId)
      press.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        flight: null,
        isArmed: false,
      }
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const current = press.current
      if (!current || current.id !== event.pointerId) return
      const movedX = event.clientX - current.x
      const movedY = event.clientY - current.y
      if (!current.flight) {
        if (Math.hypot(movedX, movedY) < DRAG_SLOP) return
        const next = measure('pull', message)
        if (!next) return
        press.current = { ...current, x: event.clientX, y: event.clientY, flight: next }
        fly.lift(next)
        return
      }
      const { rest, inField, width } = current.flight
      const rootWidth = rootRef.current?.clientWidth ?? width
      fly.follow(
        {
          x: resist(rest.x + movedX, width / 2, rootWidth - width / 2),
          y: resist(rest.y + movedY, rest.y, inField.y),
        },
        Math.hypot(movedX, movedY),
      )
      const share = movedY / (inField.y - rest.y)
      const nextArmed = share > threshold - (current.isArmed ? DISARM_GAP : 0)
      if (nextArmed === current.isArmed) return
      current.isArmed = nextArmed
      setIsArmed(nextArmed)
    },
    onPointerUp: () => {
      const current = press.current
      press.current = null
      if (!current?.flight) return
      if (current.isArmed) takeBack(message, current.flight)
      else fly.goBack(current.flight)
    },
    onPointerCancel: () => {
      const current = press.current
      press.current = null
      setIsArmed(false)
      if (current?.flight) fly.goBack(current.flight)
    },
  })

  return {
    refs: { rootRef, listRef, bubbleRef, fieldRef, inputRef },
    messages,
    draft,
    setDraft,
    flight,
    motion,
    isArmed,
    send,
    unsend,
    pullHandlers,
  }
}
