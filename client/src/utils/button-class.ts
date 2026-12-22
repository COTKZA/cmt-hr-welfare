export type ButtonVariant = "primary" | "secondary" | "danger";

const base =
  "inline-flex h-11 items-center justify-center gap-2 rounded-control px-4 font-medium whitespace-nowrap transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-navy text-white hover:bg-navy-dark",
  secondary: "border border-linen bg-surface text-ink hover:bg-wool",
  danger: "bg-danger text-white hover:bg-danger/90",
};

/** ใช้กับทั้ง <Button> และ <Link> ที่หน้าตาเป็นปุ่ม */
export function buttonClass(variant: ButtonVariant = "primary") {
  return `${base} ${variants[variant]}`;
}
