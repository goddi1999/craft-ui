import { useRef, type ComponentProps, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

/** A plain pill that turns holographic under the pointer: its warm spot follows along. */
export function HoloButton({
  className,
  children,
  onPointerMove,
  ...props
}: ComponentProps<'button'>) {
  const spot = useRef<HTMLSpanElement>(null)

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(event)
    const box = event.currentTarget.getBoundingClientRect()
    if (spot.current) {
      spot.current.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px)`
    }
  }

  return (
    <button
      type="button"
      data-slot="holo-button"
      onPointerMove={handlePointerMove}
      className={cn(
        'group/holo relative isolate h-11 rounded-full bg-[#f4f3f1] px-5 text-sm font-medium text-[#1d1b22] shadow-[0_0_0_1px_rgb(0_0_0/0.06)] transition-[transform,box-shadow] duration-200 ease-out outline-none hover:shadow-[0_0_16px_rgb(190_170_255/0.55)] focus-visible:shadow-[0_0_16px_rgb(190_170_255/0.55)] focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.97]',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden rounded-full bg-[linear-gradient(175deg,#a9a5f2,#d9c9f4_45%,#f3dcea)] opacity-0 transition-opacity duration-200 group-hover/holo:opacity-100 group-focus-visible/holo:opacity-100"
      >
        <span
          ref={spot}
          className="absolute -top-8 -left-10 h-16 w-20 rounded-full bg-[radial-gradient(closest-side,#f58a72,transparent)] transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: 'translate(60%, 60%)' }}
        />
      </span>
      {children}
    </button>
  )
}
