"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, MessageCircle, Package } from "lucide-react";
import { useAllOrders } from "@/lib/admin/useAllOrders";
import { updateStoredOrder, getStoredOrder } from "@/lib/orders-store";
import { formatBRL, formatDate } from "@/lib/format";
import { PRODUCTION_STATUS_LABEL, PRODUCTION_STATUS_ORDER, type Order, type ProductionStatus } from "@/lib/types";
import { OrderTimeline } from "@/components/order/OrderTimeline";
import { DesignApprovalPanel } from "@/components/order/DesignApprovalPanel";
import { StatusPill, paymentTone, productionTone } from "@/components/admin/StatusPill";
import { updateAdminOrder } from "@/lib/actions/admin-orders";

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const allOrders = useAllOrders();
  const [order, setOrder] = useState<Order | undefined>();
  const [statusError, setStatusError] = useState<string | null>(null);
  const [trackingDraft, setTrackingDraft] = useState("");
  const [savingTracking, setSavingTracking] = useState(false);

  useEffect(() => {
    const found = allOrders.find((o) => o.id === id);
    setOrder(found);
    if (found) setTrackingDraft(found.trackingCode ?? "");
  }, [allOrders, id]);

  async function patch(update: Partial<Order>) {
    if (!order) return;
    setStatusError(null);
    const result = await updateAdminOrder({
      orderId: order.id,
      status: update.status,
      printerId: "printerId" in update ? update.printerId ?? null : undefined,
      trackingCode: "trackingCode" in update ? update.trackingCode ?? null : undefined,
    });
    if (!result.ok) {
      setStatusError(result.error ?? "Não foi possível atualizar o pedido.");
      return;
    }
    setOrder({ ...order, ...update });
    if (getStoredOrder(order.id)) updateStoredOrder(order.id, update);
  }

  async function saveTracking(e: React.FormEvent) {
    e.preventDefault();
    setSavingTracking(true);
    await patch({ trackingCode: trackingDraft.trim() || undefined });
    setSavingTracking(false);
  }

  if (!order) return <p className="text-sm text-graphite-400">Carregando pedido...</p>;

  const customerPhoneDigits = order.customerPhone.replace(/\D/g, "");
  const customerWaUrl = customerPhoneDigits
    ? `https://wa.me/${customerPhoneDigits.startsWith("55") ? customerPhoneDigits : `55${customerPhoneDigits}`}?text=${encodeURIComponent(`Olá ${order.customerName}! Estamos entrando em contato sobre o seu pedido ${order.code} na Irmãos 3D.`)}`
    : null;

  return (
    <div className="space-y-6">
      <Link href="/admin/pedidos" className="inline-flex items-center gap-1.5 text-sm text-graphite-500 hover:text-accent">
        <ArrowLeft size={15} /> Voltar aos pedidos
      </Link>

      <div className="flex flex-col gap-4 rounded-2xl border border-graphite-100 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-ink">Pedido {order.code}</h1>
            <StatusPill label={order.paymentStatus} tone={paymentTone(order.paymentStatus)} />
            <StatusPill label={PRODUCTION_STATUS_LABEL[order.status]} tone={productionTone(order.status)} />
          </div>
          <p className="mt-1.5 break-words text-sm text-graphite-500">
            <strong className="text-ink">{order.customerName}</strong> · {order.customerEmail} · {order.customerPhone}
          </p>
          <p className="mt-1 text-xs text-graphite-400">Realizado em {formatDate(order.createdAt.slice(0, 10))}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <p className="font-display text-2xl font-bold text-accent">{formatBRL(order.total)}</p>
          {customerWaUrl && (
            <a
              href={customerWaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-2 text-xs font-semibold text-[#25D366] transition hover:bg-[#25D366]/20"
            >
              <MessageCircle size={14} /> Falar com cliente
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-graphite-100 bg-surface p-5">
            <h2 className="mb-4 flex items-center gap-2 font-display text-sm font-semibold text-ink">
              <Package size={16} className="text-accent" /> Itens do pedido ({order.items.length})
            </h2>
            <div className="divide-y divide-graphite-100">
              {order.items.map((i) => {
                const extraFields = Object.entries(i.customization.fields ?? {}).filter(([, v]) => v);
                return (
                  <div key={i.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">{i.quantity}x {i.name}</p>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-graphite-400">
                          {i.customization.colorName && <span>Cor: <strong className="text-graphite-600">{i.customization.colorName}</strong></span>}
                          {i.customization.sizeName && <span>Tamanho: <strong className="text-graphite-600">{i.customization.sizeName}</strong></span>}
                          {i.customization.customName && <span>Nome: <strong className="text-accent">{i.customization.customName}</strong></span>}
                        </div>
                        {extraFields.length > 0 && (
                          <div className="mt-1.5 space-y-0.5 rounded-lg bg-paper px-3 py-2 text-xs text-graphite-500">
                            {extraFields.map(([k, v]) => (
                              <p key={k} className="break-words"><strong className="text-graphite-600">{k}:</strong> {v}</p>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-semibold text-ink">{formatBRL(i.unitPrice * i.quantity)}</p>
                        <p className="text-[11px] text-graphite-400">{formatBRL(i.unitPrice)} un.</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-graphite-100 pt-4 text-xs">
              <div className="flex justify-between text-graphite-500"><span>Subtotal</span><span>{formatBRL(order.subtotal)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-ok"><span>Desconto</span><span>- {formatBRL(order.discount)}</span></div>}
              <div className="flex justify-between text-graphite-500"><span>Frete ({order.shippingMethod})</span><span>{order.shippingCost === 0 ? "Grátis" : formatBRL(order.shippingCost)}</span></div>
              <div className="flex justify-between pt-1.5 font-display text-sm font-bold text-ink"><span>Total</span><span>{formatBRL(order.total)}</span></div>
            </div>
          </section>

          <DesignApprovalPanel orderId={order.id} staff />

          <section className="rounded-2xl border border-graphite-100 bg-surface p-5">
            <h2 className="mb-4 font-display text-sm font-semibold text-ink">Linha do tempo de produção</h2>
            <OrderTimeline status={order.status} />
          </section>
        </div>

        <div className="min-w-0 space-y-5">
          <section className="rounded-2xl border border-graphite-100 bg-surface p-5">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-graphite-400">Status da produção</label>
            <select
              value={order.status}
              onChange={(e) => patch({ status: e.target.value as ProductionStatus })}
              className="w-full rounded-xl border border-graphite-200 px-3 py-2.5 text-sm outline-none focus:border-accent"
            >
              {PRODUCTION_STATUS_ORDER.map((s) => (
                <option key={s} value={s}>{PRODUCTION_STATUS_LABEL[s]}</option>
              ))}
            </select>
            {statusError && <p className="mt-2 text-xs text-danger">{statusError}</p>}

            <label className="mb-1.5 mt-4 block text-xs font-semibold uppercase tracking-wide text-graphite-400">Pagamento</label>
            <div className="flex items-center justify-between rounded-xl border border-graphite-200 bg-paper px-3 py-2.5 text-sm">
              <span className="capitalize text-graphite-600">{order.paymentMethod.replaceAll("_", " ")}</span>
              <StatusPill label={order.paymentStatus} tone={paymentTone(order.paymentStatus)} />
            </div>
            <p className="mt-1 text-[11px] text-graphite-400">Atualizado automaticamente pelo Mercado Pago.</p>

            <form onSubmit={saveTracking} className="mt-4 space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-graphite-400">Código de rastreamento</label>
              <div className="flex gap-2">
                <input
                  value={trackingDraft}
                  onChange={(e) => setTrackingDraft(e.target.value)}
                  placeholder="BR000000000BR"
                  className="min-w-0 flex-1 rounded-xl border border-graphite-200 px-3 py-2 text-sm outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={savingTracking}
                  className="rounded-xl bg-accent px-3.5 py-2 text-xs font-bold text-on-accent hover:bg-accent-600 disabled:opacity-60"
                >
                  {savingTracking ? "..." : "Salvar"}
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl border border-graphite-100 bg-surface p-5 text-sm">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-ink">
              <MapPin size={15} className="text-accent" /> Entrega
            </h2>
            <p className="break-words text-graphite-600">
              {order.address.street}, {order.address.number} {order.address.complement ? `- ${order.address.complement}` : ""}
              <br />
              {order.address.district} — {order.address.city}/{order.address.state}
            </p>
            <p className="mt-2 text-xs text-graphite-400">CEP {order.address.cep} · {order.shippingMethod}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
