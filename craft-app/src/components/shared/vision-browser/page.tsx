import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { cameraOf, type BrowserCamera } from '@/components/ui/vision-browser'

import { STAY_VIEWS } from './stay.views'
import { BEHIND, type Behind } from './vision-stage.utils'
import { VisionStage } from './VisionStage'

const DEFAULTS = {
  behind: 'loft' as Behind,
  camera: 'front' as BrowserCamera,
  angle: 0,
  curve: 0,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'children',
    type: 'ReactNode',
    description: 'Any component. The window rounds its corners and scrolls it.',
  },
  {
    name: 'views',
    type: 'VisionBrowserView[]',
    description:
      'Several pages instead of children: value, label, address, icon, content. Views with an icon get a tab beside the window and lie under one another: the tab scrolls there, and so does scrolling on at the end of a page. The others are opened from inside with useVisionBrowser().open(value).',
  },
  {
    name: 'defaultView, onViewChange',
    type: 'string, (view) => void',
    description: 'The view it starts with, and a call when another one opens.',
  },
  {
    name: 'camera',
    type: "'front' | 'side' | 'room' | 'tv'",
    default: "'front'",
    description:
      'From where the browser is seen. One spring joins all of them. tv grows until it is as wide as its place, bends, and hides the bar and tabs until someone points at it. In room, the browser can be dragged anywhere with the mouse, a held finger or the arrow keys, and remembers its place. CameraSwitch has a button for each.',
  },
  {
    name: 'opens',
    type: 'number',
    default: '0',
    description:
      'Count it up to play the opening: the browser rises, and the page inside clears like water. VR Glasses uses it.',
  },
  {
    name: 'angle',
    type: 'number',
    default: "the camera's",
    description: 'Turn of the whole browser in degrees. 0 faces the viewer.',
  },
  {
    name: 'curve',
    type: 'number',
    default: "the camera's",
    description:
      'How far it bends around the viewer, in degrees from edge to edge. Bent, it stays usable, but a video inside stays empty.',
  },
  {
    name: 'address',
    type: 'string',
    default: "'example.com'",
    description: 'Address for children, and for views without their own.',
  },
  {
    name: 'showBar',
    type: 'boolean',
    default: 'true',
    description: 'The bar above the window.',
  },
]

export function VisionBrowserPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { behind, camera, angle, curve } = settings.values
  const seen = cameraOf(camera)

  /** The sliders start from where the camera puts the browser. */
  const handleCamera = (next: BrowserCamera) => {
    settings.set('camera', next)
    settings.set('angle', cameraOf(next).angle)
    settings.set('curve', cameraOf(next).curve)
  }

  return (
    <DemoPage
      eyebrow="ui / vision-browser"
      title="Vision Browser"
      description="A browser of frosted glass, as in a headset. Give it any component, or several views with a tab each: the window rounds the corners and scrolls. A tab scrolls to its page, and the cameras go from close up to a screen as big as the room."
      layout="fullscreen"
      previewClassName="w-full"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Behind it"
            options={BEHIND}
            value={behind}
            onChange={(next) => settings.set('behind', next)}
          />
          <DemoSlider
            label="Angle"
            value={angle}
            onValueChange={(next) => settings.set('angle', next)}
            min={-40}
            max={40}
            step={1}
            unit="°"
          />
          <DemoSlider
            label="Curve"
            value={curve}
            onValueChange={(next) => settings.set('curve', next)}
            min={0}
            max={80}
            step={1}
            unit="°"
          />
        </DemoSettings>
      }
      docs={{
        packages: ['@dnd-kit/core'],
        paths: [
          'src/components/ui/vision-browser/',
          'src/components/shared/vision-browser/',
          'src/components/ui/vision-rooms/',
          'public/vision-browser/',
          'public/vision-rooms/',
        ],
        usage: toUsageSnippet({
          component: 'VisionBrowser',
          from: '@/components/ui/vision-browser',
          props: { camera, angle, curve },
          defaults: { camera: 'front', angle: seen.angle, curve: seen.curve },
          children: '<YourComponent />',
        }),
        props: PROPS,
      }}
    >
      <VisionStage
        views={STAY_VIEWS}
        behind={behind}
        camera={camera}
        onCameraChange={handleCamera}
        angle={angle}
        curve={curve}
      />
    </DemoPage>
  )
}
