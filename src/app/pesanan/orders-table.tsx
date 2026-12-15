"use client";

import Link from "next/link";
import { useState } from "react";
import { StatusBadge, Table, td, tdNum } from "@/components/ui";
import { formatRupiah } from "@/lib/fees";
import { orderStatus } from "@/lib/labels";
import type { OrderStatus } from "@/lib/types";

export type OrderRow = {
  id: string;
  code: string;
  customer: string;
  trip: string;
  status: OrderStatus;
  total: number;
  balance: number;
};

const filters: { key: "all" | OrderStatus; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "pending_dp", label: "Menunggu DP" },
  { key: "dp_paid", label: "DP masuk" },
  { key: "awaiting_payment", label: "Menunggu pelunasan" },
  { key: "paid", label: "Lunas" },
  { key: "shipped", label: "Dikirim" },
  { key: "done", label: "Selesai" },
];

export function OrdersTable({ rows }: { rows: OrderRow[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const n = f.key === "all" ? rows.length : rows.filter((r) => r.status === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-3 py-1 text-xs ${
                filter === f.key
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                  : "border-zinc-200 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-400"
              }`}
            >
              {f.label} <span className="opacity-60">{n}</span>
            </button>
          );
        })}
      </div>
      <Table head={["Kode", "Pemesan", "Sesi", "Status", "Total", "Sisa"]} right={[4, 5]}>
        {shown.map((r) => (
          <tr key={r.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
            <td className={td}><Link href={`/pesanan/${r.id}/`} className="font-medium hover:underline">{r.code}</Link></td>
            <td className={td}>{r.customer}</td>
            <td className={`${td} text-zinc-500`}>{r.trip}</td>
            <td className={td}><StatusBadge value={r.status} map={orderStatus} /></td>
            <td className={tdNum}>{formatRupiah(r.total)}</td>
            <td className={`${tdNum} ${r.balance > 0 ? "text-amber-700 dark:text-amber-400" : r.balance < 0 ? "text-rose-600" : "text-emerald-600"}`}>
              {r.balance === 0 ? "Lunas" : r.balance < 0 ? `Refund ${formatRupiah(-r.balance)}` : formatRupiah(r.balance)}
            </td>
          </tr>
        ))}
        {shown.length === 0 && (
          <tr><td colSpan={6} className="px-4 py-6 text-center text-zinc-500">Tidak ada pesanan.</td></tr>
        )}
      </Table>
    </div>
  );
}
