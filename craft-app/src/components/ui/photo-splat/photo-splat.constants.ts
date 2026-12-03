/**
 * Exported SHARP predictor (`.onnx` plus its `.onnx.data` sidecar, ~2.4 GB together).
 * Export it with ml-sharp-web's `scripts/export_sharp_onnx.py` into `public/models/`,
 * or point `VITE_SHARP_MODEL_URL` at a host that serves both files with CORS.
 */
export const SHARP_MODEL_URL: string =
  import.meta.env.VITE_SHARP_MODEL_URL ?? '/models/sharp_web_predictor.onnx'

/** SHARP sees every photo as a square of this many pixels. */
export const SHARP_RESOLUTION = 1536

/** Photos without EXIF are treated as shot on a 30 mm (35 mm equivalent) lens. */
export const SHARP_FOCAL_MM = 30
export const FILM_DIAGONAL_MM = Math.hypot(36, 24)

/** Gaussians fainter than this are dropped before the scene is built. */
export const SHARP_MIN_OPACITY = 0.02

/** ONNX Runtime loads its WASM from the CDN copy that matches the installed version. */
export const ORT_WASM_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@'

/**
 * How far the camera may orbit away from where the photo was taken, in radians.
 * A single photo has nothing behind it, so the scene falls apart past this.
 */
export const ORBIT_LIMITS = { azimuth: 0.4, polar: 0.24, nearZoom: 0.45, farZoom: 1.4 }

/** The intro drift that shows the scene is 3D before anyone touches it. */
export const SWAY = { azimuth: 0.12, polar: 0.045, periodMs: 8000 }

/** Camera field of view in degrees; close to the 30 mm lens SHARP assumes. */
export const CAMERA_FOV = 50
