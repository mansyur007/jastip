import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { Card, PageHeader, Section, StatusBadge, Table, td, tdNum } from "@/components/ui";
import { formatRupiah } from "@/lib/fees";
import { deliveryMethod, formatDateTime, orderItemStatus, orderStatus, paymentMethod, paymentType } from "@/lib/labels";
import { getCustomer, getOrder, getTrip, orders } from "@/lib/mock-data";
import { invoiceText, summarizeOrder } from "@/lib/summary";
import { waLink } from "@/lib/whatsapp";

export const dynamicParams = false;

export function generateStaticParams() {
  return orders.map((o) => ({ id: o.id }));
}

export async function generateMetadata(props: PageProps<"/pesanan/[id]">) {
  const { id } = await props.params;
  return { title: getOrder(id)?.code ?? "Pesanan" };
}

function Row({ label, value, strong, className = "" }: { label: string; value: string; strong?: boolean; className?: string }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "font-semibold" : ""} ${className}`}>
      <span className={strong ? "" : "text-zinc-600 dark:text-zinc-400"}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

export default async function OrderPage(props: PageProps<"/pesanan/[id]">) {
  const { id } = await props.params;
  const order = getOrder(id);
  if (!order) notFound();
  const trip = getTrip(order.trip_id)!;
  const c = getCustomer(order.customer_id);
  const s = summarizeOrder(order, trip);
  const invoice = invoiceText(order);
  const wa = waLink(c.phone, invoice);

  return (
    <>
      <PageHeader
        title={`${order.code} · ${c.name}`}
        back={{ href: `/sesi/${trip.id}/`, label: trip.title }}
        subtitle={<>Dipesan {formatDateTime(order.created_at)} · {deliveryMethod[order.delivery_method]}</>}
      >
        <StatusBadge value={order.status} map={orderStatus} />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Section title="Barang">
            <Table head={["Barang", "Qty", "Harga", "Fee", "Subtotal", "Status"]} right={[1, 2, 3, 4]}>
              {order.items.map((i) => {
                const price = i.actual_price ?? i.est_price;
                const off = i.status === "unavailable";
                return (
                  <tr key={i.id} className={off ? "text-zinc-400 line-through decoration-zinc-300" : ""}>
                    <td className={td}>
                      <div className="font-medium">{i.name}</div>
                      {i.note && <div className="text-xs text-zinc-500 no-underline">{i.note}</div>}
                    </td>
                    <td className={tdNum}>{i.qty}</td>
                    <td className={tdNum}>
                      {formatRupiah(price)}
                      {i.actual_price === undefined && <span className="ml-1 text-xs text-zinc-400">est.</span>}
                    </td>
                    <td className={tdNum}>{formatRupiah(i.fee)}</td>
                    <td className={tdNum}>{formatRupiah((price + i.fee) * i.qty)}</td>
                    <td className={td}><StatusBadge value={i.status} map={orderItemStatus} /></td>
                  </tr>
                );
              })}
            </Table>
          </Section>

          <Section title="Pembayaran">
            {order.payments.length === 0 ? (
              <Card className="p-4 text-sm text-zinc-500">Belum ada pembayaran. DP yang perlu ditagih: {formatRupiah(s.dpRequired)}.</Card>
            ) : (
              <Table head={["Waktu", "Jenis", "Metode", "Nominal"]} right={[3]}>
                {order.payments.map((p) => (
                  <tr key={p.id}>
                    <td className={`${td} whitespace-nowrap`}>{formatDateTime(p.paid_at)}</td>
                    <td className={td}>{paymentType[p.type]}</td>
                    <td className={td}>{paymentMethod[p.method]}</td>
                    <td className={`${tdNum} ${p.type === "refund" ? "text-rose-600" : ""}`}>
                      {p.type === "refund" ? "−" : ""}{formatRupiah(p.amount)}
                    </td>
                  </tr>
                ))}
              </Table>
            )}
          </Section>

          {order.shipment && (
            <Section title="Pengiriman">
              <Card className="grid gap-3 p-4 text-sm sm:grid-cols-3">
                <div><div className="text-xs text-zinc-500">Kurir</div>{order.shipment.courier}</div>
                <div><div className="text-xs text-zinc-500">Resi</div><span className="font-mono">{order.shipment.tracking_no ?? "–"}</span></div>
                <div><div className="text-xs text-zinc-500">Dikirim</div>{order.shipment.shipped_at ? formatDateTime(order.shipment.shipped_at) : "–"}</div>
              </Card>
            </Section>
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          <Card className="flex flex-col gap-2 p-4 text-sm">
            <Row label="Subtotal barang" value={formatRupiah(s.itemsTotal)} />
            <Row label="Fee jastip" value={formatRupiah(s.feeTotal)} />
            <Row label="Ongkir" value={formatRupiah(s.shippingFee)} />
            {s.discount > 0 && <Row label="Diskon" value={`−${formatRupiah(s.discount)}`} />}
            <hr className="my-1 border-zinc-200 dark:border-zinc-800" />
            <Row label="Total" value={formatRupiah(s.grandTotal)} strong />
            <Row label="Sudah dibayar" value={formatRupiah(s.paidTotal)} />
            <Row
              label={s.balance > 0 ? "Sisa tagihan" : s.balance < 0 ? "Perlu refund" : "Status"}
              value={s.balance === 0 ? "Lunas ✓" : formatRupiah(Math.abs(s.balance))}
              strong
              className={s.balance > 0 ? "text-amber-700 dark:text-amber-400" : s.balance < 0 ? "text-rose-600" : "text-emerald-600"}
            />
          </Card>

          <Card className="flex flex-col gap-1 p-4 text-sm">
            <div className="text-xs text-zinc-500">Pemesan</div>
            <Link href="/pelanggan/" className="font-medium hover:underline">{c.name}</Link>
            <div>{c.phone}{c.instagram && <> · @{c.instagram}</>}</div>
            <div className="text-zinc-500">{c.city}</div>
          </Card>

          <Card className="flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">Pesan tagihan WhatsApp</span>
              <div className="flex gap-2">
                <CopyButton text={invoice} />
                {wa ? (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-[#25D366] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#1ebe5b]"
                  >
                    Kirim ke WA ↗
                  </a>
                ) : (
                  <span className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm text-zinc-400 dark:bg-zinc-800" title="Nomor WA pemesan belum terdaftar atau tidak valid">
                    Nomor WA tidak ada
                  </span>
                )}
              </div>
            </div>
            <div className="text-xs text-zinc-500">Dikirim ke {c.phone || "–"} ({c.name})</div>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-zinc-50 p-3 font-sans text-xs leading-relaxed dark:bg-zinc-950">{invoice}</pre>
          </Card>
        </aside>
      </div>
    </>
  );
}
