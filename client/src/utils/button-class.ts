export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "medium" | "small";

const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors duration-150 disabled:opacity-55 disabled:cursor-not-allowed";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-navy text-white hover:not-disabled:bg-navy-dark",
  secondary:
    "border border-linen-dark bg-surface text-navy hover:not-disabled:border-brass hover:not-disabled:bg-brass-tint",
  danger: "bg-danger text-white hover:not-disabled:bg-danger/90",
  ghost: "text-navy hover:not-disabled:bg-navy-tint",
};

const sizes: Record<ButtonSize, string> = {
  medium: "h-11 px-4",
  // Used in table rows. Stays 44px tall on touch screens.
  small: "h-9 px-3 text-sm pointer-coarse:h-11",
};

/** Shared by Button and links styled as buttons. */
export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "medium",
) {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}
