import { CornerDownRight } from 'lucide-react'

import { cn } from '@/lib/utils'

import { NOTE_LABEL } from './spatial-notes.constants'
import type { SpatialNoteDocumentProps } from './spatial-notes.types'

/** The note itself, laid out at reading size. Cards show it scaled down. */
export function SpatialNoteDocument({
  doc,
  label = NOTE_LABEL,
  className,
  ...props
}: SpatialNoteDocumentProps) {
  return (
    <div data-slot="spatial-note-document" {...props} className={cn('text-[#1b1c1f]', className)}>
      {label ? (
        <p className="m-0 mb-3 flex items-center gap-1.5 text-[13px] font-medium text-black/50">
          <CornerDownRight className="size-3.5" aria-hidden="true" /> {label}
        </p>
      ) : null}
      <h2 className="m-0 text-[34px] leading-[1.06] font-bold tracking-[-0.02em]">{doc.title}</h2>
      {doc.lede ? (
        <p className="m-0 mt-3 text-[15px] leading-snug font-semibold">{doc.lede}</p>
      ) : null}
      {doc.todos?.length ? (
        <ul className="m-0 mt-4 flex list-none flex-col gap-1.5 p-0">
          {doc.todos.map((todo) => (
            <li key={todo} className="flex items-center gap-2 text-[13px] text-black/65">
              <span className="size-3 rounded-full border border-black/25" aria-hidden="true" />
              {todo}
            </li>
          ))}
        </ul>
      ) : null}
      {doc.sections?.map((section) => (
        <section key={section.heading} className="mt-7">
          <h3 className="m-0 text-[15px] font-bold">{section.heading}</h3>
          <p className="m-0 mt-2 text-[14px] leading-relaxed text-black/75">{section.text}</p>
        </section>
      ))}
    </div>
  )
}
