"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/context/AuthContext";
import { Logo } from "@/components/brand/Logo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthForms() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      redirectTo: `${window.location.origin}/conta/redefinir-senha`,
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

          <button type="submit" disabled={loading} className="neon-glow flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-bold text-on-accent transition hover:bg-accent-600 disabled:opacity-60">
            {loading ? <Loader2 size={16} className="animate-spin" /> : mode === "login" ? <LogIn size={16} /> : <UserPlus size={16} />}
            {mode === "login" ? "Entrar" : "Criar minha conta"}
          </button>
        </form>
      </div>
    </div>
  );
}
