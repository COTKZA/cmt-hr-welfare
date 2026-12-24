import { KeyRound, LogOut, Menu } from "lucide-react";
import { NavLink } from "react-router";
import Logo from "@/components/common/Logo";
import { useCan, useMe, useSignOut } from "@/hooks/useAuth";
import { useDashboard } from "@/hooks/useDashboard";
import { type MenuItem, menuGroups } from "@/utils/menu";
import { formatNumber } from "@/utils/money";
import { roleLabels } from "@/utils/status";

interface Props {
  /** Icons with tooltips on medium screens. */
  collapsible?: boolean;
  /** Opens the labelled menu; touch screens have no tooltips to explain the icons. */
  onExpand?: () => void;
  onNavigate?: () => void;
  onChangePassword: () => void;
}

const accountButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-control px-2 text-sm text-white/85 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-white";

export default function Sidebar({
  collapsible = false,
  onExpand,
  onNavigate,
  onChangePassword,
}: Props) {
  const can = useCan();
  const { data: user } = useMe();
  const { data: dashboard } = useDashboard();
  const signOut = useSignOut();
  const hideText = collapsible ? "max-xl:sr-only" : "";

  const waitingOf = (item: MenuItem) =>
    item.pending?.reduce(
      (sum, key) => sum + (dashboard?.pending[key].total ?? 0),
      0,
    ) ?? 0;

  return (
    <div className="flex h-full flex-col bg-navy pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] text-white short:overflow-y-auto">
      <div className="flex h-18 shrink-0 items-center gap-3 px-4 tight:h-14">
        <Logo className="size-8 text-brass" />
        <p className={`leading-tight ${hideText}`}>
          <span className="block font-display text-[17px] font-semibold">
            The Carpet Maker
          </span>
          <span className="block text-sm text-white/70">สวัสดิการพนักงาน</span>
        </p>
      </div>
      <div className="selvedge shrink-0" aria-hidden />
      {onExpand && (
        <button
          type="button"
          title="แสดงเมนูพร้อมชื่อ"
          onClick={onExpand}
          className="flex h-11 shrink-0 items-center justify-center text-white/85 transition-colors duration-150 hover:bg-white/6 hover:text-white focus-visible:-outline-offset-2 focus-visible:outline-white xl:hidden"
        >
          <Menu size={20} aria-hidden />
          <span className="sr-only">แสดงเมนูพร้อมชื่อ</span>
        </button>
      )}
      <nav
        aria-label="เมนูหลัก"
        className="flex-1 [scrollbar-width:thin] [scrollbar-color:var(--color-brass)_transparent] overflow-y-auto py-2 short:flex-none short:overflow-visible tight:py-1"
      >
        {menuGroups.map((group) => {
          const items = group.items.filter(
            (item) => !item.permission || can(item.permission),
          );
          if (items.length === 0) return null;
          return (
            <div
              key={group.label ?? "main"}
              className="not-first:mt-2 not-first:border-t not-first:border-white/10 not-first:pt-2 tight:not-first:mt-1 tight:not-first:pt-1"
            >
              {group.label && (
                <p className={`px-5 pb-1 text-sm text-white/65 ${hideText}`}>
                  {group.label}
                </p>
              )}
              <ul>
                {items.map((item) => {
                  const { to, label, icon: Icon } = item;
                  const waiting = waitingOf(item);
                  return (
                    <li key={to}>
                      <NavLink
                        to={to}
                        end={to === "/"}
                        title={collapsible ? label : undefined}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `relative flex h-11 items-center gap-3 border-l-4 pr-3 pl-4 transition-colors duration-150 focus-visible:-outline-offset-2 focus-visible:outline-white xl:pointer-fine:h-10 xl:pointer-fine:tight:h-9 ${isActive ? "border-brass bg-white/12 font-medium text-white" : "border-transparent text-white/85 hover:bg-white/6 hover:text-white"}`
                        }
                      >
                        <Icon size={20} aria-hidden className="shrink-0" />
                        <span className={`flex-1 ${hideText}`}>{label}</span>
                        {waiting > 0 && (
                          <span
                            className={`min-w-6 rounded-full bg-brass px-1.5 text-center text-sm font-semibold text-navy-dark tabular-nums ${collapsible ? "max-xl:absolute max-xl:top-0.5 max-xl:right-1 max-xl:min-w-5 max-xl:px-1 max-xl:text-xs max-xl:leading-5" : ""}`}
                          >
                            {formatNumber(waiting)}
                            <span className="sr-only"> รายการรอดำเนินการ</span>
                          </span>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      {user && (
        <div
          className={`shrink-0 border-t border-white/10 bg-navy-dark px-3 pt-3 safe-bottom [--gutter:0.75rem] tight:pt-2 tight:[--gutter:0.5rem] ${collapsible ? "max-xl:px-2.5" : ""}`}
        >
          <p className={`px-2 pb-2 leading-tight ${hideText}`}>
            <span className="block truncate font-medium">{user.fullName}</span>
            <span className="block text-sm text-white/70">
              {roleLabels[user.role]}
            </span>
          </p>
          <div className={`flex gap-1 ${collapsible ? "max-xl:flex-col" : ""}`}>
            <button
              type="button"
              title="เปลี่ยนรหัสผ่าน"
              onClick={onChangePassword}
              className={accountButton}
            >
              <KeyRound size={18} aria-hidden />
              <span className={hideText}>รหัสผ่าน</span>
            </button>
            <button
              type="button"
              title="ออกจากระบบ"
              onClick={() => signOut.mutate()}
              className={accountButton}
            >
              <LogOut size={18} aria-hidden />
              <span className={hideText}>ออกจากระบบ</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
