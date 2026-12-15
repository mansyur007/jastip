import Link from "next/link";
import { Badge, Card, PageHeader, Section, Stat, StatusBadge } from "@/components/ui";
import { formatRupiah } from "@/lib/fees";
import { formatDate, orderStatus, sourceType, tripStatus } from "@/lib/labels";
import { getCustomer, getTrip, orders, trips } from "@/lib/mock-data";
import { summarizeOrder, summarizeTrip } from "@/lib/summary";

export default function Dashboard() {
  const active = trips.filter((t) => !["done", "cancelled"].includes(t.status));
  const activeIds = new Set(active.map((t) => t.id));
  const activeOrders = orders.filter((o) => activeIds.has(o.trip_id) && o.status !== "cancelled");
  const outstanding = activeOrders.reduce((s, o) => s + Math.max(summarizeOrder(o).balance, 0), 0);
  const fee = trips.reduce((s, t) => s + summarizeTrip(t).fee, 0);

  const needAction = orders
    .filter((o) => ["pending_dp", "awaiting_payment"].includes(o.status) || (o.status === "paid" && summarizeOrder(o).balance < 0))
    .slice(0, 6);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Ringkasan semua sesi Open Jastip." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Sesi aktif" value={String(active.length)} />
        <Stat label="Pesanan aktif" value={String(activeOrders.length)} />
        <Stat label="Belum dibayar" value={formatRupiah(outstanding)} hint="dari sesi aktif" />
        <Stat label="Total fee jastip" value={formatRupiah(fee)} hint="semua sesi" />
      </div>

      <Section title="Sesi aktif" action={<Link href="/sesi/" className="text-sm text-zinc-500 hover:underline">Semua sesi →</Link>}>
        <div className="grid gap-3 md:grid-cols-2">
          {active.map((t) => {
            const s = summarizeTrip(t);
            return (
              <Link key={t.id} href={`/sesi/${t.id}/`}>
                <Card className="flex h-full flex-col gap-3 p-4 transition hover:border-zinc-400 dark:hover:border-zinc-600">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{t.title}</div>
                      <div className="text-sm text-zinc-500">{sourceType[t.source_type]} · {t.location} · {formatDate(t.trip_date)}</div>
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
      </Section>

      <Section title="Perlu tindakan">
        <Card className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {needAction.map((o) => {
            const s = summarizeOrder(o);
            const c = getCustomer(o.customer_id);
            const action =
              o.status === "pending_dp" ? `Tagih DP ${formatRupiah(s.dpRequired)}`
              : s.balance > 0 ? `Tagih pelunasan ${formatRupiah(s.balance)}`
              : `Refund ${formatRupiah(-s.balance)}`;
            return (
              <Link key={o.id} href={`/pesanan/${o.id}/`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                <div className="flex flex-col">
                  <span className="font-medium">{o.code} · {c.name}</span>
                  <span className="text-xs text-zinc-500">{getTrip(o.trip_id)!.title}</span>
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
    </>
  );
}
