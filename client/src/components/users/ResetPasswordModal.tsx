import { useForm } from "react-hook-form";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import PasswordInput from "@/components/common/PasswordInput";
import { useResetPassword } from "@/hooks/useUsers";
import { passwordRule } from "@/utils/form";
import type { User } from "@/types/auth";

interface Props {
  user: User;
  onClose: () => void;
}

export default function ResetPasswordModal({ user, onClose }: Props) {
  const reset = useResetPassword(user.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<{ password: string }>();

  return (
    <FormModal
      title={`ตั้งรหัสผ่านใหม่ให้ ${user.username}`}
      submitLabel="ตั้งรหัสผ่านใหม่"
      size="small"
      dirty={isDirty}
      pending={reset.isPending}
      error={reset.error}
      onClose={onClose}
      onSubmit={handleSubmit(({ password }) =>
        reset.mutate(password, { onSuccess: onClose }),
      )}
    >
      <p>{user.fullName} จะหลุดจากระบบทุกเครื่องทันที และต้องใช้รหัสผ่านใหม่</p>
      <FormField
        label="รหัสผ่านใหม่"
        error={errors.password?.message}
        hint="อย่างน้อย 8 ตัวอักษร"
        required
      >
        <PasswordInput
          autoComplete="new-password"
          {...register("password", passwordRule)}
        />
      </FormField>
    </FormModal>
  );
}
