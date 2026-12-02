import { ChevronLeft, Waypoints } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { KnowledgeGraphNote } from './knowledge-graph.types'

export function GraphHeader({
  title,
  canGoBack,
  onBack,
}: {
  title: string
  canGoBack: boolean
  onBack: () => void
}) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-4 border-b border-border/70 px-3 text-[13px]">
      <button
        type="button"
        onClick={onBack}
        disabled={!canGoBack}
        className="flex items-center gap-1 rounded-md px-1.5 py-1 font-medium transition-[opacity,transform] duration-150 hover:bg-muted active:scale-[0.97] disabled:opacity-40 disabled:hover:bg-transparent"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Back
      </button>
      <span className="flex items-center gap-1.5 font-medium">
        <Waypoints className="size-4" aria-hidden="true" />
        {title}
      </span>
    </div>
  )
}

type DetailPanelProps = {
  note: KnowledgeGraphNote
  related: readonly KnowledgeGraphNote[]
  onOpen: (id: string) => void
  onHover: (id: string | null) => void
}

const SectionTitle = ({ children }: { children: string }) => (
  <h3 className="m-0 mb-2 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{children}</h3>
)

/** The right-hand panel: title, tag, properties, content and the related notes by kind. */
export function DetailPanel({ note, related, onOpen, onHover }: DetailPanelProps) {
  const groups = new Map<string, KnowledgeGraphNote[]>()
  for (const item of related) {
    const kind = item.kind ?? 'Notes'
    groups.set(kind, [...(groups.get(kind) ?? []), item])
  }

  return (
    <div
      key={note.id}
      className="flex flex-col transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:translate-y-0"
    >
      <header className="border-b border-border/70 px-5 pt-5 pb-4">
        <h2 className="m-0 text-[17px] leading-snug font-semibold">{note.title}</h2>
        {note.tag ? (
          <span className="mt-2 inline-block rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium">{note.tag}</span>
        ) : null}
      </header>

      <div className="flex flex-col gap-5 px-5 py-4 text-[13px]">
        {note.properties?.length ? (
          <section>
            <SectionTitle>Properties</SectionTitle>
            <dl className="m-0 flex flex-col gap-2">
              {note.properties.map((property) => (
                <div key={property.label}>
                  <dt className="text-muted-foreground">{property.label}</dt>
                  <dd className="m-0">{property.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {note.heading || note.summary || note.bullets?.length ? (
          <section className="border-t border-border/70 pt-4">
            <SectionTitle>Content</SectionTitle>
            {note.heading ? <p className="m-0 mb-1.5 font-semibold">{note.heading}</p> : null}
            {note.summary ? <p className="m-0 leading-relaxed">{note.summary}</p> : null}
            {note.bullets?.length ? (
              <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
                {note.bullets.map((bullet) => (
                  <li key={bullet} className="relative pl-3.5 leading-snug before:absolute before:top-[0.55em] before:left-0.5 before:size-1 before:rounded-full before:bg-muted-foreground/60">
                    {bullet}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        <section className="border-t border-border/70 pt-4">
          <SectionTitle>{`Related (${related.length})`}</SectionTitle>
          <div className="flex flex-col gap-3">
            {[...groups].map(([kind, items]) => (
              <div key={kind}>
                <p className="m-0 mb-1 text-[12px] text-muted-foreground">{kind}</p>
                <ul className="m-0 flex list-none flex-col p-0">
                  {items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onOpen(item.id)}
                        onPointerEnter={() => onHover(item.id)}
                        onPointerLeave={() => onHover(null)}
                        onFocus={() => onHover(item.id)}
                        onBlur={() => onHover(null)}
                        className={cn(
                          'flex w-full items-start gap-2 rounded-md px-1 py-1 text-left leading-snug transition-colors duration-150',
                          'hover:bg-muted focus-visible:bg-muted focus-visible:outline-none',
                        )}
                      >
                        <span className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-muted-foreground" aria-hidden="true" />
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
