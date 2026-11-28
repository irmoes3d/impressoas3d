"use client";

import { X } from "lucide-react";

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={onClose} />
      <div className={`relative z-10 max-h-[90dvh] w-full ${wide ? "max-w-2xl" : "max-w-md"} overflow-y-auto rounded-3xl border border-graphite-200 bg-surface p-4 shadow-2xl sm:p-6`}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="min-w-0 break-words font-display text-lg font-semibold text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Fechar" className="shrink-0 rounded-full p-1.5 text-graphite-400 hover:bg-graphite-100 hover:text-ink">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
