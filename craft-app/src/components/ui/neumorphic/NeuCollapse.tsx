import { ChevronDown } from 'lucide-react'
import { Collapsible } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

export type NeuCollapseProps = Omit<ComponentProps<typeof Collapsible.Root>, 'title'> & {
  title: ReactNode
}

/** A raised card whose body folds out. `open` and `onOpenChange` make it controlled. */
export function NeuCollapse({ title, className, children, ...props }: NeuCollapseProps) {
  return (
    <Collapsible.Root
      data-slot="neu-collapse"
      className={cn(
        'neu-raised bg-(--neu-surface) [--neu-depth:0.6] [--neu-radius:1.125rem]',
        className,
      )}
      {...props}
    >
      <Collapsible.Trigger className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-[inherit] p-4 pl-5 text-left text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--neu-label) disabled:cursor-not-allowed disabled:opacity-50">
        {title}
        <span className="neu-raised neu-press grid size-8 shrink-0 place-items-center text-(--neu-label) [--neu-depth:0.3] [--neu-radius:999px]">
          <ChevronDown aria-hidden className="neu-collapse-chevron size-4" />
        </span>
      </Collapsible.Trigger>
      {/* always mounted, so that it can fold away as well as out */}
      <Collapsible.Content forceMount className="neu-collapse-body">
        <div className="min-h-0 overflow-hidden">
          <div className="px-5 pt-1 pb-5 text-sm leading-relaxed text-(--neu-muted)">
            {children}
          </div>
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  )
}
