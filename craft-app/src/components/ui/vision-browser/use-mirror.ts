import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a, button, input, select, textarea, summary, [tabindex]'
const PRESSES = ['pointerdown', 'mousedown', 'pointerup', 'mouseup'] as const

const isField = (node: unknown): node is HTMLInputElement | HTMLTextAreaElement =>
  node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement

/** The nearest box around `node` that can scroll by this much. */
function scrollerOf(node: Element | null, dx: number, dy: number) {
  for (let at = node; at; at = at.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(at)
    const canX = dx !== 0 && /auto|scroll/.test(overflowX) && at.scrollWidth > at.clientWidth
    const canY = dy !== 0 && /auto|scroll/.test(overflowY) && at.scrollHeight > at.clientHeight
    if (canX || canY) return at
  }
  return null
}

/** The columns of a copied canvas that its strip shows, or nothing if it lies beside the strip. */
function partOf(copy: HTMLCanvasElement) {
  const strip = copy.closest<HTMLElement>('[data-strip]')
  if (!strip || !copy.offsetWidth) return null
  let left = 0
  for (
    let at: Element | null = copy;
    at instanceof HTMLElement && at !== strip;
    at = at.offsetParent
  ) {
    left += at.offsetLeft
  }
  const scale = copy.width / copy.offsetWidth
  const x = Math.max(0, Math.floor(-left * scale))
  const end = Math.min(copy.width, Math.ceil((strip.offsetWidth - left) * scale))
  return end > x ? { x, width: end - x } : null
}

/**
 * Paints everything `canvas` draws into its copies. A finished frame can only be read from outside
 * as a video, and one hidden video is enough for all copies.
 */
function repeatCanvas(canvas: HTMLCanvasElement, copiesOf: () => Node[]) {
  const video = document.createElement('video')
  video.muted = true
  let request = 0
  const paint = () => {
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return
    copiesOf().forEach((copy) => {
      if (!(copy instanceof HTMLCanvasElement)) return
      const part = partOf(copy)
      if (!part) return
      const { x, width } = part
      const { videoWidth, videoHeight } = video
      const share = videoWidth / copy.width
      copy
        .getContext('2d')
        ?.drawImage(video, x * share, 0, width * share, videoHeight, x, 0, width, copy.height)
    })
  }
  const handleFrame = () => {
    paint()
    request = video.requestVideoFrameCallback(handleFrame)
  }
  try {
    video.srcObject = canvas.captureStream()
    request = video.requestVideoFrameCallback(handleFrame)
    // it is refused only when the canvas has already gone
    video.play().catch(() => undefined)
  } catch {
    // a canvas with pictures of another site cannot be read: its copies stay empty
  }
  return {
    paint,
    stop: () => {
      video.cancelVideoFrameCallback(request)
      if (video.srcObject instanceof MediaStream) {
        video.srcObject.getTracks().forEach((track) => track.stop())
      }
    },
  }
}

/**
 * Fills every child of `strips` with a live picture of `source`. HTML cannot be bent, but many
 * flat pictures of it side by side can. Changes in the source show in all pictures, and presses,
 * wheel and touch scrolling on a picture go back to the source, so the component inside keeps one
 * state. What a canvas draws is painted into its copies; a video stays empty in the pictures.
 */
export function useMirror(
  source: RefObject<HTMLElement | null>,
  strips: RefObject<HTMLElement | null>,
  isOn: boolean,
) {
  useEffect(() => {
    const original = source.current
    const layer = strips.current
    if (!isOn || !original || !layer) return

    const copies = new Map<Node, Node[]>()
    const originals = new WeakMap<Node, Node>()
    const repeaters = new Map<HTMLCanvasElement, ReturnType<typeof repeatCanvas>>()

    const link = (from: Node, to: Node) => {
      originals.set(to, from)
      const known = copies.get(from)
      if (known) known.push(to)
      else copies.set(from, [to])
      if (to instanceof Element) {
        // an id may exist once, and the keyboard stays in the source
        to.removeAttribute('id')
        if (to.matches(FOCUSABLE)) to.setAttribute('tabindex', '-1')
      }
      from.childNodes.forEach((child, index) => link(child, to.childNodes[index]))
    }

    const eachCopy = (node: Node, run: (copy: Element) => void) =>
      copies.get(node)?.forEach((copy) => copy instanceof Element && run(copy))

    const syncScroll = (node: Element) =>
      eachCopy(node, (copy) => {
        if (copy.scrollTop !== node.scrollTop) copy.scrollTop = node.scrollTop
        if (copy.scrollLeft !== node.scrollLeft) copy.scrollLeft = node.scrollLeft
      })
    const syncValue = (node: Element) =>
      isField(node) && eachCopy(node, (copy) => isField(copy) && (copy.value = node.value))

    /** What cloning leaves out: scroll places, typed text and drawings. */
    const finish = (part: Element) => {
      part.querySelectorAll('*').forEach((node) => {
        if (node.scrollTop || node.scrollLeft) syncScroll(node)
        syncValue(node)
        if (!(node instanceof HTMLCanvasElement)) return
        const repeater = repeaters.get(node)
        if (repeater) repeater.paint()
        else
          repeaters.set(
            node,
            repeatCanvas(node, () => copies.get(node) ?? []),
          )
      })
      repeaters.forEach(({ stop }, canvas) => {
        if (original.contains(canvas)) return
        stop()
        repeaters.delete(canvas)
      })
    }
    const forget = (node: Node) => {
      copies.delete(node)
      node.childNodes.forEach(forget)
    }
    /** Copies the children of one element again, and leaves everything else alone. */
    const rebuildInside = (node: Element, removed: Node[]) => {
      removed.forEach(forget)
      node.childNodes.forEach(forget)
      eachCopy(node, (copy) => {
        copy.replaceChildren(...Array.from(node.childNodes, (child) => child.cloneNode(true)))
        node.childNodes.forEach((child, index) => link(child, copy.childNodes[index]))
      })
      finish(node)
    }

    Array.from(layer.children, (strip) => {
      const copy = original.cloneNode(true) as HTMLElement
      copy.removeAttribute('data-source')
      link(original, copy)
      strip.replaceChildren(copy)
    })
    finish(original)

    const changes = new MutationObserver((records) => {
      const changed = new Map<Element, Node[]>()
      for (const { type, target, removedNodes } of records) {
        if (type !== 'childList' || !(target instanceof Element)) continue
        changed.set(target, [...(changed.get(target) ?? []), ...removedNodes])
      }
      changed.forEach((removed, node) => copies.has(node) && rebuildInside(node, removed))

      for (const { type, target, attributeName } of records) {
        if (type === 'characterData') {
          copies.get(target)?.forEach((copy) => (copy.textContent = target.textContent))
        } else if (attributeName && attributeName !== 'id' && attributeName !== 'tabindex') {
          const value = (target as Element).getAttribute(attributeName)
          eachCopy(target, (copy) =>
            value === null
              ? copy.removeAttribute(attributeName)
              : copy.setAttribute(attributeName, value),
          )
        }
      }
    })
    changes.observe(original, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    })

    // an animation changes no attribute, so the copies stand still and get its values every frame
    let frame = 0
    /** Animations that stand still and are in the copies already. */
    const followed = new Map<Element, Animation>()
    let moving = new Set<Element>()
    const followAnimations = () => {
      const running = new Map<Element, Animation>()
      for (const animation of original.getAnimations({ subtree: true })) {
        const { effect } = animation
        const target = effect instanceof KeyframeEffect ? effect.target : null
        // a transition runs in the copies by itself
        if (target && !(animation instanceof CSSTransition)) running.set(target, animation)
      }
      // read everything before the first change, or the page is worked out again each time
      const values = Array.from(running, ([target, animation]) => {
        const isDone = animation.playState !== 'running' && followed.get(target) === animation
        if (isDone) return null
        const { transform, translate, scale, opacity } = getComputedStyle(target)
        return { target, animation, style: { transform, translate, scale, opacity } }
      })
      for (const value of values) {
        if (!value) continue
        const { target, animation, style } = value
        eachCopy(target, (copy) => copy instanceof HTMLElement && Object.assign(copy.style, style))
        if (animation.playState !== 'running') followed.set(target, animation)
        else followed.delete(target)
      }
      followed.forEach((_, target) => running.has(target) || followed.delete(target))
      moving.forEach((target) => {
        if (running.has(target)) return
        eachCopy(target, (copy) => copy.setAttribute('style', target.getAttribute('style') ?? ''))
      })
      moving = new Set(running.keys())
      frame = requestAnimationFrame(followAnimations)
    }
    followAnimations()

    const stop = new AbortController()
    const { signal } = stop
    const sourceOf = (event: Event) => {
      const node = originals.get(event.target as Node)
      return node instanceof Element ? node : null
    }

    original.addEventListener('scroll', (event) => syncScroll(event.target as Element), {
      capture: true,
      signal,
    })
    original.addEventListener('input', (event) => syncValue(event.target as Element), { signal })

    layer.addEventListener(
      'scroll',
      (event) => {
        const node = sourceOf(event)
        const copy = event.target as Element
        if (!node) return
        if (node.scrollTop !== copy.scrollTop) node.scrollTop = copy.scrollTop
        if (node.scrollLeft !== copy.scrollLeft) node.scrollLeft = copy.scrollLeft
      },
      { capture: true, signal },
    )
    // one strip would run ahead of the others if the browser scrolled it by itself
    layer.addEventListener(
      'wheel',
      (event) => {
        const node = sourceOf(event)
        node?.dispatchEvent(new WheelEvent('wheel', event))
        const scroller = scrollerOf(node, event.deltaX, event.deltaY)
        if (!scroller) return
        const { scrollTop, scrollLeft } = scroller
        scroller.scrollBy({ left: event.deltaX, top: event.deltaY, behavior: 'instant' })
        const moved = scroller.scrollTop !== scrollTop || scroller.scrollLeft !== scrollLeft
        if (moved) event.preventDefault()
      },
      { passive: false, signal },
    )
    for (const type of PRESSES) {
      layer.addEventListener(
        type,
        (event) => {
          const node = sourceOf(event)
          if (type === 'mousedown') event.preventDefault()
          node?.dispatchEvent(
            type.startsWith('pointer')
              ? new PointerEvent(type, event as PointerEvent)
              : new MouseEvent(type, event as MouseEvent),
          )
          if (type === 'mousedown') node?.closest<HTMLElement>(FOCUSABLE)?.focus()
        },
        { signal },
      )
    }
    layer.addEventListener(
      'click',
      (event) => {
        event.preventDefault()
        event.stopPropagation()
        sourceOf(event)?.dispatchEvent(new MouseEvent('click', event))
      },
      { signal },
    )

    return () => {
      cancelAnimationFrame(frame)
      stop.abort()
      changes.disconnect()
      repeaters.forEach(({ stop: end }) => end())
      layer.childNodes.forEach((strip) => (strip as Element).replaceChildren())
    }
  }, [isOn, source, strips])
}
