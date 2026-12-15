import { CalendarDays, Check, LoaderCircle, Plus, X, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, type ReactNode, type Ref } from 'react'

import { cn } from '@/lib/utils'

import { ACCENT, INSTANT, MEMBER_SPRING, SWAP, THUMB_SPRING } from './room-sheet.constants'
import type { RoomPerson, RoomSetting } from './room-sheet.types'

const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-ring'
const PRESS = 'transition-[scale] duration-150 ease-out active:scale-95'

type RoundButtonProps = {
  icon: LucideIcon
  label: string
  onClick: () => void
}

export function RoundButton({ icon: Icon, label, onClick }: RoundButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn('grid size-11 place-items-center rounded-full bg-muted', FOCUS, PRESS)}
    >
      <Icon aria-hidden className="size-4.5" />
    </button>
  )
}

type RoomFieldProps = {
  icon: LucideIcon
  label: string
  value: string
  /** Puts the icon on a white disc, for the field that matters most. */
  raised?: boolean
  invalid?: boolean
  inputRef?: Ref<HTMLInputElement>
  onChange: (value: string) => void
}

/** A text row whose plus turns into a cross, to clear it, once there is something in it. */
export function RoomField({
  icon: Icon,
  label,
  value,
  raised = false,
  invalid = false,
  inputRef,
  onChange,
}: RoomFieldProps) {
  const row = useRef<HTMLLabelElement>(null)

  const handleAction = () => {
    if (value) onChange('')
    row.current?.querySelector('input')?.focus()
  }

  return (
    <label ref={row} className="flex h-13 items-center gap-3 pr-2 pl-2">
      <span
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-full',
          raised && 'bg-background shadow-xs',
        )}
      >
        <Icon aria-hidden className="size-4" />
      </span>
      <input
        ref={inputRef}
        aria-label={label}
        aria-invalid={invalid || undefined}
        placeholder={invalid ? 'Give the room a name' : label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground aria-invalid:placeholder:text-destructive"
      />
      <button
        type="button"
        aria-label={value ? `Clear ${label.toLowerCase()}` : `Write ${label.toLowerCase()}`}
        onClick={handleAction}
        className={cn('grid size-9 shrink-0 place-items-center rounded-full', FOCUS)}
      >
        <Plus
          aria-hidden
          className={cn(
            'size-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
            value && 'rotate-45',
          )}
        />
      </button>
    </label>
  )
}

type RoomMemberProps = {
  person: RoomPerson
  /** Left out for someone who cannot be removed. */
  onRemove?: () => void
}

export function RoomMember({ person, onRemove }: RoomMemberProps) {
  const reduced = useReducedMotion() === true
  const hidden = { opacity: 0, scale: reduced ? 1 : 0.8 }
  const face = (
    <img
      src={person.avatar}
      alt=""
      draggable={false}
      className="size-full rounded-full bg-muted object-cover"
    />
  )

  return (
    <motion.li
      layout={reduced ? false : 'position'}
      initial={hidden}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ ...hidden, transition: SWAP }}
      transition={MEMBER_SPRING}
      className="w-16 shrink-0 text-center"
    >
      {onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${person.name}`}
          onClick={onRemove}
          className={cn('group relative mx-auto block size-12 rounded-full', FOCUS, PRESS)}
        >
          {face}
          <span className="absolute inset-0 grid place-items-center rounded-full bg-foreground/60 text-background opacity-0 transition-opacity duration-150 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
            <X aria-hidden className="size-4" />
          </span>
        </button>
      ) : (
        <span className="mx-auto block size-12">{face}</span>
      )}
      <span className="mt-1.5 block truncate text-xs">{person.name}</span>
      <span className="block truncate text-[0.6875rem] text-muted-foreground">{person.role}</span>
    </motion.li>
  )
}

type SettingCardProps = {
  children: ReactNode
  className?: string
}

const SettingCard = ({ children, className }: SettingCardProps) => (
  <span
    className={cn(
      'flex size-30 shrink-0 snap-start flex-col justify-between rounded-3xl bg-muted p-3.5 text-left',
      className,
    )}
  >
    {children}
  </span>
)

type ScheduleCardProps = {
  slot: string | null
  onNext: () => void
}

export function ScheduleCard({ slot, onNext }: ScheduleCardProps) {
  const reduced = useReducedMotion() === true
  return (
    <button
      type="button"
      data-slot="room-sheet-schedule"
      onClick={onNext}
      className={cn('rounded-3xl', FOCUS, PRESS)}
    >
      <SettingCard>
        <CalendarDays aria-hidden className="size-5" />
        <span className="grid text-sm leading-snug" aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={slot ?? 'none'}
              initial={{ opacity: 0, transform: `translateY(${reduced ? 0 : 8}px)` }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              exit={{ opacity: 0, transform: `translateY(${reduced ? 0 : -8}px)` }}
              transition={SWAP}
            >
              {slot ?? 'Schedule meeting'}
            </motion.span>
          </AnimatePresence>
        </span>
      </SettingCard>
    </button>
  )
}

type SwitchCardProps = {
  setting: RoomSetting
  on: boolean
  onToggle: () => void
}

/** The whole card is the switch, so there is nothing small to aim for. */
export function SwitchCard({ setting, on, onToggle }: SwitchCardProps) {
  const reduced = useReducedMotion() === true
  const Icon = on ? setting.on : setting.off
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`${setting.title}. ${setting.description}`}
      data-slot="room-sheet-switch"
      onClick={onToggle}
      className={cn('rounded-3xl', FOCUS)}
    >
      <SettingCard>
        <span>
          <span className="block text-sm">{setting.title}</span>
          <span className="mt-0.5 block text-[0.6875rem] leading-snug text-muted-foreground">
            {setting.description}
          </span>
        </span>
        <span
          aria-hidden
          className={cn(
            'relative block h-7 w-12 rounded-full transition-colors duration-200',
            on ? ACCENT : 'bg-foreground/20',
          )}
        >
          <Icon
            className={cn(
              'absolute top-1/2 size-3.5 -translate-y-1/2 text-white',
              on ? 'left-2' : 'right-2',
            )}
          />
          <motion.span
            className="absolute top-1 left-1 size-5 rounded-full bg-white shadow-sm"
            initial={false}
            animate={{ transform: `translateX(${on ? 20 : 0}px)` }}
            transition={reduced ? INSTANT : THUMB_SPRING}
          />
        </span>
      </SettingCard>
    </button>
  )
}

const BUTTON_FACE = {
  idle: "Let's start!",
  sending: <LoaderCircle aria-label="Creating the room" className="size-5 animate-spin" />,
  done: (
    <>
      <Check aria-hidden className="size-4" /> Room created
    </>
  ),
} as const

export function CreateButton({ status }: { status: keyof typeof BUTTON_FACE }) {
  const reduced = useReducedMotion() === true
  return (
    <button
      type="submit"
      data-slot="room-sheet-create"
      data-status={status}
      aria-disabled={status !== 'idle' || undefined}
      className={cn(
        'grid h-12 w-full shrink-0 place-items-center overflow-hidden rounded-full text-sm font-medium text-white',
        ACCENT,
        FOCUS,
        'transition-[scale] duration-150 ease-out active:scale-[0.98]',
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={status}
          className="flex items-center gap-2"
          initial={{ opacity: 0, transform: `translateY(${reduced ? 0 : 12}px)` }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          exit={{ opacity: 0, transform: `translateY(${reduced ? 0 : -12}px)` }}
          transition={SWAP}
        >
          {BUTTON_FACE[status]}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
