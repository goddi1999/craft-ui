import { InviteCard, type InviteCardContent } from '@/components/ui/invite-card'
import type { FolderData } from '@/components/ui/new-folder'

/** A folder that only holds invite cards, so that each can be shown in full. */
export type CardFolder = Omit<FolderData, 'works'> & {
  works: readonly { id: string; card: InviteCardContent }[]
}

/** The cards of the pressed folder in full size, newest first, as in the folder itself. */
export function FolderContents({ folder }: { folder: CardFolder }) {
  return (
    <section aria-label={`Cards in ${folder.name}`} className="w-full px-4 pt-2 sm:px-6">
      <ul className="flex flex-wrap justify-center gap-4">
        {folder.works.toReversed().map(({ id, card }) => (
          <li key={id} className="w-72 max-w-full">
            <InviteCard {...card} className="w-full rounded-[2.6rem] p-3" />
          </li>
        ))}
      </ul>
    </section>
  )
}
