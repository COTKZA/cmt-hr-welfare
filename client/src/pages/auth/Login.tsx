import { Navigate, useLocation } from "react-router";
import LoginForm from "@/components/auth/LoginForm";
import { useMe } from "@/hooks/useAuth";

const Login = () => {
  const { data: user } = useMe();
  const location = useLocation();

  // login แล้วกลับไปหน้าที่ตั้งใจเปิดตอนแรก
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? "/"} replace />;
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <title>เข้าสู่ระบบ | สวัสดิการพนักงาน</title>
      <div className="w-full max-w-sm overflow-hidden rounded-card border border-linen bg-surface">
        <div className="selvedge" aria-hidden />
        <div className="space-y-6 p-8">
          <div>
            <h1>สวัสดิการพนักงาน</h1>
            <p className="text-muted">The Carpet Maker</p>
          </div>
          <LoginForm />
        </div>
      </div>
    </main>
  );
};

export default Login;
