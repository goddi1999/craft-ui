import { useImperativeHandle, useRef, type Ref } from 'react'

import { cn } from '@/lib/utils'

import { DURATION } from './glyph-rose.constants'
import { ROSE_PHASES, toCodeLines } from './glyph-rose.code'
import { clamp01 } from './glyph-rose.utils'

const LINES = toCodeLines(ROSE_PHASES, DURATION)
/** Height of a line, in px. */
const LINE = 22
/** Lines above the one that is typed. */
const ABOVE = 4
/** Share of its time a line is typed in; then the cursor waits. */
const TYPED = 0.8

const TOKENS =
  /(\/\/.*)|\b(const|let|for|if|of|return|function|continue|vec3|float)\b|(\w+)(?=\()|(\b\d+(?:\.\d+)?\b)/g
const TOKEN_COLORS = ['text-neutral-400', 'text-violet-300', 'text-cyan-300', 'text-emerald-200']

/** One line in colour: comments, keywords, calls and numbers. */
function CodeText({ text }: { text: string }) {
  const parts = []
  let end = 0
  for (const match of text.matchAll(TOKENS)) {
    const kind = match.slice(1).findIndex((group) => group !== undefined)
    parts.push(
      text.slice(end, match.index),
      <span key={match.index} className={TOKEN_COLORS[kind]}>
        {match[0]}
      </span>,
    )
    end = match.index + match[0].length
  }
  return (
    <>
      {parts}
      {text.slice(end)}
    </>
  )
}

export type CodePanelHandle = { show: (time: number) => void }

/**
 * The code that types itself. The line being written stays in place and the listing moves under
 * it. `show` writes to the elements, so that a running film never renders React.
 */
export function CodePanel({ ref }: { ref: Ref<CodePanelHandle> }) {
  const listing = useRef<HTMLOListElement>(null)
  const cursor = useRef<HTMLSpanElement>(null)
  const title = useRef<HTMLSpanElement>(null)
  const doing = useRef<HTMLSpanElement>(null)
  const shown = useRef(-1)

  useImperativeHandle(ref, () => ({
    show(time) {
      const list = listing.current
      if (!list || !cursor.current || !title.current || !doing.current) return
      const next = LINES.findIndex(({ start }) => start > time)
      const index = next === -1 ? LINES.length - 1 : Math.max(0, next - 1)
      const { text, phase, start, length } = LINES[index]

      if (index !== shown.current) {
        shown.current = index
        const { file, call, doing: what } = ROSE_PHASES[phase]
        title.current.textContent = `${file} › ${call}`
        doing.current.textContent = what
        list.style.transform = `translateY(${(ABOVE - index) * LINE}px)`
        for (const [at, line] of [...list.children].entries()) {
          if (line instanceof HTMLElement) {
            line.style.setProperty('--typed', at < index ? '100%' : '0ch')
          }
        }
      }
      const letters = Math.round(clamp01((time - start) / (length * TYPED)) * text.length)
      const line = list.children[index]
      if (line instanceof HTMLElement) line.style.setProperty('--typed', `${letters}ch`)
      cursor.current.style.transform = `translateX(${letters}ch)`
    },
  }))

  return (
    <div aria-hidden className="border-t border-white/12 font-mono text-[13px] text-neutral-200">
      <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-2.5">
        <span ref={title} className="truncate" />
        <span className="flex shrink-0 items-center gap-2 text-emerald-300">
          <span className="size-1.5 rounded-full bg-current" />
          <span ref={doing} />
        </span>
      </div>
      <div
        className="relative overflow-hidden mask-[linear-gradient(transparent,black_22%,black_72%,transparent)]"
        style={{ height: LINE * 9 }}
      >
        <div
          className="absolute inset-x-0 border-l-2 border-emerald-300 bg-emerald-300/8"
          style={{ top: ABOVE * LINE, height: LINE }}
        >
          <span
            ref={cursor}
            className="absolute top-[3px] left-[46px] h-4 w-[1ch] bg-emerald-300"
          />
        </div>
        <ol ref={listing} className="relative">
          {LINES.map(({ text }, index) => (
            <li
              key={index}
              className="flex whitespace-pre [--typed:0ch]"
              style={{ height: LINE, lineHeight: `${LINE}px` }}
            >
              <span className="w-12 shrink-0 pr-4 text-right text-neutral-400">{index + 1}</span>
              <span
                className={cn(
                  // what is still to come is already there, only faint
                  'mask-[linear-gradient(90deg,black_var(--typed),rgb(0_0_0/0.35)_var(--typed))]',
                )}
              >
                <CodeText text={text} />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
