import { Bike, Car, Church, Footprints, Landmark, ShoppingBasket, Waypoints } from 'lucide-react'

import type { MapPlace, MapPoint, MapRoute } from '@/components/ui/agent-map'
import type { Place } from '@/components/ui/place-card'

/** One place for both the map and the cards. */
type DemoPlace = MapPlace & Place

// real places and real ways in Da Nang (© OpenStreetMap contributors); the ratings are made up

export const MARKET: DemoPlace = {
  id: 'market',
  name: 'Han Market',
  point: [108.22428, 16.06835],
  kind: 'Market',
  rating: 4.2,
  description: 'Two floors of fruit, coffee and fabric by the river.',
  icon: ShoppingBasket,
}

export const BRIDGE: DemoPlace = {
  id: 'bridge',
  name: 'Dragon Bridge',
  point: [108.2281, 16.06115],
  kind: 'Bridge',
  rating: 4.7,
  description: 'A steel dragon that carries the road across the river.',
  image: '/lightbox/7-640w.webp',
  icon: Waypoints,
}

export const PLACES: DemoPlace[] = [
  MARKET,
  {
    id: 'cathedral',
    name: 'Da Nang Cathedral',
    point: [108.22306, 16.06668],
    kind: 'Church',
    rating: 4.4,
    description: 'The pink church with a rooster on its spire.',
    icon: Church,
  },
  {
    id: 'museum',
    name: 'Cham Museum',
    point: [108.22308, 16.06012],
    kind: 'Museum',
    rating: 4.5,
    description: 'Stone sculpture from the Champa kingdom.',
    icon: Landmark,
  },
  BRIDGE,
]

const ON_FOOT: MapPoint[] = [
  [108.22428, 16.06861],
  [108.22458, 16.06861],
  [108.22486, 16.06861],
  [108.22498, 16.06862],
  [108.22497, 16.0685],
  [108.22495, 16.06819],
  [108.22493, 16.06782],
  [108.22492, 16.06772],
  [108.2249, 16.06733],
  [108.2249, 16.06709],
  [108.22487, 16.06689],
  [108.22478, 16.06661],
  [108.22455, 16.06602],
  [108.22449, 16.06587],
  [108.22436, 16.06555],
  [108.22426, 16.06532],
  [108.22422, 16.06523],
  [108.22418, 16.06512],
  [108.22416, 16.06504],
  [108.22415, 16.06496],
  [108.22414, 16.0649],
  [108.22414, 16.06461],
  [108.22413, 16.06433],
  [108.22412, 16.06375],
  [108.22412, 16.06362],
  [108.22411, 16.06294],
  [108.22412, 16.06262],
  [108.22412, 16.06228],
  [108.22412, 16.06166],
  [108.22409, 16.06146],
  [108.22406, 16.06133],
  [108.224, 16.06113],
  [108.22396, 16.06097],
  [108.22426, 16.06098],
  [108.22435, 16.06098],
  [108.2281, 16.0611],
]

const ON_THE_ROAD: MapPoint[] = [
  [108.22428, 16.06861],
  [108.22401, 16.06861],
  [108.22392, 16.06861],
  [108.22391, 16.06849],
  [108.22387, 16.06818],
  [108.22384, 16.068],
  [108.22383, 16.06786],
  [108.2238, 16.06763],
  [108.22378, 16.06737],
  [108.2237, 16.06666],
  [108.2237, 16.06664],
  [108.22366, 16.06623],
  [108.22365, 16.06612],
  [108.22364, 16.06602],
  [108.2236, 16.0657],
  [108.22352, 16.06505],
  [108.22351, 16.06491],
  [108.2235, 16.0648],
  [108.22341, 16.06387],
  [108.22341, 16.06383],
  [108.2234, 16.06372],
  [108.22331, 16.06276],
  [108.22329, 16.06261],
  [108.22324, 16.06212],
  [108.22321, 16.06185],
  [108.22321, 16.06182],
  [108.22319, 16.06166],
  [108.22318, 16.06162],
  [108.22317, 16.06139],
  [108.22316, 16.06123],
  [108.22316, 16.06121],
  [108.22315, 16.0611],
  [108.22314, 16.06095],
  [108.22326, 16.06096],
  [108.22374, 16.06097],
  [108.2238, 16.06097],
  [108.22396, 16.06097],
  [108.22426, 16.06098],
  [108.22435, 16.06098],
  [108.2281, 16.0611],
]

export const ROUTES: MapRoute[] = [
  { id: 'walk', label: 'Walk', icon: Footprints, minutes: 18, path: ON_FOOT, dotted: true },
  { id: 'bike', label: 'Bike', icon: Bike, minutes: 8, path: ON_THE_ROAD },
  { id: 'drive', label: 'Drive', icon: Car, minutes: 2, path: ON_THE_ROAD },
]
