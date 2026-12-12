"use client";

import { Info, MapPin, Truck } from "lucide-react";

const TABLE = [
  { region: "Sorocaba - SP (CEPs 18000 a 18109)", mini: "R$ 14,90", pac: "R$ 19,90", sedex: "R$ 24,90", note: "Retirada grátis disponível" },
  { region: "Estado de SP (demais cidades)", mini: "R$ 14,90", pac: "R$ 19,90", sedex: "R$ 24,90", note: "PAC 5d · SEDEX 2d" },
  { region: "Sudeste fora de SP (RJ, MG, ES)", mini: "R$ 18,90", pac: "R$ 24,90", sedex: "R$ 38,90", note: "PAC 7d · SEDEX 3d" },
  { region: "Sul (PR, SC, RS)", mini: "R$ 19,90", pac: "R$ 26,90", sedex: "R$ 42,90", note: "PAC 8d · SEDEX 4d" },
  { region: "Centro-Oeste (DF, GO, MT, MS, TO)", mini: "R$ 21,90", pac: "R$ 29,90", sedex: "R$ 49,90", note: "PAC 9d · SEDEX 4d" },
  { region: "Nordeste", mini: "R$ 24,90", pac: "R$ 35,90", sedex: "R$ 59,90", note: "PAC 11d · SEDEX 5d" },
  { region: "Norte", mini: "R$ 27,90", pac: "R$ 39,90", sedex: "R$ 68,90", note: "PAC 13d · SEDEX 6d" },
];

export default function AdminFretesPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Fretes (Correios + Retirada Sorocaba)</h1>
        <p className="text-sm text-graphite-400">Frete por conta do cliente com tabela dos Correios para pequenos objetos (até 300g, 500g e 1kg) saindo de Sorocaba - SP.</p>
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-accent-100/60 p-4 text-xs text-accent">
        <MapPin size={15} className="mt-0.5 shrink-0" />
        Clientes com CEP de Sorocaba - SP (18000-000 a 18109-999) recebem automaticamente a opção gratuita de Retirada em Sorocaba além de Mini Envios, PAC e SEDEX.
      </div>

      <div className="overflow-x-auto rounded-2xl border border-graphite-100 bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-graphite-100/60 text-xs uppercase tracking-wide text-graphite-400">
            <tr>
              <th className="px-4 py-3">Região</th>
              <th className="px-4 py-3">Mini Envios (≤300g)</th>
              <th className="px-4 py-3">PAC (≤300g)</th>
              <th className="px-4 py-3">SEDEX (≤300g)</th>
              <th className="px-4 py-3">Prazo / Obs.</th>
            </tr>
          </thead>
          <tbody>
            {TABLE.map((row) => (
              <tr key={row.region} className="border-t border-graphite-100">
                <td className="flex items-center gap-2 px-4 py-3 font-medium text-ink">
                  <Truck size={14} className="shrink-0 text-accent" /> {row.region}
                </td>
                <td className="px-4 py-3 text-graphite-600">{row.mini}</td>
                <td className="px-4 py-3 text-graphite-600">{row.pac}</td>
                <td className="px-4 py-3 text-graphite-600">{row.sedex}</td>
                <td className="px-4 py-3 text-xs text-graphite-400">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-graphite-100 bg-surface p-4 text-xs text-graphite-400">
        <Info size={15} className="mt-0.5 shrink-0 text-accent" />
        Pedidos entre 301g e 500g, 501g e 1kg ou acima de 1kg têm acréscimo automático proporcional por faixa de peso dos Correios (definido em lib/shipping.ts).
      </div>
    </div>
  );
}
