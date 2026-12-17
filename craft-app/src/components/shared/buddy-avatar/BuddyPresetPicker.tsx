import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import {
  BUDDY_PRESETS,
  type BuddyColor,
  type BuddyExpression,
  type BuddyPreset,
  type BuddySkin,
} from '@/components/ui/mushroom-buddy'

const PRESETS = Object.keys(BUDDY_PRESETS) as BuddyPreset[]

type PresetLook = { color: BuddyColor; skin: BuddySkin; expression: BuddyExpression }

type BuddyPresetPickerProps = {
  /** What is on show; the preset that matches it is marked. */
  look: PresetLook
  onPick: (look: PresetLook) => void
}

/** The ready-made buddies as a row of faces to pick from. */
export const BuddyPresetPicker = ({ look, onPick }: BuddyPresetPickerProps) => (
  <div
    role="group"
    aria-label="Ready-made"
    className="grid w-full grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-y-2"
  >
    {PRESETS.map((name) => {
      const preset = BUDDY_PRESETS[name]
      const picked =
        preset.color === look.color &&
        preset.skin === look.skin &&
        preset.expression === look.expression
      return (
        <button
          key={name}
          type="button"
          aria-pressed={picked}
          onClick={() => onPick(preset)}
          className="flex flex-col items-center gap-1.5 rounded-xl py-3 text-xs text-muted-foreground outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-pressed:text-foreground"
        >
          <BuddyAvatar {...preset} size="lg" background={false} label="" />
          {name}
        </button>
      )
    })}
  </div>
)
