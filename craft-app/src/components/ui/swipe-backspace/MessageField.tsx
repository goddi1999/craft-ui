import { useLayoutEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp } from 'lucide-react'

import { cn } from '@/lib/utils'

type MessageFieldProps = {
  label: string
  value: string
  placeholder?: string
  /** What stays and what goes, while words are being struck out. */
  scrub: { active: boolean; kept: string; struck: string }
  onChange: (value: string) => void
  onSend?: () => void
}

const TYPE = 'px-4 text-base tracking-[-0.01em] whitespace-pre'

/** A real text field, with the struck-out words drawn over it. */
export function MessageField({
  label,
  value,
  placeholder,
  scrub,
  onChange,
  onSend,
}: MessageFieldProps) {
  const preview = useRef<HTMLSpanElement>(null)

  // a long text is read from its end, where the words go
  useLayoutEffect(() => {
    if (scrub.active && preview.current) preview.current.scrollLeft = preview.current.scrollWidth
  }, [scrub.active])

  return (
    <div className="flex h-13 items-center rounded-full border border-foreground/10 bg-background pr-1 shadow-[0_1px_3px_rgb(0_0_0/0.05)] focus-within:border-[#1a6dff]">
      <div className="relative h-full min-w-0 flex-1">
        <input
          type="text"
          // the keys below are the keyboard: a phone need not open its own
          inputMode="none"
          autoComplete="off"
          aria-label={label}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onSend?.()
          }}
          className={cn(
            TYPE,
            'size-full rounded-full bg-transparent caret-[#1a6dff] outline-none placeholder:text-muted-foreground',
            scrub.active && 'text-transparent caret-transparent',
          )}
        />
        <span
          ref={preview}
          aria-hidden="true"
          className={cn(
            TYPE,
            'pointer-events-none absolute inset-0 flex items-center overflow-hidden',
          )}
        >
          <span className={cn('relative', !scrub.active && 'invisible')}>
            {scrub.active ? scrub.kept : value}
            {scrub.active && (
              <span className="absolute top-1/2 -right-0.5 h-[1.4em] w-0.5 -translate-y-1/2 rounded-full bg-[#1a6dff]" />
            )}
          </span>
          <AnimatePresence>
            {scrub.struck && (
              <motion.span
                exit={{ opacity: 0, transition: { duration: 0.14 } }}
                className="text-foreground/55 ml-[0.28em] line-through decoration-[#e5484d] decoration-[1.5px]"
              >
                {scrub.struck.trimStart()}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
      {onSend && (
        <button
          type="button"
          aria-label="Send"
          disabled={!value.trim()}
          onClick={onSend}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-[#1a6dff] text-white transition-[transform,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#1a6dff] focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.94] disabled:opacity-40"
        >
          <ArrowUp className="size-5" strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
