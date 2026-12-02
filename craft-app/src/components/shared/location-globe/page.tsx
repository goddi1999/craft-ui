import { useState } from 'react'

import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { LocationGlobe, type GlobeLocation } from '@/components/ui/location-globe'

const LOCATIONS: GlobeLocation[] = [
  { id: 'new-york', name: 'New York Studio', place: 'New York, US', lat: 40.71, lng: -74.0 },
  { id: 'london', name: 'London Office', place: 'London, UK', lat: 51.51, lng: -0.13 },
  { id: 'sao-paulo', name: 'São Paulo Hub', place: 'São Paulo, BR', lat: -23.55, lng: -46.63 },
  { id: 'cape-town', name: 'Cape Town Office', place: 'Cape Town, ZA', lat: -33.92, lng: 18.42 },
  { id: 'dubai', name: 'Dubai Office', place: 'Dubai, AE', lat: 25.2, lng: 55.27 },
  { id: 'singapore', name: 'Singapore Lab', place: 'Singapore, SG', lat: 1.35, lng: 103.82 },
  { id: 'tokyo', name: 'Tokyo Office', place: 'Tokyo, JP', lat: 35.68, lng: 139.69 },
  { id: 'sydney', name: 'Sydney Hub', place: 'Sydney, AU', lat: -33.87, lng: 151.21 },
].map((item) => ({
  ...item,
  image: `/location-globe/${item.id}.svg`,
  imageAlt: `Illustrated skyline of ${item.place.split(',')[0]} at dusk`,
}))

const DEFAULTS = { autoRotate: true }

const PROPS: DemoPropDoc[] = [
  { name: 'locations', type: 'GlobeLocation[]', description: '{ id, name, place, lat, lng, image, imageAlt, href?, linkLabel? } for each pin.' },
  { name: 'defaultIndex', type: 'number | null', default: 'null', description: 'Location whose card is open on mount; null starts zoomed out.' },
  { name: 'autoRotate', type: 'boolean', default: 'true', description: 'Slow idle spin while no card is open.' },
  { name: 'pinColor', type: 'string', default: "'#f6d27a'", description: 'Any CSS colour for the glowing pins.' },
  { name: 'onSelect', type: '(location | null, index | null) => void', description: 'Called when a card opens or closes.' },
  { name: 'onVisit', type: '(location, index) => void', description: 'Called when the card link is pressed.' },
  { name: 'className', type: 'string', description: 'Merged onto the 16 / 10 stage. Set a width.' },
]

export function LocationGlobePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { autoRotate } = settings.values
  const [status, setStatus] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'LocationGlobe',
    from: '@/components/ui/location-globe',
    props: { locations: { expression: 'locations' }, autoRotate },
    defaults: { autoRotate: true },
  })

  return (
    <DemoPage
      eyebrow="ui / location-globe"
      title="Location Globe"
      description="A dark three.js globe with glowing pins. Click a pin, use the ← → pill or the arrow keys and the globe turns and flies in while the place card slides in from the right; close it or press Escape to zoom back out. Drag the globe to turn it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch label="Idle spin" checked={autoRotate} onCheckedChange={(next) => settings.set('autoRotate', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/location-globe/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full flex-col items-center gap-3">
        <LocationGlobe
          locations={LOCATIONS}
          autoRotate={autoRotate}
          onSelect={(location) => setStatus(location ? `Showing ${location.name}` : null)}
          onVisit={(location) => setStatus(`Visit ${location.name}`)}
          className="max-w-[56rem]"
        />
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {status ?? 'Click a pin to fly to it'}
        </p>
      </div>
    </DemoPage>
  )
}
