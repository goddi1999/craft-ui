import { numbers } from '@/components/ui/model-stage/stage'

/**
 * Tracks that take a morphing part and its drawn lines through a row of shapes. `at` says where
 * in the row it is, and between two shapes it is a mix of both. `null` stands for the shape the
 * part has at rest, which has no target of its own.
 */
export function shapeTracks(
  part: string,
  shapes: readonly (string | null)[],
  duration: number,
  at: (time: number) => number,
) {
  return shapes.flatMap((shape, index) =>
    shape === null
      ? []
      : [part, `${part}Lines`].map((name) =>
          numbers(`${name}.morphTargetInfluences[${shape}]`, duration, (time) =>
            Math.max(0, 1 - Math.abs(at(time) - index)),
          ),
        ),
  )
}
