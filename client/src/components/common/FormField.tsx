import type { ReactNode } from "react";

interface Props {
  label: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/** ชื่อช่องอยู่เหนือช่อง ข้อความผิดพลาดอยู่ใต้ช่อง */
export default function FormField({
  label,
  error,
  hint,
  required,
  className = "",
  children,
}: Props) {
  return (
    <label
      className={`block ${className}`}
      data-invalid={error ? "" : undefined}
    >
      <span className="mb-1 block font-medium">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {children}
      {error ? (
        <span
          role="alert"
          className="mt-1 block text-sm font-medium text-danger"
        >
          {error}
        </span>
      ) : (
        hint && <span className="mt-1 block text-sm text-muted">{hint}</span>
      )}
    </label>
  );
}
