import {
  DEFAULT_AVATAR,
  DEFAULT_PICTURE,
  type InviteCardContent,
  type InviteCardPicture,
} from '@/components/ui/invite-card'

const face = (id: string): InviteCardPicture => ({
  src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=160&h=160&q=80&crop=faces`,
  alt: '',
})
const photo = (id: number, alt: string): InviteCardPicture => ({
  src: `/lightbox/${id}-640w.webp`,
  alt,
})

const OMAR = face('1507003211169-0a1dd7228f2d')
const NIA = face('1438761681033-6461ffad8d80')
const JONAS = face('1500648767791-00dcc994a43e')

/** One card of every kind, and three more file types. */
export const INVITE_SAMPLES = {
  event: {
    guest: 'Lena Moss',
    avatar: DEFAULT_AVATAR,
    subject: 'Yoga: Sunset class',
    media: { kind: 'event', picture: DEFAULT_PICTURE },
    details: ['Sun Jun 21', '8:00 pm – 9:00 pm', 'Riverside studio'],
  },
  pdf: {
    guest: 'Omar Reed',
    avatar: OMAR,
    subject: 'Studio lease',
    media: { kind: 'file', type: 'pdf' },
    details: ['12 pages', '2.4 MB', 'Sign by Friday'],
  },
  doc: {
    guest: 'Nia Cole',
    avatar: NIA,
    subject: 'Trip plan',
    media: { kind: 'file', type: 'doc' },
    details: ['4 pages', 'Edited today'],
  },
  sheet: {
    guest: 'Jonas Beck',
    avatar: JONAS,
    subject: 'Budget 2027',
    media: { kind: 'file', type: 'sheet' },
    details: ['3 tables', '86 KB'],
  },
  slides: {
    guest: 'Omar Reed',
    avatar: OMAR,
    subject: 'Pitch deck',
    media: { kind: 'file', type: 'slides' },
    details: ['18 slides', '9.1 MB'],
  },
  photos: {
    guest: 'Nia Cole',
    avatar: NIA,
    subject: 'Vietnam',
    media: {
      kind: 'photos',
      photos: [
        photo(1, 'A green bay between steep rocks'),
        photo(6, 'A skyline at sunset'),
        photo(7, 'A lit bridge at night'),
      ],
    },
    details: ['24 photos', 'May 3 – 17'],
  },
  voice: {
    guest: 'Jonas Beck',
    avatar: JONAS,
    subject: 'Chorus idea',
    media: {
      kind: 'voice',
      levels: [0.25, 0.5, 0.85, 0.6, 1, 0.7, 0.35, 0.6, 0.9, 0.5, 0.75, 0.4, 0.2],
    },
    details: ['0:42', 'Recorded today'],
  },
  note: {
    guest: 'Lena Moss',
    avatar: DEFAULT_AVATAR,
    subject: 'Bring a blanket',
    media: { kind: 'note' },
    details: ['Today', '4:12 pm'],
  },
} as const satisfies Record<string, InviteCardContent>

export type InviteSample = keyof typeof INVITE_SAMPLES
