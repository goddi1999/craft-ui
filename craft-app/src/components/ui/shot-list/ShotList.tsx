import { AudioLines, Pause, Play } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import {
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { usePlayhead } from "@/hooks";
import { PALETTE } from "@/lib/colors";
import { cn } from "@/lib/utils";

import { LOOP_HOLD, PER_SECOND } from "./shot-list.constants";
import type { ShotListProps } from "./shot-list.types";
import { clockText, shotAt, shotTimes } from "./shot-list.utils";
import { ShotStrip } from "./ShotStrip";
import { ShotWheel } from "./ShotWheel";

/**
 * Shows how an edit is cut, shot by shot: the picture, a numbered list that rolls past a bar, a
 * sentence about the shot and a timeline that runs under a playhead. Picture, list and sentence
 * change on the same frame, as a cut does. A click on a shot goes there.
 */
export function ShotList({
  title,
  subtitle,
  shots,
  accent = "sky",
  color = "leaf",
  autoPlay = true,
  loop = true,
  speed = 1,
  onShotChange,
  className,
  style,
  ...props
}: ShotListProps) {
  const root = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion() === true;
  const inView = useInView(root, { amount: 0.4 });
  const { starts, total } = shotTimes(shots);
  const shot = shots[current] ?? shots[0];

  const show = (time: number) => {
    if (strip.current)
      strip.current.style.transform = `translate3d(${-time * PER_SECOND}px, 0, 0)`;
    if (readout.current) readout.current.textContent = clockText(time);
    const next = shotAt(starts, Math.min(time, total - 0.01));
    if (slider.current) {
      slider.current.value = String(time);
      slider.current.setAttribute(
        "aria-valuetext",
        `Shot ${next + 1}, ${shots[next]?.title}`,
      );
    }
    if (next === current) return;
    setCurrent(next);
    onShotChange?.(next);
  };

  const clock = usePlayhead({
    duration: total,
    active: inView,
    autoPlay: autoPlay && !reduced,
    loop,
    hold: LOOP_HOLD,
    speed,
    onFrame: show,
  });
  const goTo = (time: number) => {
    clock.seek(time);
    show(time);
  };

  if (!shot) return null;

  return (
    <section
      ref={root}
      aria-label={title}
      data-slot="shot-list"
      data-playing={clock.playing}
      className={cn(
        "flex w-full flex-col gap-4 rounded-2xl bg-neutral-950 p-4 text-neutral-100 sm:p-5",
        className,
      )}
      style={
        {
          "--shot-accent": PALETTE[accent],
          "--shot-color": PALETTE[color],
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <header>
        <h2 className="text-xl font-semibold tracking-tight text-balance">
          {title}
        </h2>
        {subtitle && <p className="text-sm text-neutral-400">{subtitle}</p>}
      </header>

      <div className="relative aspect-video overflow-hidden rounded-lg bg-neutral-900">
        {/* all pictures are there from the start, so that a cut never waits for one */}
        {shots.map(({ id, src }, index) =>
          src ? (
            <img
              key={id}
              src={src}
              alt=""
              draggable={false}
              className={cn(
                "absolute inset-0 size-full object-cover",
                index !== current && "invisible",
              )}
            />
          ) : null,
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ShotWheel
          shots={shots}
          current={current}
          reduced={reduced}
          onSelect={(index) => goTo(starts[index])}
        />
        <div className="min-h-22">
          <p className="text-lg leading-snug font-semibold text-pretty">
            {shot.note}
          </p>
          {shot.sound && (
            <p className="mt-2 flex items-center gap-2 text-sm text-(--shot-accent)">
              <AudioLines aria-hidden className="size-4 shrink-0" />
              {shot.sound}
            </p>
          )}
        </div>
      </div>

      <ShotStrip ref={strip} shots={shots} />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={clock.toggle}
          aria-label={clock.playing ? "Pause" : "Play"}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 transition-[background-color,scale] duration-150 ease-out outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-(--shot-accent) active:scale-[0.96] motion-reduce:transition-none"
        >
          {clock.playing ? (
            <Pause aria-hidden className="size-4 fill-current" />
          ) : (
            <Play aria-hidden className="size-4 translate-x-px fill-current" />
          )}
        </button>
        <input
          ref={slider}
          type="range"
          aria-label="Playhead"
          min={0}
          max={total}
          step={0.04}
          defaultValue={0}
          onChange={(event) => goTo(Number(event.target.value))}
          className="h-10 min-w-0 flex-1 cursor-pointer rounded accent-(--shot-accent) outline-none focus-visible:ring-2 focus-visible:ring-(--shot-accent)"
        />
        <span
          ref={readout}
          aria-hidden
          className="w-10 text-right text-xs text-neutral-400 tabular-nums"
        >
          0:00
        </span>
      </div>
    </section>
  );
}
