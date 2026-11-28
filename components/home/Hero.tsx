import Link from "next/link";
import { ArrowRight, Wand2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-graphite-100 bg-graphite-900 text-ink">
      <div className="layer-lines pointer-events-none absolute inset-0" />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--accent), transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute -left-16 bottom-0 h-72 w-72 rounded-full opacity-15 blur-3xl"
        style={{ background: "radial-gradient(circle, var(--metal), transparent 70%)" }}
      />

      <div className="container-page relative grid gap-10 py-16 lg:grid-cols-2 lg:gap-8 lg:py-24">
        <div className="animate-fade-up flex flex-col justify-center">
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-accent/30 bg-accent-100 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
            <Wand2 size={14} /> Modelagem e Impressão 3D
          </span>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.2rem]">
            Transformamos ideias em realidade com <span className="text-accent">impressão 3D</span>
          </h1>
          <p className="mt-5 max-w-lg text-base text-graphite-600 lg:text-lg">
            De itens personalizados a peças exclusivas, produzimos cada projeto com precisão,
            criatividade e qualidade.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/produtos"
              className="neon-glow inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-on-accent transition hover:bg-accent-600"
            >
              Ver produtos <ArrowRight size={16} />
            </Link>
            <Link
              href="/personalizados"
              className="inline-flex items-center gap-2 rounded-full border border-graphite-200 bg-surface/80 px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"
            >
              Criar meu projeto
            </Link>
          </div>
          <p className="mt-6 text-xs uppercase tracking-[0.16em] text-graphite-400">
            Irmãos 3D — Modelagem e Impressão 3D
          </p>
        </div>

        <div className="relative flex items-center justify-center">
          <div className="relative flex aspect-square w-full max-w-md items-center justify-center rounded-[2.5rem] border border-accent/20 bg-surface/60 p-6 shadow-[0_0_60px_rgba(69,220,19,0.1)]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="pointer-events-none absolute rounded-[1.8rem] border"
                style={{
                  inset: `${i * 12}px`,
                  borderColor: i % 2 === 0 ? "rgba(69,220,19,0.28)" : "rgba(207,214,220,0.14)",
                }}
              />
            ))}
            <div className="relative z-10">
              <Logo variant="full" href={null} size={310} priority />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
