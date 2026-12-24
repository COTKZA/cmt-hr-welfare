import type { ComponentProps } from "react";
import {
  buttonClass,
  type ButtonSize,
  type ButtonVariant,
} from "@/utils/button-class";

interface Props extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export default function Button({
  variant,
  size,
  className = "",
  type = "button",
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant, size)} ${className}`}
      {...props}
    />
  );
}
