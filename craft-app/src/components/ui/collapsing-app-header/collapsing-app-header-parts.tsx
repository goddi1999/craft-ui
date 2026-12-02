import { cn } from "@/lib/utils";

/** The white Follow pill. Pressed means following. */
export function FollowButton({
  following,
  onToggle,
  label,
  hidden = false,
}: {
  following: boolean;
  onToggle: () => void;
  label: string;
  hidden?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={following}
      aria-label={`Follow ${label}`}
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      onClick={onToggle}
      className={cn(
        "h-8 shrink-0 rounded-full px-4 text-[13px] font-semibold whitespace-nowrap shadow-[0_0_0_0.5px_rgb(0_0_0/.06),0_2px_10px_-3px_rgb(0_0_0/.2)] transition-[background-color,color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
        following
          ? "bg-foreground text-background"
          : "bg-background text-foreground",
      )}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
