import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Loader2, Minus, Plus, X } from 'lucide-react'
import { useEffect, useId, useRef, type KeyboardEvent, type RefObject } from 'react'

import { RollingNumber } from '@/components/ui/rolling-number'
import { cn } from '@/lib/utils'

import { EASE_OUT, PICK_GREEN, SELECT_DURATION, SHEET_IN, SHEET_OUT } from './product-picks.constants'
import type { BookCoverProps, ProductPick, ProductPicksStage } from './product-picks.types'

/** A placeholder book cover drawn in SVG: a title and one of four motifs. */
export function BookCover({ title, background, ink, motif = 'type', className }: BookCoverProps) {
  const patternId = useId()
  return (
    <div
      data-slot="book-cover"
      role="img"
      aria-label={`Cover of ${title}`}
      className={cn('relative h-full w-full overflow-hidden', className)}
      style={{ background }}
    >
      <svg viewBox="0 0 120 160" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {motif === 'branch' ? (
          <g stroke={ink} strokeWidth="1.1" fill="none" strokeLinecap="round">
            <path d="M58 150 C58 120 56 100 60 70 M60 110 C48 98 38 90 26 76 M59 96 C72 84 82 72 96 64 M60 80 C52 66 46 54 40 36 M61 74 C70 60 76 46 80 30 M44 88 C36 80 30 70 30 58 M82 72 C90 66 98 56 100 46 M47 58 C42 48 36 42 30 38 M74 52 C80 44 88 40 94 36" />
            <path d="M26 76 l-6 -4 M30 58 l-5 -6 M40 36 l-4 -7 M80 30 l3 -8 M100 46 l6 -5 M96 64 l7 -1 M94 36 l6 -3 M30 38 l-7 -2" />
          </g>
        ) : null}
        {motif === 'ring' ? (
          <g fill="none" stroke={ink}>
            <circle cx="60" cy="72" r="30" strokeWidth="5" strokeDasharray="0.6 2.4" strokeLinecap="round" opacity=".9" />
            <circle cx="60" cy="72" r="22" strokeWidth="2" strokeDasharray="0.5 3" strokeLinecap="round" opacity=".55" />
          </g>
        ) : null}
        {motif === 'dots' ? (
          <>
            <defs>
              <pattern id={patternId} width="5" height="5" patternUnits="userSpaceOnUse">
                <circle cx="2.5" cy="2.5" r="1.3" fill={ink} />
              </pattern>
            </defs>
            <circle cx="62" cy="66" r="40" fill={`url(#${patternId})`} opacity=".85" />
            <rect x="34" y="58" width="22" height="9" rx="4" fill="none" stroke={ink} strokeWidth="2" />
            <rect x="64" y="58" width="22" height="9" rx="4" fill="none" stroke={ink} strokeWidth="2" />
          </>
        ) : null}
        {/* the publisher's corner tag */}
        <rect x="104" y="0" width="16" height="16" fill={ink} opacity=".9" />
      </svg>
      {motif === 'type' ? (
        <span
          className="absolute inset-0 flex items-center justify-center px-2 text-center font-serif text-[clamp(12px,17cqw,34px)] leading-[.88] font-black tracking-tight"
          style={{ color: ink }}
        >
          {title}
        </span>
      ) : (
        <span
          className="absolute right-2 bottom-2 max-w-[60%] text-right text-[8px] leading-tight font-semibold opacity-80"
          style={{ color: ink }}
        >
          {title}
        </span>
      )}
    </div>
  )
}

type ProductCardProps = {
  product: ProductPick
  price: string
  selected: boolean
  disabled: boolean
  onToggle: () => void
}

export function ProductCard({ product, price, selected, disabled, onToggle }: ProductCardProps) {
  const reduced = useReducedMotion() ?? false
  return (
    <li
      data-slot="product-card"
      data-selected={selected || undefined}
      className="flex min-w-0 flex-col rounded-[14px] bg-background p-1.5 transition-shadow duration-150 ease-out"
      style={{
        boxShadow: selected ? `inset 0 0 0 2px ${PICK_GREEN}` : 'inset 0 0 0 1px rgb(0 0 0 / .06)',
      }}
    >
      <div className="aspect-[3/4] overflow-hidden rounded-[9px] [container-type:inline-size]">
        {product.cover}
      </div>
      <div className="flex items-start justify-between gap-1.5 px-0.5 pt-2 pb-0.5">
        <div className="min-w-0">
          <p className="m-0 line-clamp-2 text-[13px] leading-[1.2] font-semibold text-foreground">
            {product.title}
          </p>
          <p className="m-0 mt-0.5 text-[11px] text-muted-foreground tabular-nums">{price}</p>
        </div>
        <button
          type="button"
          aria-pressed={selected}
          aria-label={selected ? `Remove ${product.title}` : `Add ${product.title}`}
          disabled={disabled}
          onClick={onToggle}
          className="relative grid size-6 shrink-0 place-items-center rounded-full outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.9] disabled:opacity-50"
          style={{ ['--tw-ring-color' as string]: PICK_GREEN }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={selected ? 'check' : 'plus'}
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: 'blur(2px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: 'blur(2px)' }}
              transition={{ duration: SELECT_DURATION, ease: EASE_OUT }}
              className="grid size-[22px] place-items-center rounded-full"
              style={
                selected
                  ? { backgroundColor: PICK_GREEN, color: 'white' }
                  : { boxShadow: `inset 0 0 0 1.5px ${PICK_GREEN}`, color: PICK_GREEN }
              }
            >
              {selected ? <Check className="size-3.5" strokeWidth={3} /> : <Plus className="size-3.5" strokeWidth={2.5} />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </li>
  )
}

type CheckoutSheetProps = {
  vendor: string
  lines: { product: ProductPick; quantity: number }[]
  stage: ProductPicksStage
  format: (value: number) => string
  onQuantity: (id: string, quantity: number) => void
  onPay: () => void
  onClose: () => void
}

/** The compact checkout: line items with steppers, a rolling total, and one Pay button. */
export function CheckoutSheet({ vendor, lines, stage, format, onQuantity, onPay, onClose }: CheckoutSheetProps) {
  const reduced = useReducedMotion() ?? false
  const titleId = useId()
  const sheetRef = useRef<HTMLDivElement>(null)
  const payRef = useRef<HTMLButtonElement>(null)
  const busy = stage === 'processing' || stage === 'paid'
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

  useEffect(() => {
    payRef.current?.focus({ preventScroll: true })
  }, [])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !busy) {
      event.stopPropagation()
      onClose()
    }
    if (event.key === 'Tab') trapFocus(event, sheetRef)
  }

  return (
    <div className="absolute inset-0 z-10 flex items-end p-2" onKeyDown={onKeyDown}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/25"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: SHEET_OUT }}
        transition={{ duration: 0.2 }}
        onClick={busy ? undefined : onClose}
      />
      <motion.div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={reduced ? { opacity: 0 } : { y: '105%' }}
        animate={reduced ? { opacity: 1 } : { y: 0 }}
        exit={reduced ? { opacity: 0, transition: SHEET_OUT } : { y: '105%', transition: SHEET_OUT }}
        transition={SHEET_IN}
        className="relative max-h-full w-full overflow-y-auto rounded-[18px] bg-background p-4 shadow-[0_-8px_40px_-12px_rgb(0_0_0/.35)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p id={titleId} className="m-0 text-xs text-muted-foreground">
              Pay {vendor}
            </p>
            <RollingNumber value={format(total)} className="text-2xl font-semibold tracking-tight tabular-nums" />
          </div>
          <button
            type="button"
            aria-label="Close checkout"
            disabled={busy}
            onClick={onClose}
            className="grid size-7 place-items-center rounded-full bg-muted text-muted-foreground transition-transform duration-150 ease-out active:scale-[0.94] disabled:opacity-40"
          >
            <X className="size-3.5" />
          </button>
        </div>

        <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
          {lines.map(({ product, quantity }) => (
            <li key={product.id} className="flex items-center gap-2.5">
              <div className="h-9 w-[27px] shrink-0 overflow-hidden rounded-[4px] [container-type:inline-size]">
                {product.cover}
              </div>
              <p className="m-0 min-w-0 flex-1 truncate text-[13px] font-medium">{product.title}</p>
              <div className="flex items-center gap-1 rounded-full bg-muted p-0.5">
                <button
                  type="button"
                  aria-label={`One fewer ${product.title}`}
                  disabled={busy || quantity <= 1}
                  onClick={() => onQuantity(product.id, quantity - 1)}
                  className="grid size-6 place-items-center rounded-full transition-transform duration-150 ease-out active:scale-[0.9] disabled:opacity-35"
                >
                  <Minus className="size-3" />
                </button>
                <span className="w-4 text-center text-xs tabular-nums" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={`One more ${product.title}`}
                  disabled={busy || quantity >= 9}
                  onClick={() => onQuantity(product.id, quantity + 1)}
                  className="grid size-6 place-items-center rounded-full transition-transform duration-150 ease-out active:scale-[0.9] disabled:opacity-35"
                >
                  <Plus className="size-3" />
                </button>
              </div>
              <span className="w-14 text-right text-xs text-muted-foreground tabular-nums">
                {format(product.price * quantity)}
              </span>
            </li>
          ))}
        </ul>

        <button
          ref={payRef}
          type="button"
          disabled={busy}
          onClick={onPay}
          className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98] disabled:active:scale-100"
          style={{ backgroundColor: PICK_GREEN, ['--tw-ring-color' as string]: PICK_GREEN }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={stage === 'paid' ? 'paid' : busy ? 'busy' : 'pay'}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(3px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, filter: 'blur(3px)' }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="flex items-center gap-2"
            >
              {stage === 'paid' ? (
                <>
                  <Check className="size-4" strokeWidth={3} /> Paid
                </>
              ) : busy ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Processing
                </>
              ) : (
                <>Pay {format(total)}</>
              )}
            </motion.span>
          </AnimatePresence>
        </button>
        <p className="m-0 mt-2 text-center text-[11px] text-muted-foreground">Test checkout, no card is charged.</p>
      </motion.div>
    </div>
  )
}

function trapFocus(event: KeyboardEvent, ref: RefObject<HTMLElement | null>) {
  const root = ref.current
  if (!root) return
  const items = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled])'))
  if (items.length === 0) return
  const first = items[0]
  const last = items[items.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
