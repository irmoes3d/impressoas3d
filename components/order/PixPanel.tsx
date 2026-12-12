"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, ShieldCheck } from "lucide-react";
import { formatBRL } from "@/lib/format";
import type { Order } from "@/lib/types";

export function PixPanel({
  amount,
  orderCode,
  paymentMethod = "pix",
  paymentInfo,
}: {
  amount: number;
  orderCode: string;
  paymentMethod?: Order["paymentMethod"];
  paymentInfo?: Order["paymentInfo"];
}) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    if (!paymentInfo?.pixQrCode) return;
    await navigator.clipboard.writeText(paymentInfo.pixQrCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const hasPix = Boolean(paymentInfo?.pixQrCode || paymentInfo?.pixQrCodeBase64);
  const hasCheckout = Boolean(paymentInfo?.checkoutUrl);

  return (
    <div className="rounded-2xl border border-graphite-100 bg-surface p-6 text-center">
      <ShieldCheck size={32} className="mx-auto text-accent" />
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-graphite-400">
        {hasPix
          ? "Pague com Pix via Mercado Pago"
          : paymentMethod === "mercado_pago"
            ? "Pagamento seguro via Mercado Pago"
            : "Pix aguardando emissão segura"}
      </p>
      <p className="mt-1 font-display text-2xl font-bold text-ink">{formatBRL(amount)}</p>
      <p className="mt-1 text-xs text-graphite-400">Pedido {orderCode} · Aguardando confirmação</p>

      {paymentInfo?.pixQrCodeBase64 && (
        <div className="mx-auto mt-5 w-fit rounded-2xl bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/png;base64,${paymentInfo.pixQrCodeBase64}`}
            alt={`QR Code Pix do pedido ${orderCode}`}
            className="h-52 w-52 object-contain"
          />
        </div>
      )}

      {paymentInfo?.pixQrCode && (
        <div className="mx-auto mt-4 max-w-md space-y-2.5">
          <div className="truncate rounded-xl border border-graphite-200 bg-paper px-3 py-2.5 font-mono text-xs text-graphite-600">
            {paymentInfo.pixQrCode}
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="neon-glow inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-bold text-on-accent transition hover:bg-accent-600"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Código Pix copiado!" : "Copiar código Pix"}
          </button>
        </div>
      )}

      {!hasPix && hasCheckout && (
        <a
          href={paymentInfo!.checkoutUrl}
          target="_blank"
          rel="noreferrer"
          className="neon-glow mx-auto mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-on-accent transition hover:bg-accent-600"
        >
          Pagar agora no Mercado Pago <ExternalLink size={16} />
        </a>
      )}

      {hasPix && hasCheckout && (
        <a
          href={paymentInfo!.checkoutUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
        >
          Abrir boleto/comprovante Pix no Mercado Pago <ExternalLink size={13} />
        </a>
      )}

      {!hasPix && !hasCheckout && (
        <p className="mx-auto mt-4 max-w-md rounded-xl bg-graphite-100/70 p-3 text-xs text-graphite-600">
          Aguardando emissão do pagamento pelo Mercado Pago. Não realize pagamentos por códigos ou links recebidos fora deste site.
        </p>
      )}
    </div>
  );
}
