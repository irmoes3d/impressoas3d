"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useCart } from "@/lib/context/CartContext";
import { useFavorites } from "@/lib/context/FavoritesContext";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/produtos", label: "Produtos" },
  { href: "/categorias", label: "Categorias" },
  { href: "/personalizados", label: "Personalizados" },
  { href: "/como-funciona", label: "Como funciona" },
  { href: "/sobre", label: "Sobre nós" },
  { href: "/contato", label: "Contato" },
];

export function Header() {
  const { count } = useCart();
  const { ids } = useFavorites();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/produtos?busca=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-graphite-100 bg-paper/90 backdrop-blur-md">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo size={48} variant="mark" priority />

          <nav className="hidden items-center gap-6 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-graphite-600 transition hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              aria-label="Buscar"
              onClick={() => setSearchOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-graphite-600 transition hover:bg-graphite-100 hover:text-accent"
            >
              <Search size={19} />
            </button>
            <Link
              href="/conta"
              aria-label="Minha conta"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-graphite-600 transition hover:bg-graphite-100 hover:text-accent sm:flex"
            >
              <User size={19} />
            </Link>
            <Link
              href="/conta/favoritos"
              aria-label="Favoritos"
              className="relative hidden h-10 w-10 items-center justify-center rounded-full text-graphite-600 transition hover:bg-graphite-100 hover:text-accent sm:flex"
            >
              <Heart size={19} />
              {ids.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-on-accent">
                  {ids.length}
                </span>
              )}
            </Link>
            <Link
              href="/carrinho"
              aria-label="Carrinho"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-graphite-600 transition hover:bg-graphite-100 hover:text-accent"
            >
              <ShoppingCart size={19} />
              {count > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-on-accent">
                  {count}
                </span>
              )}
            </Link>

            <Link
              href="/personalizados"
              className="neon-glow ml-2 hidden items-center rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-on-accent transition hover:bg-accent-600 xl:inline-flex"
            >
              Peça seu projeto personalizado
            </Link>

            <button
              aria-label="Abrir menu"
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-graphite-600 hover:bg-graphite-100 lg:hidden"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-graphite-100 bg-surface">
            <form onSubmit={submitSearch} className="container-page flex items-center gap-2 py-3">
              <Search size={18} className="text-graphite-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar produtos, categorias..."
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-graphite-400"
              />
              <button type="submit" className="text-sm font-semibold text-accent hover:text-accent-600">
                Buscar
              </button>
            </form>
          </div>
        )}
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu de navegação">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-xs" onClick={() => setOpen(false)} />
          <div className="fixed right-0 top-0 z-10 flex h-dvh w-[84%] max-w-sm flex-col gap-1 overflow-y-auto border-l border-graphite-200 bg-surface p-5 shadow-2xl animate-fade-up">
            <div className="mb-4 flex items-center justify-between">
              <Logo size={44} variant="mark" />
              <button aria-label="Fechar menu" onClick={() => setOpen(false)} className="rounded-full p-2 text-graphite-500 hover:bg-graphite-100 hover:text-ink">
                <X size={20} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                submitSearch(e);
                setOpen(false);
              }}
              className="mb-3 flex items-center gap-2 rounded-xl border border-graphite-200 bg-paper px-3 py-2.5"
            >
              <Search size={16} className="shrink-0 text-graphite-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar produtos..."
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-graphite-400"
              />
            </form>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-medium text-graphite-700 hover:bg-graphite-100 hover:text-accent"
              >
                {item.label}
              </Link>
            ))}
            <div className="my-2 h-px bg-graphite-200" />
            <Link href="/conta" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium text-graphite-700 hover:bg-graphite-100 hover:text-accent">
              Minha conta
            </Link>
            <Link href="/conta/favoritos" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium text-graphite-700 hover:bg-graphite-100 hover:text-accent">
              Favoritos ({ids.length})
            </Link>
            <Link
              href="/personalizados"
              onClick={() => setOpen(false)}
              className="neon-glow mt-3 inline-flex items-center justify-center rounded-full bg-accent px-4 py-3 text-sm font-bold text-on-accent hover:bg-accent-600"
            >
              Peça seu projeto personalizado
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
