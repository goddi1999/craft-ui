import { Check, Dices, Palette, Sparkles } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import {
  AgentComputerIcon,
  BOT_AGENTS,
  BOT_BASIC_SHAPES,
  BOT_COLOR_NAMES,
  BOT_COLORS,
  BOT_FACE_NAMES,
  BOT_FRUITS,
  BOT_MOTIONS,
  BOT_PRESETS,
  BOT_SHAPES,
  presetOf,
  type BotColor,
  type BotFace,
  type BotLook,
  type BotMotion,
  type BotPresetName,
  type BotShape,
} from '@/components/ui/agent-computer-icon'
import { BlurredScrollArea } from '@/components/ui/blurred-scroll-area'
import { cn } from '@/lib/utils'

const MOVES = BOT_MOTIONS.filter((motion) => motion !== 'idle')
const NAMES: Partial<Record<string, string>> = {
  wide: 'Wide eyes',
  notify: 'Notification',
  exclaim: 'Exclamation',
}
const nameOf = (value: string) => NAMES[value] ?? value.charAt(0).toUpperCase() + value.slice(1)
const pickOther = <T,>(list: readonly T[], not: T) => {
  const options = list.filter((item) => item !== not)
  return options[Math.floor(Math.random() * options.length)] ?? not
}

const isFruit = (shape: BotShape) => (BOT_FRUITS as readonly BotShape[]).includes(shape)
const isAgent = (shape: BotShape) =>
  BOT_AGENTS.includes(shape) && !(BOT_BASIC_SHAPES as readonly BotShape[]).includes(shape)

/** Lists of options to leave out of the studio, or to show greyed out and unpickable. */
export type BotStudioFilter = {
  shapes?: readonly BotShape[]
  faces?: readonly BotFace[]
  colors?: readonly BotColor[]
  moves?: readonly BotMotion[]
}

const without = <T extends string>(list: readonly T[], hidden: readonly string[] = []) =>
  list.filter((item) => !hidden.includes(item))

const CAPS =
  'font-mono text-xs leading-4 font-medium tracking-widest text-muted-foreground uppercase'
const GRID = 'grid border-t [clip-path:inset(1px_0_0_1px)] *:border-t *:border-l'
const TILE =
  'relative flex min-w-0 cursor-pointer flex-col items-center gap-1.5 px-1.5 pt-4 pb-3 outline-none select-none hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:bg-muted disabled:cursor-not-allowed disabled:hover:bg-transparent'
const TILE_LABEL =
  'w-full truncate text-center text-[0.6875rem] leading-tight text-muted-foreground in-data-checked:font-medium in-data-checked:text-foreground'

/** A fruit or an agent comes with its own face and colour. */
const lookOf = (name: BotPresetName): BotLook => {
  const { shape, face, color } = BOT_PRESETS[name]
  return { shape, face, color }
}

function CheckBadge() {
  return (
    <span
      aria-hidden
      className="absolute end-2 top-2 hidden size-4 place-items-center rounded-full bg-foreground text-background in-data-checked:grid"
    >
      <Check className="size-2.5" strokeWidth={3} />
    </span>
  )
}

function Section({
  label,
  value,
  children,
}: {
  label: string
  value: string
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="border-t first:border-t-0">
      <div className="flex items-baseline justify-between gap-4 border-b px-5 py-3 md:px-6">
        <h3 id={id} className={CAPS}>
          {label}
        </h3>
        <p className="truncate text-sm font-medium">{value}</p>
      </div>
      {children}
    </section>
  )
}

/** Arrow keys walk a radio group and pick as they go; up and down jump a row of `columns`. */
function walkRadios<T extends string>(
  event: KeyboardEvent<HTMLDivElement>,
  {
    options,
    value,
    onChange,
    columns,
    disabled = [],
  }: {
    options: readonly T[]
    value: T | null
    onChange: (value: T) => void
    columns: number
    disabled?: readonly string[]
  },
) {
  const steps: Record<string, number> = {
    ArrowRight: 1,
    ArrowLeft: -1,
    ArrowDown: columns,
    ArrowUp: -columns,
  }
  const step = steps[event.key]
  if (step === undefined) return
  event.preventDefault()
  let index = value === null ? -1 : options.indexOf(value)
  // keep stepping past disabled options; give up after a full lap
  for (let tries = 0; tries < options.length; tries += 1) {
    index = (index + step + options.length * Math.abs(step)) % options.length
    if (!disabled.includes(options[index])) break
  }
  const next = options[index]
  if (disabled.includes(next)) return
  onChange(next)
  const radios = event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')
  radios[index]?.focus({ preventScroll: columns === 1 })
}

/** A radio grid: one tab stop, then the arrow keys, like the studio's sets. */
function RadioGrid<T extends string>({
  label,
  options,
  value,
  onChange,
  renderOption,
  disabled = [],
}: {
  label: string
  options: readonly T[]
  /** Shown greyed out; they can't be picked, by click or by arrow key. */
  disabled?: readonly string[]
  /** null when the pick is in another grid, so the first option takes the tab stop. */
  value: T | null
  onChange: (value: T) => void
  renderOption: (option: T, disabled: boolean) => ReactNode
}) {
  if (!options.length) return null
  const firstEnabled = options.find((option) => !disabled.includes(option))
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={(event) => walkRadios(event, { options, value, onChange, columns: 4, disabled })}
      className={cn(GRID, 'grid-cols-4')}
    >
      {options.map((option) => {
        const checked = option === value
        const off = disabled.includes(option)
        const tabStop = checked || (value === null && option === firstEnabled)
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={off}
            tabIndex={tabStop ? 0 : -1}
            data-checked={checked || undefined}
            data-disabled={off || undefined}
            onClick={() => onChange(option)}
            className={TILE}
          >
            {renderOption(option, off)}
            <CheckBadge />
          </button>
        )
      })}
    </div>
  )
}

/** Every colour in one row that scrolls sideways, so a colour is always one click away. */
function ColorStrip({
  value,
  onChange,
  colors,
  disabled,
}: {
  value: BotColor
  onChange: (color: BotColor) => void
  colors: readonly BotColor[]
  disabled: readonly string[]
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() === true

  // the picked colour slides into the middle, however it was picked
  useEffect(() => {
    const row = viewport.current
    const swatch = row?.querySelector<HTMLElement>('[data-checked]')
    if (!row || !swatch) return
    const offset = swatch.getBoundingClientRect().left - row.getBoundingClientRect().left
    row.scrollBy({
      left: offset - (row.clientWidth - swatch.clientWidth) / 2,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [value, reduced])

  return (
    <BlurredScrollArea
      orientation="horizontal"
      hideHorizontalScrollBar={false}
      viewportRef={viewport}
      className="shrink-0 rounded-none border-t"
    >
      <div
        role="radiogroup"
        aria-label="Colour"
        onKeyDown={(event) =>
          walkRadios(event, { options: colors, value, onChange, columns: 1, disabled })
        }
        className="flex w-max px-3 py-2.5"
      >
        {colors.map((color) => {
          const checked = color === value
          const off = disabled.includes(color)
          return (
            <button
              key={color}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={nameOf(color)}
              title={nameOf(color)}
              disabled={off}
              tabIndex={checked ? 0 : -1}
              data-checked={checked || undefined}
              data-disabled={off || undefined}
              onClick={() => onChange(color)}
              className="group grid size-11 disabled:cursor-not-allowed disabled:opacity-30 shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:bg-muted"
            >
              <span
                className="block size-7 rounded-full ring-1 ring-black/10 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ring-inset group-hover:scale-110 group-active:scale-95 group-focus-visible:outline-2 group-focus-visible:outline-offset-3 group-focus-visible:outline-ring group-data-checked:outline-2 group-data-checked:outline-offset-3 group-data-checked:outline-foreground motion-reduce:transition-none"
                style={{ backgroundColor: BOT_COLORS[color] }}
              />
            </button>
          )
        })}
      </div>
    </BlurredScrollArea>
  )
}

export type BotStudioProps = {
  look: BotLook
  onLookChange: (look: BotLook) => void
  size: number
  lookAtCursor: boolean
  animated: boolean
  online: boolean
  /** The big bot is greyed out and still. */
  disabled?: boolean
  /** Options left out of the studio entirely. */
  hide?: BotStudioFilter
  /** Options shown greyed out that can't be picked. */
  disable?: BotStudioFilter
}

/** The grokbots.ai studio: the bot on the left, its look and its moves on the right. */
export function BotStudio({
  look,
  onLookChange,
  size,
  lookAtCursor,
  animated,
  online,
  disabled = false,
  hide = {},
  disable = {},
}: BotStudioProps) {
  const { shape, face, color } = look
  const preset = presetOf(look)
  const [tab, setTab] = useState<'look' | 'move'>('look')
  const [playing, setPlaying] = useState<BotMotion | null>(null)
  const [playCount, setPlayCount] = useState(0)
  const tabsId = useId()
  const name = preset
    ? BOT_PRESETS[preset].name
    : `${nameOf(color)} ${nameOf(shape)} · ${nameOf(face)}`
  const thumb = {
    shape,
    face,
    color,
    size: 56,
    paused: true,
    className: 'max-w-full',
  } as const
  const shapes = {
    basic: without(BOT_BASIC_SHAPES, hide.shapes),
    fruits: without(BOT_FRUITS, hide.shapes),
    agents: without(BOT_AGENTS, hide.shapes),
  }
  const faces = without(BOT_FACE_NAMES, hide.faces)
  const colors = without(BOT_COLOR_NAMES, hide.colors)
  const moves = without(MOVES, hide.moves)
  const off = {
    shapes: disable.shapes ?? [],
    faces: disable.faces ?? [],
    colors: disable.colors ?? [],
    moves: disable.moves ?? [],
  }
  const pickPreset = (name: BotPresetName) => onLookChange(lookOf(name))
  // only what is shown and allowed
  const surprise = () =>
    onLookChange({
      shape: pickOther(without(without(BOT_SHAPES, hide.shapes), off.shapes), shape),
      face: pickOther(without(faces, off.faces), face),
      color: pickOther(without(colors, off.colors), color),
    })
  const play = (motion: BotMotion) => {
    setPlaying(motion)
    setPlayCount((count) => count + 1)
  }
  const handleTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const next = tab === 'look' ? 'move' : 'look'
    setTab(next)
    event.currentTarget.querySelector<HTMLElement>(`#${CSS.escape(`${tabsId}-${next}`)}`)?.focus()
  }

  return (
    <div className="grid w-full overflow-hidden rounded-2xl border bg-background text-foreground md:grid-cols-2">
      <div className="flex min-w-0 flex-col border-b md:border-b-0">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-2.5 md:px-6">
          <p aria-live="polite" className={cn(CAPS, 'truncate')}>
            {name}
          </p>
          <button
            type="button"
            onClick={surprise}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border bg-background px-3 text-[0.8125rem] font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
          >
            <Dices className="size-4" aria-hidden />
            Surprise me
          </button>
        </div>
        <div className="relative flex h-80 items-center justify-center overflow-hidden md:h-[26rem]">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--color-foreground)_14%,transparent)_1px,transparent_1px)] bg-size-[20px_20px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_72%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 transition-[background] duration-500 motion-reduce:transition-none"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${BOT_COLORS[color]}2e, transparent 58%)`,
            }}
          />
          <AgentComputerIcon
            shape={shape}
            face={face}
            color={color}
            size={size}
            online={online}
            animated={animated}
            lookAtCursor={lookAtCursor}
            motion={playing ?? 'idle'}
            motionKey={playCount}
            onMotionEnd={() => setPlaying(null)}
            disabled={disabled}
            label={name}
            className="relative h-auto max-w-[62%]"
          />
          <p className="absolute inset-x-0 bottom-3 text-center text-xs text-muted-foreground">
            {lookAtCursor ? 'It looks at your cursor.' : 'Hover it and it blinks.'}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col md:border-s">
        <div
          role="tablist"
          aria-label="Bot settings"
          onKeyDown={handleTabKeys}
          className="grid grid-cols-2 border-b"
        >
          {(['look', 'move'] as const).map((id) => {
            const Icon = id === 'look' ? Palette : Sparkles
            const selected = tab === id
            return (
              <button
                key={id}
                id={`${tabsId}-${id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${tabsId}-${id}-panel`}
                tabIndex={selected ? 0 : -1}
                data-active={selected || undefined}
                onClick={() => setTab(id)}
                className="flex h-12 items-center justify-center gap-2 text-sm text-foreground/75 outline-none not-first:border-s hover:bg-muted/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:bg-muted/60 data-active:font-medium data-active:text-foreground"
              >
                <Icon className="size-4" aria-hidden />
                {id === 'look' ? 'Look' : 'Move'}
              </button>
            )
          })}
        </div>

        {/* with the colours, as tall as the stage beside it; whatever is cut off fades out */}
        <BlurredScrollArea
          key={tab}
          className="h-89 rounded-none"
          viewportClassName="[&>div]:block!"
        >
          {tab === 'look' ? (
            <div id={`${tabsId}-look-panel`} role="tabpanel" aria-labelledby={`${tabsId}-look`}>
              <Section label="Shapes" value={isFruit(shape) || isAgent(shape) ? '' : nameOf(shape)}>
                <RadioGrid
                  label="Shapes"
                  options={shapes.basic}
                  disabled={off.shapes}
                  value={shapes.basic.find((option) => option === shape) ?? null}
                  onChange={(next) => onLookChange({ ...look, shape: next })}
                  renderOption={(option, disabled) => (
                    <>
                      <AgentComputerIcon {...thumb} shape={option} disabled={disabled} />
                      <span className={TILE_LABEL}>{nameOf(option)}</span>
                    </>
                  )}
                />
              </Section>
              <Section label="Fruits" value={isFruit(shape) ? nameOf(shape) : ''}>
                <RadioGrid
                  label="Fruits"
                  options={shapes.fruits}
                  disabled={off.shapes}
                  value={shapes.fruits.find((option) => option === shape) ?? null}
                  onChange={pickPreset}
                  renderOption={(option, disabled) => (
                    <>
                      <AgentComputerIcon {...thumb} {...lookOf(option)} disabled={disabled} />
                      <span className={TILE_LABEL}>{nameOf(option)}</span>
                    </>
                  )}
                />
              </Section>
              <Section
                label="Agents"
                value={isAgent(shape) ? BOT_PRESETS[shape as BotPresetName].name : ''}
              >
                <RadioGrid
                  label="Agents"
                  options={shapes.agents as readonly BotPresetName[]}
                  disabled={off.shapes}
                  value={
                    isAgent(shape)
                      ? ((shapes.agents.find((option) => option === shape) as BotPresetName) ??
                        null)
                      : null
                  }
                  onChange={pickPreset}
                  renderOption={(option, disabled) => (
                    <>
                      <AgentComputerIcon {...thumb} {...lookOf(option)} disabled={disabled} />
                      <span className={TILE_LABEL}>{BOT_PRESETS[option].name}</span>
                    </>
                  )}
                />
              </Section>
              <Section label="Face" value={nameOf(face)}>
                <RadioGrid
                  label="Face"
                  options={faces}
                  disabled={off.faces}
                  value={faces.includes(face) ? face : null}
                  onChange={(next) => onLookChange({ ...look, face: next })}
                  renderOption={(option, disabled) => (
                    <>
                      <AgentComputerIcon {...thumb} face={option} disabled={disabled} />
                      <span className={TILE_LABEL}>{nameOf(option)}</span>
                    </>
                  )}
                />
              </Section>
            </div>
          ) : (
            <div id={`${tabsId}-move-panel`} role="tabpanel" aria-labelledby={`${tabsId}-move`}>
              <Section label="Move" value={playing ? nameOf(playing) : 'Idle'}>
                <div role="group" aria-label="Moves" className={cn(GRID, 'grid-cols-4')}>
                  {moves.map((motion) => (
                    <button
                      key={motion}
                      type="button"
                      disabled={off.moves.includes(motion)}
                      data-checked={playing === motion || undefined}
                      data-disabled={off.moves.includes(motion) || undefined}
                      onClick={() => play(motion)}
                      className={TILE}
                    >
                      <AgentComputerIcon
                        {...thumb}
                        motion={motion}
                        disabled={off.moves.includes(motion)}
                      />
                      <span className={TILE_LABEL}>{nameOf(motion)}</span>
                    </button>
                  ))}
                </div>
              </Section>
            </div>
          )}
        </BlurredScrollArea>
        <ColorStrip
          value={color}
          colors={colors}
          disabled={off.colors}
          onChange={(next) => onLookChange({ ...look, color: next })}
        />
      </div>
    </div>
  )
}
