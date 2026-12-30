import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from "@/components/shared/demo-controls";
import {
  toUsageSnippet,
  type DemoPropDoc,
} from "@/components/shared/demo-docs";
import { DemoPage } from "@/components/shared/demo-page";
import { ShotList, type Shot } from "@/components/ui/shot-list";

const photo = (id: number) => `/lightbox/${id}-640w.webp`;

const SHOTS: readonly Shot[] = [
  {
    id: "bay",
    title: "Bay",
    note: "Opens wide, so you know where you are",
    src: photo(1),
    sound: "Waves, no music yet",
  },
  {
    id: "canal",
    title: "Canal",
    note: "Moves into the green, one step closer",
    src: photo(2),
  },
  {
    id: "river",
    title: "River",
    note: "The mountains close in on both sides",
    src: photo(3),
    sound: "The music starts",
    length: 2,
  },
  {
    id: "gate",
    title: "Old gate",
    note: "First straight lines after all the water",
    src: photo(4),
  },
  {
    id: "valley",
    title: "Valley",
    note: "Holds longer, a breath before the city",
    src: photo(5),
    length: 2.4,
  },
  {
    id: "city",
    title: "City",
    note: "Hard cut to warm light",
    src: photo(6),
    sound: "One deep hit on the cut",
  },
  {
    id: "bridge",
    title: "Bridge",
    note: "Same skyline, now at night",
    src: photo(7),
    length: 1.2,
  },
  {
    id: "team",
    title: "Team",
    note: "People at last, they look into the camera",
    src: "/masonry-gallery/05-wide.jpg",
    sound: "The music drops out",
  },
  {
    id: "room",
    title: "Room",
    note: "Ends quietly, at home",
    src: "/masonry-gallery/12-wide.jpg",
    length: 2,
  },
];

const COLORS = ["leaf", "blue", "coral", "lavender", "amber"] as const;
const ACCENTS = ["sky", "lemon", "mint", "peach"] as const;
const DEFAULTS = {
  color: "leaf" as (typeof COLORS)[number],
  accent: "sky" as (typeof ACCENTS)[number],
  speed: 1,
  loop: true,
};
const upper = (name: string) => name[0].toUpperCase() + name.slice(1);

const PROPS: DemoPropDoc[] = [
  {
    name: "title / subtitle",
    type: "string",
    description: "The heading above the picture.",
  },
  {
    name: "shots",
    type: "readonly Shot[]",
    description:
      "The shots in order: `{ id, title, note, src?, sound?, length? }`, length in seconds.",
  },
  {
    name: "color",
    type: "PaletteColor",
    default: "'leaf'",
    description: "The blocks on the timeline.",
  },
  {
    name: "accent",
    type: "PaletteColor",
    default: "'sky'",
    description:
      "The running shot, the sound note and the playhead. Pick a light one: dark text stands on it.",
  },
  {
    name: "speed",
    type: "number",
    default: "1",
    description: "1 plays every shot at its own length.",
  },
  {
    name: "loop",
    type: "boolean",
    default: "true",
    description: "Starts over at the end.",
  },
  {
    name: "autoPlay",
    type: "boolean",
    default: "true",
    description:
      "Plays while it is on screen. With reduced motion it waits for the play button.",
  },
  {
    name: "onShotChange",
    type: "(index: number) => void",
    description: "Called on every cut.",
  },
];

export function ShotListPage() {
  const settings = useDemoSettings(DEFAULTS);
  const { color, accent, speed, loop } = settings.values;

  return (
    <DemoPage
      eyebrow="ui / shot-list"
      title="Shot List"
      description="Explains an edit shot by shot. The list rolls past a bar that flashes white on every cut, while the timeline runs under the playhead."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Timeline"
            options={COLORS}
            value={color}
            onChange={(next) => settings.set("color", next)}
            format={upper}
          />
          <DemoControlGroup
            title="Accent"
            options={ACCENTS}
            value={accent}
            onChange={(next) => settings.set("accent", next)}
            format={upper}
          />
          <DemoSlider
            label="Speed"
            value={speed}
            onValueChange={(next) => settings.set("speed", next)}
            min={0.25}
            max={2}
            step={0.25}
            unit="×"
          />
          <DemoSwitch
            label="Loop"
            checked={loop}
            onCheckedChange={(next) => settings.set("loop", next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          "src/components/ui/shot-list/",
          "src/hooks/use-playhead.ts",
          "src/lib/colors.ts",
          "src/lib/film.ts",
        ],
        usage: toUsageSnippet({
          component: "ShotList",
          from: "@/components/ui/shot-list",
          props: {
            title: "How I cut this trip",
            shots: { expression: "SHOTS" },
            color,
            accent,
            speed,
            loop,
          },
          defaults: { color: "leaf", accent: "sky", speed: 1, loop: true },
        }),
        props: PROPS,
      }}
    >
      <ShotList
        title="How I cut this trip"
        subtitle="Nine shots, one after another"
        shots={SHOTS}
        color={color}
        accent={accent}
        speed={speed}
        loop={loop}
        className="max-w-xl"
      />
    </DemoPage>
  );
}
