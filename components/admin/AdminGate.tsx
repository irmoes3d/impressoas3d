"use client";

import { useState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/lib/context/AuthContext";
import { Logo } from "@/components/brand/Logo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function useIsStaff() {
  const { profile, loading } = useAuth();
  const isStaff = profile?.role === "admin" || profile?.role === "funcionario";
  return { isStaff, loading };
}

export function AdminGate({ children }: { children: React.ReactNode }) {
  const { user, loading, signIn, signInWithGoogle } = useAuth();
  const { isStaff } = useIsStaff();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-paper"><Loader2 className="animate-spin text-accent" /></div>;
  }

  if (isStaff) return <>{children}</>;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    const result = await signIn(email, password);
    setBusy(false);
    if (result.error) setError(result.error);
    else if (result.role !== "admin" && result.role !== "funcionario") setError("Esta conta não possui acesso administrativo.");
  }

  async function requestReset() {
    setError(null);
    setInfo(null);
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError("Informe seu e-mail acima para receber o link de recuperação.");
      return;
    }
    setBusy(true);
    const { error: resetError } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(normalized, {
      redirectTo: `${window.location.origin}/auth/callback?next=/conta/redefinir-senha`,
    });
    setBusy(false);
    if (resetError) {
      setError("Não foi possível enviar o e-mail de recuperação agora. Tente novamente em instantes.");
      return;
    }
    setInfo("Se o e-mail estiver cadastrado, enviamos um link seguro para redefinir sua senha.");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-graphite-100 bg-surface p-8 shadow-2xl">
        <Logo variant="full" href={null} className="mx-auto mb-5 flex justify-center" size={180} />
        <p className="mb-6 text-center text-xs font-semibold uppercase tracking-wide text-graphite-400">Painel administrativo</p>
        {user && !isStaff && <p className="mb-4 rounded-xl bg-sun-100 px-3 py-2 text-xs text-sun">A conta {user.email} não possui permissão administrativa.</p>}
        <button
          type="button"
          onClick={() => signInWithGoogle("/admin")}
          disabled={busy}
          className="mb-4 flex w-full items-center justify-center gap-2.5 rounded-full border border-graphite-200 bg-paper py-2.5 text-sm font-semibold text-ink transition hover:border-accent hover:bg-surface-2 disabled:opacity-60"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
            <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z" />
            <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          Entrar com Google
        </button>
        <div className="mb-4 flex items-center gap-3 text-[11px] text-graphite-400">
          <span className="h-px flex-1 bg-graphite-200" />
          <span>ou com e-mail</span>
          <span className="h-px flex-1 bg-graphite-200" />
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-graphite-200 bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-accent" />
          <input required type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-graphite-200 bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-accent" />
          <button type="button" onClick={requestReset} disabled={busy} className="text-xs font-medium text-accent hover:underline disabled:opacity-60">
            Esqueci minha senha
          </button>
          {error && <p className="text-xs text-danger">{error}</p>}
          {info && <p className="text-xs text-ok">{info}</p>}
          <button type="submit" disabled={busy} className="neon-glow flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-bold text-on-accent transition hover:bg-accent-600 disabled:opacity-60">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />} Entrar no painel
          </button>
        </form>
      </div>
    </div>
  );
}
