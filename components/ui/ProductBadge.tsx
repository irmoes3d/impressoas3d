import type { ProductBadge } from "@/lib/types";

const LABEL: Record<NonNullable<ProductBadge>, string> = {
  "mais-vendido": "Mais vendido",
  novo: "Novo",
  oferta: "Oferta",
};

const CLASS: Record<NonNullable<ProductBadge>, string> = {
  "mais-vendido": "border border-metal/30 bg-surface-2/95 text-metal backdrop-blur-xs",
  novo: "bg-accent text-on-accent font-bold",
  oferta: "bg-sun text-on-accent font-bold",
};

export function ProductBadgePill({ badge }: { badge: ProductBadge }) {
  if (!badge) return null;
  return (
    <span
      className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${CLASS[badge]}`}
    >
      {LABEL[badge]}
    </span>
  );
}
