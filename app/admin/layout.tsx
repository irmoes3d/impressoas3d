"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Logo } from "@/components/brand/Logo";
import { useAuth } from "@/lib/context/AuthContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { signOut } = useAuth();
  const router = useRouter();

  function exitAdmin() {
    signOut();
    router.push("/");
  }

  return (
    <AdminGate>
      <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-0 h-dvh">
            <AdminSidebar onExit={exitAdmin} />
          </div>
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu administrativo">
            <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={() => setOpen(false)} />
            <div className="fixed left-0 top-0 z-10 h-dvh w-72 max-w-[85vw]">
              <AdminSidebar onNavigate={() => setOpen(false)} onExit={exitAdmin} />
            </div>
          </div>
        )}

        <div className="min-w-0">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-graphite-100 bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOpen(true)}
                aria-label="Abrir menu administrativo"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-graphite-200 bg-surface text-ink hover:border-accent hover:text-accent"
              >
                <Menu size={20} />
              </button>
              <div className="flex items-center gap-2">
                <Logo variant="mark" href="/admin" size={32} />
                <span className="font-display text-sm font-bold text-ink">Painel Admin</span>
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </AdminGate>
  );
}
