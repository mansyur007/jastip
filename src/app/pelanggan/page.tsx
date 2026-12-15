import Link from "next/link";
import { PageHeader, Table, td, tdNum } from "@/components/ui";
import { formatRupiah } from "@/lib/fees";
import { customers, ordersOfCustomer } from "@/lib/mock-data";
import { summarizeOrder } from "@/lib/summary";

export const metadata = { title: "Pelanggan" };

export default function CustomersPage() {
  const rows = customers
    .map((c) => {
      const os = ordersOfCustomer(c.id).filter((o) => o.status !== "cancelled");
      const sums = os.map((o) => summarizeOrder(o));
      return {
        c,
        orders: os,
        spent: sums.reduce((s, x) => s + x.paidTotal, 0),
        outstanding: sums.reduce((s, x) => s + Math.max(x.balance, 0), 0),
      };
    })
    .sort((a, b) => b.spent - a.spent);

  return (
    <>
      <PageHeader title="Pelanggan" subtitle="Daftar pemesan beserta riwayat dan sisa tagihan." />
      <Table head={["Nama", "Kontak", "Kota", "Pesanan", "Total dibayar", "Belum dibayar"]} right={[4, 5]}>
        {rows.map(({ c, orders, spent, outstanding }) => (
          <tr key={c.id}>
            <td className={`${td} font-medium`}>{c.name}</td>
            <td className={`${td} whitespace-nowrap`}>
              {c.phone}
              {c.instagram && <div className="text-xs text-zinc-500">@{c.instagram}</div>}
            </td>
            <td className={td}>{c.city}</td>
            <td className={td}>
              <div className="flex flex-wrap gap-1">
                {orders.map((o) => (
                  <Link key={o.id} href={`/pesanan/${o.id}/`} className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700">
                    {o.code}
                  </Link>
                ))}
              </div>
            </td>
            <td className={tdNum}>{formatRupiah(spent)}</td>
            <td className={`${tdNum} ${outstanding > 0 ? "text-amber-700 dark:text-amber-400" : ""}`}>{formatRupiah(outstanding)}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
