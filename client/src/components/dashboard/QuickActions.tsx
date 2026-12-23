import { FileText, Flower2, Gift, HeartPulse, UserPlus } from "lucide-react";
import { Link } from "react-router";

const actions = [
  { to: "/sick-visits?new=1", label: "เพิ่มการเยี่ยมไข้", icon: HeartPulse },
  { to: "/funeral-claims/new", label: "แจ้งฌาปนกิจ", icon: Flower2 },
  { to: "/new-hire-issues/new", label: "เบิกของพนักงานใหม่", icon: Gift },
  { to: "/memos/new", label: "สร้าง Memo", icon: FileText },
  { to: "/employees?new=1", label: "เพิ่มพนักงาน", icon: UserPlus },
];

/** ทางลัดไปงานที่เริ่มทำบ่อย */
export default function QuickActions() {
  return (
    <nav aria-label="เริ่มงานใหม่">
      <ul className="flex flex-wrap gap-3">
        {actions.map(({ to, label, icon: Icon }) => (
          <li
            key={to}
            // แถวสุดท้ายยืดเต็มเสมอ ไม่เหลือช่องว่าง
            className="grow basis-[calc(50%-0.75rem)] sm:basis-[30%] xl:basis-0"
          >
            <Link
              to={to}
              className="flex h-full min-h-14 items-center gap-3 rounded-card border border-linen bg-surface px-4 py-3 leading-snug font-medium text-navy transition-colors duration-150 hover:border-brass hover:bg-brass-tint max-sm:gap-2 max-sm:px-3"
            >
              <Icon
                size={20}
                aria-hidden
                className="shrink-0 text-brass-dark"
              />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
