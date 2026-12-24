import { Plus } from "lucide-react";
import { useState } from "react";
import Button from "@/components/common/Button";
import ConfirmModal from "@/components/common/ConfirmModal";
import PageHeader from "@/components/common/PageHeader";
import QueryBoundary from "@/components/common/QueryBoundary";
import ResetPasswordModal from "@/components/users/ResetPasswordModal";
import UserFormModal from "@/components/users/UserFormModal";
import UserTable from "@/components/users/UserTable";
import { useMe } from "@/hooks/useAuth";
import { useDeleteUser, useUsers } from "@/hooks/useUsers";
import type { User } from "@/types/auth";

type OpenModal =
  { type: "create" } | { type: "edit" | "password" | "delete"; user: User };

const UserList = () => {
  const users = useUsers();
  const { data: me } = useMe();
  const remove = useDeleteUser();
  const [modal, setModal] = useState<OpenModal | null>(null);
  const close = () => {
    setModal(null);
    remove.reset();
  };

  return (
    <>
      <PageHeader
        description="กำหนดว่าใครเข้าใช้ระบบได้ และทำอะไรได้บ้าง"
        actions={
          <Button onClick={() => setModal({ type: "create" })}>
            <Plus size={18} aria-hidden /> เพิ่มผู้ใช้
          </Button>
        }
      />
      <QueryBoundary query={users}>
        {(data) => (
          <UserTable
            users={data}
            currentUserId={me?.id}
            onEdit={(user) => setModal({ type: "edit", user })}
            onResetPassword={(user) => setModal({ type: "password", user })}
            onDelete={(user) => setModal({ type: "delete", user })}
          />
        )}
      </QueryBoundary>
      {modal?.type === "create" && <UserFormModal onClose={close} />}
      {modal?.type === "edit" && (
        <UserFormModal user={modal.user} onClose={close} />
      )}
      {modal?.type === "password" && (
        <ResetPasswordModal user={modal.user} onClose={close} />
      )}
      {modal?.type === "delete" && (
        <ConfirmModal
          title="ลบผู้ใช้"
          confirmLabel="ลบผู้ใช้"
          pending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.mutate(modal.user.id, { onSuccess: close })}
          onClose={close}
        >
          <p>
            ลบบัญชี <strong>{modal.user.username}</strong> ({modal.user.fullName})
            และให้หลุดจากระบบทันที บัญชีที่เคยลงชื่อในเอกสารแล้วจะลบไม่ได้
          </p>
        </ConfirmModal>
      )}
    </>
  );
};

export default UserList;
