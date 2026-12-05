import { useRef } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  AI_IMAGE_DEMO_GENERATIONS,
  AI_IMAGE_RATIOS,
  AiImageGeneration,
  createDemoGenerator,
  type AiImageGenerationHandle,
  type AiImageRatio,
  type AiImageReveal,
} from '@/components/ui/ai-image-generation'
import type { ChartColor } from '@/components/ui/chart-card'
import { Toaster } from '@/components/ui/toast'

const REVEALS: readonly AiImageReveal[] = ['grid', 'blur']
const ACCENTS: readonly ChartColor[] = ['blue', 'lavender', 'mint', 'pink', 'amber', 'lime']

const SAMPLE_PROMPTS = [
  'A misty pine forest at sunrise, soft volumetric light, 35mm film',
  'Minimal still life of ceramic cups on linen, pastel shadows',
  'Neon-lit alley after rain, reflections on cobblestones, cinematic',
  'Aerial view of a turquoise bay with a single sailboat',
]

const DEFAULTS = {
  ratio: '1:1' as AiImageRatio,
  seconds: 4,
  reveal: 'grid' as AiImageReveal,
  accent: 'blue' as ChartColor,
  reduceMotion: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'generations',
    type: 'AiGeneration[]',
    default: '[]',
    description:
      'Initial gallery, newest first: { id, prompt, ratio, src, width, height }. New images are prepended.',
  },
  {
    name: 'onGenerate',
    type: '(prompt, { ratio, reference? }) => Promise<{ src, width, height }>',
    default: 'demo generator',
    description:
      'Makes the image. The default waits 3–5 s and picks a local image; `createDemoGenerator(seconds)` fixes the wait.',
  },
  {
    name: 'estimatedSeconds',
    type: 'number',
    default: '4',
    description: 'Where the "Generating · 4s" countdown starts. It shows "Finishing…" past zero.',
  },
  {
    name: 'ratio / defaultRatio',
    type: "'1:1' | '4:5' | '16:9'",
    default: "'1:1'",
    description: 'Aspect ratio for new images, controlled or uncontrolled, with `onRatioChange`.',
  },
  {
    name: 'reveal',
    type: "'grid' | 'blur'",
    default: "'grid'",
    description:
      'How a finished image arrives: grid cells that split while it works and take the image’s colours, or the image sharpening out of a heavy blur from the centre.',
  },
  {
    name: 'accent',
    type: 'ChartColor',
    default: "'blue'",
    description:
      'Palette colour for the composer glow while generating, drawn as shades of one hue.',
  },
  {
    name: 'reduceMotion',
    type: 'boolean',
    default: 'OS setting',
    description:
      'Forces reduced motion: no unfold, no shimmer, and the image appears without the grid split or blur.',
  },
  {
    name: 'actionRef',
    type: 'Ref<{ generate(prompt) }>',
    description: 'Start a generation from outside, e.g. a "Generate sample" button.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Merged onto the root. Give it a height; the thread and gallery scroll inside.',
  },
]

export function AiImageGenerationPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { ratio, seconds, reveal, accent, reduceMotion } = settings.values
  const actions = useRef<AiImageGenerationHandle>(null)
  const sample = useRef(0)

  const handleSample = () => {
    actions.current?.generate(SAMPLE_PROMPTS[sample.current % SAMPLE_PROMPTS.length])
    sample.current += 1
  }

  const usage = toUsageSnippet({
    component: 'AiImageGeneration',
    from: '@/components/ui/ai-image-generation',
    props: {
      generations: { expression: 'history' },
      onGenerate: { expression: 'generateImage' },
      estimatedSeconds: seconds,
      defaultRatio: ratio,
      reveal: reveal === 'grid' ? undefined : reveal,
      accent: accent === 'blue' ? undefined : accent,
      reduceMotion: reduceMotion || undefined,
      className: 'h-[720px]',
    },
    defaults: { estimatedSeconds: 4, defaultRatio: '1:1' },
  })

  return (
    <DemoPage
      eyebrow="ui / ai-image-generation"
      title="AI Image Generation"
      description="A full image-generation screen. Each prompt unfolds a frame into the thread that counts down while it works, then reveals the image one of two ways: grid cells that split and take the image’s colours, or the image sharpening out of a blur. Copy the prompt, rate it, download or regenerate; past images collect in a masonry gallery with their own download and menu. Narrow widths stack the two behind a toggle. Toasts need a mounted Toaster."
      bleed
      align="stretch"
      previewClassName="h-[720px]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Aspect ratio"
            options={AI_IMAGE_RATIOS}
            value={ratio}
            onChange={(next) => settings.set('ratio', next)}
          />
          <DemoControlGroup
            title="Reveal"
            options={REVEALS}
            value={reveal}
            onChange={(next) => settings.set('reveal', next)}
          />
          <DemoControlGroup
            title="Glow accent"
            options={ACCENTS}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoSlider
            label="Generation time"
            value={seconds}
            onValueChange={(next) => settings.set('seconds', next)}
            min={2}
            max={10}
            step={1}
            unit="s"
          />
          <DemoSwitch
            label="Reduced motion"
            checked={reduceMotion}
            onCheckedChange={(next) => settings.set('reduceMotion', next)}
          />
          <DemoAction onClick={handleSample}>Generate sample</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/ai-image-generation/'], usage, props: PROPS }}
    >
      <AiImageGeneration
        actionRef={actions}
        generations={AI_IMAGE_DEMO_GENERATIONS}
        onGenerate={createDemoGenerator(seconds)}
        estimatedSeconds={seconds}
        ratio={ratio}
        onRatioChange={(next) => settings.set('ratio', next)}
        reveal={reveal}
        accent={accent}
        reduceMotion={reduceMotion || undefined}
        className="h-full"
      />
      <Toaster />
    </DemoPage>
  )
}
