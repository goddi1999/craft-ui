import {
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from "@/components/shared/demo-controls";
import {
  toUsageSnippet,
  type DemoPropDoc,
} from "@/components/shared/demo-docs";
import { DemoPage } from "@/components/shared/demo-page";
import { SlowShutter } from "@/components/ui/slow-shutter";

const SRC = "https://assets.codepen.io/605876/skateboarder--opt.mp4";
const DEFAULTS = { forward: 4, backward: 3, fps: 8, compare: 0 };

const PROPS: DemoPropDoc[] = [
  {
    name: "src / alt",
    type: "string",
    description:
      "The video, and what it shows for screen readers. It plays without sound.",
  },
  {
    name: "forward",
    type: "number",
    default: "4",
    description:
      "Frames after the current one that are mixed in. More frames, longer streaks.",
  },
  {
    name: "backward",
    type: "number",
    default: "3",
    description: "Frames before the current one that are mixed in.",
  },
  {
    name: "fps",
    type: "number",
    default: "8",
    description: "New pictures per second. 0 keeps the speed of the video.",
  },
  {
    name: "compare",
    type: "number",
    default: "0",
    description:
      "Share of the width, 0 to 1, that shows the clip without the effect.",
  },
  {
    name: "autoPlay",
    type: "boolean",
    default: "true",
    description:
      "Plays while it is on screen. With reduced motion it waits for the play button.",
  },
];

export function SlowShutterPage() {
  const settings = useDemoSettings(DEFAULTS);
  const { forward, backward, fps, compare } = settings.values;

  return (
    <DemoPage
      eyebrow="ui / slow-shutter"
      title="Slow Shutter"
      description="Turns movement in any video into streaks. Each picture is the average of eight frames, and only eight pictures are shown per second."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Forward steps"
            value={forward}
            onValueChange={(next) => settings.set("forward", next)}
            min={0}
            max={12}
            step={1}
          />
          <DemoSlider
            label="Backward steps"
            value={backward}
            onValueChange={(next) => settings.set("backward", next)}
            min={0}
            max={12}
            step={1}
          />
          <DemoSlider
            label="Pictures per second"
            value={fps}
            onValueChange={(next) => settings.set("fps", next)}
            min={2}
            max={24}
            step={1}
          />
          <DemoSlider
            label="Compare"
            value={compare}
            onValueChange={(next) => settings.set("compare", next)}
            min={0}
            max={1}
            step={0.05}
          />
        </DemoSettings>
      }
      docs={{
        paths: ["src/components/ui/slow-shutter/"],
        usage: toUsageSnippet({
          component: "SlowShutter",
          from: "@/components/ui/slow-shutter",
          props: {
            src: "/skateboarder.mp4",
            alt: "A skateboarder rides down a ramp",
            forward,
            backward,
            fps,
            compare,
          },
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      <SlowShutter
        src={SRC}
        alt="A skateboarder rides across a car park and over a concrete ramp"
        forward={forward}
        backward={backward}
        fps={fps}
        compare={compare}
        className="max-w-3xl"
      />
    </DemoPage>
  );
}
