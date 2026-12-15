"use client";

import Link from "next/link";
import { Badge, Card, PageHeader, Section, Stat, StatusBadge } from "@/components/ui";
import { Button, buttonClass } from "@/components/form";
import { formatRupiah } from "@/lib/fees";
import { formatDate, orderStatus, sourceType, tripStatus } from "@/lib/labels";
import { orderHref, tripHref } from "@/lib/routes";
import { customerOf, ordersOf, resetDB, tripOf, useDB } from "@/lib/store";
import { summarizeOrder, summarizeTrip } from "@/lib/summary";

export function DashboardView() {
  const db = useDB();
  const active = db.trips.filter((t) => !["done", "cancelled"].includes(t.status));
  const activeIds = new Set(active.map((t) => t.id));
  const sumOf = (o: (typeof db.orders)[number]) => summarizeOrder(o, tripOf(db, o.trip_id)!);
  const activeOrders = db.orders.filter((o) => activeIds.has(o.trip_id) && o.status !== "cancelled");
  const outstanding = activeOrders.reduce((s, o) => s + Math.max(sumOf(o).balance, 0), 0);
  const fee = db.trips.reduce((s, t) => s + summarizeTrip(t, ordersOf(db, t.id)).fee, 0);

  const needAction = db.orders
    .filter((o) => o.status !== "cancelled")
    .map((o) => ({ o, s: sumOf(o) }))
    .filter(({ o, s }) => o.status === "pending_dp" || o.status === "awaiting_payment" || s.balance < 0)
    .slice(0, 8);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Ringkasan semua sesi Open Jastip.">
        <div className="flex gap-2">
          <Link href="/pesanan/baru/" className={buttonClass("secondary")}>+ Pesanan</Link>
          <Link href="/sesi/baru/" className={buttonClass()}>+ Sesi baru</Link>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Sesi aktif" value={String(active.length)} />
        <Stat label="Pesanan aktif" value={String(activeOrders.length)} />
        <Stat label="Belum dibayar" value={formatRupiah(outstanding)} hint="dari sesi aktif" />
        <Stat label="Total fee jastip" value={formatRupiah(fee)} hint="semua sesi" />
      </div>

      <Section title="Sesi aktif" action={<Link href="/sesi/" className="text-sm text-zinc-500 hover:underline">Semua sesi →</Link>}>
        {active.length === 0 ? (
          <Card className="p-4 text-sm text-zinc-500">
            Belum ada sesi aktif. <Link href="/sesi/baru/" className="underline">Buat sesi baru</Link>.
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {active.map((t) => {
              const s = summarizeTrip(t, ordersOf(db, t.id));
              return (
                <Link key={t.id} href={tripHref(t.id)}>
                  <Card className="flex h-full flex-col gap-3 p-4 transition hover:border-zinc-400 dark:hover:border-zinc-600">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium">{t.title}</div>
                        <div className="text-sm text-zinc-500">
                          {sourceType[t.source_type]} · {t.location} · {formatDate(t.trip_date)}
                        </div>
                      </div>
                      <StatusBadge value={t.status} map={tripStatus} />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div><div className="text-xs text-zinc-500">Pesanan</div><div className="font-medium tabular-nums">{s.orderCount}</div></div>
                      <div><div className="text-xs text-zinc-500">Omzet</div><div className="font-medium tabular-nums">{formatRupiah(s.gross)}</div></div>
                      <div><div className="text-xs text-zinc-500">Belum dibayar</div><div className="font-medium tabular-nums">{formatRupiah(s.outstanding)}</div></div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </Section>

      <Section title="Perlu tindakan">
        <Card className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {needAction.length === 0 && <div className="px-4 py-3 text-sm text-zinc-500">Semua beres 🎉</div>}
          {needAction.map(({ o, s }) => {
            const action =
              o.status === "pending_dp"
                ? `Tagih DP ${formatRupiah(Math.max(s.dpRequired - s.paidTotal, 0))}`
                : s.balance > 0
                  ? `Tagih pelunasan ${formatRupiah(s.balance)}`
                  : `Refund ${formatRupiah(-s.balance)}`;
            return (
              <Link key={o.id} href={orderHref(o.id)} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                <div className="flex flex-col">
                  <span className="font-medium">{o.code} · {customerOf(db, o.customer_id)?.name ?? "?"}</span>
                  <span className="text-xs text-zinc-500">{tripOf(db, o.trip_id)?.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge value={o.status} map={orderStatus} />
                  <Badge label={action} tone="neutral" />
                </div>
              </Link>
            );
          })}
        </Card>
      </Section>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-4 text-xs text-zinc-500 dark:border-zinc-800">
        <span>Data prototype disimpan di browser ini (localStorage), tidak terkirim ke mana pun.</span>
        <Button
          variant="danger"
          onClick={() => {
            if (confirm("Hapus semua data yang kamu buat dan kembali ke data contoh?")) resetDB();
          }}
        >
          Reset ke data contoh
        </Button>
      </div>
    </>
  );
}
