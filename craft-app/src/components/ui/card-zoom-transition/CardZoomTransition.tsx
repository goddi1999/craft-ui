import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
import { ArrowRight, ChevronLeft } from 'lucide-react'
import { useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { FADE_IN, FADE_OUT, PAGE_IN, PAGE_OUT, REDUCED, ZOOM_IN, ZOOM_OUT } from './card-zoom-transition.constants'
import type { CardZoomTransitionProps } from './card-zoom-transition.types'
import { boxIn, IDENTITY, zoomFrom } from './card-zoom-transition.utils'

/**
 * Writing cards that open into an article. The article grows out of the card, its hero
 * landing where the card's preview was, while the page behind fades; Back or Escape
 * shrinks it into the card again. Opening during a close (or the other way) turns around
 * from wherever it is.
 */
export function CardZoomTransition({
  items,
  intro,
  heading = 'Writing',
  backLabel = 'Back',
  defaultOpenId = null,
  onOpenChange,
  className,
  ...props
}: CardZoomTransitionProps) {
  const reduced = useReducedMotion() ?? false
  const titleId = useId()
  // `openId` is where it is going, `shownId` the article on screen (it stays while it shrinks away)
  const [openId, setOpenId] = useState<string | null>(defaultOpenId)
  const [shownId, setShownId] = useState<string | null>(defaultOpenId)
  const shown = items.find((item) => item.id === shownId) ?? null

  const rootRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const articleRef = useRef<HTMLElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const cardRefs = useRef(new Map<string, HTMLButtonElement>())
  const previewRefs = useRef(new Map<string, HTMLDivElement>())
  const running = useRef<AnimationPlaybackControls[]>([])
  // the first article, if any, is just there; only later opens zoom
  const skipFirst = useRef(defaultOpenId !== null)

  const stopAll = () => {
    running.current.forEach((controls) => controls.stop())
    running.current = []
  }

  // where the article has to be for its hero to sit on this card's preview
  const cardTransform = (id: string) => {
    const root = rootRef.current
    const article = articleRef.current
    const hero = heroRef.current
    const preview = previewRefs.current.get(id)
    if (!root || !article || !hero || !preview) return IDENTITY
    // measure the hero untransformed, then put the current transform back
    const current = article.style.transform
    article.style.transform = 'none'
    const target = zoomFrom(boxIn(root, preview), boxIn(root, hero), boxIn(root, article))
    article.style.transform = current
    return target
  }

  const playOpen = (id: string) => {
    const article = articleRef.current
    const page = pageRef.current
    if (!article || !page) return
    const fresh = running.current.length === 0
    stopAll()
    if (fresh) {
      // a fresh open starts on the card, invisible; a reversed close carries on from where it is
      article.scrollTop = 0
      article.style.opacity = '0'
      if (!reduced) article.style.transform = cardTransform(id)
    }
    running.current = [
      animate(article, { transform: IDENTITY }, reduced ? { duration: 0 } : ZOOM_IN),
      animate(article, { opacity: 1 }, reduced ? REDUCED : FADE_IN),
      animate(page, { opacity: 0 }, reduced ? REDUCED : PAGE_OUT),
    ]
    Promise.all(running.current.map((controls) => controls.finished)).then(() => {
      running.current = []
    })
    backRef.current?.focus({ preventScroll: true })
  }

  const openOnMount = useEffectEvent((id: string) => {
    if (skipFirst.current) {
      skipFirst.current = false
      if (pageRef.current) pageRef.current.style.opacity = '0'
      if (articleRef.current) articleRef.current.style.opacity = '1'
      return
    }
    playOpen(id)
  })

  // a newly mounted article zooms out of its card as soon as it can be measured
  useLayoutEffect(() => {
    if (shownId !== null) openOnMount(shownId)
  }, [shownId])

  const open = (id: string) => {
    setOpenId(id)
    onOpenChange?.(id)
    // already on screen (shrinking away): turn around without remounting
    if (shownId === id) playOpen(id)
    else setShownId(id)
  }

  const close = () => {
    const article = articleRef.current
    const page = pageRef.current
    const id = shownId
    if (!article || !page || id === null || openId === null) return
    setOpenId(null)
    onOpenChange?.(null)
    stopAll()
    const target = reduced ? IDENTITY : cardTransform(id)
    const controls = [
      animate(article, { transform: target }, reduced ? { duration: 0 } : ZOOM_OUT),
      animate(article, { opacity: 0 }, reduced ? REDUCED : FADE_OUT),
      animate(page, { opacity: 1 }, reduced ? REDUCED : PAGE_IN),
    ]
    running.current = controls
    cardRefs.current.get(id)?.focus({ preventScroll: true })
    Promise.all(controls.map((control) => control.finished)).then(() => {
      // only unmount if nothing turned it around in the meantime
      if (running.current !== controls) return
      running.current = []
      setShownId(null)
    })
  }

  const handleArticleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    close()
  }

  return (
    <div
      ref={rootRef}
      data-slot="card-zoom-transition"
      data-open={openId !== null || undefined}
      className={cn('relative isolate overflow-hidden bg-background text-foreground', className)}
      {...props}
    >
      <div
        ref={pageRef}
        inert={openId !== null}
        className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:thin]"
      >
        <div className="mx-auto w-full max-w-[600px] px-6 py-12">
          {intro}
          <h3 className="m-0 mb-4 text-[13px] font-medium text-foreground">{heading}</h3>
          <div className="grid grid-cols-1 gap-x-5 gap-y-7 min-[440px]:grid-cols-2">
            {items.map((item) => (
              <button
                key={item.id}
                ref={(element) => {
                  if (element) cardRefs.current.set(item.id, element)
                  else cardRefs.current.delete(item.id)
                }}
                type="button"
                onClick={() => open(item.id)}
                className="group/card flex flex-col gap-3 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <div
                  ref={(element) => {
                    if (element) previewRefs.current.set(item.id, element)
                    else previewRefs.current.delete(item.id)
                  }}
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-foreground/[0.06] bg-foreground/[0.03] transition-[border-color] duration-200 ease-out group-hover/card:border-foreground/15"
                >
                  {item.preview}
                </div>
                <span className="flex flex-col gap-0.5">
                  <span className="flex items-start justify-between gap-3 text-[13px] leading-snug font-medium text-foreground">
                    {item.title}
                    <ArrowRight
                      aria-hidden
                      className="mt-0.5 size-3.5 shrink-0 -translate-x-1 text-muted-foreground opacity-0 transition-[opacity,translate] duration-200 ease-out group-hover/card:translate-x-0 group-hover/card:opacity-100 group-focus-visible/card:translate-x-0 group-focus-visible/card:opacity-100"
                    />
                  </span>
                  {item.meta ? <span className="text-[12px] text-muted-foreground">{item.meta}</span> : null}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {shown ? (
        <article
          ref={articleRef}
          aria-labelledby={titleId}
          inert={openId === null}
          onKeyDown={handleArticleKeyDown}
          className="absolute inset-0 origin-top-left overflow-y-auto overscroll-contain bg-inherit will-change-transform [scrollbar-width:thin]"
          style={{ opacity: 0 }}
        >
          <div className="mx-auto w-full max-w-[600px] px-6 py-12">
            <button
              ref={backRef}
              type="button"
              onClick={close}
              className="-ml-1 mb-6 inline-flex items-center gap-1 rounded-md px-1 text-[13px] text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft aria-hidden className="size-3.5" />
              {backLabel}
            </button>
            <h2 id={titleId} className="m-0 text-[15px] font-medium tracking-[-0.01em]">
              {shown.title}
            </h2>
            {shown.meta ? <p className="m-0 mt-0.5 text-[13px] text-muted-foreground">{shown.meta}</p> : null}
            <div
              ref={heroRef}
              className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded-lg border border-foreground/[0.06] bg-foreground/[0.03]"
            >
              {shown.preview}
            </div>
            <div className="mt-6 text-[13px] leading-relaxed text-muted-foreground [&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-[13px] [&_h3]:font-medium [&_h3]:text-foreground [&_p]:my-3">
              {shown.body}
            </div>
          </div>
        </article>
      ) : null}
    </div>
  )
}
