import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Loader2, ShoppingBag } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { CheckoutSheet, ProductCard } from './product-picks-parts'
import {
  BUY_REVEAL,
  EASE_OUT,
  LOADING_MS,
  PAID_HOLD_MS,
  PICK_GREEN,
  PROCESSING_MS,
} from './product-picks.constants'
import type { ProductPicksProps, ProductPicksStage } from './product-picks.types'

/**
 * Product cards in a chat reply: pick with +, Buy, pay in a compact sheet, done.
 * The checkout sheet covers this component, so give it room for the line items.
 */
export function ProductPicks({
  products,
  vendor = 'Store',
  noun = ['item', 'items'],
  currency = 'USD',
  loadingMs = LOADING_MS,
  processingMs = PROCESSING_MS,
  onCheckout,
  className,
}: ProductPicksProps) {
  const reduced = useReducedMotion() ?? false
  const [selected, setSelected] = useState<string[]>([])
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [stage, setStage] = useState<ProductPicksStage>('browsing')

  const buyRef = useRef<HTMLButtonElement>(null)
  const doneRef = useRef<HTMLParagraphElement>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms))
  }

  const format = useMemo(() => {
    const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency })
    return (value: number) => formatter.format(value)
  }, [currency])

  const count = selected.length
  const locked = stage === 'loading' || stage === 'checkout' || stage === 'processing' || stage === 'paid'
  const sheetOpen = stage === 'checkout' || stage === 'processing' || stage === 'paid'
  const label = count === 1 ? 'Buy' : `Buy ${count} ${noun[1]}`

  const toggle = (id: string) => {
    if (locked) return
    setStage('browsing')
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))
  }

  const buy = () => {
    setQuantities(Object.fromEntries(selected.map((id) => [id, quantities[id] ?? 1])))
    setStage('loading')
    later(() => setStage('checkout'), reduced ? 0 : loadingMs)
  }

  const close = () => {
    setStage('browsing')
    // the Buy button is back under the row once the sheet leaves
    requestAnimationFrame(() => buyRef.current?.focus({ preventScroll: true }))
  }

  const pay = () => {
    setStage('processing')
    later(() => setStage('paid'), processingMs)
    later(() => {
      onCheckout?.(selected.map((id) => ({ id, quantity: quantities[id] ?? 1 })))
      setStage('done')
      setSelected([])
      setQuantities({})
      requestAnimationFrame(() => doneRef.current?.focus({ preventScroll: true }))
    }, processingMs + PAID_HOLD_MS)
  }

  const lines = selected
    .map((id) => products.find((product) => product.id === id))
    .filter((product) => product !== undefined)
    .map((product) => ({ product, quantity: quantities[product.id] ?? 1 }))

  const footer = count > 0 ? 'buy' : stage === 'done' ? 'done' : null

  return (
    <section
      data-slot="product-picks"
      aria-label={`Picks from ${vendor}`}
      className={cn('relative w-full overflow-hidden rounded-[22px] border border-black/[.06] bg-muted/40 p-2.5', className)}
    >
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            price={format(product.price)}
            selected={selected.includes(product.id)}
            disabled={locked}
            onToggle={() => toggle(product.id)}
          />
        ))}
      </ul>

      <AnimatePresence initial={false} mode="popLayout">
        {footer ? (
          <motion.div
            key={footer}
            initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: BUY_REVEAL, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <div className="flex justify-center pt-2.5 pb-0.5">
              {footer === 'buy' ? (
                <button
                  ref={buyRef}
                  type="button"
                  onClick={buy}
                  disabled={locked}
                  className="flex h-9 w-full max-w-60 items-center justify-center gap-2 rounded-full text-sm font-semibold text-white outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.97] disabled:active:scale-100"
                  style={{ backgroundColor: PICK_GREEN, ['--tw-ring-color' as string]: PICK_GREEN }}
                >
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.span
                      key={stage === 'loading' || sheetOpen ? 'loading' : label}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', scale: 0.96 }}
                      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', scale: 0.96 }}
                      transition={{ duration: 0.16, ease: EASE_OUT }}
                      className="flex items-center gap-1.5"
                    >
                      {stage === 'loading' || sheetOpen ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin" /> Loading
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="size-3.5" /> {label}
                        </>
                      )}
                    </motion.span>
                  </AnimatePresence>
                </button>
              ) : (
                <p
                  ref={doneRef}
                  tabIndex={-1}
                  role="status"
                  className="m-0 flex h-9 items-center text-sm font-semibold outline-none"
                  style={{ color: PICK_GREEN }}
                >
                  Checkout completed!
                </p>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {sheetOpen ? (
          <CheckoutSheet
            key="sheet"
            vendor={vendor}
            lines={lines}
            stage={stage}
            format={format}
            onQuantity={(id, quantity) => setQuantities((current) => ({ ...current, [id]: quantity }))}
            onPay={pay}
            onClose={close}
          />
        ) : null}
      </AnimatePresence>
    </section>
  )
}
