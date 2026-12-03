// Use on a native button, Link or a: the cursor, press and focus styles in index.css
// are tied to those tags, not to a class.
import clsx from "clsx";

const TONES = {
  primary:
    "border-ds-accent bg-ds-accent text-ds-on-accent hover:border-ds-accent-bright hover:bg-ds-accent-bright",
  navy: "border-ds-text bg-ds-text text-ds-bg hover:opacity-90",
  secondary: "border-ds-text bg-ds-bg-elevated text-ds-text hover:bg-ds-surface-2",
  outline: "border-ds-text bg-transparent text-ds-text hover:bg-ds-bg-elevated",
  gold: "border-ds-gold bg-ds-gold text-ds-on-gold hover:brightness-95",
  // For buttons on the red panel: the palette doesn't allow navy on red.
  inverse:
    "border-ds-on-gold bg-transparent text-ds-on-gold hover:bg-ds-on-gold hover:text-ds-gold",
  danger:
    "border-ds-accent bg-ds-accent-soft text-ds-accent-bright hover:bg-ds-accent hover:text-ds-on-accent",
  dashed:
    "border-dashed border-ds-text bg-transparent text-ds-text hover:bg-ds-bg-elevated hover:border-ds-accent",
  ghost: "border-transparent bg-transparent text-ds-text hover:bg-ds-surface-2",
};

// No heights here: min-h-control keeps every size at the 44px touch minimum.
const SIZES = {
  sm: "gap-2 px-4 py-2 text-[12px]",
  md: "gap-2.5 px-6 py-3 text-[14px]",
  lg: "gap-3 px-8 py-4 text-[15px]",
};

export const actionClass = ({ tone = "primary", size = "md", block = false, className } = {}) =>
  clsx(
    "min-h-control select-none items-center justify-center rounded-ds-sm border-rule font-bold uppercase tracking-[0.06em] leading-none",
    "disabled:cursor-not-allowed disabled:opacity-60",
    TONES[tone],
    SIZES[size],
    block ? "flex w-full" : "inline-flex",
    className,
  );
