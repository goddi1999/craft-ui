import { useState } from 'react'

import { cn } from '@/lib/utils'

import { embedPath } from '../gallery.constants'
import type { GalleryExample } from '../gallery.types'

import { GalleryPreview } from './GalleryPreview'

/**
 * The live demo page in a frame of its own, so scroll effects, fixed elements and breakpoints
 * follow the drawer instead of the window. The preview image stands in until it has loaded.
 */
export function GalleryExampleFrame({ example }: { example: GalleryExample }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="relative min-h-0 flex-1 overflow-hidden">
      {loaded ? null : (
        <div className="absolute inset-0 flex items-center p-6">
          <GalleryPreview
            slug={example.slug}
            title={example.title}
            className="w-full rounded-2xl border"
          />
        </div>
      )}
      <iframe
        src={embedPath(example.slug)}
        title={`${example.title} demo`}
        onLoad={() => setLoaded(true)}
        className={cn(
          'absolute inset-0 size-full transition-opacity duration-200 ease-out',
          !loaded && 'opacity-0',
        )}
      />
    </div>
  )
}
