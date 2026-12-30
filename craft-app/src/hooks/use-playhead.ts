import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";

type PlayheadOptions = {
  /** In seconds. */
  duration: number;
  /** The playhead only runs while this is true, for example while the film is on screen. */
  active: boolean;
  autoPlay: boolean;
  loop: boolean;
  /** How long the end stands before a loop starts over, in seconds. */
  hold?: number;
  speed: number;
  /** Runs on every frame: write to the scene here, not to state. */
  onFrame: (time: number) => void;
};

/** The playhead as a ref, so that a running clock never renders React again. */
export function usePlayhead({
  duration,
  active,
  autoPlay,
  loop,
  hold = 0,
  speed,
  onFrame,
}: PlayheadOptions) {
  const time = useRef(0);
  const [playing, setPlaying] = useState(autoPlay);
  const report = useEffectEvent(() =>
    onFrame(Math.min(time.current, duration)),
  );
  const running = playing && active;

  useEffect(() => {
    if (!running) return;
    const end = duration + (loop ? hold : 0);
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // a tab that was asleep goes on where it stopped
      time.current += (Math.min(now - last, 60) / 1000) * speed;
      last = now;
      const ended = time.current >= end;
      if (ended) time.current = loop ? 0 : duration;
      report();
      if (ended && !loop) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, duration, loop, hold, speed]);

  const seek = useCallback((to: number) => {
    time.current = to;
    setPlaying(false);
  }, []);

  /** Moves the playhead without stopping it, and returns where it is now. */
  const move = useCallback((change: (time: number) => number) => {
    time.current = change(time.current)
    return time.current
  }, [])

  const toggle = useCallback(() => {
    // play at the very end starts over
    if (!playing && time.current >= duration) time.current = 0;
    setPlaying(!playing);
  }, [playing, duration]);

  return { playing, seek, move, toggle };
}
