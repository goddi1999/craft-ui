import { useAnimate, useReducedMotion } from 'motion/react'
import { type CSSProperties, useEffect, useImperativeHandle, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import {
  BLUEPRINT_CSS,
  EASE_IN_OUT,
  EASE_OUT,
  FULL,
  RESOLUTION,
  SHEET,
  SHOTS,
  THEME_VARS,
} from './controller-blueprint.constants'
import type { BlueprintState, ControllerBlueprintProps, Shot } from './controller-blueprint.types'
import { poseTransform, typeText, wait } from './controller-blueprint.utils'
import { Callout, Flare, Shutter, Sweep, TriggerButton } from './controller-blueprint-parts'
import { Sheet } from './controller-blueprint-sheet'

/** Seconds a shot's lines take to draw, and the cut between two shots. */
const DRAW = 0.9
const CUT = 0.1
const DRAW_EASING = `cubic-bezier(${EASE_OUT.join(',')})`

/**
 * A controller drawn as a technical sheet, with a trailer-style reveal: a camera that cuts from
 * part to part, drifting in fake depth, while the lines draw themselves and the labels type in.
 */
export function ControllerBlueprint({
  theme = 'dark',
  shots = SHOTS,
  buttonLabel = 'Play reveal',
  showButton = true,
  onStateChange,
  ref,
  className,
  style,
  ...props
}: ControllerBlueprintProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const reduced = useReducedMotion() === true
  const [state, setState] = useState<BlueprintState>('idle')
  const run = useRef(0)

  useEffect(() => () => void run.current++, [])

  const change = (next: BlueprintState) => {
    setState(next)
    onStateChange?.(next)
  }

  const one = <T extends Element = HTMLElement>(selector: string) =>
    scope.current.querySelector<T>(selector)!
  const all = <T extends Element = SVGElement>(selector: string) =>
    Array.from(scope.current.querySelectorAll<T>(selector))

  const setLines = (drawn: boolean) =>
    all('[data-draw]').forEach((el) => {
      el.getAnimations().forEach((running) => running.cancel())
      el.style.strokeDashoffset = drawn ? '0' : '1'
    })
  const setTexts = (shown: boolean) =>
    all('[data-type]').forEach((el) => (el.textContent = shown ? (el.dataset.text ?? '') : ''))

  const callout = (shot?: Shot) => {
    const box = one('[data-part=callout]')
    box.dataset.side = shot?.calloutSide ?? 'bottom'
    box.style.opacity = shot?.callout ? '1' : '0'
    delete box.dataset.typing
    all<HTMLElement>('[data-line]').forEach((line, i) => {
      line.textContent = shot?.callout?.[i] ?? ''
      delete line.dataset.last
    })
    return box
  }

  const typeCallout = async (shot: Shot, alive: () => boolean) => {
    if (!shot.callout) return
    const box = callout(shot)
    const lines = all<HTMLElement>('[data-line]')
    lines.forEach((line) => (line.textContent = ''))
    box.dataset.typing = ''
    for (const [i, line] of lines.entries()) {
      lines.forEach((other) => delete other.dataset.last)
      line.dataset.last = ''
      await typeText(line, shot.callout[i], i === 0 ? 38 : 22, alive)
    }
  }

  const drawParts = (parts: readonly string[], drawn: Set<string>) => {
    const fresh = parts.filter((part) => !drawn.has(part))
    fresh.forEach((part) => drawn.add(part))
    fresh
      .flatMap((part) => all(`[data-draw][data-part=${part}]`))
      .forEach((el, i) => {
        // the finished state is the inline style; the animation only covers the way there
        el.style.strokeDashoffset = '0'
        el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: DRAW * 1000,
          delay: Math.min(i * 25, 500),
          easing: DRAW_EASING,
          fill: 'backwards',
        })
      })
  }

  const sweep = (duration: number) =>
    animate(
      '[data-part=sweep]',
      {
        transform: ['translateX(-150%) skewX(-20deg)', 'translateX(450%) skewX(-20deg)'],
        opacity: [0, 0.28, 0],
      },
      { duration: Math.min(1.4, duration * 0.7), ease: 'linear', delay: 0.15 },
    )

  const playShot = async (shot: Shot, drawn: Set<string>, alive: () => boolean) => {
    const sheet = '[data-part=sheet]'
    callout()
    if (shot.kind === 'flash') {
      await animate(
        '[data-part=flare]',
        { transform: ['scale(0.2)', 'scale(1)', 'scale(1.5)'], opacity: [0, 1, 0] },
        { duration: shot.duration, ease: EASE_OUT },
      )
      return
    }
    one(sheet).style.transform = poseTransform(shot.from)
    animate('[data-part=shutter]', { opacity: 0 }, { duration: 0.25, ease: EASE_OUT })
    // the camera never rests during a shot: a slow, even drift
    const drift = animate(
      sheet,
      { transform: [poseTransform(shot.from), poseTransform(shot.to)] },
      { duration: shot.duration, ease: shot.kind === 'sheet' ? EASE_OUT : 'linear' },
    )
    sweep(shot.duration)
    if (shot.kind === 'sheet') {
      drawParts([...new Set(all('[data-draw]').map((el) => el.dataset.part ?? ''))], drawn)
      all('[data-type]').forEach((el, i) =>
        window.setTimeout(() => void typeText(el, el.dataset.text ?? '', 16, alive), 250 + i * 55),
      )
    } else {
      drawParts(shot.parts, drawn)
      void typeCallout(shot, alive)
    }
    await drift
    if (!alive() || shot.kind === 'sheet') return
    await animate('[data-part=shutter]', { opacity: 1 }, { duration: CUT, ease: 'linear' })
  }

  const rest = () => {
    setLines(true)
    setTexts(true)
    callout()
    one('[data-part=shutter]').style.opacity = '0'
  }

  const play = async () => {
    const id = ++run.current
    const alive = () => run.current === id
    change('playing')
    if (reduced) {
      // no camera: the finished sheet fades in
      rest()
      one('[data-part=sheet]').style.transform = poseTransform(FULL)
      await animate('[data-part=sheet]', { opacity: [0, 1] }, { duration: 0.4, ease: EASE_OUT })
    } else {
      setLines(false)
      setTexts(false)
      one('[data-part=shutter]').style.opacity = '1'
      const drawn = new Set<string>()
      for (const shot of shots) {
        await playShot(shot, drawn, alive)
        if (!alive()) return
      }
      await wait(400)
      if (!alive()) return
      rest()
    }
    if (alive()) change('done')
  }

  const moveTo = (shot?: Shot) => {
    run.current++
    rest()
    callout(shot)
    animate(
      '[data-part=sheet]',
      { transform: poseTransform(shot ? shot.to : FULL) },
      reduced ? { duration: 0 } : { duration: 0.6, ease: EASE_IN_OUT },
    )
    change('idle')
  }

  const goTo = (shotId: string) => {
    const shot = shots.find((candidate) => candidate.id === shotId)
    moveTo(shot && !shot.kind ? shot : undefined)
  }

  useImperativeHandle(ref, () => ({ play, goTo, reset: () => moveTo() }))

  return (
    <div
      {...props}
      data-slot="controller-blueprint"
      data-theme={theme}
      data-state={state}
      className={cn('flex w-full flex-col items-center gap-4', className)}
      style={{ ...(THEME_VARS[theme] as CSSProperties), ...style }}
    >
      <style>{BLUEPRINT_CSS}</style>
      <div
        ref={scope}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl shadow-[inset_0_0_0_1px_rgb(128_128_128/0.25)] [perspective:900px]"
        style={{
          aspectRatio: `${SHEET.width} / ${SHEET.height}`,
          background: 'var(--bp-bg)',
          containerType: 'size',
        }}
      >
        <div
          data-part="sheet"
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: `${RESOLUTION * 100}%`,
            height: `${RESOLUTION * 100}%`,
            transform: poseTransform(FULL),
          }}
        >
          <Sheet />
        </div>
        <Sweep />
        <Shutter />
        <Callout />
        <Flare />
      </div>
      {showButton ? (
        <TriggerButton onClick={play} disabled={state === 'playing'}>
          {state === 'playing' ? 'Playing…' : state === 'done' ? 'Play again' : buttonLabel}
        </TriggerButton>
      ) : null}
    </div>
  )
}
