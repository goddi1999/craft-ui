/**
 * Turns SHARP's raw predictor output into a standard 3D Gaussian splat `.ply`.
 * Ported from ml-sharp-web (bring-shrubbery/ml-sharp-web): the exported graph
 * stops before SHARP's NDC → metric step, because browsers have no ONNX SVD,
 * so the unprojection and covariance decomposition run here instead.
 */

export type SharpGaussians = {
  count: number
  means: Float32Array
  scales: Float32Array
  quaternions: Float32Array
  colors: Float32Array
  opacities: Float32Array
}

type Mat3 = Float64Array

const SH_C0 = Math.sqrt(1 / (4 * Math.PI))

/** Keeps the gaussians at or above `minOpacity`; all of them if none pass. */
export function pruneGaussians(source: SharpGaussians, minOpacity: number): SharpGaussians {
  const keep: number[] = []
  for (let i = 0; i < source.count; i += 1) {
    if (source.opacities[i] >= minOpacity) keep.push(i)
  }
  if (keep.length === 0) return source

  const pick = (data: Float32Array, stride: number) => {
    const out = new Float32Array(keep.length * stride)
    keep.forEach((index, row) => {
      out.set(data.subarray(index * stride, index * stride + stride), row * stride)
    })
    return out
  }

  return {
    count: keep.length,
    means: pick(source.means, 3),
    scales: pick(source.scales, 3),
    quaternions: pick(source.quaternions, 4),
    colors: pick(source.colors, 3),
    opacities: pick(source.opacities, 1),
  }
}

/**
 * Stretches NDC gaussians into metric camera space: x and y scale by the image size
 * over the focal length, and each covariance is re-decomposed into scale + rotation.
 */
export function unprojectGaussians(gaussians: SharpGaussians, scaleX: number, scaleY: number) {
  const { count, means, scales, quaternions } = gaussians
  const cov: Mat3 = new Float64Array(9)
  const vectors: Mat3 = new Float64Array(9)

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const i4 = i * 4
    means[i3] *= scaleX
    means[i3 + 1] *= scaleY

    const r = rotationFromQuaternion(
      quaternions[i4],
      quaternions[i4 + 1],
      quaternions[i4 + 2],
      quaternions[i4 + 3],
    )
    const v = [scales[i3] ** 2, scales[i3 + 1] ** 2, scales[i3 + 2] ** 2]
    const s = [scaleX, scaleY, 1]

    // cov = A · R · diag(v) · Rᵀ · A, with A = diag(scaleX, scaleY, 1)
    for (let row = 0; row < 3; row += 1) {
      for (let col = row; col < 3; col += 1) {
        let sum = 0
        for (let k = 0; k < 3; k += 1) sum += r[row * 3 + k] * r[col * 3 + k] * v[k]
        cov[row * 3 + col] = sum * s[row] * s[col]
        cov[col * 3 + row] = cov[row * 3 + col]
      }
    }

    const eigenvalues = symmetricEigen(cov, vectors)
    scales[i3] = Math.sqrt(Math.max(eigenvalues[0], 1e-12))
    scales[i3 + 1] = Math.sqrt(Math.max(eigenvalues[1], 1e-12))
    scales[i3 + 2] = Math.sqrt(Math.max(eigenvalues[2], 1e-12))
    quaternions.set(quaternionFromRotation(vectors), i4)
  }
}

/** A vertex-only binary PLY in the usual 3DGS layout, readable by any splat viewer. */
export function writeSplatPly({ count, means, scales, quaternions, colors, opacities }: SharpGaussians) {
  const header = new TextEncoder().encode(
    [
      'ply',
      'format binary_little_endian 1.0',
      `element vertex ${count}`,
      ...['x', 'y', 'z', 'f_dc_0', 'f_dc_1', 'f_dc_2', 'opacity'].map((p) => `property float ${p}`),
      ...['scale_0', 'scale_1', 'scale_2', 'rot_0', 'rot_1', 'rot_2', 'rot_3'].map(
        (p) => `property float ${p}`,
      ),
      'end_header',
      '',
    ].join('\n'),
  )
  // Filled separately: the header's length is not a multiple of 4, so a Float32Array
  // cannot view the bytes right after it.
  const floats = new Float32Array(count * 14)

  for (let i = 0; i < count; i += 1) {
    const o = i * 14
    const i3 = i * 3
    floats.set(means.subarray(i3, i3 + 3), o)
    for (let c = 0; c < 3; c += 1) floats[o + 3 + c] = (linearToSrgb(colors[i3 + c]) - 0.5) / SH_C0
    floats[o + 6] = logit(opacities[i])
    for (let c = 0; c < 3; c += 1) floats[o + 7 + c] = Math.log(Math.max(scales[i3 + c], 1e-8))
    floats.set(quaternions.subarray(i * 4, i * 4 + 4), o + 10)
  }

  const out = new Uint8Array(header.byteLength + floats.byteLength)
  out.set(header)
  out.set(new Uint8Array(floats.buffer), header.byteLength)
  return out
}

function linearToSrgb(value: number) {
  const x = Math.min(1, Math.max(0, value))
  return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
}

function logit(value: number) {
  const x = Math.min(1 - 1e-6, Math.max(1e-6, value))
  return Math.log(x / (1 - x))
}

function rotationFromQuaternion(qw: number, qx: number, qy: number, qz: number) {
  const n = Math.hypot(qw, qx, qy, qz) || 1
  const [w, x, y, z] = [qw / n, qx / n, qy / n, qz / n]
  return [
    1 - 2 * (y * y + z * z),
    2 * (x * y - w * z),
    2 * (x * z + w * y),
    2 * (x * y + w * z),
    1 - 2 * (x * x + z * z),
    2 * (y * z - w * x),
    2 * (x * z - w * y),
    2 * (y * z + w * x),
    1 - 2 * (x * x + y * y),
  ]
}

/**
 * Jacobi eigen-decomposition of a symmetric 3×3 matrix. Writes the eigenvectors into
 * `vectors` as columns, largest eigenvalue first, forming a proper rotation.
 */
function symmetricEigen(matrix: Mat3, vectors: Mat3): [number, number, number] {
  vectors.fill(0)
  vectors[0] = vectors[4] = vectors[8] = 1

  for (let sweep = 0; sweep < 8; sweep += 1) {
    if (Math.abs(matrix[1]) + Math.abs(matrix[2]) + Math.abs(matrix[5]) < 1e-14) break
    jacobiRotate(matrix, vectors, 0, 1)
    jacobiRotate(matrix, vectors, 0, 2)
    jacobiRotate(matrix, vectors, 1, 2)
  }

  const values: [number, number, number] = [matrix[0], matrix[4], matrix[8]]
  const swap = (a: number, b: number) => {
    ;[values[a], values[b]] = [values[b], values[a]]
    for (let row = 0; row < 3; row += 1) {
      ;[vectors[row * 3 + a], vectors[row * 3 + b]] = [vectors[row * 3 + b], vectors[row * 3 + a]]
    }
  }
  if (values[0] < values[1]) swap(0, 1)
  if (values[1] < values[2]) swap(1, 2)
  if (values[0] < values[1]) swap(0, 1)

  const det =
    vectors[0] * (vectors[4] * vectors[8] - vectors[5] * vectors[7]) -
    vectors[1] * (vectors[3] * vectors[8] - vectors[5] * vectors[6]) +
    vectors[2] * (vectors[3] * vectors[7] - vectors[4] * vectors[6])
  if (det < 0) {
    vectors[2] *= -1
    vectors[5] *= -1
    vectors[8] *= -1
  }
  return values
}

function jacobiRotate(m: Mat3, v: Mat3, p: number, q: number) {
  const apq = m[p * 3 + q]
  if (Math.abs(apq) < 1e-18) return
  const app = m[p * 3 + p]
  const aqq = m[q * 3 + q]
  const tau = (aqq - app) / (2 * apq)
  const t = Math.sign(tau || 1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau))
  const c = 1 / Math.sqrt(1 + t * t)
  const s = t * c

  for (let k = 0; k < 3; k += 1) {
    if (k === p || k === q) continue
    const mkp = m[k * 3 + p]
    const mkq = m[k * 3 + q]
    m[k * 3 + p] = m[p * 3 + k] = c * mkp - s * mkq
    m[k * 3 + q] = m[q * 3 + k] = s * mkp + c * mkq
  }
  m[p * 3 + p] = c * c * app - 2 * s * c * apq + s * s * aqq
  m[q * 3 + q] = s * s * app + 2 * s * c * apq + c * c * aqq
  m[p * 3 + q] = m[q * 3 + p] = 0

  for (let k = 0; k < 3; k += 1) {
    const vkp = v[k * 3 + p]
    const vkq = v[k * 3 + q]
    v[k * 3 + p] = c * vkp - s * vkq
    v[k * 3 + q] = s * vkp + c * vkq
  }
}

function quaternionFromRotation(r: Mat3): [number, number, number, number] {
  const [r00, r01, r02, r10, r11, r12, r20, r21, r22] = r
  const trace = r00 + r11 + r22
  let q: [number, number, number, number]
  if (trace > 0) {
    const s = 2 * Math.sqrt(trace + 1)
    q = [0.25 * s, (r21 - r12) / s, (r02 - r20) / s, (r10 - r01) / s]
  } else if (r00 > r11 && r00 > r22) {
    const s = 2 * Math.sqrt(Math.max(1e-12, 1 + r00 - r11 - r22))
    q = [(r21 - r12) / s, 0.25 * s, (r01 + r10) / s, (r02 + r20) / s]
  } else if (r11 > r22) {
    const s = 2 * Math.sqrt(Math.max(1e-12, 1 + r11 - r00 - r22))
    q = [(r02 - r20) / s, (r01 + r10) / s, 0.25 * s, (r12 + r21) / s]
  } else {
    const s = 2 * Math.sqrt(Math.max(1e-12, 1 + r22 - r00 - r11))
    q = [(r10 - r01) / s, (r02 + r20) / s, (r12 + r21) / s, 0.25 * s]
  }
  const n = Math.hypot(...q) || 1
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n]
}
