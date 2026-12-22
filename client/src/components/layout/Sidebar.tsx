import { NavLink } from "react-router";
import { useCan } from "@/hooks/useAuth";
import { menuGroups } from "@/utils/menu";

interface Props {
  /** จอกลางแสดงเฉพาะไอคอนพร้อม tooltip */
  collapsible?: boolean;
  onNavigate?: () => void;
}

export default function Sidebar({ collapsible = false, onNavigate }: Props) {
  const can = useCan();
  const hideText = collapsible ? "max-lg:sr-only" : "";

  return (
    <nav aria-label="เมนูหลัก" className="h-full overflow-y-auto bg-navy pb-6">
      <p className="flex h-16 items-center px-5 font-display text-lg text-white">
        <span className={hideText}>The Carpet Maker</span>
      </p>
      {menuGroups.map((group) => {
        const items = group.items.filter(
          (item) => !item.permission || can(item.permission),
        );
        if (items.length === 0) return null;
        return (
          <div key={group.label ?? "main"} className="mt-2">
            {group.label && (
              <p className={`px-5 pt-3 pb-1 text-sm text-white/70 ${hideText}`}>
                {group.label}
              </p>
            )}
            <ul>
              {items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={to === "/"}
                    title={collapsible ? label : undefined}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex h-11 items-center gap-3 border-l-4 px-4 text-white transition-colors duration-150 focus-visible:outline-white ${isActive ? "border-brass bg-navy-dark font-medium" : "border-transparent hover:bg-navy-dark"}`
                    }
                  >
                    <Icon size={20} aria-hidden className="shrink-0" />
                    <span className={hideText}>{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
