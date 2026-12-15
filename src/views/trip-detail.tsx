"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonClass } from "@/components/form";
import { Card, PageHeader, Section, Stat, StatusBadge, Table, td, tdNum } from "@/components/ui";
import { feePerUnit, formatRupiah } from "@/lib/fees";
import { deliveryMethod, feeRuleText, formatDate, formatDateTime, itemStatus, orderStatus, sourceType, tripStatus } from "@/lib/labels";
import { newOrderHref, orderHref } from "@/lib/routes";
import { customerOf, itemsOf, ordersOf, tripOf, useDB } from "@/lib/store";
import { orderedQtyByItem, shoppingList, summarizeOrder, summarizeTrip } from "@/lib/summary";
import { NotFoundCard } from "./not-found";

export function TripDetailFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  return <TripDetail id={id} />;
}

export function TripDetail({ id }: { id: string }) {
  const db = useDB();
  const trip = tripOf(db, id);
  if (!trip) return <NotFoundCard what="Sesi" back={{ href: "/sesi/", label: "Semua sesi" }} />;

  const items = itemsOf(db, trip.id);
  const orders = ordersOf(db, trip.id);
  const s = summarizeTrip(trip, orders);
  const ordered = orderedQtyByItem(orders);
  const shopping = shoppingList(items, orders);
  const canOrder = !["done", "cancelled"].includes(trip.status);

  return (
    <>
      <PageHeader
        title={trip.title}
        back={{ href: "/sesi/", label: "Semua sesi" }}
        subtitle={<>{sourceType[trip.source_type]} · {trip.location} · belanja {formatDate(trip.trip_date)}</>}
      >
        <div className="flex items-center gap-2">
          <StatusBadge value={trip.status} map={tripStatus} />
          {canOrder && <Link href={newOrderHref(trip.id)} className={buttonClass()}>+ Pesanan</Link>}
        </div>
      </PageHeader>

      <Card className="grid gap-4 p-4 text-sm sm:grid-cols-3">
        <div><div className="text-xs text-zinc-500">Jendela PO</div>{formatDateTime(trip.po_open_at)} – {formatDateTime(trip.po_close_at)}</div>
        <div><div className="text-xs text-zinc-500">Fee jastip</div>{feeRuleText(trip)}</div>
        <div><div className="text-xs text-zinc-500">DP</div>{trip.dp_percent}% dari barang + fee</div>
        {trip.notes && <div className="sm:col-span-3"><div className="text-xs text-zinc-500">Catatan</div>{trip.notes}</div>}
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Pesanan" value={String(s.orderCount)} hint={`${s.customerCount} pemesan`} />
        <Stat label="Omzet" value={formatRupiah(s.gross)} />
        <Stat label="Fee jastip" value={formatRupiah(s.fee)} />
        <Stat label="Belum dibayar" value={formatRupiah(s.outstanding)} />
      </div>

      <Section title="Katalog">
        {items.length === 0 ? (
          <Card className="p-4 text-sm text-zinc-500">Belum ada barang di katalog.</Card>
        ) : (
          <Table head={["Barang", "Toko", "Harga est.", "Fee", "Dipesan / kuota", "Status"]} right={[2, 3, 4]}>
            {items.map((i) => {
              const q = ordered.get(i.id) ?? 0;
              const full = i.quota != null && q >= i.quota;
              return (
                <tr key={i.id}>
                  <td className={`${td} font-medium`}>{i.name}</td>
                  <td className={td}>{i.store || "–"}</td>
                  <td className={tdNum}>{formatRupiah(i.est_price)}</td>
                  <td className={tdNum}>{formatRupiah(i.fee_override ?? feePerUnit(trip, i.est_price))}</td>
                  <td className={`${tdNum} ${full ? "text-rose-600" : ""}`}>{q} / {i.quota ?? "∞"}</td>
                  <td className={td}><StatusBadge value={i.status} map={itemStatus} /></td>
                </tr>
              );
            })}
          </Table>
        )}
      </Section>

      <Section title="Daftar belanja hari-H">
        {shopping.length === 0 ? (
          <Card className="p-4 text-sm text-zinc-500">Belum ada barang yang dipesan.</Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {shopping.map((g) => (
              <Card key={g.store} className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-medium">{g.store || "Toko lain"}</span>
                  <span className="text-xs text-zinc-500 tabular-nums">± {formatRupiah(g.total)}</span>
                </div>
                <ul className="flex flex-col gap-1 text-sm">
                  {g.lines.map((l) => (
                    <li key={l.name} className="flex justify-between gap-2">
                      <span>☐ {l.name}</span>
                      <span className="font-medium tabular-nums">× {l.qty}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <Section title="Pesanan">
        {orders.length === 0 ? (
          <Card className="p-4 text-sm text-zinc-500">
            Belum ada pesanan.{" "}
            {canOrder && <Link href={newOrderHref(trip.id)} className="underline">Tambah pesanan</Link>}
          </Card>
        ) : (
          <Table head={["Kode", "Pemesan", "Kirim", "Status", "Total", "Dibayar", "Sisa"]} right={[4, 5, 6]}>
            {orders.map((o) => {
              const os = summarizeOrder(o, trip);
              return (
                <tr key={o.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                  <td className={td}><Link href={orderHref(o.id)} className="font-medium hover:underline">{o.code}</Link></td>
                  <td className={td}>{customerOf(db, o.customer_id)?.name ?? "?"}</td>
                  <td className={`${td} whitespace-nowrap`}>{deliveryMethod[o.delivery_method]}</td>
                  <td className={td}><StatusBadge value={o.status} map={orderStatus} /></td>
                  <td className={tdNum}>{formatRupiah(os.grandTotal)}</td>
                  <td className={tdNum}>{formatRupiah(os.paidTotal)}</td>
                  <td className={`${tdNum} ${os.balance > 0 ? "text-amber-700 dark:text-amber-400" : os.balance < 0 ? "text-rose-600" : "text-emerald-600"}`}>
                    {os.balance === 0 ? "Lunas" : os.balance < 0 ? `Refund ${formatRupiah(-os.balance)}` : formatRupiah(os.balance)}
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Section>
    </>
  );
}
