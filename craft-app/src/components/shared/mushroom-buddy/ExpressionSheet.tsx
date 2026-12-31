import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import { BUDDY_EXPRESSIONS, type BuddyExpression } from '@/components/ui/mushroom-buddy'

type ExpressionSheetProps = {
  /** The one that is marked. */
  picked: BuddyExpression | null
  onPick: (expression: BuddyExpression) => void
}

/** Every expression as a soft blueprint, to pick from. */
export const ExpressionSheet = ({ picked, onPick }: ExpressionSheetProps) => (
  <section aria-labelledby="soft-blueprint-title" className="flex flex-col gap-3">
    <h2 id="soft-blueprint-title" className="text-sm font-medium">
      Every expression as <code className="font-mono">soft-blueprint</code>
    </h2>
    <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2">
      {BUDDY_EXPRESSIONS.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === picked}
          onClick={() => onPick(name)}
          className="flex flex-col items-center gap-2 rounded-xl p-1.5 pb-2 text-xs text-muted-foreground outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-pressed:text-foreground"
        >
          <BuddyAvatar
            look="soft-blueprint"
            expression={name}
            shape="rounded"
            background={false}
            label=""
            className="aspect-square h-auto w-full"
          />
          {name}
        </button>
      ))}
    </div>
  </section>
)
