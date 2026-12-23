import { KeyRound, Pencil, Trash2 } from "lucide-react";
import DataTable from "@/components/common/DataTable";
import IconButton from "@/components/common/IconButton";
import { roleLabels } from "@/utils/status";
import type { User } from "@/types/auth";

interface Props {
  users: User[];
  currentUserId?: number;
  onEdit: (user: User) => void;
  onResetPassword: (user: User) => void;
  onDelete: (user: User) => void;
}

export default function UserTable({
  users,
  currentUserId,
  onEdit,
  onResetPassword,
  onDelete,
}: Props) {
  return (
    <DataTable
      caption="ผู้ใช้งาน"
      rows={users}
      rowKey={(user) => user.id}
      columns={[
        { header: "ชื่อผู้ใช้", cell: (user) => user.username },
        {
          header: "ชื่อ-สกุล",
          role: "title",
          cell: (user) => <span className="font-medium">{user.fullName}</span>,
        },
        { header: "สิทธิ์", cell: (user) => roleLabels[user.role] },
        {
          header: "จัดการ",
          role: "actions",
          align: "right",
          cell: (user) => (
            <>
              <IconButton
                icon={Pencil}
                label={`แก้ไข ${user.username}`}
                onClick={() => onEdit(user)}
              />
              <IconButton
                icon={KeyRound}
                label={`ตั้งรหัสผ่านใหม่ให้ ${user.username}`}
                onClick={() => onResetPassword(user)}
              />
              {user.id !== currentUserId && (
                <IconButton
                  icon={Trash2}
                  tone="danger"
                  label={`ลบ ${user.username}`}
                  onClick={() => onDelete(user)}
                />
              )}
            </>
          ),
        },
      ]}
    />
  );
}
