"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { Button, Field, Input, MoneyInput, Select } from "@/components/form";
import { Card, PageHeader, Section, StatusBadge, Table, td, tdNum } from "@/components/ui";
import { formatRupiah } from "@/lib/fees";
import { deliveryMethod, formatDateTime, orderItemStatus, orderStatus, paymentMethod, paymentType } from "@/lib/labels";
import { tripHref } from "@/lib/routes";
import { addPayment, customerOf, orderOf, tripOf, useDB } from "@/lib/store";
import { invoiceText, summarizeOrder, type OrderSummary } from "@/lib/summary";
import type { Order, PaymentMethod, PaymentType } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";
import { NotFoundCard } from "./not-found";

export function OrderDetailFromQuery() {
  const id = useSearchParams().get("id") ?? "";
  return <OrderDetail id={id} />;
}

function Row({ label, value, strong, className = "" }: { label: string; value: string; strong?: boolean; className?: string }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? "font-semibold" : ""} ${className}`}>
      <span className={strong ? "" : "text-zinc-600 dark:text-zinc-400"}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const db = useDB();
  const order = orderOf(db, id);
  if (!order) return <NotFoundCard what="Pesanan" back={{ href: "/pesanan/", label: "Semua pesanan" }} />;
  const trip = tripOf(db, order.trip_id)!;
  const c = customerOf(db, order.customer_id) ?? { id: "", name: "?", phone: "", city: "" };
  const s = summarizeOrder(order, trip);
  const invoice = invoiceText(order, trip, c);
  const wa = waLink(c.phone, invoice);

  return (
    <>
      <PageHeader
        title={`${order.code} · ${c.name}`}
        back={{ href: tripHref(trip.id), label: trip.title }}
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
                      {i.note && <div className="text-xs text-zinc-500">{i.note}</div>}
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
            {order.notes && <p className="text-sm text-zinc-600 dark:text-zinc-400">Catatan: {order.notes}</p>}
          </Section>

          <Section title="Pembayaran">
            {order.payments.length === 0 ? (
              <Card className="p-4 text-sm text-zinc-500">
                Belum ada pembayaran. DP yang perlu ditagih: {formatRupiah(s.dpRequired)}.
              </Card>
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
            {order.status !== "cancelled" && <PaymentForm order={order} summary={s} />}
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
            <div>{c.phone || "–"}{c.instagram && <> · @{c.instagram}</>}</div>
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

/** Saran jenis & nominal pembayaran berikutnya. */
function suggest(order: Order, s: OrderSummary): { type: PaymentType; amount: number } {
  if (s.balance < 0) return { type: "refund", amount: -s.balance };
  if (order.status === "pending_dp") return { type: "dp", amount: Math.max(s.dpRequired - s.paidTotal, 0) };
  return { type: "settlement", amount: Math.max(s.balance, 0) };
}

const nowLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

function PaymentForm({ order, summary }: { order: Order; summary: OrderSummary }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<PaymentType>("dp");
  const [method, setMethod] = useState<PaymentMethod>("transfer");
  const [amount, setAmount] = useState<number | "">("");
  const [paidAt, setPaidAt] = useState("");
  const [error, setError] = useState("");

  function start() {
    const sug = suggest(order, summary);
    setType(sug.type);
    setAmount(sug.amount || "");
    setPaidAt(nowLocal());
    setError("");
    setOpen(true);
  }

  function submit() {
    if (!amount || amount <= 0) return setError("Nominal harus lebih dari 0.");
    if (!paidAt) return setError("Isi waktu pembayaran.");
    addPayment(order.id, { type, method, amount, paid_at: new Date(paidAt).toISOString() });
    setOpen(false);
  }

  if (!open) {
    return (
      <div>
        <Button variant="secondary" onClick={start}>+ Catat pembayaran</Button>
      </div>
    );
  }

  return (
    <Card className="flex flex-col gap-4 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Jenis">
          <Select
            value={type}
            onChange={(e) => {
              const t = e.target.value as PaymentType;
              setType(t);
              const s = summary;
              setAmount(
                (t === "refund" ? Math.max(-s.balance, 0)
                  : t === "dp" ? Math.max(s.dpRequired - s.paidTotal, 0)
                  : Math.max(s.balance, 0)) || "",
              );
            }}
          >
            {Object.entries(paymentType).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <Field label="Metode">
          <Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            {Object.entries(paymentMethod).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <Field label="Nominal" hint={type === "refund" ? "Uang yang dikembalikan ke pemesan." : undefined} error={error || undefined}>
          <MoneyInput value={amount} onChange={setAmount} autoFocus />
        </Field>
        <Field label="Waktu">
          <Input type="datetime-local" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} />
        </Field>
      </div>
      <div className="flex gap-2">
        <Button onClick={submit}>Simpan pembayaran</Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
      </div>
    </Card>
  );
}
