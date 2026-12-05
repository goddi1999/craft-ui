import {
  ArrowUp,
  AtSign,
  Camera,
  Check,
  ChevronDown,
  Folder,
  GitBranch,
  Mic,
  Paperclip,
  Plus,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui'
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'

import { EASE_OUT, EFFORTS, PERMISSIONS } from './composer-panel.constants'
import type {
  ComposerContext,
  ComposerEffort,
  ComposerPermission,
  ComposerProvider,
} from './composer-panel.types'
import { findModel, formatTokens } from './composer-panel.utils'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const ICON_BUTTON =
  'grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94] motion-reduce:active:scale-100 data-[state=open]:bg-foreground/6 data-[state=open]:text-foreground'

const PILL =
  'flex h-8 min-w-0 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] motion-reduce:active:scale-100 data-[state=open]:bg-foreground/6 data-[state=open]:text-foreground'

const MENU = 'rounded-2xl border-0 p-1 shadow-lg ring-1 ring-foreground/10'

const MENU_ITEM =
  'flex cursor-default items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] outline-none select-none data-highlighted:bg-foreground/6'

/* ------------------------------------------------------------------ status */

type StatusTabProps = {
  branch?: string
  folder?: string
  context?: ComposerContext
}

/** The small tab tucked behind the card's top edge. */
export function StatusTab({ branch, folder, context }: StatusTabProps) {
  return (
    <div
      data-slot="composer-status"
      className="relative mx-5 -mb-3 flex w-fit max-w-[calc(100%-2.5rem)] items-center gap-3 rounded-t-xl bg-muted px-3 pt-1.5 pb-[18px] text-[11px] font-medium text-muted-foreground ring-1 ring-border"
    >
      {branch && (
        <span className="flex min-w-0 items-center gap-1">
          <GitBranch className="size-3 shrink-0" strokeWidth={2.2} aria-hidden />
          <span className="truncate font-mono text-[10.5px]">{branch}</span>
        </span>
      )}
      {folder && (
        <span className="flex min-w-0 items-center gap-1">
          <Folder className="size-3 shrink-0" strokeWidth={2.2} aria-hidden />
          <span className="truncate">{folder}</span>
        </span>
      )}
      {context && <ContextMeter {...context} />}
    </div>
  )
}

function ContextMeter({ used, limit }: ComposerContext) {
  const ratio = limit > 0 ? Math.min(1, used / limit) : 0
  const radius = 5
  const circumference = 2 * Math.PI * radius
  const tone =
    ratio >= 0.9
      ? 'text-red-600 dark:text-red-400'
      : ratio >= 0.75
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-(--composer-accent)'

  return (
    <span
      role="meter"
      aria-label="Context used"
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={used}
      aria-valuetext={`${formatTokens(used)} of ${formatTokens(limit)} tokens`}
      className="flex shrink-0 items-center gap-1.5 tabular-nums"
    >
      <svg viewBox="0 0 14 14" className={cn('size-3 -rotate-90', tone)} aria-hidden>
        <circle
          cx="7"
          cy="7"
          r={radius}
          fill="none"
          strokeWidth="2"
          className="stroke-foreground/12"
        />
        <circle
          cx="7"
          cy="7"
          r={radius}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
        />
      </svg>
      {formatTokens(used)} / {formatTokens(limit)}
    </span>
  )
}

/* -------------------------------------------------------------------- add */

type AddMenuProps = {
  onUpload: () => void
  onTakeScreenshot?: () => void
  onAddContext?: () => void
}

export function AddMenu({ onUpload, onTakeScreenshot, onAddContext }: AddMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Add" className={cn(ICON_BUTTON, 'group')}>
        <Plus
          className="size-[18px] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[state=open]:rotate-45"
          strokeWidth={2}
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={8} className={cn(MENU, 'w-48')}>
        <DropdownMenuItem className={MENU_ITEM} onSelect={onUpload}>
          <Paperclip className="size-4 text-muted-foreground" aria-hidden />
          Upload file
        </DropdownMenuItem>
        {onTakeScreenshot && (
          <DropdownMenuItem className={MENU_ITEM} onSelect={onTakeScreenshot}>
            <Camera className="size-4 text-muted-foreground" aria-hidden />
            Take screenshot
          </DropdownMenuItem>
        )}
        {onAddContext && (
          <DropdownMenuItem className={MENU_ITEM} onSelect={onAddContext}>
            <AtSign className="size-4 text-muted-foreground" aria-hidden />
            Add context
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ------------------------------------------------------------- permission */

type PermissionPickerProps = {
  value: ComposerPermission
  onValueChange: (value: ComposerPermission) => void
}

const WARNING = 'text-amber-600 dark:text-amber-400'

export function PermissionPicker({ value, onValueChange }: PermissionPickerProps) {
  const current = PERMISSIONS.find((option) => option.value === value) ?? PERMISSIONS[0]
  const Icon = current.icon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Permissions: ${current.label}`}
        className={cn(
          PILL,
          current.warning &&
            'bg-amber-500/10 text-amber-700 hover:bg-amber-500/15 hover:text-amber-700 data-[state=open]:bg-amber-500/15 data-[state=open]:text-amber-700 dark:text-amber-400 dark:hover:text-amber-400 dark:data-[state=open]:text-amber-400',
        )}
      >
        <Icon className="size-3.5 shrink-0" strokeWidth={2.2} aria-hidden />
        <span className="truncate max-sm:sr-only">{current.label}</span>
        <ChevronDown className="size-3 shrink-0 opacity-60" strokeWidth={2.4} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={8} className={cn(MENU, 'w-72')}>
        <DropdownMenuPrimitive.RadioGroup
          value={value}
          onValueChange={(next) => onValueChange(next as ComposerPermission)}
        >
          {PERMISSIONS.map((option) => {
            const OptionIcon = option.icon
            return (
              <DropdownMenuPrimitive.RadioItem
                key={option.value}
                value={option.value}
                className={cn(MENU_ITEM, 'items-start')}
              >
                <OptionIcon
                  className={cn(
                    'mt-0.5 size-4 shrink-0',
                    option.warning ? WARNING : 'text-muted-foreground',
                  )}
                  strokeWidth={2}
                  aria-hidden
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={cn('font-medium', option.warning && WARNING)}>
                    {option.label}
                  </span>
                  <span className="text-xs leading-snug text-muted-foreground">
                    {option.description}
                  </span>
                </span>
                <DropdownMenuPrimitive.ItemIndicator className="mt-0.5">
                  <Check className="size-4" strokeWidth={2.4} aria-hidden />
                </DropdownMenuPrimitive.ItemIndicator>
              </DropdownMenuPrimitive.RadioItem>
            )
          })}
        </DropdownMenuPrimitive.RadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ------------------------------------------------------------------ model */

type ModelPickerProps = {
  providers: readonly ComposerProvider[]
  model: string
  onModelChange: (model: string) => void
  effort: ComposerEffort
  onEffortChange: (effort: ComposerEffort) => void
}

export function ModelPicker({
  providers,
  model,
  onModelChange,
  effort,
  onEffortChange,
}: ModelPickerProps) {
  const selected = findModel(providers, model)
  const [browsing, setBrowsing] = useState(selected?.provider.id ?? providers[0]?.id)
  const browsed = providers.find((provider) => provider.id === browsing) ?? providers[0]

  if (!selected || !browsed) return null

  const handleOpenChange = (open: boolean) => {
    if (open) setBrowsing(selected.provider.id)
  }

  const handleRailKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const index = providers.findIndex((provider) => provider.id === browsed.id)
    const next = providers[(index + step + providers.length) % providers.length]
    setBrowsing(next.id)
    event.currentTarget.querySelector<HTMLElement>(`[data-provider="${next.id}"]`)?.focus()
  }

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger
        aria-label={`Model: ${selected.model.name}, ${effort} effort`}
        className={PILL}
      >
        <span className="truncate">{selected.model.name}</span>
        <EffortGlyph effort={effort} />
        <ChevronDown className="size-3 shrink-0 opacity-60" strokeWidth={2.4} aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-[min(24rem,calc(100vw-2rem))] gap-0 overflow-hidden rounded-2xl p-0 shadow-lg"
      >
        <div className="grid h-72 grid-cols-[8.75rem_1fr]">
          <div
            role="tablist"
            aria-label="Providers"
            aria-orientation="vertical"
            onKeyDown={handleRailKeyDown}
            className="flex flex-col gap-0.5 overflow-y-auto border-r border-foreground/8 bg-foreground/[0.025] p-1.5 [scrollbar-width:thin]"
          >
            {providers.map((provider) => {
              const isBrowsed = provider.id === browsed.id
              return (
                <button
                  key={provider.id}
                  type="button"
                  role="tab"
                  data-provider={provider.id}
                  aria-selected={isBrowsed}
                  tabIndex={isBrowsed ? 0 : -1}
                  onClick={() => setBrowsing(provider.id)}
                  className={cn(
                    'flex shrink-0 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring',
                    isBrowsed
                      ? 'bg-background font-medium text-foreground shadow-xs ring-1 ring-foreground/8'
                      : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground',
                  )}
                >
                  <span
                    aria-hidden
                    className="grid size-5 shrink-0 place-items-center rounded-md bg-foreground/8 text-[10px] font-semibold text-foreground/80"
                  >
                    {provider.name.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{provider.name}</span>
                  {provider.id === selected.provider.id && (
                    <span
                      aria-hidden
                      className="size-1.5 shrink-0 rounded-full bg-(--composer-accent)"
                    />
                  )}
                </button>
              )
            })}
          </div>

          <div
            role="tabpanel"
            aria-label={browsed.name}
            className="flex flex-col gap-0.5 overflow-y-auto p-1.5 [scrollbar-width:thin]"
          >
            {browsed.models.map((item) => {
              const isSelected = item.id === model
              return (
                <div key={item.id} className={cn('rounded-xl', isSelected && 'bg-foreground/5')}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onModelChange(item.id)}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left outline-none transition-colors duration-150 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[13px] font-medium">{item.name}</span>
                      {item.description && (
                        <span className="truncate text-xs text-muted-foreground">
                          {item.description}
                        </span>
                      )}
                    </span>
                    {isSelected && (
                      <Check className="size-4 shrink-0" strokeWidth={2.4} aria-hidden />
                    )}
                  </button>
                  {isSelected && <EffortControl value={effort} onValueChange={onEffortChange} />}
                </div>
              )
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Three rising bars, filled up to the effort level. */
function EffortGlyph({ effort }: { effort: ComposerEffort }) {
  const level = EFFORTS.indexOf(effort)
  return (
    <svg viewBox="0 0 10 10" className="size-2.5 shrink-0" aria-hidden>
      {EFFORTS.map((name, index) => (
        <rect
          key={name}
          x={index * 3.5}
          y={6 - index * 3}
          width="2.4"
          height={4 + index * 3}
          rx="1"
          fill="currentColor"
          opacity={index <= level ? 1 : 0.25}
        />
      ))}
    </svg>
  )
}

function EffortControl({
  value,
  onValueChange,
}: {
  value: ComposerEffort
  onValueChange: (value: ComposerEffort) => void
}) {
  const reduceMotion = useReducedMotion()
  const id = useId()

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const index = EFFORTS.indexOf(value)
    const next = EFFORTS[Math.min(EFFORTS.length - 1, Math.max(0, index + step))]
    onValueChange(next)
    event.currentTarget.querySelector<HTMLElement>(`[data-effort="${next}"]`)?.focus()
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="flex items-center gap-2 px-2.5 pb-2"
    >
      <span className="text-[11px] text-muted-foreground">Effort</span>
      <div
        role="radiogroup"
        aria-label="Effort"
        onKeyDown={handleKeyDown}
        className="relative flex flex-1 rounded-lg bg-foreground/6 p-0.5"
      >
        {EFFORTS.map((option) => {
          const checked = option === value
          return (
            <button
              key={option}
              type="button"
              role="radio"
              data-effort={option}
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => onValueChange(option)}
              className={cn(
                'relative flex-1 rounded-md py-1 text-[11px] font-medium capitalize outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring',
                checked ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {checked && (
                <motion.span
                  layoutId={`${id}-effort`}
                  transition={{ duration: reduceMotion ? 0 : 0.25, ease: EASE_OUT }}
                  className="absolute inset-0 rounded-md bg-background shadow-xs ring-1 ring-foreground/8"
                />
              )}
              <span className="relative">{option}</span>
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}

/* ---------------------------------------------------------------- actions */

export function MicButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" aria-label="Dictate" onClick={onClick} className={ICON_BUTTON}>
      <Mic className="size-[17px]" strokeWidth={2} aria-hidden />
    </button>
  )
}

type SendButtonProps = {
  streaming: boolean
  disabled: boolean
  label: string
  onClick: () => void
}

export function SendButton({ streaming, disabled, label, onClick }: SendButtonProps) {
  const reduceMotion = useReducedMotion()
  const swap = reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5, filter: 'blur(3px)' }

  let icon: ReactNode
  if (streaming) {
    icon = (
      <motion.span
        key="stop"
        initial={swap}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={swap}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className="col-start-1 row-start-1 size-2.5 rounded-[3px] bg-current"
      />
    )
  } else {
    icon = (
      <motion.span
        key="send"
        initial={swap}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={swap}
        transition={{ duration: 0.2, ease: EASE_OUT }}
        className="col-start-1 row-start-1"
      >
        <ArrowUp className="size-[18px]" strokeWidth={2.4} aria-hidden />
      </motion.span>
    )
  }

  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-background outline-none transition-[background-color,color,transform,opacity] duration-150 hover:bg-foreground/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.92] disabled:bg-foreground/10 disabled:text-muted-foreground/70 disabled:active:scale-100 motion-reduce:active:scale-100"
    >
      <AnimatePresence initial={false}>{icon}</AnimatePresence>
    </button>
  )
}
