import { Plus, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

/** Shared by the input and the textarea. 16px on phones, so iOS does not zoom in on focus. */
export const FIELD_TEXT =
  'bg-transparent text-base/5 outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed aria-invalid:placeholder:text-destructive md:text-sm/5'

/** The grey row. On its own it is a rounded card; in a group the group draws the card. */
export const FieldRow = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'flex w-full gap-3 rounded-3xl bg-muted px-2 text-foreground has-disabled:opacity-50',
      'in-data-[slot=soft-field-group]:rounded-none in-data-[slot=soft-field-group]:bg-transparent',
      className,
    )}
    {...props}
  />
)

type FieldLabelProps = {
  htmlFor: string
  label: string
  icon?: LucideIcon
  raised: boolean
}

/** The real label: the icon when there is one, so tapping it focuses the field. */
export const FieldLabel = ({ htmlFor, label, icon: Icon, raised }: FieldLabelProps) => (
  <label
    htmlFor={htmlFor}
    className={cn(
      Icon ? 'grid size-9 shrink-0 place-items-center rounded-full' : 'sr-only',
      Icon && raised && 'bg-background shadow-xs',
    )}
  >
    {Icon && <Icon aria-hidden className="size-4" />}
    <span className="sr-only">{label}</span>
  </label>
)

type FieldActionProps = {
  label: string
  filled: boolean
  onClick: () => void
}

/** A plus that starts the field, and turns into a cross that clears it. */
export const FieldAction = ({ label, filled, onClick }: FieldActionProps) => (
  <button
    type="button"
    aria-label={`${filled ? 'Clear' : 'Write'} ${label.toLowerCase()}`}
    onClick={onClick}
    className="grid size-9 shrink-0 place-items-center rounded-full outline-none transition-[scale] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
  >
    <Plus
      aria-hidden
      className={cn(
        'size-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        filled && 'rotate-45',
      )}
    />
  </button>
)
