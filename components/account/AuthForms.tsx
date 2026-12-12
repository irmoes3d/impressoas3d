"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/context/AuthContext";
import { Logo } from "@/components/brand/Logo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
      <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z" />
      <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

export function AuthForms() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const { signIn, signInWithGoogle, signUp } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const erroParam = searchParams.get("erro");
  const [error, setError] = useState<string | null>(
    erroParam === "google_config"
      ? "O login com Google ainda está sendo finalizado nas configurações do servidor."
      : erroParam === "google"
        ? "Não foi possível concluir o login com o Google. Tente novamente."
        : null
  );
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogleLogin() {
    setError(null);
    setInfo(null);
    setGoogleLoading(true);
    const result = await signInWithGoogle("/conta");
    if (result.error) {
      setGoogleLoading(false);
      setError(result.error);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    const result = mode === "login" ? await signIn(email, password) : await signUp(name, email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (mode === "signup") {
      setInfo("Conta criada! Se a confirmação por e-mail estiver ativa no seu projeto Supabase, verifique sua caixa de entrada antes de entrar.");
      setMode("login");
      return;
    }
    const role = "role" in result ? result.role : undefined;
    router.replace(role === "admin" || role === "funcionario" ? "/admin" : "/conta");
    router.refresh();
  }

  async function requestPasswordReset() {
    setError(null);
    setInfo(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Informe seu e-mail para recuperar a senha.");
      return;
    }
    setLoading(true);
    const { error: resetError } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${window.location.origin}/auth/callback?next=/conta/redefinir-senha`,
    });
    setLoading(false);
    if (resetError) {
      setError("Não foi possível enviar a recuperação agora. Tente novamente em alguns minutos.");
      return;
    }
    setInfo("Se o e-mail estiver cadastrado, você receberá um link seguro para criar uma nova senha.");
  }

  return (
    <div className="container-page grid gap-10 py-14 lg:grid-cols-2 lg:items-center">
      <div className="hidden justify-center lg:flex">
        <div className="flex items-center justify-center rounded-[2rem] border border-accent/20 bg-surface p-10 shadow-[0_0_50px_rgba(69,220,19,0.08)]">
          <Logo variant="full" href={null} size={280} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-sm rounded-3xl border border-graphite-100 bg-surface p-6 sm:p-8">
        <div className="mb-6 flex rounded-full bg-graphite-100 p-1">
          <button
            onClick={() => setMode("login")}
            className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${mode === "login" ? "bg-surface-2 text-accent shadow-sm" : "text-graphite-500 hover:text-ink"}`}
          >
            Entrar
          </button>
          <button
            onClick={() => setMode("signup")}
            className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${mode === "signup" ? "bg-surface-2 text-accent shadow-sm" : "text-graphite-500 hover:text-ink"}`}
          >
            Criar conta
          </button>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading || loading}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-graphite-200 bg-paper py-3 text-sm font-semibold text-ink transition hover:border-accent hover:bg-surface-2 disabled:opacity-60"
        >
          {googleLoading ? <Loader2 size={16} className="animate-spin text-accent" /> : <GoogleIcon />}
          Continuar com Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-graphite-400">
          <span className="h-px flex-1 bg-graphite-200" />
          <span>ou com e-mail</span>
          <span className="h-px flex-1 bg-graphite-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <input required placeholder="Nome completo" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-graphite-200 bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-accent" />
          )}
          <input required type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-graphite-200 bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-accent" />
          <input required type="password" minLength={6} placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-graphite-200 bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-accent" />

          {mode === "login" && (
            <button type="button" onClick={requestPasswordReset} disabled={loading} className="text-sm font-medium text-accent hover:underline disabled:opacity-60">
              Esqueci minha senha
            </button>
          )}

          {error && <p className="text-sm text-danger">{error}</p>}
          {info && <p className="text-sm text-ok">{info}</p>}

          <button type="submit" disabled={loading || googleLoading} className="neon-glow flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-bold text-on-accent transition hover:bg-accent-600 disabled:opacity-60">
            {loading ? <Loader2 size={16} className="animate-spin" /> : mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />}
            {mode === "login" ? "Entrar" : "Criar minha conta"}
          </button>
        </form>
      </div>
    </div>
  );
}
