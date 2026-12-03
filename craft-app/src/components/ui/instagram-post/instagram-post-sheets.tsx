import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { Drawer } from 'vaul'

import { cn } from '@/lib/utils'

const MENU_ITEM =
  'flex h-[3.1rem] w-full items-center justify-center text-[0.9rem] outline-none transition-colors duration-150 hover:bg-black/[.03] focus-visible:bg-black/[.05] active:bg-black/[.06]'

type PostMenuProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit?: () => void
  onDelete?: () => void
}

/**
 * The ⋮ menu: a centred card over a blurred backdrop, like Instagram's own post options.
 * Each action closes the menu first, then calls its handler.
 */
export function PostMenu({ open, onOpenChange, onEdit, onDelete }: PostMenuProps) {
  const choose = (action?: () => void) => () => {
    onOpenChange(false)
    action?.()
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:duration-200 data-[state=closed]:duration-150" />
        <Dialog.Content
          className={cn(
            'fixed top-1/2 left-1/2 z-50 w-[min(19rem,calc(100vw-3rem))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-white font-sans text-[#0c1014] shadow-[0_1.5rem_4rem_rgb(0_0_0/.25)] outline-none',
            'ease-[cubic-bezier(0.23,1,0.32,1)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.97] data-[state=closed]:duration-150 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.96] data-[state=open]:duration-200',
          )}
        >
          <Dialog.Title className="sr-only">Post options</Dialog.Title>
          <Dialog.Description className="sr-only">Edit or delete this post.</Dialog.Description>
          <div className="divide-y divide-black/[.08]">
            <button type="button" onClick={choose(onDelete)} className={cn(MENU_ITEM, 'font-semibold text-[#ed4956]')}>
              Delete
            </button>
            <button type="button" onClick={choose(onEdit)} className={MENU_ITEM}>
              Edit
            </button>
            <Dialog.Close className={MENU_ITEM}>Cancel</Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type PostDrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** Read by screen readers when the title is not plain text. */
  label: string
  children?: ReactNode
}

/** A bottom sheet with a grab handle; drag it down, tap outside or press Escape to close. */
export function PostDrawer({ open, onOpenChange, title, label, children }: PostDrawerProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Drawer.Content
          aria-label={label}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto flex h-[62vh] max-w-[30rem] flex-col rounded-t-[1.25rem] bg-white font-sans text-[#0c1014] outline-none"
        >
          <div aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-black/15" />
          <Drawer.Title className="flex items-center justify-center gap-2 border-b border-black/[.08] px-4 py-3 text-[0.95rem] font-semibold">
            {title}
          </Drawer.Title>
          <Drawer.Description className="sr-only">{label}</Drawer.Description>
          <div className="flex flex-1 flex-col items-center justify-center gap-1 px-6 pb-10 text-center">
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
