import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { RAY_COLORS, RAY_ROOT } from './folder-burst.constants'
import { flowGradient } from './folder-burst.utils'

/** The clean grey button that starts the animation. */
export function TriggerButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      data-slot="folder-burst-trigger"
      className={cn(
        'inline-flex h-10 items-center justify-center rounded-full bg-[#EFEFEF] px-5 text-sm font-medium text-[#1C1C1E] outline-none',
        'transition-[scale,background-color,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#E4E4E4] active:scale-[0.97] motion-reduce:active:scale-100',
        'focus-visible:ring-2 focus-visible:ring-[#8E8E93] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
        'dark:bg-[#2C2C2E] dark:text-white dark:hover:bg-[#3A3A3C]',
        className,
      )}
      {...props}
    />
  )
}

const FOLDER_W = 88

/** The back of the folder with its tab. Squashes with the front. */
export function FolderBack() {
  return (
    <div
      data-part="folder"
      className="absolute bottom-[22%] left-1/2 h-[62px] origin-bottom"
      style={{ width: FOLDER_W, marginLeft: -FOLDER_W / 2, transform: 'scale(1, 1)' }}
    >
      <span className="absolute -top-[7px] left-0 h-4 w-9 rounded-t-[7px] bg-[#1E7FD6]" />
      <span className="absolute inset-0 rounded-[10px] bg-[#1E7FD6]" />
    </div>
  )
}

/** The front panel: it tips toward you to open the folder. */
export function FolderFront({ label }: { label: ReactNode }) {
  return (
    <div
      data-part="folder"
      className="absolute bottom-[22%] left-1/2 z-30 h-[54px] origin-bottom [perspective:400px]"
      style={{ width: FOLDER_W, marginLeft: -FOLDER_W / 2, transform: 'scale(1, 1)' }}
    >
      <span
        data-part="front"
        style={{ transform: 'rotateX(0deg)' }}
        className="absolute inset-0 origin-bottom rounded-[10px] bg-[linear-gradient(#63C6FF,#2FA0F2)] shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]"
      />
      <span className="absolute top-full left-1/2 mt-3 -translate-x-1/2 text-xs font-medium whitespace-nowrap text-white/90">
        {label}
      </span>
    </div>
  )
}

/** Three light rays fanning out of the folder mouth, with a soft glow behind. */
export function Beam() {
  return (
    <div
      data-part="beam"
      className="pointer-events-none absolute inset-x-0 top-0 bottom-[calc(22%+48px)] z-10 origin-bottom opacity-0"
      style={{ transform: 'scaleY(0)' }}
    >
      <span
        data-part="glow"
        aria-hidden
        className="absolute bottom-0 left-1/2 h-[90%] w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_47_208/0.5),rgb(91_123_255/0.3)_60%,transparent)] blur-2xl"
      />
      {RAY_COLORS.map((colors, i) => (
        <span
          key={i}
          data-part="ray"
          data-ray={i - 1}
          className={cn(
            'absolute bottom-0 left-1/2 h-full w-[150px] origin-bottom overflow-hidden [clip-path:polygon(40%_100%,60%_100%,100%_0,0_0)]',
            i === 1 && 'z-10',
          )}
          style={{ marginLeft: -75 + (i - 1) * RAY_ROOT }}
        >
          <span
            data-part="flow"
            className="absolute inset-x-0 -top-full h-[200%]"
            style={{ background: flowGradient(colors), animationDelay: `${i * -1.1}s` }}
          />
        </span>
      ))}
    </div>
  )
}

/** One flying item; the inner span bobs while the folder is open. */
export function Item({ children, index }: { children: ReactNode; index: number }) {
  return (
    <span
      data-part="item"
      aria-hidden
      className="absolute bottom-[calc(22%+44px)] left-1/2 z-20 -ml-6 grid size-12 place-items-center text-[44px] leading-none opacity-0 select-none"
    >
      <span data-part="bob" style={{ animationDelay: `${index * -0.3}s` }}>
        {children}
      </span>
    </span>
  )
}
