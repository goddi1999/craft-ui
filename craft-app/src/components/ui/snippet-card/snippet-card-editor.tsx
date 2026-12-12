import { Code2, Eye, Plus, X } from 'lucide-react'
import { motion } from 'motion/react'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'

import { cn } from '@/lib/utils'

import type { SnippetCardMode, SnippetLineRange, SnippetStep } from './snippet-card.types'
import { countLines, formatRanges, parseRanges } from './snippet-card.utils'

const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const
const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-(--sc-accent)'
const pressable =
  'transition-[scale,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100'
const field = cn(
  'w-full min-w-0 rounded-xl bg-(--sc-raised) px-3 text-sm text-foreground shadow-[0_0_0_1px_var(--sc-hairline)] transition-shadow duration-150 placeholder:text-(--sc-muted)/70',
  'outline-none focus-visible:shadow-[0_0_0_2px_var(--sc-accent)] aria-invalid:shadow-[0_0_0_2px_var(--sc-wrong)]',
)

const MODES = [
  { value: 'preview', label: 'Preview', icon: Eye },
  { value: 'edit', label: 'Edit', icon: Code2 },
] as const

/** Preview / Edit, a segmented control whose pill slides to the chosen side. */
export function ModeTabs({
  mode,
  onChange,
  reduced,
}: {
  mode: SnippetCardMode
  onChange: (mode: SnippetCardMode) => void
  reduced: boolean
}) {
  const pill = useId()
  return (
    <div
      role="tablist"
      aria-label="View"
      data-slot="snippet-card-mode"
      className="inline-flex rounded-full bg-(--sc-fill) p-1"
    >
      {MODES.map(({ value, label, icon: Icon }) => {
        const active = value === mode
        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(value)}
            className={cn(
              'relative inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium',
              pressable,
              focusRing,
              active ? 'text-foreground' : 'text-(--sc-muted) hover:text-foreground',
            )}
          >
            {active ? (
              <motion.span
                layoutId={pill}
                aria-hidden
                className="absolute inset-0 rounded-full bg-(--sc-raised) shadow-[0_0_0_1px_var(--sc-hairline),0_1px_2px_rgb(0_0_0/0.06)]"
                transition={reduced ? { duration: 0 } : { duration: 0.2, ease: EASE_IN_OUT }}
              />
            ) : null}
            <Icon className="relative size-3.5" aria-hidden />
            <span className="relative">{label}</span>
          </button>
        )
      })}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="px-1 text-xs font-medium text-(--sc-muted)">{label}</span>
      {children}
    </label>
  )
}

/**
 * Lines typed as `2-4, 7`. Kept as typed until Enter or leaving the field; Escape, or text that
 * is not a list of lines, puts the old value back.
 */
function RangeField({
  label,
  value,
  onChange,
}: {
  label: string
  value: readonly SnippetLineRange[] | undefined
  onChange: (value: SnippetLineRange[] | undefined) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? formatRanges(value)
  const invalid = draft !== null && parseRanges(draft) === null

  const commit = () => {
    const next = draft === null ? null : parseRanges(draft)
    if (next) onChange(next.length ? next : undefined)
    setDraft(null)
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setDraft(null)
    }
  }

  return (
    <Field label={label}>
      <input
        value={text}
        placeholder="e.g. 2-4, 7"
        inputMode="numeric"
        spellCheck={false}
        aria-invalid={invalid || undefined}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={handleKeyDown}
        className={cn(field, 'h-9 font-mono tabular-nums')}
      />
    </Field>
  )
}

/** A monospace textarea with a line-number gutter; it grows with the code, never scrolls down. */
function CodeField({
  value,
  onChange,
  textareaRef,
}: {
  value: string
  onChange: (value: string) => void
  textareaRef: Ref<HTMLTextAreaElement>
}) {
  const lines = countLines(value)
  return (
    <Field label="Code">
      <div
        className={cn(
          field,
          'flex px-0 py-2.5 font-mono text-[13px] leading-[1.7] focus-within:shadow-[0_0_0_2px_var(--sc-accent)]',
        )}
      >
        <span
          aria-hidden
          className="shrink-0 border-r border-(--sc-hairline) px-3 text-right text-(--sc-muted) tabular-nums select-none"
        >
          {Array.from({ length: lines }, (_, i) => (
            <span key={i} className="block">
              {i + 1}
            </span>
          ))}
        </span>
        <textarea
          ref={textareaRef}
          value={value}
          rows={lines}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 resize-none overflow-x-auto overflow-y-hidden bg-transparent px-3 outline-none"
        />
      </div>
    </Field>
  )
}

/**
 * The Edit tab: one tab per step with + to add one after the current step, and the fields of
 * the selected step. Every change goes straight to `onStepsChange`.
 */
export function StepEditor({
  steps,
  step,
  onSelect,
  onStepsChange,
  style,
}: {
  steps: readonly SnippetStep[]
  step: number
  onSelect: (step: number) => void
  onStepsChange: (steps: SnippetStep[]) => void
  style?: CSSProperties
}) {
  const code = useRef<HTMLTextAreaElement>(null)
  const focusCode = useRef(false)
  const tabs = useRef<HTMLDivElement>(null)
  const count = steps.length
  const current = steps[step]

  // keep the selected tab in view when the row scrolls
  useEffect(() => {
    tabs.current
      ?.querySelector('[aria-selected=true]')
      // the wrapper, so its remove button shows too
      ?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [step, count])

  // a step added with + opens with its code field focused
  useEffect(() => {
    if (!focusCode.current) return
    focusCode.current = false
    code.current?.focus()
  }, [step, count])

  const update = (patch: Partial<SnippetStep>) =>
    onStepsChange(steps.map((item, i) => (i === step ? { ...item, ...patch } : item)))

  const add = () => {
    const at = count ? step + 1 : 0
    const next = [...steps]
    // untitled, so its tab reads `Step n` by where it sits
    next.splice(at, 0, { code: current?.code ?? '' })
    focusCode.current = true
    onStepsChange(next)
    onSelect(at)
  }

  const remove = (index: number) => {
    if (count < 2) return
    onStepsChange(steps.filter((_, i) => i !== index))
    if (index < step || step === count - 1) onSelect(step - 1)
  }

  return (
    <div
      data-slot="snippet-card-editor"
      style={style}
      className="flex flex-col gap-4 rounded-3xl bg-(--sc-surface) p-3 shadow-[inset_0_0_0_1px_var(--sc-hairline)] sm:p-4"
    >
      <div className="flex items-center gap-1.5">
        <div
          ref={tabs}
          role="tablist"
          aria-label="Steps"
          className="-m-1 flex min-w-0 items-center gap-1.5 overflow-x-auto p-1 [scrollbar-width:none]"
        >
          {steps.map((item, i) => {
            const active = i === step
            return (
              <div
                key={i}
                className={cn(
                  'group flex shrink-0 items-center rounded-full transition-[opacity,scale,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:starting:scale-100',
                  active
                    ? 'bg-(--sc-raised) shadow-[0_0_0_1px_var(--sc-hairline),0_1px_2px_rgb(0_0_0/0.06)]'
                    : 'hover:bg-(--sc-fill)',
                )}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelect(i)}
                  className={cn(
                    'inline-flex h-8 items-center gap-2 rounded-full pr-3 pl-1.5 text-sm',
                    pressable,
                    focusRing,
                    count > 1 && 'pr-1.5',
                    active ? 'font-medium text-foreground' : 'text-(--sc-muted)',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-5 place-items-center rounded-full text-[11px] font-semibold tabular-nums',
                      active ? 'bg-(--sc-accent) text-white' : 'bg-(--sc-fill)',
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="max-w-32 truncate">{item.title || `Step ${i + 1}`}</span>
                </button>
                {count > 1 ? (
                  <button
                    type="button"
                    aria-label={`Remove step ${i + 1}`}
                    onClick={() => remove(i)}
                    className={cn(
                      'mr-1 grid size-6 place-items-center rounded-full text-(--sc-muted) hover:bg-(--sc-fill) hover:text-foreground',
                      pressable,
                      focusRing,
                    )}
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>
        <button
          type="button"
          aria-label="Add step"
          title="Add step"
          onClick={add}
          className={cn(
            'grid size-8 shrink-0 place-items-center rounded-full text-(--sc-muted) hover:bg-(--sc-fill) hover:text-foreground',
            pressable,
            focusRing,
          )}
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>

      {current ? (
        // keyed by step, so a half-typed range never carries over to another step
        <div key={step} className="grid gap-3 sm:grid-cols-2">
          <Field label="Title">
            <input
              value={current.title ?? ''}
              placeholder={`Step ${step + 1}`}
              onChange={(event) => update({ title: event.target.value || undefined })}
              className={cn(field, 'h-9')}
            />
          </Field>
          <Field label="File name">
            <input
              value={current.fileName ?? ''}
              placeholder="Profile.tsx"
              spellCheck={false}
              onChange={(event) => update({ fileName: event.target.value || undefined })}
              className={cn(field, 'h-9')}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <input
                value={current.description ?? ''}
                placeholder="What changes in this step"
                onChange={(event) => update({ description: event.target.value || undefined })}
                className={cn(field, 'h-9')}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <CodeField
              value={current.code}
              onChange={(value) => update({ code: value })}
              textareaRef={code}
            />
          </div>
          <RangeField
            label="Focus lines"
            value={current.focus}
            onChange={(focus) => update({ focus })}
          />
          <RangeField
            label="Highlight lines"
            value={current.highlight}
            onChange={(highlight) => update({ highlight })}
          />
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-(--sc-muted)">
          No steps yet. Press + to add the first one.
        </p>
      )}
    </div>
  )
}
