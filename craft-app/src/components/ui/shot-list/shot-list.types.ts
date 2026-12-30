import type { ComponentProps } from "react";

import type { PaletteColor } from "@/lib/colors";

export type Shot = {
  id: string;
  /** The short name in the list. */
  title: string;
  /** What the shot does, in one sentence. */
  note: string;
  src?: string;
  /** What changes in the sound here, if anything does. */
  sound?: string;
  /** In seconds. @default 1.6 */
  length?: number;
};

export type ShotListProps = Omit<
  ComponentProps<"section">,
  "children" | "title"
> & {
  title: string;
  subtitle?: string;
  shots: readonly Shot[];
  /** The colour of the running shot and the playhead. @default 'sky' */
  accent?: PaletteColor;
  /** The colour of the blocks on the timeline. @default 'leaf' */
  color?: PaletteColor;
  /** Plays as soon as it is on screen. Reduced motion turns this off. @default true */
  autoPlay?: boolean;
  /** @default true */
  loop?: boolean;
  /** @default 1 */
  speed?: number;
  onShotChange?: (index: number) => void;
};
