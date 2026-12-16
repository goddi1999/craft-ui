import { useState } from 'react'

import type { GalleryExample } from '../gallery.types'

/** Which example the drawer shows, and stepping through the list the gallery currently shows. */
export function useExampleDrawer(examples: GalleryExample[]) {
  const [isOpen, setIsOpen] = useState(false)
  // Kept after closing, so the drawer still has its content while it slides out.
  const [slug, setSlug] = useState<string | null>(null)
  const index = examples.findIndex((example) => example.slug === slug)

  const open = (example: GalleryExample) => {
    setSlug(example.slug)
    setIsOpen(true)
  }

  /** Moves by `offset` places and wraps around at both ends. */
  const step = (offset: 1 | -1) => {
    setSlug(examples[(index + offset + examples.length) % examples.length].slug)
  }

  return {
    isOpen,
    setIsOpen,
    open,
    step,
    example: examples[index],
    position: index + 1,
    total: examples.length,
  }
}
