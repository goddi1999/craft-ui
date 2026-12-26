import arteryAndVein from './nursing/artery-and-vein.svg'
import capillary from './nursing/capillary.svg'
import pressurePoints from './nursing/pressure-points.svg'
import stage1 from './nursing/pressure-ulcer-stage-1.svg'
import stage2 from './nursing/pressure-ulcer-stage-2.svg'
import stage3 from './nursing/pressure-ulcer-stage-3.svg'
import stage4 from './nursing/pressure-ulcer-stage-4.svg'
import punchBiopsy from './nursing/punch-biopsy.svg'
import skinLayers from './nursing/skin-layers.svg'
import tilt from './nursing/tilt-30-degrees.svg'
import venousValve from './nursing/venous-valve.svg'
import type { ScrollImageGridImage } from './scroll-image-grid.types'

/** The same subjects as our own drawings, with photos from Unsplash. */
export const SCROLL_IMAGE_GRID_NURSING_DRAWINGS: ScrollImageGridImage[] = [
  {
    src: skinLayers,
    alt: 'Layers of the skin: epidermis, dermis, subcutis and muscle',
  },
  {
    src: punchBiopsy,
    alt: 'Punch biopsy, with the punch turned into the skin',
  },
  {
    src: venousValve,
    alt: 'Valve in a vein, open and closed',
  },
  {
    src: capillary,
    alt: 'Capillary with red blood cells',
  },
  {
    src: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&auto=format&fit=crop&q=60',
    alt: 'Surgical team looking down at the camera',
  },
  {
    src: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format&fit=crop&q=60',
    alt: 'Stethoscope beside hands typing on a laptop',
  },
  {
    src: stage1,
    alt: 'Pressure ulcer stage 1: intact skin with lasting redness',
  },
  {
    src: stage2,
    alt: 'Pressure ulcer stage 2: part of the dermis is lost',
  },
  {
    src: stage3,
    alt: 'Pressure ulcer stage 3: open down to the fat',
  },
  {
    src: stage4,
    alt: 'Pressure ulcer stage 4: open to muscle or bone',
  },
  {
    src: tilt,
    alt: '30 degree side position, supported by a wedge',
  },
  {
    src: arteryAndVein,
    alt: 'Cross-sections of an artery and a vein',
  },
  {
    src: pressurePoints,
    alt: 'Pressure points when lying on the back',
  },
  {
    src: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800&auto=format&fit=crop&q=60',
    alt: 'Clinician talking with a patient',
  },
  {
    src: 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=2000&auto=format&fit=crop&q=60',
    alt: 'Two people holding hands',
  },
]

/** The pictures the demo shows first. Here they are the drawings. */
export const SCROLL_IMAGE_GRID_NURSING_IMAGES: ScrollImageGridImage[] =
  SCROLL_IMAGE_GRID_NURSING_DRAWINGS
