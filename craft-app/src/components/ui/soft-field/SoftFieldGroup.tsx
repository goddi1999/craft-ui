import { cn } from '@/lib/utils'

import type { SoftFieldGroupProps } from './soft-field.types'

/** One soft card around several fields, with a hairline between them. */
export const SoftFieldGroup = ({ className, ...props }: SoftFieldGroupProps) => (
  <div
    role="group"
    data-slot="soft-field-group"
    className={cn('w-full divide-y divide-border rounded-3xl bg-muted', className)}
    {...props}
  />
)
