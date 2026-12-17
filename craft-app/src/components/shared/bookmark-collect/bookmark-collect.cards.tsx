import { Badge } from '@/components/ui/badge'
import { BookmarkCollectCard } from '@/components/ui/bookmark-collect'
import {
  Expandable,
  ExpandableCard,
  ExpandableContent,
  ExpandableTrigger,
} from '@/components/ui/expandable'

/** Plain images: each fills its slot, cropped to the slot's shape. */
const PHOTOS = {
  clouds: '/grid-reveal/sunset-clouds.webp',
  bay: '/lightbox/1-640w.webp',
  friends: '/masonry-gallery/05-square.jpg',
  bridge: '/lightbox/7-640w.webp',
  river: '/lightbox/2-640w.webp',
  couple: '/instagram-post/post.jpg',
  skyline: '/lightbox/6-640w.webp',
  reading: '/masonry-gallery/12-tall.jpg',
  mountains: '/lightbox/3-640w.webp',
  colours: '/masonry-gallery/04-square.jpg',
  temple: '/lightbox/4-640w.webp',
} as const

export const imageCards = Object.values(PHOTOS).map((src) => <img key={src} src={src} alt="" draggable={false} />)

const SAVED = [
  { photo: 'clouds', tag: 'Mood', title: 'Evening sky', note: 'Saved from the web' },
  { photo: 'bay', tag: 'Travel', title: 'Island week', note: 'Saved from Maps' },
  { photo: 'friends', tag: 'Style', title: 'Team colours', note: 'Saved from Photos' },
  { photo: 'bridge', tag: 'Places', title: 'Night bridge', note: '6 places' },
  { photo: 'river', tag: 'Travel', title: 'River route', note: 'Two hours' },
  { photo: 'reading', tag: 'Read', title: 'Long read', note: '9 min' },
  { photo: 'skyline', tag: 'City', title: 'Skyline walk', note: '12 stops' },
  { photo: 'temple', tag: 'Places', title: 'Old citadel', note: 'Opens at eight' },
] as const

/** The Expandable component: laid out at 240px wide, then scaled down to the slot as a whole. */
export const expandableCards = SAVED.map(({ photo, tag, title, note }) => (
  <BookmarkCollectCard key={photo} contentWidth={240}>
    {(size) => (
      <Expandable expandDirection="both">
        <ExpandableTrigger>
          <ExpandableCard
            collapsedSize={size}
            expandedSize={{ width: 360, height: 420 }}
            className="rounded-[2rem] bg-background [&>div]:h-full [&>div>div]:h-full [&>div>div>div]:h-full"
          >
            <div className="relative min-h-0 flex-1">
              <img
                src={PHOTOS[photo]}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full rounded-xl object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-2 pt-3">
              <h3 className="truncate text-base font-semibold">{title}</h3>
              <Badge variant="secondary">{tag}</Badge>
            </div>
            <ExpandableContent preset="blur-md">
              <p className="pt-2 text-sm text-muted-foreground">{note}</p>
            </ExpandableContent>
          </ExpandableCard>
        </ExpandableTrigger>
      </Expandable>
    )}
  </BookmarkCollectCard>
))
