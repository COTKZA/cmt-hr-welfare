import { Navigate, useLocation } from "react-router";
import BrandPanel from "@/components/auth/BrandPanel";
import LoginForm from "@/components/auth/LoginForm";
import { useMe } from "@/hooks/useAuth";

const Login = () => {
  const { data: user } = useMe();
  const location = useLocation();

  // Return to the page originally requested.
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? "/"} replace />;
  }

  return (
    <main className="grid min-h-dvh bg-surface max-lg:grid-rows-[auto_1fr] lg:grid-cols-[1.1fr_1fr]">
      <title>เข้าสู่ระบบ | สวัสดิการพนักงาน</title>
      <BrandPanel />
      <div className="flex justify-center px-6 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:items-center short:py-6">
        <div className="w-full max-w-sm space-y-8">
          <div>
            <h1 className="text-[30px]">สวัสดิการพนักงาน</h1>
            <p className="mt-1 text-muted">เข้าสู่ระบบด้วยบัญชีที่ผู้ดูแลระบบออกให้</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  );
};

export default Login;
