import { PanelRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

import { drawerButtonId, examplePath } from '../gallery.constants'
import type { GalleryCategory, GalleryExample } from '../gallery.types'

import { GalleryCategoryBadge } from './GalleryCategoryBadge'
import { GalleryCopyMenu } from './GalleryCopyMenu'
import { GalleryPreview } from './GalleryPreview'

type GalleryCardProps = {
  example: GalleryExample
  selectedCategories: GalleryCategory[]
  onToggleCategory: (category: GalleryCategory) => void
  onOpenDrawer: (example: GalleryExample) => void
}

export function GalleryCard({
  example,
  selectedCategories,
  onToggleCategory,
  onOpenDrawer,
}: GalleryCardProps) {
  const path = examplePath(example.slug)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-4xl border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-md">
      <Link to={path} tabIndex={-1} aria-hidden="true">
        <GalleryPreview slug={example.slug} title={example.title} />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-medium leading-snug">
            <Link
              to={path}
              className="outline-none hover:underline focus-visible:underline"
            >
              {example.title}
            </Link>
          </h2>
          <span className="shrink-0 text-xs text-muted-foreground">
            {example.tech}
          </span>
        </div>

        <p className="flex-1 text-sm text-muted-foreground">
          {example.description}
        </p>

        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {example.categories.map((category) => (
              <GalleryCategoryBadge
                key={category}
                category={category}
                active={selectedCategories.includes(category)}
                onToggle={onToggleCategory}
              />
            ))}
          </div>
          <div className="flex shrink-0">
            <Button
              variant="ghost"
              size="icon-sm"
              id={drawerButtonId(example.slug)}
              title="Open in side panel"
              aria-label={`Open ${example.title} in side panel`}
              onClick={() => onOpenDrawer(example)}
              className="rounded-full text-muted-foreground transition-transform duration-150 active:scale-[0.97]"
            >
              <PanelRight aria-hidden="true" />
            </Button>
            <GalleryCopyMenu example={example} />
          </div>
        </div>
      </div>
    </article>
  )
}
