"use client";

import Link from "next/link";
import { Camera, Mail, MessageCircle } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useStoreSettings } from "@/lib/hooks/useStoreSettings";
import { buildWhatsappLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

const PAYMENT_METHODS = ["Pix", "Visa", "Mastercard", "Elo", "Boleto"];

export function Footer() {
  const settings = useStoreSettings();
  const instagramHandle = settings.instagram.replace(/^@/, "");
  const whatsappDisplay = settings.whatsapp.replace(/^55/, "").replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");

  return (
    <footer className="border-t border-graphite-200/70 bg-graphite-900 text-white">
      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr]">
        <div>
          <Logo variant="full" href="/" size={140} />
          <p className="mt-3 max-w-xs text-sm text-graphite-500">Modelagem e Impressão 3D — sua ideia ganha forma.</p>
          <div className="mt-5 flex gap-3">
            <a
              href={`https://instagram.com/${instagramHandle}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite-200 bg-surface text-graphite-600 transition hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <Camera size={17} />
            </a>
            <a
              href={`mailto:${settings.email}`}
              aria-label="E-mail"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite-200 bg-surface text-graphite-600 transition hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <Mail size={17} />
            </a>
            <a
              href={buildWhatsappLink(WHATSAPP_MESSAGES.default, settings.whatsapp)}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-graphite-200 bg-surface text-graphite-600 transition hover:border-accent hover:bg-accent hover:text-on-accent"
            >
              <MessageCircle size={17} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-accent/90">Loja</h3>
          <ul className="space-y-2.5 text-sm text-graphite-600">
            <li><Link href="/produtos" className="hover:text-accent">Produtos</Link></li>
            <li><Link href="/personalizados" className="hover:text-accent">Personalizados</Link></li>
            <li><Link href="/sobre" className="hover:text-accent">Sobre nós</Link></li>
            <li><Link href="/contato" className="hover:text-accent">Contato</Link></li>
            <li><Link href="/conta" className="hover:text-accent">Minha conta</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-accent/90">Informações</h3>
          <ul className="space-y-2.5 text-sm text-graphite-600">
            <li><Link href="/politica-de-privacidade" className="hover:text-accent">Política de privacidade</Link></li>
            <li><Link href="/termos-de-uso" className="hover:text-accent">Termos de uso</Link></li>
            <li><Link href="/trocas-e-devolucoes" className="hover:text-accent">Trocas e devoluções</Link></li>
            <li><Link href="/politica-de-envio" className="hover:text-accent">Política de envio</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-accent/90">Atendimento</h3>
          <ul className="space-y-2.5 text-sm text-graphite-600">
            <li>WhatsApp: {whatsappDisplay}</li>
            <li>{settings.email}</li>
            <li>{settings.businessHours}</li>
          </ul>
          <div className="mt-5">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-graphite-400">Formas de pagamento</span>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((m) => (
                <span key={m} className="rounded-md border border-graphite-200 bg-surface px-2.5 py-1 text-xs text-graphite-600">{m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-graphite-100 py-5 text-center text-xs text-graphite-400">
        © {new Date().getFullYear()} 2 Irmãos Impressões 3D. Todos os direitos reservados. <span className="mx-1.5 text-graphite-300">·</span> Desenvolvido por <span className="font-semibold text-graphite-600">IARA TECH</span>
      </div>
    </footer>
  );
}
