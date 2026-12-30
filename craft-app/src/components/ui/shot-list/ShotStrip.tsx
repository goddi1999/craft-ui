import { memo, type Ref } from "react";

import { cn } from "@/lib/utils";

import { PER_SECOND, PLAYHEAD } from "./shot-list.constants";
import type { Shot } from "./shot-list.types";
import { extraTracks, shotTimes, type Block } from "./shot-list.utils";

type ShotStripProps = {
  /** The part that moves: write its transform on every frame. */
  ref: Ref<HTMLDivElement>;
  shots: readonly Shot[];
};

const place = ({ start, length }: Block) => ({
  left: start * PER_SECOND,
  width: Math.max(2, length * PER_SECOND - 1),
});

/** The timeline below the list: the shots on top, smaller blocks under them. */
export const ShotStrip = memo(function ShotStrip({
  ref,
  shots,
}: ShotStripProps) {
  const { starts, total } = shotTimes(shots);
  const main = shots.map((_, index) => ({
    start: starts[index],
    length: (starts[index + 1] ?? total) - starts[index],
  }));
  const tracks = [main, ...extraTracks(total)];

  return (
    <div
      aria-hidden
      className="relative h-28 overflow-hidden rounded-lg bg-neutral-900"
    >
      <div
        ref={ref}
        className="absolute inset-y-0 will-change-transform"
        style={{ left: `${PLAYHEAD}%` }}
      >
        {tracks.map((blocks, track) => (
          <div
            key={track}
            className="absolute left-0 h-[18%]"
            style={{ top: `${track * 20 + 1}%` }}
          >
            {blocks.map((block, index) => (
              <span
                key={index}
                className={cn(
                  "absolute inset-y-0 rounded-[2px] bg-(--shot-color)",
                  // neighbours differ a little, so that a cut can be seen
                  track > 0 && "brightness-75",
                  index % 2 === 1 &&
                    (track > 0 ? "brightness-60" : "brightness-85"),
                )}
                style={place(block)}
              />
            ))}
          </div>
        ))}
      </div>
      <div
        className="absolute inset-y-0 w-0.5 bg-(--shot-accent)"
        style={{ left: `${PLAYHEAD}%` }}
      />
    </div>
  );
});
