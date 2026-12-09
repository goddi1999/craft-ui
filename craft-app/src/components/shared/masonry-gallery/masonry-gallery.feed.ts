import type { MasonryItem } from '@/components/ui/masonry-gallery'

type Shape = 'wide' | 'tall' | 'square'

const SIZES: Record<string, Record<Shape, [number, number]>> = {
  '01': { wide: [900, 506], tall: [600, 750], square: [640, 640] },
  '02': { wide: [900, 506], tall: [600, 751], square: [640, 640] },
  '03': { wide: [900, 506], tall: [600, 751], square: [640, 640] },
  '04': { wide: [900, 486], tall: [600, 750], square: [640, 640] },
  '05': { wide: [900, 486], tall: [600, 750], square: [640, 640] },
  '06': { wide: [900, 550], tall: [600, 750], square: [640, 640] },
  '07': { wide: [900, 550], tall: [600, 750], square: [640, 640] },
  '08': { wide: [900, 605], tall: [600, 751], square: [640, 640] },
  '09': { wide: [900, 605], tall: [600, 751], square: [640, 640] },
  '10': { wide: [900, 605], tall: [600, 751], square: [640, 640] },
  '11': { wide: [900, 458], tall: [600, 750], square: [640, 640] },
  '12': { wide: [900, 507], tall: [600, 750], square: [640, 640] },
  '13': { wide: [900, 475], tall: [600, 750], square: [640, 640] },
}

const PHOTOS: { id: string; title: string; author: string; category: Category }[] = [
  {
    id: '01',
    title: 'Evening by the river, city lights on the water',
    author: 'Night Desk',
    category: 'TV & film',
  },
  {
    id: '02',
    title: 'Three leads, one poster: drama key art',
    author: 'Poster Lab',
    category: 'TV & film',
  },
  {
    id: '03',
    title: 'Paris rooftops in a cold blue light',
    author: 'Frame Studio',
    category: 'TV & film',
  },
  { id: '04', title: 'Four laptop colours fanned out', author: 'Product Shots', category: 'Mac' },
  {
    id: '05',
    title: 'Team portrait against a gym wall',
    author: 'Field Notes',
    category: 'Lifestyle',
  },
  {
    id: '06',
    title: 'School festival poster on a yellow laptop',
    author: 'Desk Setups',
    category: 'Mac',
  },
  {
    id: '07',
    title: 'Science magazine layout on screen',
    author: 'Editorial Grid',
    category: 'Mac',
  },
  { id: '08', title: 'Dock of everyday apps', author: 'App Shelf', category: 'Apps' },
  { id: '09', title: 'Messages on a laptop and a phone', author: 'Continuity', category: 'Apps' },
  { id: '10', title: 'Classroom, afternoon light', author: 'Field Notes', category: 'Lifestyle' },
  {
    id: '11',
    title: 'Video call from a cosy home office',
    author: 'Remote Life',
    category: 'Lifestyle',
  },
  { id: '12', title: 'Reading nook under a canopy', author: 'Soft Rooms', category: 'Lifestyle' },
  { id: '13', title: 'Keyboard and Touch ID, close up', author: 'Product Shots', category: 'Mac' },
]

export const CATEGORIES = ['All', 'Lifestyle', 'Mac', 'TV & film', 'Apps'] as const
export type Category = Exclude<(typeof CATEGORIES)[number], 'All'>

const SHAPES: Shape[] = ['tall', 'square', 'wide', 'tall', 'wide', 'square', 'tall']

/** A small deterministic shuffle, so every visit sees the same feed. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/**
 * A stand-in for a paginated API: each page mixes the 13 photos in different crops, so the feed
 * keeps going for `pages` pages. Swap `fetchPage` for a real request.
 */
export function createFeed({ pageSize = 12, pages = 8 } = {}) {
  const random = seeded(7)
  const all: MasonryItem[] = []
  for (let index = 0; index < pageSize * pages; index += 1) {
    const photo = PHOTOS[Math.floor(random() * PHOTOS.length)]
    const shape = SHAPES[(index + Math.floor(random() * 3)) % SHAPES.length]
    const [width, height] = SIZES[photo.id][shape]
    all.push({
      id: `pin-${index}`,
      src: `/masonry-gallery/${photo.id}-${shape}.jpg`,
      width,
      height,
      title: photo.title,
      author: photo.author,
      category: photo.category,
    })
  }

  return {
    total: all.length,
    /** Resolves after `latency` ms with the page and whether more remain. */
    fetchPage(page: number, category: string, latency: number) {
      const matching = category === 'All' ? all : all.filter((item) => item.category === category)
      const items = matching.slice(page * pageSize, (page + 1) * pageSize)
      return new Promise<{ items: MasonryItem[]; hasMore: boolean }>((resolve) =>
        setTimeout(
          () => resolve({ items, hasMore: (page + 1) * pageSize < matching.length }),
          latency,
        ),
      )
    },
  }
}

/** The 13 photos in one crop each, for other gallery demos. */
export function galleryPhotos(shape: Shape = 'wide') {
  return PHOTOS.map((photo) => ({
    id: photo.id,
    src: `/masonry-gallery/${photo.id}-${shape}.jpg`,
    title: photo.title,
    author: photo.author,
  }))
}
