import { ArrowUp, Heart, ShoppingCart } from 'lucide-react'
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { SECTIONS, STORY, VIEWS } from './controller-store.constants'
import type { ControllerStoryProps } from './controller-store.types'
import { StoreButton, StorePhone, StoreThemeSwitch, ViewDots } from './StorePhone'
import { StoreModel } from './StoreModel'
import { useStoreTheme } from './use-store-theme'

/**
 * A product page told by scrolling: the controller starts larger than the screen, shrinks into the
 * header as the text comes up, and a black one rises at the bottom.
 */
export function ControllerStory({
  name = 'DualSense',
  platform = 'PlayStation 5',
  price = '$69.99',
  sections = SECTIONS,
  theme: themeProp,
  defaultTheme = 'light',
  onThemeChange,
  onBuy,
  ...props
}: ControllerStoryProps) {
  const phone = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [theme, changeTheme] = useStoreTheme({
    phone,
    theme: themeProp,
    defaultTheme,
    onThemeChange,
  })
  const [view, setView] = useState(0)
  const [cart, setCart] = useState(0)
  const [liked, setLiked] = useState(false)
  const reduceMotion = useReducedMotion()

  const { scrollY } = useScroll({ container: scroller })
  const progress = useTransform(scrollY, [0, STORY.distance], [0, 1])
  const between = (key: 'x' | 'y' | 'scale') => [STORY.from[key], STORY.to[key]]
  const x = useTransform(progress, [0, 1], between('x'))
  const y = useTransform(progress, [0, 1], between('y'))
  const scale = useTransform(progress, [0, 1], between('scale'))
  const titleY = useTransform(progress, [0, 1], [109, 0])
  const large = useTransform(progress, [0, 0.4], [1, 0])
  const small = useTransform(progress, [0.7, 1], [0, 1])
  const secondY = useTransform(progress, [0.4, 1], [STORY.second.y + 120, STORY.second.y])
  const secondOpacity = useTransform(progress, [0.4, 1], [0, 1])
  // the grips fade out behind the price, and the text ends above the second controller
  const grips = useTransform(progress, [0.5, 1], [100, 56])
  const gripsMask = useMotionTemplate`linear-gradient(#000 ${grips}%, transparent calc(${grips}% + 30%))`
  const end = useTransform(progress, [0, 1], [590, 490])
  const textMask = useMotionTemplate`linear-gradient(transparent 282px, #000 300px, #000 ${end}px, transparent calc(${end}px + 70px))`

  const handleBuy = () => {
    setCart((count) => count + 1)
    onBuy?.()
  }
  const handleTop = () =>
    scroller.current?.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })

  return (
    <StorePhone ref={phone} data-slot="controller-story" theme={theme} {...props}>
      <motion.div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={`About ${name}`}
        className="absolute inset-0 overflow-y-auto overscroll-contain px-10 pt-[478px] pb-72 outline-none [scrollbar-width:none]"
        style={{ maskImage: textMask }}
      >
        <p className="text-sm text-(--store-muted)">Wireless controller</p>
        <p className="font-semibold text-(--store-accent)">Works with {platform}</p>
        {sections.map(({ title, text }) => (
          <div key={text} className="mt-5">
            {title ? <h3 className="mb-2 font-semibold text-(--store-accent)">{title}</h3> : null}
            <p className="text-sm leading-[1.4rem] text-pretty text-(--store-muted)">{text}</p>
          </div>
        ))}
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 top-0">
        <StoreModel
          inert
          finish="midnight"
          grounded={false}
          className="mask-[linear-gradient(#000_24%,transparent_37%)]"
          style={{
            x: STORY.second.x,
            y: secondY,
            scale: STORY.second.scale,
            opacity: secondOpacity,
          }}
        />
        <StoreModel
          finish="white"
          view={VIEWS[view].pose}
          grounded={false}
          className="*:pointer-events-auto"
          style={{ x, y, scale, maskImage: gripsMask }}
        />
      </div>

      <motion.h2
        style={{ y: titleY }}
        className="pointer-events-none absolute top-22 left-4 h-[172px] leading-none"
      >
        <span className="flex h-full rotate-180 flex-col items-start gap-1 [writing-mode:vertical-rl]">
          <span className="text-sm font-semibold text-(--store-muted)">{platform}</span>
          <span className="text-[2.1rem] font-bold tracking-tight text-(--store-accent)">
            {name}
          </span>
        </span>
      </motion.h2>

      <motion.p
        style={{ opacity: large }}
        className="pointer-events-none absolute top-[402px] right-5 leading-none"
      >
        <span className="flex rotate-180 flex-col items-start gap-1 [writing-mode:vertical-rl]">
          <span className="text-xs font-semibold text-(--store-muted)">Price</span>
          <span className="text-2xl font-bold text-(--store-accent) tabular-nums">{price}</span>
        </span>
      </motion.p>
      <motion.p
        aria-hidden
        style={{ opacity: small }}
        className="pointer-events-none absolute top-[206px] left-[166px]"
      >
        <span className="block text-xs font-semibold">Price</span>
        <span className="block text-xl leading-6 font-bold text-(--store-accent) tabular-nums">
          {price}
        </span>
      </motion.p>

      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-6">
        <StoreThemeSwitch theme={theme} onThemeChange={changeTheme} />
        <ViewDots labels={VIEWS.map(({ label }) => label)} value={view} onChange={setView} />
        <span
          role="status"
          aria-label={`${cart} in the cart`}
          className="relative grid size-12 place-items-center rounded-2xl text-(--store-accent) [box-shadow:var(--store-raised)]"
        >
          <ShoppingCart aria-hidden className="size-5" />
          {cart > 0 ? (
            <motion.span
              key={cart}
              aria-hidden
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0.3 }}
              className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#3459cf] px-1 text-[11px] font-bold text-white tabular-nums"
            >
              {cart}
            </motion.span>
          ) : null}
        </span>
      </header>

      <footer className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-5 pb-6">
        <StoreButton aria-label="Back to the top" onClick={handleTop}>
          <ArrowUp aria-hidden className="size-5" />
        </StoreButton>
        <button
          type="button"
          onClick={handleBuy}
          className="h-12 flex-1 cursor-pointer rounded-2xl bg-[#3459cf] text-sm font-bold text-white outline-none transition-[scale,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:ring-2 focus-visible:ring-(--store-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--store-solid) active:scale-[0.97] motion-reduce:transition-none [@media(hover:hover)]:hover:bg-[#2b4dbb]"
        >
          Buy now
        </button>
        <StoreButton aria-label="Save" aria-pressed={liked} onClick={() => setLiked(!liked)}>
          <Heart aria-hidden className={cn('size-5', liked && 'fill-current')} />
        </StoreButton>
      </footer>
    </StorePhone>
  )
}
