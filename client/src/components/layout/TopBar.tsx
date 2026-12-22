import { KeyRound, LogOut, Menu } from "lucide-react";
import { useState } from "react";
import { useMatches } from "react-router";
import IconButton from "@/components/common/IconButton";
import { useMe, useSignOut } from "@/hooks/useAuth";
import { roleLabels } from "@/utils/status";
import ChangePasswordModal from "./ChangePasswordModal";

export default function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { data: user } = useMe();
  const signOut = useSignOut();
  const [changingPassword, setChangingPassword] = useState(false);
  const handle = useMatches().at(-1)?.handle as { title?: string } | undefined;
  const title = handle?.title ?? "";

  return (
    <header>
      <title>{`${title} | สวัสดิการพนักงาน`}</title>
      <div className="flex min-h-16 items-center gap-2 bg-surface px-4 py-2 md:px-6">
        <span className="md:hidden">
          <IconButton icon={Menu} label="เปิดเมนู" onClick={onOpenMenu} />
        </span>
        <h1 className="mr-auto max-md:text-[22px]">{title}</h1>
        {user && (
          <>
            <p className="text-right leading-tight max-sm:sr-only">
              {user.fullName}
              <span className="block text-sm text-muted">
                {roleLabels[user.role]}
              </span>
            </p>
            <IconButton
              icon={KeyRound}
              label="เปลี่ยนรหัสผ่าน"
              onClick={() => setChangingPassword(true)}
            />
            <IconButton
              icon={LogOut}
              label="ออกจากระบบ"
              onClick={() => signOut.mutate()}
            />
          </>
        )}
      </div>
      <div className="selvedge" aria-hidden />
      {changingPassword && (
        <ChangePasswordModal onClose={() => setChangingPassword(false)} />
      )}
    </header>
  );
}
