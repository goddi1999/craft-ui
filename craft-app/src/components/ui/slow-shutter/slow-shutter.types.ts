import type { ComponentProps } from "react";

export type SlowShutterProps = Omit<ComponentProps<"div">, "children"> & {
  /** A video URL. It plays without sound. */
  src: string;
  /** What the video shows, for screen readers. */
  alt: string;
  /** Frames after the current one that are mixed in. @default 4 */
  forward?: number;
  /** Frames before the current one that are mixed in. @default 3 */
  backward?: number;
  /** New pictures per second. 0 keeps the speed of the video. @default 8 */
  fps?: number;
  /** Share of the width that shows the clip without the effect, 0 to 1. @default 0 */
  compare?: number;
  /** Plays while it is on screen. Reduced motion turns this off. @default true */
  autoPlay?: boolean;
};
