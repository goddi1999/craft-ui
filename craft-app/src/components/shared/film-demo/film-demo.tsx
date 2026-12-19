import { useRef, useState, type ReactNode, type Ref } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import type { FilmHandle } from '@/hooks/use-film'

type FilmDemoProps = {
  slug: string
  component: string
  title: string
  description: string
  props: DemoPropDoc[]
  children: (film: { ref: Ref<FilmHandle>; playing: boolean; speed: number }) => ReactNode
}

/** The demo page of a film: speed, play and replay. */
export function FilmDemo({ slug, component, title, description, props, children }: FilmDemoProps) {
  const settings = useDemoSettings({ speed: 1 })
  const { speed } = settings.values
  const [playing, setPlaying] = useState(true)
  const film = useRef<FilmHandle>(null)

  return (
    <DemoPage
      eyebrow={`ui / ${slug}`}
      title={title}
      description={description}
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Speed"
            value={speed}
            min={0.1}
            max={2}
            step={0.1}
            unit="×"
            onValueChange={(next) => settings.set('speed', next)}
          />
          <DemoSwitch label="Play" checked={playing} onCheckedChange={setPlaying} />
          <DemoAction
            onClick={() => {
              film.current?.seek(0)
              film.current?.play()
            }}
          >
            Replay
          </DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: [`src/components/ui/${slug}/`],
        usage: toUsageSnippet({
          component,
          from: `@/components/ui/${slug}`,
          props: { speed, playing },
          defaults: { speed: 1, playing: true },
        }),
        props,
      }}
    >
      {children({ ref: film, playing, speed })}
    </DemoPage>
  )
}
