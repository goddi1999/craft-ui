import { animate, motion, useReducedMotion } from 'motion/react'
import { ArrowUp, ListTree } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'

import { BlurredScrollArea } from '@/components/ui/blurred-scroll-area'
import { cn } from '@/lib/utils'

import { BLUR_PX, DIM, FLY, HIGHLIGHT_MS, JUMP_TOP, STACK_FADE, UNBLUR } from './chat-minimap.constants'
import type { ChatMinimapProps, IndexItem, IndexPhase, StackFrame } from './chat-minimap.types'
import { clamp, layoutBack, layoutIndex } from './chat-minimap.utils'

const BUBBLE = 'm-0 rounded-[14px] px-3 py-1.5 text-[13px] leading-snug'

type IndexState = { phase: IndexPhase; frame: StackFrame; items: IndexItem[]; picked: string | null }

/** A chat transcript whose questions gather into a jump index above the composer. */
export function ChatMinimap({
  messages,
  placeholder = 'Send a message',
  visibleQuestions,
  onJump,
  className,
}: ChatMinimapProps) {
  const reduced = useReducedMotion() ?? false
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const stackRef = useRef<HTMLOListElement>(null)
  const stackViewportRef = useRef<HTMLDivElement>(null)
  const bubbles = useRef(new Map<string, HTMLElement>())
  const focusAfterClose = useRef<HTMLElement | null>(null)

  const [index, setIndex] = useState<IndexState | null>(null)
  const [flash, setFlash] = useState<string | null>(null)

  const questions = messages.filter((message) => message.role === 'user')
  const blurred = index !== null && index.phase !== 'settling'
  const frame = index?.frame

  // a chat opens at its latest message
  useEffect(() => {
    const scroller = scrollerRef.current
    if (scroller) scroller.scrollTop = scroller.scrollHeight
  }, [])

  // the stack opens scrolled to the newest question; `from` positions were measured that way.
  // Runs before paint, and only when a new stack opens (the frame object lives for one opening)
  useLayoutEffect(() => {
    const viewport = stackViewportRef.current
    if (frame && viewport) viewport.scrollTop = frame.content - frame.height
  }, [frame])

  // positions are measured once on open; if the chat is resized under an open stack, drop it
  // rather than fly questions to places that no longer exist
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver !== 'function') return
    let first = true
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false
        return
      }
      setIndex(null)
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  // inert elements refuse focus, so wait for the commit that lifts `inert` off the transcript
  useEffect(() => {
    if (index !== null || !focusAfterClose.current) return
    focusAfterClose.current.focus({ preventScroll: true })
    focusAfterClose.current = null
  }, [index])

  useEffect(() => {
    if (!flash) return
    const timer = setTimeout(() => setFlash(null), HIGHLIGHT_MS)
    return () => clearTimeout(timer)
  }, [flash])

  const openIndex = () => {
    const root = rootRef.current
    const composer = composerRef.current
    if (!root || !composer || index) return
    const measured = questions.flatMap((q) => {
      const el = bubbles.current.get(q.id)
      return el ? [{ id: q.id, text: q.text, el }] : []
    })
    if (measured.length === 0) return
    setFlash(null)
    const { frame: nextFrame, items } = layoutIndex(root, composer, measured, visibleQuestions)
    setIndex({ phase: 'open', frame: nextFrame, items, picked: null })
    // the newest question is nearest the composer; start there
    requestAnimationFrame(() => {
      const buttons = stackRef.current?.querySelectorAll<HTMLButtonElement>('button')
      buttons?.[buttons.length - 1]?.focus({ preventScroll: true })
    })
  }

  const closeIndex = (picked: string | null) => {
    const root = rootRef.current
    const scroller = scrollerRef.current
    if (!root || !scroller || !index || index.phase !== 'open') return

    let delta = 0
    const bubble = picked ? bubbles.current.get(picked) : undefined
    if (bubble) {
      const max = scroller.scrollHeight - scroller.clientHeight
      const top = bubble.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      const target = clamp(top - JUMP_TOP, 0, max)
      delta = target - scroller.scrollTop
      if (reduced) scroller.scrollTop = target
      else animate(scroller.scrollTop, target, { ...FLY, onUpdate: (value) => (scroller.scrollTop = value) })
    }
    // with reduced motion the scroll already happened, so measure without the delta
    const stackScrollTop = stackViewportRef.current?.scrollTop ?? 0
    const items = layoutBack(root, index.items, bubbles.current, reduced ? 0 : delta, index.frame, stackScrollTop)
    setIndex({ phase: 'closing', frame: index.frame, items, picked })
    // mark the original now, so it is already dark when it takes over from the flying copy
    setFlash(picked)
    if (picked) onJump?.(picked)
  }

  const settled = () => {
    // focus moves once the stack is gone and the transcript is no longer inert (see effect below)
    focusAfterClose.current = index?.picked ? bubbles.current.get(index.picked) ?? null : triggerRef.current
    setIndex(null)
  }

  // focus a question and scroll the stack just enough to clear it of the edge fades
  const focusQuestion = (button: HTMLButtonElement | undefined) => {
    const viewport = stackViewportRef.current
    if (!button || !viewport) return
    button.focus({ preventScroll: true })
    const item = button.getBoundingClientRect()
    const view = viewport.getBoundingClientRect()
    const above = item.top - (view.top + STACK_FADE)
    const below = item.bottom - (view.bottom - STACK_FADE)
    const by = above < 0 ? above : below > 0 ? below : 0
    if (by !== 0) viewport.scrollBy({ top: by, behavior: reduced ? 'auto' : 'smooth' })
  }

  const handleStackKeyDown = (event: KeyboardEvent) => {
    const buttons = Array.from(stackRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      closeIndex(null)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      const next = clamp(current + (event.key === 'ArrowUp' ? -1 : 1), 0, buttons.length - 1)
      focusQuestion(buttons[next])
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      focusQuestion(buttons[event.key === 'Home' ? 0 : buttons.length - 1])
    }
  }

  // a click on empty space closes the stack; a click on its scrollbar is scrolling, not closing
  const handleBackdropClick = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest('[data-slot=scroll-area-scrollbar]')) return
    closeIndex(null)
  }

  return (
    <div
      ref={rootRef}
      data-slot="chat-minimap"
      className={cn('relative isolate h-[32rem] w-full overflow-hidden rounded-[20px] border border-black/[.07] bg-background', className)}
    >
      <motion.div
        ref={scrollerRef}
        inert={index !== null}
        className="absolute inset-0 overflow-y-auto overscroll-contain"
        animate={
          reduced
            ? { opacity: blurred ? DIM : 1 }
            : { opacity: blurred ? DIM : 1, filter: blurred ? `blur(${BLUR_PX}px)` : 'blur(0px)' }
        }
        transition={blurred ? FLY : UNBLUR}
        onAnimationComplete={() => {
          if (index?.phase === 'settling') settled()
        }}
      >
        <div className="mx-auto flex max-w-[36rem] flex-col gap-5 px-5 pt-6 pb-32">
          {messages.map((message) =>
            message.role === 'user' ? (
              <div key={message.id} className="flex justify-end">
                <p
                  ref={(el) => {
                    if (el) bubbles.current.set(message.id, el)
                    else bubbles.current.delete(message.id)
                  }}
                  tabIndex={-1}
                  className={cn(
                    BUBBLE,
                    'w-fit max-w-[80%] outline-none transition-colors duration-500 ease-out',
                    flash === message.id ? 'bg-[#151515] text-white' : 'bg-[#efefef] text-[#1b1b1b]',
                  )}
                  style={{ opacity: index ? 0 : 1 }}
                >
                  {message.text}
                </p>
              </div>
            ) : (
              <div key={message.id} className="text-[13px] leading-relaxed text-foreground/85 [&_li]:my-1 [&_ol]:my-2 [&_ol]:pl-5 [&_p]:my-2 [&_ul]:my-2 [&_ul]:pl-5">
                {message.content}
              </div>
            ),
          )}
        </div>
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background via-background/90 to-transparent" />

      <div
        ref={composerRef}
        className="absolute inset-x-3 bottom-3 mx-auto flex max-w-[36rem] items-center gap-2 rounded-[16px] border border-black/[.08] bg-background p-2 pl-3.5 shadow-[0_8px_24px_-12px_rgb(0_0_0/.2)]"
      >
        <span className="flex-1 truncate text-[13px] text-muted-foreground" aria-hidden="true">
          {placeholder}
        </span>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={index !== null}
          aria-label={`Jump to a question (${questions.length})`}
          onClick={() => (index ? closeIndex(null) : openIndex())}
          className="flex h-8 items-center gap-1.5 rounded-full bg-muted px-3 text-[12px] font-medium text-foreground/80 outline-none transition-transform duration-150 ease-out hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-foreground/30 active:scale-[0.97]"
        >
          <ListTree className="size-3.5" aria-hidden="true" /> Questions
        </button>
        <span className="grid size-8 place-items-center rounded-full bg-foreground/10 text-foreground/40" aria-hidden="true">
          <ArrowUp className="size-4" />
        </span>
      </div>

      {index ? (
        <nav aria-label="Questions in this chat" className="absolute inset-0 z-10" onClick={handleBackdropClick}>
          <BlurredScrollArea
            className="absolute inset-x-0"
            style={{ top: index.frame.top, height: index.frame.height }}
            viewportRef={stackViewportRef}
            viewportClassName="overscroll-contain"
            shadowSize={STACK_FADE}
          >
            <ol
              ref={stackRef}
              className="relative m-0 list-none p-0"
              style={{ height: index.frame.content }}
              onKeyDown={handleStackKeyDown}
            >
              {index.items.map((item, i) => {
                const at = index.phase === 'open' ? item.to : (item.back ?? item.from)
                const picked = index.picked === item.id
                return (
                  <li key={item.id}>
                    <motion.button
                      type="button"
                      tabIndex={index.phase === 'open' ? 0 : -1}
                      onClick={(event) => {
                        event.stopPropagation()
                        closeIndex(item.id)
                      }}
                      initial={reduced ? { x: item.to.x, y: item.to.y, opacity: 0 } : { x: item.from.x, y: item.from.y }}
                      animate={
                        reduced
                          ? { x: item.to.x, y: item.to.y, opacity: index.phase === 'open' || picked ? 1 : 0 }
                          : { x: at.x, y: at.y }
                      }
                      transition={reduced ? { duration: 0.18 } : FLY}
                      onAnimationComplete={() => {
                        if (i === 0 && index.phase === 'closing') setIndex({ ...index, phase: 'settling' })
                      }}
                      className={cn(
                        BUBBLE,
                        'absolute top-0 left-0 text-left outline-none transition-colors duration-150 ease-out',
                        'focus-visible:bg-[#151515] focus-visible:text-white',
                        picked ? 'bg-[#151515] text-white' : 'bg-[#efefef] text-[#1b1b1b]',
                        index.phase === 'open' && 'cursor-pointer hover:bg-[#151515] hover:text-white',
                      )}
                      style={{ width: item.width, height: item.height }}
                    >
                      {item.text}
                    </motion.button>
                  </li>
                )
              })}
            </ol>
          </BlurredScrollArea>
        </nav>
      ) : null}
    </div>
  )
}
