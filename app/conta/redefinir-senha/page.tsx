"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function RedefinirSenhaPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function initRecovery() {
      const code = searchParams.get("code");
      const tokenHash = searchParams.get("token_hash");
      const type = searchParams.get("type");

      if (code) {
        const { error: exchangeErr } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (exchangeErr) {
          setError("Este link de recuperação expirou ou já foi usado. Solicite um novo link.");
          setChecking(false);
          return;
        }
        setReady(true);
        setChecking(false);
        return;
      }

      if (tokenHash && type === "recovery") {
        const { error: otpErr } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
        if (!active) return;
        if (otpErr) {
          setError("Este link de recuperação expirou ou já foi usado. Solicite um novo link.");
          setChecking(false);
          return;
        }
        setReady(true);
        setChecking(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setReady(Boolean(data.session));
      setChecking(false);
    }

    void initRecovery();

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && (event === "PASSWORD_RECOVERY" || session)) {
        setReady(true);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase, searchParams]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmation) {
      setError("As senhas não coincidem.");
      return;
    }
    setLoading(true);
    const { data, error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError("O link expirou ou a senha não pôde ser alterada. Solicite uma nova recuperação.");
      return;
    }
    setSuccess(true);
    const { data: profile } = data.user
      ? await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle()
      : { data: null };
    const destination = profile?.role === "admin" || profile?.role === "funcionario" ? "/admin" : "/conta";
    setTimeout(() => {
      router.replace(destination);
      router.refresh();
    }, 1200);
  }

  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-14">
      <section className="w-full max-w-md rounded-2xl border border-graphite-100 bg-surface p-6 shadow-sm sm:p-8">
        <KeyRound className="mb-4 text-accent" size={28} />
        <h1 className="font-display text-2xl font-bold text-ink">Criar nova senha</h1>
        <p className="mt-2 text-sm text-graphite-500">Defina uma nova senha para acessar sua conta com segurança.</p>

        {success ? (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-accent/40 bg-accent-100 p-4 text-sm text-ink">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <p className="font-semibold">Senha atualizada com sucesso!</p>
              <p className="mt-0.5 text-xs text-graphite-500">Redirecionando para sua conta...</p>
            </div>
          </div>
        ) : checking ? (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-graphite-200 bg-paper p-4 text-sm text-graphite-400">
            <Loader2 size={16} className="animate-spin text-accent" /> Validando link de recuperação...
          </div>
        ) : !ready ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-sun-100 p-3 text-sm text-sun">
              {error ?? "Abra esta página pelo link recebido no e-mail de recuperação. Se o link expirou, solicite um novo na tela de login."}
            </p>
            <Link
              href="/conta"
              className="neon-glow inline-flex w-full items-center justify-center rounded-full bg-accent py-3 text-sm font-bold text-on-accent hover:bg-accent-600"
            >
              Voltar para o login
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <input
              required
              type="password"
              minLength={6}
              autoComplete="new-password"
              placeholder="Nova senha (mínimo 6 caracteres)"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-graphite-200 bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
            <input
              required
              type="password"
              minLength={6}
              autoComplete="new-password"
              placeholder="Confirmar nova senha"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              className="w-full rounded-xl border border-graphite-200 bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="neon-glow flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 text-sm font-bold text-on-accent transition hover:bg-accent-600 disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />} Salvar nova senha
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
