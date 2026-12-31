import type { StayRoom } from './stay.types'

export const STAY_ADDRESS = 'belfortstays.example'
export const MAX_GUESTS = 4

export const STAY_ROOMS: StayRoom[] = [
  {
    id: 'arlo',
    name: 'Arlo',
    district: 'Kreuzberg',
    street: 'Falkenstraße 5',
    about: 'Your most authentic stay in Belfort, Kreuzberg.',
    types: 1,
    price: 104,
    sleeps: 2,
    image: '/vision-browser/arlo.jpg',
  },
  {
    id: 'nova',
    name: 'Nova',
    district: 'Wilmersdorf',
    street: 'Lindenufer 27',
    about: 'Get a taste of the good life in Belfort’s trendy Wilmersdorf.',
    types: 9,
    price: 95,
    sleeps: 4,
    image: '/vision-browser/nova.jpg',
  },
  {
    id: 'nest',
    name: 'Nest',
    district: 'Mitte',
    street: 'Alte Gasse 24',
    about: 'Your generous nest in the busiest part of town.',
    types: 4,
    price: 89,
    sleeps: 2,
    image: '/vision-browser/nest.jpg',
  },
  {
    id: 'dune',
    name: 'Dune',
    district: 'Neukölln',
    street: 'Sandweg 11',
    about: 'Warm walls, quiet yard, ten minutes from everything.',
    types: 2,
    price: 78,
    sleeps: 3,
    image: '/vision-browser/dune.jpg',
  },
  {
    id: 'kite',
    name: 'Kite',
    district: 'Westend',
    street: 'Am Hang 3',
    about: 'High ceilings and tall windows above the park.',
    types: 3,
    price: 121,
    sleeps: 4,
    image: '/vision-browser/kite.jpg',
  },
]

/** Three looks at the same picture, for the dots on a card: how it is scaled, and around which point. */
export const PHOTO_CROPS = [
  { scale: 1, origin: '50% 50%', label: 'whole room' },
  { scale: 1.7, origin: '58% 62%', label: 'bed' },
  { scale: 1.6, origin: '12% 45%', label: 'window' },
] as const
