import { ArrowLeft, Gamepad2, ShoppingCart } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  type MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

import type { ModelFinish } from '@/components/ui/controller-blueprint'
import { cn } from '@/lib/utils'

import {
  CARD,
  CARD_MODEL,
  EASE_OUT,
  FINISHES,
  PRODUCTS,
  SPRING,
  VIEWS,
} from './controller-store.constants'
import type { ControllerShopProps, StoreProduct } from './controller-store.types'
import { StoreButton, StorePhone, StoreThemeSwitch, ViewDots } from './StorePhone'
import { StoreModel } from './StoreModel'
import { useStoreTheme } from './use-store-theme'

const ALL = 'all'

/**
 * A small shop: a list of controllers, each a live 3D model. Opening one lifts its model out of
 * the card and into the product page, where it can be turned, viewed from four sides and recoloured.
 */
export function ControllerShop({
  products = PRODUCTS,
  theme: themeProp,
  defaultTheme = 'light',
  onThemeChange,
  onAddToCart,
  ...props
}: ControllerShopProps) {
  const phone = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const [theme, changeTheme] = useStoreTheme({
    phone,
    theme: themeProp,
    defaultTheme,
    onThemeChange,
  })
  const [filter, setFilter] = useState<ModelFinish | typeof ALL>(ALL)
  const [openId, setOpenId] = useState<string | null>(null)
  const [view, setView] = useState(0)
  const [finish, setFinish] = useState<ModelFinish>('white')
  const [cart, setCart] = useState(0)
  const { scrollY } = useScroll({ container: list })

  const shown = products.filter((product) => filter === ALL || product.finish === filter)
  const open = products.find(({ id }) => id === openId)

  const handleOpen = (product: StoreProduct) => {
    setView(0)
    setFinish(product.finish)
    setOpenId(product.id)
  }
  const handleClose = () => {
    setOpenId(null)
    // back to the card it came from, once the list can take focus again
    requestAnimationFrame(() =>
      list.current
        ?.querySelector<HTMLElement>(`[data-product="${openId}"]`)
        ?.focus({ preventScroll: true }),
    )
  }
  const handleAdd = (product: StoreProduct, chosen: ModelFinish) => {
    setCart((count) => count + 1)
    onAddToCart?.(product, chosen)
  }
  const handleFilter = (next: typeof filter) => {
    setFilter(next)
    list.current?.scrollTo({ top: 0 })
  }
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) handleClose()
  }

  return (
    <StorePhone
      ref={phone}
      data-slot="controller-shop"
      theme={theme}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <div
        ref={list}
        inert={open !== undefined}
        className="absolute inset-0 overflow-y-auto overscroll-contain px-4 pb-8 [scrollbar-width:none]"
        style={{ paddingTop: CARD.top }}
      >
        <ul className="grid" style={{ gap: CARD.gap }}>
          {shown.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={() => handleOpen(product)}
              onAdd={() => handleAdd(product, product.finish)}
            />
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="page"
            className="absolute inset-0 z-10"
            style={{ background: 'var(--store-page)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        ) : null}
      </AnimatePresence>

      {products.map((product) => (
        <ProductModel
          key={product.id}
          index={shown.indexOf(product)}
          finish={open === product ? finish : product.finish}
          view={open === product ? view : null}
          hidden={open !== undefined && open !== product}
          scrollY={scrollY}
        />
      ))}

      <header
        inert={open !== undefined}
        className={cn(
          'absolute inset-x-0 top-0 z-30 bg-linear-to-b from-(--store-solid) from-85% to-transparent px-4 pt-6 pb-5 transition-opacity duration-200',
          open && 'opacity-0',
        )}
      >
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 pl-1">
            <Gamepad2 aria-hidden className="size-7" strokeWidth={1.75} />
            <span className="sr-only">Controller shop, {cart} in the cart</span>
            {cart > 0 ? (
              <span
                aria-hidden
                className="rounded-full bg-(--store-accent)/12 px-2 py-0.5 text-xs font-semibold text-(--store-accent) tabular-nums"
              >
                {cart} in cart
              </span>
            ) : null}
          </span>
          <StoreThemeSwitch theme={theme} onThemeChange={changeTheme} />
        </div>
        <div role="group" aria-label="Filter" className="mt-3 flex gap-5 pl-1">
          {[{ value: ALL, label: 'All' } as const, ...FINISHES].map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => handleFilter(value)}
              className={cn(
                'cursor-pointer rounded-md py-2 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-(--store-accent)',
                filter === value ? 'text-(--store-accent)' : 'text-(--store-muted)',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <ProductPage
            key={open.id}
            product={open}
            view={view}
            finish={finish}
            onViewChange={setView}
            onFinishChange={setFinish}
            onClose={handleClose}
            onAdd={() => handleAdd(open, finish)}
          />
        ) : null}
      </AnimatePresence>
    </StorePhone>
  )
}

type ProductCardProps = { product: StoreProduct; onOpen: () => void; onAdd: () => void }

function ProductCard({ product, onOpen, onAdd }: ProductCardProps) {
  const { id, name, price } = product
  return (
    <li
      className="relative flex flex-col justify-between rounded-[34px] bg-(--store-card) p-5 [box-shadow:var(--store-lift)]"
      style={{ height: CARD.height }}
    >
      <Price value={price} />
      <div className="flex items-end justify-between gap-4">
        <h3 className="max-w-36 text-xl leading-7 font-semibold text-balance">
          <button
            type="button"
            data-product={id}
            onClick={onOpen}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-[34px] focus-visible:after:ring-2 focus-visible:after:ring-(--store-accent)"
          >
            {name}
          </button>
        </h3>
        <StoreButton aria-label={`Add ${name} to the cart`} onClick={onAdd}>
          <ShoppingCart aria-hidden className="size-5" />
        </StoreButton>
      </div>
    </li>
  )
}

const Price = ({ value }: { value: string }) => (
  <p className="text-right">
    <span className="block text-xs text-(--store-muted)">Price starts</span>
    <span className="text-xl font-semibold tabular-nums">{value}</span>
  </p>
)

type ProductModelProps = {
  /** Its place in the list, or -1 when it is filtered out. */
  index: number
  finish: ModelFinish
  /** The view on the product page, or null while it stands in its card. */
  view: number | null
  hidden: boolean
  scrollY: MotionValue<number>
}

function ProductModel({ index, finish, view, hidden, scrollY }: ProductModelProps) {
  const reduceMotion = useReducedMotion()
  const isOpen = view !== null
  // a model in the list scrolls with its card and lets go of it on the way to the page
  const held = useSpring(1, { duration: 600, bounce: 0 })
  useEffect(() => {
    if (reduceMotion) held.jump(isOpen ? 0 : 1)
    else held.set(isOpen ? 0 : 1)
  }, [held, isOpen, reduceMotion])
  const offset = useTransform([scrollY, held], ([scroll, hold]: number[]) => -scroll * hold)

  const row = Math.max(0, index)
  const place = isOpen
    ? VIEWS[view].place
    : {
        x: 0,
        y: CARD.top + row * (CARD.height + CARD.gap) + CARD_MODEL.y,
        scale: CARD_MODEL.scale,
      }
  return (
    <motion.div
      inert={!isOpen}
      className={cn('absolute inset-x-0 top-0', isOpen ? 'z-20' : 'pointer-events-none z-5')}
      style={{ y: offset }}
    >
      <StoreModel
        finish={finish}
        view={isOpen ? VIEWS[view].pose : 'front'}
        initial={false}
        animate={{ ...place, opacity: hidden || index < 0 ? 0 : 1 }}
        transition={
          reduceMotion ? { duration: 0 } : { ...SPRING, opacity: { duration: 0.2, ease: EASE_OUT } }
        }
      />
    </motion.div>
  )
}

type ProductPageProps = {
  product: StoreProduct
  view: number
  finish: ModelFinish
  onViewChange: (view: number) => void
  onFinishChange: (finish: ModelFinish) => void
  onClose: () => void
  onAdd: () => void
}

/** Everything around the model. It lets the pointer through, so that the model can be dragged. */
function ProductPage({
  product,
  view,
  finish,
  onViewChange,
  onFinishChange,
  onClose,
  onAdd,
}: ProductPageProps) {
  const reduceMotion = useReducedMotion()
  const enter = (step: number) => ({
    initial: { opacity: 0, transform: reduceMotion ? 'none' : 'translateY(12px)' },
    animate: { opacity: 1, transform: reduceMotion ? 'none' : 'translateY(0px)' },
    transition: { duration: 0.4, ease: EASE_OUT, delay: reduceMotion ? 0 : 0.08 + step * 0.05 },
  })
  return (
    <motion.section
      aria-label={product.name}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="pointer-events-none absolute inset-0 z-40 flex flex-col p-5 pt-6 *:pointer-events-auto"
    >
      <motion.div {...enter(0)} className="flex items-start justify-between">
        <StoreButton autoFocus aria-label="Back to the list" onClick={onClose}>
          <ArrowLeft aria-hidden className="size-5" />
        </StoreButton>
        <Price value={product.price} />
      </motion.div>

      <ViewDots
        vertical
        labels={VIEWS.map(({ label }) => label)}
        value={view}
        onChange={onViewChange}
        className="absolute top-52 right-1"
      />

      <motion.div {...enter(1)} className="mt-auto">
        <h2 className="max-w-52 text-[1.75rem] leading-9 font-semibold text-balance">
          {product.name}
        </h2>
        <p className="mt-1 font-medium text-(--store-accent)">{product.tagline}</p>
      </motion.div>
      <motion.p
        {...enter(2)}
        className="mt-3 text-sm leading-[1.35rem] text-pretty text-(--store-muted)"
      >
        {product.description}
      </motion.p>
      <motion.div {...enter(3)} className="mt-5 flex items-center justify-between">
        <fieldset className="flex h-14 items-center gap-1 rounded-2xl bg-(--store-card) pr-2 pl-5 [box-shadow:var(--store-raised)]">
          <legend className="sr-only">Colour</legend>
          <span aria-hidden className="mr-1 text-sm font-semibold">
            Colors
          </span>
          {FINISHES.map(({ value, label, color }) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              aria-pressed={finish === value}
              onClick={() => onFinishChange(value)}
              className="group grid size-11 cursor-pointer place-items-center outline-none"
            >
              <span
                className={cn(
                  'size-6 rounded-full ring-2 ring-offset-2 ring-offset-(--store-card) transition-shadow duration-150 group-focus-visible:ring-(--store-text)',
                  finish === value ? 'ring-(--store-accent)' : 'ring-(--store-muted)/30',
                )}
                style={{ background: color }}
              />
            </button>
          ))}
        </fieldset>
        <StoreButton
          aria-label={`Add ${product.name} to the cart`}
          onClick={onAdd}
          className="size-14"
        >
          <ShoppingCart aria-hidden className="size-5.5" />
        </StoreButton>
      </motion.div>
    </motion.section>
  )
}
