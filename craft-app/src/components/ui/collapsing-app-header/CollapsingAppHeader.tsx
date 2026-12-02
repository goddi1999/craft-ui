import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ChevronLeft } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import {
  COLLAPSE_AT,
  FADE_START,
  FROST_DISTANCE,
  MAX_BLUR,
  NAV_HEIGHT,
  POP_FROM,
  POP_OUT,
  POP_SPRING,
} from "./collapsing-app-header.constants";
import type { CollapsingAppHeaderProps } from "./collapsing-app-header.types";
import { FollowButton } from "./collapsing-app-header-parts";

/**
 * A scrolling app profile. The frosted top bar blurs whatever passes under it, so the icon
 * turns into a soft tint; the header text fades and blurs on its way under, and once it is
 * gone a compact title and Follow pop into the bar. Scrolling back plays it in reverse.
 */
export function CollapsingAppHeader({
  icon,
  title,
  subtitle,
  following: followingProp,
  defaultFollowing = false,
  onFollowingChange,
  onBack,
  safeAreaTop = 0,
  children,
  className,
  ...props
}: CollapsingAppHeaderProps) {
  const reduced = useReducedMotion() ?? false;
  const [innerFollowing, setInnerFollowing] = useState(defaultFollowing);
  const following = followingProp ?? innerFollowing;
  const [collapsed, setCollapsed] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const barHeight = safeAreaTop + NAV_HEIGHT;

  // where the header sits in the feed, kept in motion values so the scroll maths never reads a ref in render
  const headerTop = useMotionValue(0);
  const headerHeight = useMotionValue(1);
  const { scrollY } = useScroll({ container: scrollerRef });

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const measure = () => {
      headerTop.set(header.offsetTop);
      headerHeight.set(Math.max(1, header.offsetHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, [headerTop, headerHeight]);

  // 0 while the header is clear of the bar, 1 once it has slid all the way under
  const under = useTransform(() => {
    const progress =
      (scrollY.get() + barHeight - headerTop.get()) / headerHeight.get();
    return Math.min(1, Math.max(0, progress));
  });
  const textOpacity = useTransform(under, [FADE_START, COLLAPSE_AT], [1, 0]);
  const textBlur = useTransform(
    under,
    [FADE_START, COLLAPSE_AT],
    [0, reduced ? 0 : MAX_BLUR],
  );
  const textFilter = useMotionTemplate`blur(${textBlur}px)`;
  const frost = useTransform(scrollY, [0, FROST_DISTANCE], [0, 1]);

  useMotionValueEvent(under, "change", (value) =>
    setCollapsed(value >= COLLAPSE_AT),
  );

  const toggleFollow = () => {
    if (followingProp === undefined) setInnerFollowing(!following);
    onFollowingChange?.(!following);
  };

  return (
    <div
      data-slot="collapsing-app-header"
      data-collapsed={collapsed || undefined}
      className={cn(
        "relative isolate overflow-hidden bg-background text-foreground",
        className,
      )}
      {...props}
    >
      {/* the frosted bar: blurs and brightens what scrolls under it, so the red icon becomes a glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 border-b border-foreground/[0.06] bg-background/55 backdrop-blur-[28px] backdrop-saturate-[2]"
        style={{ height: barHeight, opacity: frost }}
      />

      <div
        className="absolute inset-x-0 z-20 flex items-center px-4"
        style={{ top: safeAreaTop, height: NAV_HEIGHT }}
      >
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background shadow-[0_0_0_0.5px_rgb(0_0_0/.06),0_2px_8px_-2px_rgb(0_0_0/.18)] transition-transform duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
        >
          <ChevronLeft className="size-4" strokeWidth={2.25} />
        </button>
        <AnimatePresence initial={false}>
          {collapsed ? (
            <motion.span
              key="title"
              aria-hidden
              className="pointer-events-none absolute inset-x-[96px] truncate text-center text-[15px] font-semibold tracking-[-0.01em]"
              initial={{ opacity: 0, transform: reduced ? "none" : POP_FROM }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0, transition: POP_OUT }}
              transition={reduced ? { duration: 0.15 } : POP_SPRING}
            >
              {title}
            </motion.span>
          ) : null}
          {collapsed ? (
            <motion.div
              key="follow"
              className="relative ml-auto"
              initial={{ opacity: 0, transform: reduced ? "none" : POP_FROM }}
              animate={{ opacity: 1, transform: "translateY(0px)" }}
              exit={{ opacity: 0, transition: POP_OUT }}
              transition={
                reduced ? { duration: 0.15 } : { ...POP_SPRING, delay: 0.02 }
              }
            >
              <FollowButton
                following={following}
                onToggle={toggleFollow}
                label={title}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div
        ref={scrollerRef}
        tabIndex={0}
        aria-label={`${title} feed`}
        className="h-full overflow-y-auto overscroll-contain outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-scrollbar]:hidden"
        style={{ paddingTop: barHeight }}
      >
        <div ref={headerRef} className="flex items-center gap-3 px-4 pt-5 pb-4">
          <div className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/.05),0_4px_14px_-4px_rgb(0_0_0/.22)]">
            {icon}
          </div>
          <motion.div
            className="min-w-0 flex-1"
            style={{ opacity: textOpacity, filter: textFilter }}
          >
            <h2 className="m-0 truncate text-[17px] leading-tight font-semibold tracking-[-0.02em]">
              {title}
            </h2>
            {subtitle ? (
              <p className="m-0 mt-0.5 line-clamp-2 text-[12px] leading-snug text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </motion.div>
          <motion.div style={{ opacity: textOpacity, filter: textFilter }}>
            <FollowButton
              following={following}
              onToggle={toggleFollow}
              label={title}
              // tucked under the bar it should not take focus; the compact one does
              hidden={collapsed}
            />
          </motion.div>
        </div>
        {children}
      </div>
    </div>
  );
}
