"use client";

import Link from "next/link";
import { buttonClass } from "@/components/form";
import { PageHeader, StatusBadge, Table, td, tdNum } from "@/components/ui";
import { formatRupiah } from "@/lib/fees";
import { feeRuleText, formatDate, sourceType, tripStatus } from "@/lib/labels";
import { tripHref } from "@/lib/routes";
import { ordersOf, useDB } from "@/lib/store";
import { summarizeTrip } from "@/lib/summary";

export function TripsView() {
  const db = useDB();
  const trips = [...db.trips].sort((a, b) => b.trip_date.localeCompare(a.trip_date));
  return (
    <>
      <PageHeader title="Sesi Open Jastip" subtitle="Setiap sesi = satu trip belanja (mall, event, outlet, kota lain).">
        <Link href="/sesi/baru/" className={buttonClass()}>+ Sesi baru</Link>
      </PageHeader>
      <Table head={["Sesi", "Tanggal", "Fee", "Status", "Pesanan", "Omzet", "Fee jastip"]} right={[4, 5, 6]}>
        {trips.map((t) => {
          const s = summarizeTrip(t, ordersOf(db, t.id));
          return (
            <tr key={t.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
              <td className={td}>
                <Link href={tripHref(t.id)} className="font-medium hover:underline">{t.title}</Link>
                <div className="text-xs text-zinc-500">{sourceType[t.source_type]} · {t.location}</div>
              </td>
              <td className={`${td} whitespace-nowrap`}>{formatDate(t.trip_date)}</td>
              <td className={`${td} text-xs`}>{feeRuleText(t)}</td>
              <td className={td}><StatusBadge value={t.status} map={tripStatus} /></td>
              <td className={tdNum}>{s.orderCount}</td>
              <td className={tdNum}>{formatRupiah(s.gross)}</td>
              <td className={tdNum}>{formatRupiah(s.fee)}</td>
            </tr>
          );
        })}
      </Table>
    </>
  );
}
