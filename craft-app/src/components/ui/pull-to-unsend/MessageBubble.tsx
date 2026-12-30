import type { ComponentProps, Ref } from 'react'

import { cn } from '@/lib/utils'

type MessageBubbleProps = ComponentProps<'div'> & {
  side: 'received' | 'sent'
  text: string
  /** Leaves the place empty while the message is in the air. */
  isAway?: boolean
  ref?: Ref<HTMLDivElement>
}

/** One message with its tail. The tail grows once the message has landed. */
export function MessageBubble({ side, text, isAway, className, ...props }: MessageBubbleProps) {
  const isSent = side === 'sent'

  return (
    <div
      className={cn(
        'relative w-fit max-w-[78%] rounded-[18px] px-3.5 py-2 text-base leading-5 break-words',
        isSent ? 'ml-auto bg-(--sent) text-white' : 'bg-(--received) text-foreground',
        isAway && 'opacity-0',
        className,
      )}
      {...props}
    >
      {text}
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn(
          'absolute bottom-0 size-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
          isSent
            ? '-right-1.5 origin-bottom-left text-(--sent)'
            : '-left-1.5 origin-bottom-right text-(--received)',
          isAway && 'scale-50',
        )}
      >
        <path
          d="M10 0C10 8 11 13 16 15.6 11 16.6 6 16 1 14.2V5Z"
          transform={isSent ? undefined : 'matrix(-1 0 0 1 16 0)'}
          fill="currentColor"
        />
      </svg>
    </div>
  )
}
