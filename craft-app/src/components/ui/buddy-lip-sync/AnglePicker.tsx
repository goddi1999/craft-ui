import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import type { BuddyColor, BuddyEyeColor, BuddySkin } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { LIP_SYNC_ANGLES } from './buddy-lip-sync.constants'
import type { LipSyncAngle } from './buddy-lip-sync.types'

type AnglePickerProps = {
  value: LipSyncAngle
  onChange: (angle: LipSyncAngle) => void
  color: BuddyColor
  skin: BuddySkin
  eyeColor: BuddyEyeColor
  className?: string
}

const NAMES: Record<LipSyncAngle, string> = {
  front: 'Front',
  'three-quarter': 'Three-quarter',
  side: 'Side',
}

/** The head as three small avatars, one for each angle. A click turns the big one. */
export function AnglePicker({
  value,
  onChange,
  color,
  skin,
  eyeColor,
  className,
}: AnglePickerProps) {
  return (
    <div
      data-slot="lip-sync-angles"
      role="group"
      aria-label="Angle"
      className={cn('flex gap-1.5', className)}
    >
      {LIP_SYNC_ANGLES.map((angle) => (
        <button
          key={angle}
          type="button"
          aria-pressed={angle === value}
          aria-label={NAMES[angle]}
          title={NAMES[angle]}
          onClick={() => onChange(angle)}
          className="rounded-xl p-0.5 outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] aria-pressed:bg-(--lip-accent)"
        >
          <BuddyAvatar
            angle={angle}
            expression="excited"
            color={color}
            skin={skin}
            eyeColor={eyeColor}
            shape="rounded"
            label=""
            className="block size-12 bg-muted! sm:size-14"
          />
        </button>
      ))}
    </div>
  )
}
