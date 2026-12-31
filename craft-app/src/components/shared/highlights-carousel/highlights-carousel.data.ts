import type { HighlightsCaptionPlacement } from '@/components/ui/highlights-carousel'

export type MediaFile = {
  src: string
  /** Another file for narrow screens. */
  narrowSrc?: string
}

export type HighlightsSlide = {
  label: string
  /** A line break counts on wide screens only. */
  caption: string
  placement: HighlightsCaptionPlacement
  /** The picture of the slide. It also stands in for a clip that cannot be loaded. */
  picture: MediaFile
  clip?: MediaFile
  /** The first frame, until the clip is there. */
  firstFrame?: MediaFile
  /** Moves the crop. */
  mediaClassName?: string
}

export type HighlightsSet = { title: string; link: string; slides: HighlightsSlide[] }

const base = '/highlights-carousel'

/** Clips and stills of other components in this gallery. */
export const CRAFT_SET: HighlightsSet = {
  title: 'The highlights.',
  link: 'Watch the film',
  slides: [
    {
      label: 'Glyph Rose',
      caption:
        'Glyph Rose. A flower that is written. The stem grows, letters stream up, and the bud opens.',
      placement: 'left',
      picture: { src: `${base}/rose.jpg` },
      clip: { src: `${base}/rose.mp4` },
      // the flower stands beside the text, and under it on narrow screens
      mediaClassName:
        '@max-[734px]:top-28 @max-[734px]:h-[calc(100%-7rem)] @max-[734px]:object-[70%]',
    },
    {
      label: 'Hyperspeed',
      caption: 'Hyperspeed. A night road made of light.',
      placement: 'top',
      picture: { src: `${base}/road.jpg` },
      clip: { src: `${base}/road.mp4` },
    },
    {
      label: 'Point Cloud',
      caption: 'Point Cloud.\nA building scanned in, one point at a time.',
      placement: 'top',
      picture: { src: `${base}/cloud.jpg` },
      clip: { src: `${base}/cloud.mp4` },
    },
    {
      label: 'Knowledge Graph',
      caption: 'Knowledge Graph.\nEvery note, and everything it is linked to.',
      placement: 'top',
      picture: { src: `${base}/graph.jpg` },
      clip: { src: `${base}/graph.mp4` },
    },
    {
      label: 'Hill Scene',
      caption: 'Hill Scene.\nFelt hills and knitted trees. By day and by night.',
      placement: 'top-right',
      picture: { src: `${base}/hills.jpg` },
    },
    {
      label: 'Mushroom Buddy',
      caption: 'Mushroom Buddy.\nVinyl, wool and seventeen moods.',
      placement: 'top',
      picture: { src: `${base}/buddy.jpg` },
    },
  ],
}

const laptopPicture = (number: number): MediaFile => ({
  src: `${base}/laptop-${number}.jpg`,
  narrowSrc: `${base}/laptop-${number}-small.jpg`,
})

/** The layout of the reference with drawings of our own, so that it works everywhere. */
const LAPTOP_SET: HighlightsSet = {
  title: 'The highlights.',
  link: 'Watch the film',
  slides: [
    {
      label: 'Display',
      caption:
        'Display. Our brightest hills yet. Deep blacks, warm greens, and clouds you can touch.',
      placement: 'left',
      picture: laptopPicture(1),
    },
    {
      label: 'Touch',
      caption: 'Touch. Put a finger on the road.',
      placement: 'top',
      picture: laptopPicture(2),
    },
    {
      label: 'Chips',
      caption: 'C1 Pro and C1 Max.\nQuick enough for every idea.',
      placement: 'top',
      picture: laptopPicture(3),
    },
    {
      label: 'Code',
      caption: 'A good place to write code.\nWith someone who reads along.',
      placement: 'top',
      picture: laptopPicture(4),
    },
    {
      label: 'Battery',
      caption: 'All day, and the evening too.\nWork, play and draw. Anywhere.',
      placement: 'top-right',
      picture: laptopPicture(5),
    },
    {
      label: 'Now playing',
      caption: 'Now playing.\nWhat is going on, at a glance.',
      placement: 'top',
      picture: laptopPicture(6),
    },
  ],
}

type ReferenceTexts = { title: string; link: string; captions: string[] }

// The page this was measured on. Its films and texts are not ours to publish, so the folder is
// ignored by git: where the files are missing, our own drawings take their place.
const texts = import.meta.glob<ReferenceTexts>('./local/texts.json', {
  eager: true,
  import: 'default',
})
const files = import.meta.glob<string>('./local/*.{mp4,jpg}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const REFERENCE_PLACEMENTS: HighlightsCaptionPlacement[] = [
  'left',
  'top',
  'top',
  'top',
  'top-right',
  'top',
]

function readReferenceSet(): HighlightsSet | null {
  const reference = texts['./local/texts.json']
  if (!reference) return null
  const findFile = (name: string, type: 'jpg' | 'mp4'): MediaFile | undefined => {
    const src = files[`./local/${name}.${type}`]
    return src ? { src, narrowSrc: files[`./local/${name}-small.${type}`] } : undefined
  }

  return {
    title: reference.title,
    link: reference.link,
    slides: reference.captions.map((caption, index) => ({
      label: caption.split(/\.\s/)[0],
      caption,
      placement: REFERENCE_PLACEMENTS[index],
      picture: findFile(`${index + 1}-end`, 'jpg') ??
        findFile(`${index + 1}`, 'jpg') ?? { src: '' },
      clip: findFile(`${index + 1}`, 'mp4'),
      firstFrame: findFile(`${index + 1}-start`, 'jpg'),
    })),
  }
}

// the preview script must not photograph the original: its picture would be published
export const REFERENCE_SET = (navigator.webdriver ? null : readReferenceSet()) ?? LAPTOP_SET
