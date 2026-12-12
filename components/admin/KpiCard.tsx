import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  href?: string;
}) {
  const content = (
    <div className={`h-full rounded-2xl border border-graphite-100 bg-surface p-4 sm:p-5 transition ${href ? "hover:border-accent/40 hover:bg-surface-2/60" : ""}`}>
      <div className="mb-3 flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/20 bg-accent-100 text-accent">
          <Icon size={17} />
        </span>
      </div>
      <p className="truncate font-display text-lg font-bold text-ink sm:text-xl">{value}</p>
      <p className="mt-0.5 text-xs text-graphite-400">{label}</p>
      {hint && <p className="mt-1 text-[11px] font-medium text-ok">{hint}</p>}
    </div>
  );

  if (href) {
    return <Link href={href} className="block">{content}</Link>;
  }
  return content;
}
