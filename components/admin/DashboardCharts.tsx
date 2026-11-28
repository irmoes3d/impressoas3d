"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SalesChart({ data }: { data: { date: string; vendas: number }[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: -20, right: 10, top: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2a23" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#76848e" }} interval={4} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#76848e" }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value) => [Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }), "Vendas"]}
            contentStyle={{ backgroundColor: "#101612", borderRadius: 12, border: "1px solid #243129", color: "#f1f5f2", fontSize: 12 }}
          />
          <Line type="monotone" dataKey="vendas" stroke="#45dc13" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopProductsChart({ data }: { data: { name: string; vendas: number }[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2a23" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: "#76848e" }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11, fill: "#b5c0c7" }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ backgroundColor: "#101612", borderRadius: 12, border: "1px solid #243129", color: "#f1f5f2", fontSize: 12 }} />
          <Bar dataKey="vendas" fill="#45dc13" radius={[0, 6, 6, 0]} barSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
