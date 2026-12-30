import { dice } from "@/lib/film";

import { EXTRA_TRACKS, SHOT_LENGTH } from "./shot-list.constants";
import type { Shot } from "./shot-list.types";

export type Block = { start: number; length: number };

/** When each shot starts, and the length of all of them, in seconds. */
export function shotTimes(shots: readonly Shot[]) {
  const starts: number[] = [];
  let total = 0;
  for (const { length = SHOT_LENGTH } of shots) {
    starts.push(total);
    total += length;
  }
  return { starts, total };
}

/** The shot that runs at `time`. */
export const shotAt = (starts: readonly number[], time: number) =>
  Math.max(
    0,
    starts.findLastIndex((start) => start <= time + 0.001),
  );

/** Smaller blocks for the tracks below the shots, the same ones each time. */
export function extraTracks(total: number): Block[][] {
  return Array.from({ length: EXTRA_TRACKS }, (_, track) => {
    const next = dice(track * 97 + 11);
    const blocks: Block[] = [];
    let start = next() * 0.6;
    while (start < total) {
      const length = Math.min(total - start, 0.12 + next() ** 2 * 2.2);
      blocks.push({ start, length });
      // the lower a track, the emptier it is
      start += length + 0.05 + next() ** 2 * (0.5 + track * 0.5);
    }
    return blocks;
  });
}

/** `0:28` */
export const clockText = (time: number) =>
  `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`;
