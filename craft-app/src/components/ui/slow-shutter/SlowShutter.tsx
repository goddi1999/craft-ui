import { Pause, Play } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import { createFrameMixer } from "./frame-mixer";
import type { SlowShutterProps } from "./slow-shutter.types";

/**
 * Plays a video as if the shutter had stayed open: each picture is the average of a few frames, and
 * only a few pictures are shown per second. Movement turns into streaks, still parts stay sharp.
 */
export function SlowShutter({
  src,
  alt,
  forward = 4,
  backward = 3,
  fps = 8,
  compare = 0,
  autoPlay = true,
  className,
  ...props
}: SlowShutterProps) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mixer = useRef<ReturnType<typeof createFrameMixer>>(null);
  const reduced = useReducedMotion() === true;
  const inView = useInView(root, { amount: 0.3 });
  const [choice, setChoice] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  // the button wins over autoPlay
  const playing = choice ?? (autoPlay && !reduced);

  const settings = { forward, backward, fps, compare };
  const add = useEffectEvent(() => {
    if (video.current) mixer.current?.add(video.current, settings);
  });
  const repaint = useEffectEvent(() => mixer.current?.paint(settings));

  useEffect(() => {
    const clip = video.current;
    if (!clip || !canvas.current) return;
    mixer.current = createFrameMixer(canvas.current);
    let request = 0;
    const next = () => {
      add();
      setReady(true);
      request = clip.requestVideoFrameCallback(next);
    };
    request = clip.requestVideoFrameCallback(next);
    return () => {
      clip.cancelVideoFrameCallback(request);
      mixer.current = null;
    };
  }, [src]);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    // a browser may refuse to play; then the button shows play again
    if (playing && inView)
      clip.play().catch((error: DOMException) => {
        if (error.name === "NotAllowedError") setChoice(false);
      });
    else clip.pause();
  }, [playing, inView, src]);

  useEffect(() => repaint(), [compare]);

  return (
    <div
      ref={root}
      data-slot="slow-shutter"
      data-ready={ready || failed}
      data-playing={playing}
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral-900",
        className,
      )}
      {...props}
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={alt}
        className={cn(
          "absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-200 ease-out",
          ready && "opacity-100",
        )}
      />
      {/* only a source of frames: it stays in the page, because browsers stop videos they cannot see */}
      <video
        ref={video}
        src={src}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
        onError={() => setFailed(true)}
        className="pointer-events-none absolute top-0 left-0 size-px opacity-0"
      />
      {failed ? (
        <p className="absolute inset-0 grid place-items-center p-6 text-sm text-neutral-300">
          The video could not be loaded.
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setChoice(!playing)}
          aria-label={playing ? "Pause" : "Play"}
          className="absolute bottom-3 left-3 grid size-10 place-items-center rounded-full bg-black/60 text-white transition-[background-color,scale] duration-150 ease-out outline-none hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white active:scale-[0.96] motion-reduce:transition-none"
        >
          {playing ? (
            <Pause aria-hidden className="size-4 fill-current" />
          ) : (
            <Play aria-hidden className="size-4 translate-x-px fill-current" />
          )}
        </button>
      )}
    </div>
  );
}
