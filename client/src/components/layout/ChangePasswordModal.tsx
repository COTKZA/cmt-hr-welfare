import { useForm } from "react-hook-form";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import { useChangePassword } from "@/hooks/useAuth";
import { passwordRule } from "@/utils/form";

interface FormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ChangePasswordModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const change = useChangePassword();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>();

  return (
    <FormModal
      title="เปลี่ยนรหัสผ่าน"
      size="small"
      dirty={isDirty}
      pending={change.isPending}
      error={change.error}
      onClose={onClose}
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        change.mutate({ currentPassword, newPassword }, { onSuccess: onClose }),
      )}
    >
      <FormField
        label="รหัสผ่านปัจจุบัน"
        error={errors.currentPassword?.message}
        required
      >
        <input
          type="password"
          autoComplete="current-password"
          className="control"
          {...register("currentPassword", {
            required: "กรุณากรอกรหัสผ่านปัจจุบัน",
          })}
        />
      </FormField>
      <FormField
        label="รหัสผ่านใหม่"
        error={errors.newPassword?.message}
        hint="อย่างน้อย 8 ตัวอักษร"
        required
      >
        <input
          type="password"
          autoComplete="new-password"
          className="control"
          {...register("newPassword", passwordRule)}
        />
      </FormField>
      <FormField
        label="ยืนยันรหัสผ่านใหม่"
        error={errors.confirmPassword?.message}
        required
      >
        <input
          type="password"
          autoComplete="new-password"
          className="control"
          {...register("confirmPassword", {
            validate: (value, form) =>
              value === form.newPassword || "รหัสผ่านไม่ตรงกัน",
          })}
        />
      </FormField>
      <p className="text-sm text-muted">
        เครื่องอื่นที่ login บัญชีนี้ค้างไว้จะต้อง login ใหม่
      </p>
    </FormModal>
  );
}
