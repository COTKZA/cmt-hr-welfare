import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { usePageTitle } from "@/hooks/usePageTitle";
import ChangePasswordModal from "./ChangePasswordModal";
import Sidebar from "./Sidebar";
import Toaster from "./Toaster";

export default function AppLayout() {
  const title = usePageTitle();
  const drawer = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawer.current?.close();
  const [changingPassword, setChangingPassword] = useState(false);

  // Close the drawer when the screen is rotated or resized to the desktop layout.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 80rem)");
    const close = () => drawer.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <div className="flex min-h-dvh drawer:flex-col">
      <title>{`${title} | สวัสดิการพนักงาน`}</title>
      <a
        href="#content"
        className="sr-only z-50 rounded-control bg-surface px-4 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        ข้ามไปเนื้อหา
      </a>
      <header className="sticky top-0 z-20 short:static rail:hidden">
        <div className="flex min-h-14 items-center gap-2 bg-navy pt-[env(safe-area-inset-top)] safe-x text-white [--gutter:0.5rem] short:min-h-12">
          <button
            type="button"
            onClick={() => drawer.current?.showModal()}
            className="inline-flex h-11 items-center gap-2 rounded-control px-3 focus-visible:-outline-offset-2 focus-visible:outline-white"
          >
            <Menu size={20} aria-hidden /> เมนู
          </button>
          <span className="ml-auto pr-2 font-display">The Carpet Maker</span>
        </div>
        <div className="selvedge" aria-hidden />
      </header>
      <div className="sticky top-0 h-dvh w-16 shrink-0 xl:w-64 drawer:hidden">
        <Sidebar
          collapsible
          onExpand={() => drawer.current?.showModal()}
          onChangePassword={() => setChangingPassword(true)}
        />
      </div>
      <dialog
        ref={drawer}
        aria-label="เมนู"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw]"
      >
        <Sidebar
          onNavigate={closeDrawer}
          onChangePassword={() => {
            closeDrawer();
            setChangingPassword(true);
          }}
        />
      </dialog>
      <main
        id="content"
        className="mx-auto w-full max-w-[1360px] min-w-0 flex-1 space-y-6 py-4 safe-x md:py-6 md:[--gutter:1.5rem] xl:py-8 xl:[--gutter:2rem] 3xl:max-w-[1600px]"
      >
        <Outlet />
      </main>
      {changingPassword && (
        <ChangePasswordModal onClose={() => setChangingPassword(false)} />
      )}
      <Toaster />
      <ScrollRestoration />
    </div>
  );
}
