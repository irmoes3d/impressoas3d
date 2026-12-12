"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2, Package } from "lucide-react";
import { useMyOrders } from "@/lib/customer/useMyOrders";
import { createOrderCheckoutLink } from "@/lib/actions/orders";
import { formatBRL, formatDate } from "@/lib/format";
import { PRODUCTION_STATUS_LABEL } from "@/lib/types";

export default function PedidosPage() {
  const { orders, loading } = useMyOrders();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handlePayNow(orderId: string) {
    setPayingId(orderId);
    setError(null);
    const result = await createOrderCheckoutLink(orderId);
    if (result.checkoutUrl) {
      window.location.assign(result.checkoutUrl);
      return;
    }
    setPayingId(null);
    setError(result.error ?? "Não foi possível abrir o Mercado Pago agora.");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-graphite-200 p-10 text-sm text-graphite-400">
        <Loader2 size={16} className="animate-spin" /> Carregando pedidos...
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-graphite-200 p-10 text-center">
        <Package className="mx-auto mb-3 text-graphite-300" size={32} />
        <p className="text-sm text-graphite-500">Você ainda não fez nenhum pedido.</p>
        <Link href="/produtos" className="mt-3 inline-block text-sm font-semibold text-accent">Ver produtos →</Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && <p className="rounded-xl bg-danger/10 px-4 py-2.5 text-xs font-medium text-danger">{error}</p>}
      {orders.map((order) => {
        const isPending = order.paymentStatus === "aguardando";
        return (
          <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-graphite-100 bg-surface p-5 transition hover:border-accent/50">
            <Link href={`/pedido/${order.id}`} className="min-w-0 flex-1">
              <p className="font-display text-sm font-semibold text-ink hover:text-accent">Pedido {order.code}</p>
              <p className="text-xs text-graphite-400">{formatDate(order.createdAt.slice(0, 10))} · {order.items.length} item(ns)</p>
              <p className="mt-1 text-xs text-accent">
                {isPending ? "Pagamento pendente" : PRODUCTION_STATUS_LABEL[order.status]}
              </p>
            </Link>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-display text-sm font-bold text-ink">{formatBRL(order.total)}</p>
                <Link href={`/pedido/${order.id}`} className="text-xs text-graphite-400 hover:text-accent">
                  Ver detalhes
                </Link>
              </div>
              {isPending && (
                <button
                  type="button"
                  onClick={() => handlePayNow(order.id)}
                  disabled={payingId === order.id}
                  className="neon-glow inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-on-accent transition hover:bg-accent-600 disabled:opacity-60"
                >
                  {payingId === order.id ? <Loader2 size={13} className="animate-spin" /> : <ExternalLink size={13} />}
                  Pagar agora
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
