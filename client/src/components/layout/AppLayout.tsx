import { useEffect, useRef } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AppLayout() {
  const drawer = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawer.current?.close();

  // หมุนจอหรือขยายหน้าต่างระหว่างที่เมนูเปิดอยู่
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const close = () => drawer.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#content"
        className="sr-only z-50 rounded-control bg-surface px-4 py-2 focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        ข้ามไปเนื้อหา
      </a>
      <div className="sticky top-0 h-dvh w-[60px] shrink-0 max-md:hidden lg:w-60">
        <Sidebar collapsible />
      </div>
      <dialog
        ref={drawer}
        aria-label="เมนู"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDrawer();
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw]"
      >
        <Sidebar onNavigate={closeDrawer} />
      </dialog>
      <div className="min-w-0 flex-1">
        <TopBar onOpenMenu={() => drawer.current?.showModal()} />
        <main id="content" className="max-w-[1280px] space-y-6 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </div>
  );
}
