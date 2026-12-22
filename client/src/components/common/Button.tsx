import type { ComponentProps } from "react";
import { buttonClass, type ButtonVariant } from "@/utils/button-class";

interface Props extends ComponentProps<"button"> {
  variant?: ButtonVariant;
}

export default function Button({
  variant,
  className = "",
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    />
  );
}
