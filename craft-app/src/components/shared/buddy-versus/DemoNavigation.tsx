import { CircleUserRound, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

const LINKS = ['Lessons', 'Arena']

/** A navigation bar around the match, to see it where it is meant to sit. */
export function DemoNavigation({ children }: { children: ReactNode }) {
  return (
    <div className="@container w-full max-w-4xl">
      {/* only a picture of a navigation: nothing in it leads anywhere */}
      <div className="flex h-20 items-center gap-3 rounded-3xl border bg-background px-3 @2xl:gap-6 @2xl:px-5">
        <Sparkles aria-hidden className="size-5 shrink-0 @max-lg:hidden" />
        <div className="flex gap-5 text-sm font-medium text-muted-foreground @max-2xl:hidden">
          {LINKS.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 justify-center">{children}</div>
        <CircleUserRound aria-hidden className="size-6 shrink-0 @max-lg:hidden" />
      </div>
    </div>
  )
}
