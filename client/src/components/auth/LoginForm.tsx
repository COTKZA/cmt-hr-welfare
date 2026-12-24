import { useForm } from "react-hook-form";
import Button from "@/components/common/Button";
import ErrorMessage from "@/components/common/ErrorMessage";
import FormField from "@/components/common/FormField";
import PasswordInput from "@/components/common/PasswordInput";
import { useSignIn } from "@/hooks/useAuth";
import type { SignInInput } from "@/types/auth";

export default function LoginForm() {
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInInput>();

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((input) => signIn.mutate(input))}
    >
      <FormField label="ชื่อผู้ใช้" error={errors.username?.message}>
        <input
          className="control"
          autoComplete="username"
          autoCapitalize="none"
          placeholder="ชื่อผู้ใช้"
          autoFocus
          {...register("username", { required: "กรุณากรอกชื่อผู้ใช้" })}
        />
      </FormField>
      <FormField label="รหัสผ่าน" error={errors.password?.message}>
        <PasswordInput
          autoComplete="current-password"
          placeholder="รหัสผ่าน"
          {...register("password", { required: "กรุณากรอกรหัสผ่าน" })}
        />
      </FormField>
      <ErrorMessage error={signIn.error} />
      <Button type="submit" className="w-full" disabled={signIn.isPending}>
        {signIn.isPending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </Button>
    </form>
  );
}
