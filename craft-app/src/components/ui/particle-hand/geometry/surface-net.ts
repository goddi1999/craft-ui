/** Triangles around the zero level of a distance function. */
export type Surface = { positions: number[]; triangles: number[] }

type Box = { min: readonly [number, number, number]; max: readonly [number, number, number] }

const BLOCK = 4

/** Meshes `distance` with naive surface nets: one vertex per crossed cell, one quad per crossed edge. */
export function meshSurface(
  distance: (x: number, y: number, z: number) => number,
  { min, max }: Box,
  cell: number,
): Surface {
  const size = min.map((low, i) => Math.ceil((max[i] - low) / cell / BLOCK) * BLOCK + 1)
  const [nx, ny, nz] = size
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z)
  const field = new Float32Array(nx * ny * nz).fill(1e3)

  // Skip whole blocks that are too far from the skin to contain any of it.
  const reach = BLOCK * cell * 1.3
  for (let bz = 0; bz < nz; bz += BLOCK)
    for (let by = 0; by < ny; by += BLOCK)
      for (let bx = 0; bx < nx; bx += BLOCK) {
        const half = (BLOCK / 2) * cell
        const middle = distance(
          min[0] + bx * cell + half,
          min[1] + by * cell + half,
          min[2] + bz * cell + half,
        )
        const near = Math.abs(middle) < reach
        for (let z = bz; z < Math.min(bz + BLOCK, nz); z++)
          for (let y = by; y < Math.min(by + BLOCK, ny); y++)
            for (let x = bx; x < Math.min(bx + BLOCK, nx); x++)
              field[at(x, y, z)] = near
                ? distance(min[0] + x * cell, min[1] + y * cell, min[2] + z * cell)
                : middle
      }

  const positions: number[] = []
  const triangles: number[] = []
  const vertexOf = new Int32Array(field.length).fill(-1)

  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        const sum = [0, 0, 0]
        let crossings = 0
        for (let axis = 0; axis < 3; axis++)
          for (let corner = 0; corner < 4; corner++) {
            const start = [0, 0, 0]
            start[(axis + 1) % 3] = corner & 1
            start[(axis + 2) % 3] = corner >> 1
            const end = [...start]
            end[axis] = 1
            const a = field[at(x + start[0], y + start[1], z + start[2])]
            const b = field[at(x + end[0], y + end[1], z + end[2])]
            if (a < 0 === b < 0) continue
            start[axis] = a / (a - b)
            for (let i = 0; i < 3; i++) sum[i] += start[i]
            crossings++
          }
        if (crossings === 0) continue
        vertexOf[at(x, y, z)] = positions.length / 3
        const origin = [x, y, z]
        for (let i = 0; i < 3; i++) positions.push(min[i] + (origin[i] + sum[i] / crossings) * cell)
      }

  const stride = [1, nx, nx * ny]
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const here = at(x, y, z)
        for (let axis = 0; axis < 3; axis++) {
          const inside = field[here] < 0
          if (inside === field[here + stride[axis]] < 0) continue
          const u = stride[(axis + 1) % 3]
          const v = stride[(axis + 2) % 3]
          const quad = [here, here - u, here - u - v, here - v].map((i) => vertexOf[i])
          if (!inside) quad.reverse()
          triangles.push(quad[0], quad[1], quad[2], quad[0], quad[2], quad[3])
        }
      }

  return { positions, triangles }
}
