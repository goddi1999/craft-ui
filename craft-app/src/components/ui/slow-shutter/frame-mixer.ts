/** Pictures are never larger than this; blurred ones do not need more. */
const MAX_WIDTH = 1280;

export type MixSettings = {
  forward: number;
  backward: number;
  fps: number;
  compare: number;
};

const createLayer = () => {
  const canvas = document.createElement("canvas");
  return { canvas, ctx: canvas.getContext("2d", { alpha: false }) };
};

/**
 * Keeps the last frames of a video and paints their average, as a camera does whose shutter stays
 * open. The mix needs frames from the future, so the picture runs `forward` frames behind the video.
 */
export function createFrameMixer(target: HTMLCanvasElement) {
  const ctx = target.getContext("2d", { alpha: false });
  const mix = createLayer();
  let frames: ReturnType<typeof createLayer>[] = [];
  let filled = 0;
  let newest = -1;
  let lastTime = 0;
  let shown = -1;

  /** `age` 0 is the newest frame. */
  const frame = (age: number) => {
    const back = Math.min(age, filled - 1);
    return frames[(newest - back + frames.length) % frames.length].canvas;
  };

  const fit = (video: HTMLVideoElement, count: number) => {
    const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
    const width = Math.round(video.videoWidth * scale);
    const height = Math.round(video.videoHeight * scale);
    if (
      frames.length === count &&
      target.width === width &&
      target.height === height
    )
      return;
    frames = Array.from({ length: count }, createLayer);
    for (const { canvas } of [...frames, mix, { canvas: target }]) {
      canvas.width = width;
      canvas.height = height;
    }
    filled = 0;
    newest = -1;
    shown = -1;
  };

  const paint = ({ forward, compare }: MixSettings) => {
    if (!ctx || filled === 0) return;
    ctx.drawImage(mix.canvas, 0, 0);
    const edge = Math.round(target.width * compare);
    if (edge <= 0) return;
    ctx.drawImage(
      frame(forward),
      0,
      0,
      edge,
      target.height,
      0,
      0,
      edge,
      target.height,
    );
    if (edge >= target.width) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(edge - 1, 0, 2, target.height);
  };

  return {
    /** Takes the frame the video shows now. */
    add(video: HTMLVideoElement, settings: MixSettings) {
      if (!video.videoWidth || !mix.ctx) return;
      fit(video, settings.forward + settings.backward + 1);
      const time = video.currentTime;
      // after a jump back, the end of the clip must not shine through its start
      if (time < lastTime) {
        filled = 0;
        shown = -1;
      }
      lastTime = time;
      newest = (newest + 1) % frames.length;
      filled = Math.min(filled + 1, frames.length);
      frames[newest].ctx?.drawImage(video, 0, 0, target.width, target.height);

      // counting steps of the clip keeps the rate even when no frame falls exactly on one
      const step = settings.fps > 0 ? Math.floor(time * settings.fps + 0.05) : time
      if (step !== shown) {
        shown = step
        for (let age = 0; age < filled; age += 1) {
          // 1, 1/2, 1/3 …: every frame ends up with the same weight
          mix.ctx.globalAlpha = 1 / (age + 1);
          mix.ctx.drawImage(frame(age), 0, 0);
        }
      }
      paint(settings);
    },
    paint,
  };
}
