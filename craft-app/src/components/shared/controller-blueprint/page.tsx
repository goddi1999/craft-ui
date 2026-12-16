import { useRef } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  BLUEPRINT_THEMES,
  type BlueprintTheme,
  ControllerBlueprint,
  ControllerDrawing,
  ControllerModel,
  type ControllerModelHandle,
  DRAWING_VIEWS,
  drawingTitle,
  type DrawingView,
  MODEL_FINISHES,
  MODEL_LOOKS,
  MODEL_VIEWS,
  type ModelFinish,
  type ModelLook,
  type ModelView,
} from '@/components/ui/controller-blueprint'

const SHOWN = ['3D model', 'Sheet', 'Parts'] as const

type Settings = {
  shown: (typeof SHOWN)[number]
  theme: BlueprintTheme
  look: ModelLook
  finish: ModelFinish
  camera: ModelView
  open: boolean
  view: DrawingView
  mesh: boolean
  dimensions: boolean
}

const DEFAULTS: Settings = {
  shown: '3D model',
  theme: 'blue',
  look: 'solid',
  finish: 'midnight',
  camera: 'hero',
  open: false,
  view: 'front',
  mesh: true,
  dimensions: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'theme',
    type: "'dark' | 'blue' | 'light' | 'qatar'",
    default: "'dark'",
    description: 'All three components. Paper, ink and accent of the drawings.',
  },
  {
    name: 'look',
    type: "'solid' | 'blueprint'",
    default: "'solid'",
    description:
      'ControllerModel. The real thing, or its line drawing on paper. A change sweeps across.',
  },
  {
    name: 'finish',
    type: "'midnight' | 'white'",
    default: "'midnight'",
    description: 'ControllerModel. Colour of the shell.',
  },
  {
    name: 'open',
    type: 'boolean',
    default: 'false',
    description: 'ControllerModel. Takes the controller apart.',
  },
  {
    name: 'defaultView, autoPlay',
    type: 'ModelView, boolean',
    default: "'hero', false",
    description: 'ControllerModel. Where the camera starts, and whether the film plays on its own.',
  },
  {
    name: 'ref',
    type: '{ play(), goTo(view) }',
    description: 'ControllerModel. Plays the film, or moves the camera to a part.',
  },
  {
    name: 'view',
    type: 'DrawingView',
    default: "'front'",
    description: 'ControllerDrawing. One of the six sides, a detail, or the exploded view.',
  },
  {
    name: 'mesh, animated',
    type: 'boolean',
    default: 'true',
    description: 'ControllerDrawing and ControllerBlueprint. The surface grid, and the draw-in.',
  },
  {
    name: 'dimensions',
    type: 'boolean',
    default: 'true',
    description: 'ControllerDrawing. Measurements in millimetres, and labels.',
  },
]

const USAGE = {
  '3D model': ['ControllerModel', ['theme', 'look', 'finish', 'open']],
  Sheet: ['ControllerBlueprint', ['theme', 'mesh']],
  Parts: ['ControllerDrawing', ['view', 'theme', 'mesh', 'dimensions']],
} as const satisfies Record<Settings['shown'], readonly [string, readonly (keyof Settings)[]]>

const pick = (values: Settings, names: readonly (keyof Settings)[]) =>
  Object.fromEntries(names.map((name) => [name, values[name]]))

export function ControllerBlueprintPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { shown, theme, look, finish, camera, open, view, mesh, dimensions } = settings.values
  const model = useRef<ControllerModelHandle>(null)
  const [component, names] = USAGE[shown]

  const handleCamera = (next: ModelView) => {
    settings.set('camera', next)
    model.current?.goTo(next)
  }

  return (
    <DemoPage
      eyebrow="ui / controller-blueprint"
      title="Controller Blueprint"
      description="A game controller modelled in millimetres. See it in 3D with a camera film that moves in on the touch pad, as an architectural sheet with six views and a parts list, or one drawing at a time."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={SHOWN}
            value={shown}
            onChange={(next) => settings.set('shown', next)}
          />
          {shown === '3D model' ? (
            <>
              <DemoControlGroup
                title="Look"
                options={MODEL_LOOKS}
                value={look}
                onChange={(next) => settings.set('look', next)}
              />
              <DemoControlGroup
                title="Finish"
                options={MODEL_FINISHES}
                value={finish}
                onChange={(next) => settings.set('finish', next)}
              />
              <DemoControlGroup
                title="Camera"
                options={MODEL_VIEWS}
                value={camera}
                onChange={handleCamera}
              />
              <DemoSwitch
                label="Take apart"
                checked={open}
                onCheckedChange={(next) => settings.set('open', next)}
              />
              <DemoAction onClick={() => model.current?.play()}>Play film</DemoAction>
            </>
          ) : null}
          {shown === 'Parts' ? (
            <DemoControlGroup
              title="Drawing"
              options={DRAWING_VIEWS}
              value={view}
              onChange={(next) => settings.set('view', next)}
              format={drawingTitle}
            />
          ) : null}
          <DemoControlGroup
            title="Theme"
            options={BLUEPRINT_THEMES}
            value={theme}
            onChange={(next) => settings.set('theme', next)}
          />
          {shown !== '3D model' ? (
            <DemoSwitch
              label="Surface grid"
              checked={mesh}
              onCheckedChange={(next) => settings.set('mesh', next)}
            />
          ) : null}
          {shown === 'Parts' ? (
            <DemoSwitch
              label="Dimensions"
              checked={dimensions}
              onCheckedChange={(next) => settings.set('dimensions', next)}
            />
          ) : null}
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/controller-blueprint/'],
        usage: toUsageSnippet({
          component,
          from: '@/components/ui/controller-blueprint',
          props: pick(settings.values, names),
          defaults: { ...pick(DEFAULTS, names), theme: 'dark' },
        }),
        props: PROPS,
      }}
    >
      {shown === '3D model' ? (
        <ControllerModel
          ref={model}
          autoPlay
          look={look}
          finish={finish}
          theme={theme}
          open={open}
          className="max-sm:aspect-[4/5]"
        />
      ) : null}
      {shown === 'Sheet' ? <ControllerBlueprint theme={theme} mesh={mesh} /> : null}
      {shown === 'Parts' ? (
        <ControllerDrawing
          view={view}
          theme={theme}
          mesh={mesh}
          dimensions={dimensions}
          className="aspect-[4/3] h-auto bg-(--bp-paper) p-6 sm:p-12"
        />
      ) : null}
    </DemoPage>
  )
}
