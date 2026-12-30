import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import {
  FLASH_MS,
  REACH,
  ROLL_MS,
  ROW,
  ROW_OPACITY,
} from "./shot-list.constants";
import type { Shot } from "./shot-list.types";

type ShotWheelProps = {
  shots: readonly Shot[];
  current: number;
  reduced: boolean;
  onSelect: (index: number) => void;
};

/** The list rolls past a bar that stands still. The bar flashes white when the shot changes. */
export function ShotWheel({
  shots,
  current,
  reduced,
  onSelect,
}: ShotWheelProps) {
  const flash = useRef<HTMLSpanElement>(null);
  const shown = useRef(current);

  useEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    if (reduced) return;
    flash.current?.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }],
      FLASH_MS,
    );
  }, [current, reduced]);

  return (
    <div
      className="relative overflow-clip"
      style={{ height: `${ROW * (REACH * 2 + 1)}rem` }}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 rounded-md bg-(--shot-accent)"
        style={{ top: `${ROW * REACH}rem`, height: `${ROW}rem` }}
      />
      <ol
        className="relative transition-transform ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        style={{
          transform: `translateY(${(REACH - current) * ROW}rem)`,
          transitionDuration: `${ROLL_MS}ms`,
        }}
      >
        {shots.map((shot, index) => {
          const distance = Math.abs(index - current);
          const active = distance === 0;
          return (
            <li
              key={shot.id}
              style={{
                height: `${ROW}rem`,
                opacity: ROW_OPACITY[distance] ?? 0,
              }}
            >
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={active ? "step" : undefined}
                tabIndex={distance > REACH ? -1 : undefined}
                className={cn(
                  "flex size-full items-center gap-2 rounded-md px-2 text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset",
                  active
                    ? "text-neutral-950"
                    : "text-neutral-200 hover:text-white",
                )}
              >
                <span className="w-4 shrink-0 text-[0.625rem] tabular-nums opacity-80">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{shot.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <span
        ref={flash}
        aria-hidden
        className="pointer-events-none absolute inset-x-0 rounded-md bg-white opacity-0"
        style={{ top: `${ROW * REACH}rem`, height: `${ROW}rem` }}
      />
    </div>
  );
}
