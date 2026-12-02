import type { ComponentProps, ReactNode } from "react";

/**
 * A phone profile screen for an app: icon, name, tagline and Follow over a feed. As you scroll,
 * the header blurs and fades under a frosted top bar (the icon bleeds through it as a soft
 * tint) and a compact bar with the name and Follow pops in. Built from an iOS screen recording.
 */
export type CollapsingAppHeaderProps = Omit<ComponentProps<"div">, "title"> & {
  /** The app icon, drawn inside a white rounded tile. Its colour is what tints the bar. */
  icon: ReactNode;
  /** App name, in the header and the compact bar. */
  title: string;
  /** A line or two under the name. */
  subtitle?: string;
  /** Followed or not, when controlled. */
  following?: boolean;
  /** Followed at first, when uncontrolled. @default false */
  defaultFollowing?: boolean;
  /** Called when either Follow button is pressed. */
  onFollowingChange?: (following: boolean) => void;
  /** Called from the back button. */
  onBack?: () => void;
  /** Space the system status bar takes at the top; the frosted bar reaches up under it. @default 0 */
  safeAreaTop?: number;
  /** The feed below the header. */
  children?: ReactNode;
};
