import { Archive, LayoutGrid } from 'lucide-react'
import type { PointerEvent } from 'react'

type BoardToolbarProps = {
  /** Leaves the Archive button out. */
  archivable: boolean
  /** A card is selected and still on the board. */
  canArchive: boolean
  onTidy: () => void
  onArchive: () => void
}

const TOOL =
  'flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium outline-none transition-transform duration-150 ease-out hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.97]'

// a press on Archive must not take focus from the card it is about to archive
const keepFocus = (event: PointerEvent) => event.preventDefault()

/** The dark pill at the bottom of the board. */
export function BoardToolbar({ archivable, canArchive, onTidy, onArchive }: BoardToolbarProps) {
  return (
    <div
      data-slot="spatial-notes-toolbar"
      role="toolbar"
      aria-label="Board tools"
      className="absolute bottom-4 left-1/2 z-[900] flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#1c1d20] p-1 text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/.5)]"
    >
      <button type="button" onClick={onTidy} className={TOOL}>
        <LayoutGrid className="size-3.5" aria-hidden="true" /> Tidy photos
      </button>
      {archivable ? (
        <button
          type="button"
          disabled={!canArchive}
          onPointerDown={keepFocus}
          onClick={onArchive}
          className={`${TOOL} disabled:opacity-40 disabled:hover:bg-transparent`}
        >
          <Archive className="size-3.5" aria-hidden="true" /> Archive
        </button>
      ) : null}
    </div>
  )
}
