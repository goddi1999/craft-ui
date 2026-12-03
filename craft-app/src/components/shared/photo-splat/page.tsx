import { DownloadIcon, ImageIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Button } from '@/components/ui/button'
import { FileDrop } from '@/components/ui/file-drop'
import {
  Lightbox,
  LightboxCaption,
  LightboxClose,
  LightboxContent,
  LightboxFooter,
  LightboxHeader,
  LightboxItem,
  LightboxMedia,
  LightboxNext,
  LightboxPrevious,
  LightboxSlide,
  LightboxSlides,
  LightboxZoom,
  createLightboxHandle,
} from '@/components/ui/lightbox'
import { PhotoSplat, usePhotoSplat } from '@/components/ui/photo-splat'

import { SceneThumb, StageStatus } from './photo-splat-parts'
import {
  PRESET_SCENES,
  STAGE_LABELS,
  UPLOAD_ID,
  type Scene,
} from './photo-splat.scenes'

const photoBox = createLightboxHandle()

const DEFAULTS = { sway: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'source',
    type: 'string | Uint8Array | null',
    description:
      'A .ply, .spz or .splat URL, or the bytes of one. Changing it swaps scenes and puts the camera back where the photo was taken.',
  },
  {
    name: 'sway',
    type: 'boolean',
    default: 'true',
    description:
      'Drift the camera in a slow figure of eight after each load until someone drags. Off under reduced motion.',
  },
  { name: 'onReady', type: '() => void', description: 'The scene is on screen.' },
  {
    name: 'onError',
    type: '(error: Error) => void',
    description: 'The scene could not load, or WebGL is unavailable.',
  },
  {
    name: 'children',
    type: 'ReactNode',
    description: 'Rendered over the canvas: captions, a spinner, a custom cursor.',
  },
  {
    name: 'usePhotoSplat({ modelUrl })',
    type: '{ prediction, predict(file), reset() }',
    description:
      'Runs SHARP in a worker. prediction is idle, working (with stage), done (with the .ply bytes) or error. The ~2.4 GB model loads on the first predict and is reused.',
  },
]

const usageSnippet = (sway: boolean) => `import { FileDrop } from '@/components/ui/file-drop'
import { PhotoSplat, usePhotoSplat } from '@/components/ui/photo-splat'

const { prediction, predict } = usePhotoSplat()

<FileDrop accept="image/*" onFilesChange={([file]) => predict(file)} />
<PhotoSplat
  source={prediction.status === 'done' ? prediction.ply : '/scenes/room.spz'}
  className="aspect-video rounded-3xl"${sway ? '' : '\n  sway={false}'}
/>`

type Upload = Scene & { file: File }

export function PhotoSplatPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { sway } = settings.values

  const [activeId, setActiveId] = useState(PRESET_SCENES[0].id)
  const [upload, setUpload] = useState<Upload | null>(null)
  const [readyKey, setReadyKey] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const { prediction, predict } = usePhotoSplat()

  useEffect(() => () => upload && URL.revokeObjectURL(upload.photo), [upload])

  const scenes = upload ? [...PRESET_SCENES, upload] : PRESET_SCENES
  const activeIndex = Math.max(
    0,
    scenes.findIndex((scene) => scene.id === activeId),
  )
  const active = scenes[activeIndex]
  const isUpload = active.id === UPLOAD_ID
  const source = isUpload ? (prediction.status === 'done' ? prediction.ply : null) : active.splat
  const sourceKey = isUpload ? `${UPLOAD_ID}:${active.photo}` : active.id

  const handleSelect = (id: string) => {
    setLoadError(null)
    setActiveId(id)
  }

  const handleFiles = async ([file]: File[]) => {
    if (!file?.type.startsWith('image/')) {
      setLoadError('That file is not a photo. Try a JPG, PNG or WebP.')
      return
    }
    const bitmap = await createImageBitmap(file)
    const photo = URL.createObjectURL(file)
    setUpload({
      id: UPLOAD_ID,
      title: 'Your photo',
      alt: file.name,
      photo,
      thumb: photo,
      width: bitmap.width,
      height: bitmap.height,
      splat: null,
      file,
    })
    bitmap.close()
    handleSelect(UPLOAD_ID)
    predict(file)
  }

  const handleDownload = () => {
    if (prediction.status !== 'done' || !upload) return
    const url = URL.createObjectURL(new Blob([prediction.ply.slice()], { type: 'application/octet-stream' }))
    const link = Object.assign(document.createElement('a'), {
      href: url,
      download: `${upload.file.name.replace(/\.[^.]+$/, '')}.ply`,
    })
    link.click()
    URL.revokeObjectURL(url)
  }

  const errorMessage =
    loadError ??
    (isUpload && prediction.status === 'error'
      ? `SHARP could not run: ${prediction.message}`
      : null)
  const status =
    isUpload && prediction.status === 'working'
      ? { label: STAGE_LABELS[prediction.stage], startedAt: prediction.startedAt }
      : source && readyKey !== sourceKey && !errorMessage
        ? { label: 'Loading scene' }
        : null

  const usage = usageSnippet(sway)

  return (
    <DemoPage
      eyebrow="ui / photo-splat"
      title="Photo Splat"
      description="Turn one photo into a 3D scene you can look around. Apple's SHARP predicts a Gaussian splat from a single image, right in the browser, and Spark renders it. Drag to orbit, right-drag to pan, scroll to move closer. Needs three, @sparkjsdev/spark and onnxruntime-web."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Sway on load"
            checked={sway}
            onCheckedChange={(next) => settings.set('sway', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/photo-splat/'], usage, props: PROPS }}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <PhotoSplat
          source={source}
          sway={sway}
          onReady={() => setReadyKey(sourceKey)}
          onError={(error) => setLoadError(error.message)}
          className="aspect-video w-full rounded-3xl [&_canvas]:cursor-grab! [&_canvas]:active:cursor-grabbing!"
        >
          {status && <StageStatus photo={active.photo} {...status} />}
          {errorMessage && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-black/70 p-8 text-center text-sm text-balance text-white/80">
              {errorMessage}
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 bg-linear-to-t from-black/50 to-transparent p-4 pt-12">
            <span className="text-sm font-medium text-white">{active.title}</span>
            <div className="pointer-events-auto flex gap-2">
              {isUpload && prediction.status === 'done' && (
                <Button size="sm" variant="secondary" onClick={handleDownload}>
                  <DownloadIcon />
                  .ply
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={() => photoBox.open(activeIndex)}>
                <ImageIcon />
                Photo
              </Button>
            </div>
          </div>
        </PhotoSplat>

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="grid w-full flex-1 grid-cols-3 gap-3">
            {scenes.map((scene) => (
              <SceneThumb
                key={scene.id}
                scene={scene}
                active={scene.id === activeId}
                onSelect={() => handleSelect(scene.id)}
              />
            ))}
          </div>
          <FileDrop
            accept="image/*"
            progress={upload ? 1 : 0}
            label="Drop a photo"
            hint="SHARP turns it into 3D"
            onFilesChange={handleFiles}
            className="shrink-0"
          />
        </div>
      </div>

      <Lightbox handle={photoBox}>
        <LightboxContent aria-label="Source photos">
          <LightboxSlides aria-label="Photos" aria-roledescription="carousel">
            {scenes.map((scene, index) => (
              <LightboxSlide key={scene.id}>
                <LightboxItem index={index} caption={scene.title}>
                  <LightboxZoom>
                    <LightboxMedia width={scene.width} height={scene.height}>
                      <img
                        src={scene.photo}
                        alt={scene.alt}
                        width={scene.width}
                        height={scene.height}
                        draggable={false}
                      />
                    </LightboxMedia>
                  </LightboxZoom>
                </LightboxItem>
              </LightboxSlide>
            ))}
          </LightboxSlides>
          <LightboxHeader>
            <LightboxClose />
          </LightboxHeader>
          <LightboxPrevious />
          <LightboxNext />
          <LightboxFooter>
            <LightboxCaption />
          </LightboxFooter>
        </LightboxContent>
      </Lightbox>
    </DemoPage>
  )
}
