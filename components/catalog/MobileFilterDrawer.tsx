"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

export function MobileFilterDrawer({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-graphite-200 bg-surface px-4 py-2 text-sm font-medium text-graphite-700 lg:hidden"
      >
        <SlidersHorizontal size={15} /> Filtros
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros do catálogo">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={() => setOpen(false)} />
          <div className="fixed right-0 top-0 z-10 h-dvh w-[85%] max-w-sm overflow-y-auto border-l border-graphite-200 bg-surface p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-ink">Filtrar produtos</span>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-graphite-500 hover:bg-graphite-100 hover:text-ink" aria-label="Fechar filtros">
                <X size={20} />
              </button>
            </div>
            {children}
            <button
              onClick={() => setOpen(false)}
              className="neon-glow mt-6 w-full rounded-full bg-accent py-3 text-sm font-bold text-on-accent"
            >
              Ver resultados
            </button>
          </div>
        </div>
      )}
    </>
  );
}
