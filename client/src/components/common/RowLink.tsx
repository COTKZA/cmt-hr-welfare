import type { ReactNode } from "react";
import { Link } from "react-router";

type Props = { children: ReactNode } & (
  | { to: string; onClick?: undefined }
  /** เปิด popup แทนการเปลี่ยนหน้า */
  | { to?: undefined; onClick: () => void }
);

// ::after คลุมทั้งแถว กดตรงไหนของแถวก็เปิดได้
const className =
  "text-left font-medium text-navy underline-offset-4 after:absolute after:inset-0 hover:underline";

/** ลิงก์หลักของแถวใน DataTable */
export default function RowLink({ to, onClick, children }: Props) {
  if (to !== undefined) {
    return (
      <Link to={to} data-row-link className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" data-row-link onClick={onClick} className={className}>
      {children}
    </button>
  );
}
