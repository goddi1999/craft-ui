import type { DemoPropDoc } from '@/components/shared/demo-docs'

/** The props every film takes. */
export const FILM_PROPS: DemoPropDoc[] = [
  { name: 'playing', type: 'boolean', default: 'true', description: 'Stop at the moment that is shown, or go on.' },
  { name: 'speed', type: 'number', default: '1', description: '0.25 is slow motion.' },
  {
    name: 'ref',
    type: '{ seek(seconds): void; play(): void }',
    description: 'Show one exact moment, or go on from it.',
  },
]
