"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Package, Search } from "lucide-react";
import { useAllOrders } from "@/lib/admin/useAllOrders";
import { formatBRL, formatDate } from "@/lib/format";
import { PRODUCTION_STATUS_LABEL } from "@/lib/types";
import { StatusPill, paymentTone, productionTone } from "@/components/admin/StatusPill";

type OrderFilter = "todos" | "pendentes" | "pagos" | "producao";

export default function AdminPedidosPage() {
  const orders = useAllOrders();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialFilter = (searchParams.get("filtro") as OrderFilter | null) ?? "todos";
  const [filter, setFilter] = useState<OrderFilter>(
    ["todos", "pendentes", "pagos", "producao"].includes(initialFilter) ? initialFilter : "todos"
  );
  const [query, setQuery] = useState("");

  const filtered = orders.filter((o) => {
    const matchesFilter =
      filter === "pendentes"
        ? o.paymentStatus === "aguardando"
        : filter === "pagos"
          ? o.paymentStatus === "aprovado"
          : filter === "producao"
            ? !["recebido", "enviado", "entregue"].includes(o.status)
            : true;
    if (!matchesFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      o.code.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  const counts = {
    todos: orders.length,
    pendentes: orders.filter((o) => o.paymentStatus === "aguardando").length,
    pagos: orders.filter((o) => o.paymentStatus === "aprovado").length,
    producao: orders.filter((o) => !["recebido", "enviado", "entregue"].includes(o.status)).length,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Pedidos</h1>
          <p className="text-sm text-graphite-400">Clique em qualquer pedido para ver os itens, cliente, entrega e atualizar status.</p>
        </div>
        <div className="flex w-full items-center gap-2 rounded-xl border border-graphite-200 bg-surface px-3 py-2.5 sm:w-72">
          <Search size={15} className="shrink-0 text-graphite-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar código, cliente ou produto"
            className="min-w-0 w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["todos", `Todos (${counts.todos})`],
            ["pendentes", `Pendentes (${counts.pendentes})`],
            ["pagos", `Pagos (${counts.pagos})`],
            ["producao", `Em produção (${counts.producao})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === key ? "bg-accent font-bold text-on-accent" : "border border-graphite-200 bg-surface text-graphite-600 hover:border-accent hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-graphite-200 bg-surface p-10 text-center">
          <Package size={28} className="mx-auto mb-2 text-graphite-400" />
          <p className="text-sm text-graphite-400">Nenhum pedido encontrado neste filtro.</p>
        </div>
      ) : (
        <>
          {/* Cards clicáveis para Mobile */}
          <div className="space-y-3 md:hidden">
            {filtered.map((o) => {
              const itemsSummary = o.items.map((i) => `${i.quantity}x ${i.name}`).join(", ");
              return (
                <Link
                  key={o.id}
                  href={`/admin/pedidos/${o.id}`}
                  className="block rounded-2xl border border-graphite-100 bg-surface p-4 transition hover:border-accent/50 active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-accent">{o.code}</p>
                      <p className="truncate text-sm font-semibold text-ink">{o.customerName}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 text-right">
                      <span className="font-display text-sm font-bold text-ink">{formatBRL(o.total)}</span>
                      <ChevronRight size={16} className="text-graphite-400" />
                    </div>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-graphite-500">{itemsSummary || "Sem itens"}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-graphite-100 pt-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      <StatusPill label={o.paymentStatus} tone={paymentTone(o.paymentStatus)} />
                      <StatusPill label={PRODUCTION_STATUS_LABEL[o.status]} tone={productionTone(o.status)} />
                    </div>
                    <span className="text-[11px] text-graphite-400">{formatDate(o.createdAt.slice(0, 10))}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Tabela com linha inteira clicável para Desktop */}
          <div className="hidden overflow-x-auto rounded-2xl border border-graphite-100 bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-graphite-100/60 text-xs uppercase tracking-wide text-graphite-400">
                <tr>
                  <th className="px-4 py-3">Pedido</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">Produtos</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Pagamento</th>
                  <th className="px-4 py-3">Produção</th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((o) => {
                  const itemsSummary = o.items.map((i) => `${i.quantity}x ${i.name}`).join(", ");
                  return (
                    <tr
                      key={o.id}
                      onClick={() => router.push(`/admin/pedidos/${o.id}`)}
                      className="cursor-pointer border-t border-graphite-100 transition hover:bg-surface-2/80"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <Link href={`/admin/pedidos/${o.id}`} className="font-bold text-accent hover:underline">
                          {o.code}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-ink">{o.customerName}</td>
                      <td className="max-w-xs px-4 py-3.5">
                        <p className="truncate text-xs text-graphite-500" title={itemsSummary}>
                          {itemsSummary || `${o.items.length} item(ns)`}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-ink">{formatBRL(o.total)}</td>
                      <td className="px-4 py-3.5"><StatusPill label={o.paymentStatus} tone={paymentTone(o.paymentStatus)} /></td>
                      <td className="px-4 py-3.5"><StatusPill label={PRODUCTION_STATUS_LABEL[o.status]} tone={productionTone(o.status)} /></td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-graphite-400">{formatDate(o.createdAt.slice(0, 10))}</td>
                      <td className="px-4 py-3.5 text-right text-graphite-400">
                        <ChevronRight size={16} className="inline" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
