import { useForm } from "react-hook-form";
import FormField from "@/components/common/FormField";
import FormModal from "@/components/common/FormModal";
import PasswordInput from "@/components/common/PasswordInput";
import Select from "@/components/common/Select";
import { useSaveUser } from "@/hooks/useUsers";
import { passwordRule, required } from "@/utils/form";
import { roleLabels } from "@/utils/status";
import type { User, UserInput } from "@/types/auth";

const roleOptions = Object.entries(roleLabels).map(([value, label]) => ({
  value,
  label,
}));

interface Props {
  user?: User;
  onClose: () => void;
}

export default function UserFormModal({ user, onClose }: Props) {
  const save = useSaveUser(user?.id);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UserInput & { password: string }>({
    defaultValues: {
      username: user?.username ?? "",
      fullName: user?.fullName ?? "",
      role: user?.role ?? "hr",
      password: "",
    },
  });

  return (
    <FormModal
      title={user ? "แก้ไขผู้ใช้" : "เพิ่มผู้ใช้"}
      dirty={isDirty}
      pending={save.isPending}
      error={save.error}
      onClose={onClose}
      onSubmit={handleSubmit((input) =>
        save.mutate(input, { onSuccess: onClose }),
      )}
    >
      <FormField
        label="ชื่อผู้ใช้"
        error={errors.username?.message}
        hint="ตัวอักษรอังกฤษ ตัวเลข . _ - อย่างน้อย 3 ตัว"
        required
      >
        <input
          className="control"
          autoComplete="off"
          placeholder="เช่น somchai.j"
          autoCapitalize="none"
          {...register("username", {
            required: "กรุณากรอกชื่อผู้ใช้",
            pattern: {
              value: /^[A-Za-z0-9._-]{3,50}$/,
              message: "ใช้ตัวอักษรอังกฤษ ตัวเลข . _ - ยาว 3 ถึง 50 ตัว",
            },
          })}
        />
      </FormField>
      <FormField
        label="ชื่อ-สกุล"
        error={errors.fullName?.message}
        hint="แสดงเป็นผู้ลงชื่อในเอกสาร"
        required
      >
        <input
          className="control"
          maxLength={200}
          {...register("fullName", required("ชื่อ-สกุล"))}
        />
      </FormField>
      <FormField label="สิทธิ์" required>
        <Select options={roleOptions} {...register("role")} />
      </FormField>
      {!user && (
        <FormField
          label="รหัสผ่านเริ่มต้น"
          error={errors.password?.message}
          hint="อย่างน้อย 8 ตัวอักษร ผู้ใช้เปลี่ยนเองได้หลัง login"
          required
        >
          <PasswordInput
            autoComplete="new-password"
            {...register("password", passwordRule)}
          />
        </FormField>
      )}
    </FormModal>
  );
}
