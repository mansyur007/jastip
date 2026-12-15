"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, ErrorText, Field, Input, MoneyInput, Select, Textarea, type Errors } from "@/components/form";
import { Card, PageHeader, Section } from "@/components/ui";
import { feePerUnit, formatRupiah } from "@/lib/fees";
import { deliveryMethod } from "@/lib/labels";
import { orderHref } from "@/lib/routes";
import { addCustomer, addOrder, itemsOf, newId, nextOrderCode, ordersOf, tripOf, useDB } from "@/lib/store";
import { orderedQtyByItem, summarizeOrder } from "@/lib/summary";
import type { DeliveryMethod, Order, OrderItem } from "@/lib/types";
import { CustomerFields, cleanCustomer, emptyCustomer, validateCustomer, type CustomerDraft } from "./customer-fields";

type CustomLine = { key: number; name: string; est_price: number | ""; qty: number };
let seq = 0;

function Stepper({ value, max, disabled, onChange }: { value: number; max?: number; disabled?: boolean; onChange: (n: number) => void }) {
  const btn = "h-8 w-8 rounded-lg border border-zinc-300 text-sm disabled:opacity-40 dark:border-zinc-700";
  return (
    <div className="flex items-center gap-1">
      <button type="button" className={btn} disabled={disabled || value <= 0} onClick={() => onChange(value - 1)} aria-label="Kurangi">−</button>
      <span className="w-8 text-center tabular-nums">{value}</span>
      <button type="button" className={btn} disabled={disabled || (max !== undefined && value >= max)} onClick={() => onChange(value + 1)} aria-label="Tambah">+</button>
    </div>
  );
}

export function NewOrderView() {
  const db = useDB();
  const router = useRouter();
  const params = useSearchParams();
  const openTrips = db.trips.filter((t) => !["done", "cancelled"].includes(t.status));

  const [tripId, setTripId] = useState(() => {
    const q = params.get("sesi");
    return openTrips.some((t) => t.id === q) ? q! : (openTrips[0]?.id ?? "");
  });
  const [customerMode, setCustomerMode] = useState<"existing" | "new">("existing");
  const [customerId, setCustomerId] = useState("");
  const [newCustomer, setNewCustomer] = useState<CustomerDraft>(emptyCustomer);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [custom, setCustom] = useState<CustomLine[]>([]);
  const [delivery, setDelivery] = useState<DeliveryMethod>("kurir");
  const [shipping, setShipping] = useState<number | "">(0);
  const [discount, setDiscount] = useState<number | "">(0);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [custErrors, setCustErrors] = useState<Errors<keyof CustomerDraft>>({});

  const trip = tripOf(db, tripId);

  if (!trip) {
    return (
      <>
        <PageHeader title="Pesanan baru" back={{ href: "/pesanan/", label: "Pesanan" }} />
        <Card className="p-6 text-sm">
          Belum ada sesi yang sedang berjalan. <Link href="/sesi/baru/" className="underline">Buat sesi baru</Link> dulu.
        </Card>
      </>
    );
  }

  const catalog = itemsOf(db, trip.id).filter((i) => i.status !== "hidden");
  const ordered = orderedQtyByItem(ordersOf(db, trip.id));
  const remaining = (itemId: string, quota?: number) => (quota == null ? undefined : Math.max(quota - (ordered.get(itemId) ?? 0), 0));

  const lines: OrderItem[] = [
    ...catalog
      .filter((i) => (qty[i.id] ?? 0) > 0)
      .map((i) => ({
        id: `cat-${i.id}`,
        item_id: i.id,
        name: i.name,
        qty: qty[i.id],
        est_price: i.est_price,
        fee: i.fee_override ?? feePerUnit(trip, i.est_price),
        status: "pending" as const,
      })),
    ...custom
      .filter((c) => c.name.trim() && c.est_price !== "" && c.qty > 0)
      .map((c) => ({
        id: `lain-${c.key}`,
        name: c.name.trim(),
        qty: c.qty,
        est_price: c.est_price || 0,
        fee: feePerUnit(trip, c.est_price || 0),
        status: "pending" as const,
      })),
  ];

  const draft: Order = {
    id: "draft",
    trip_id: trip.id,
    customer_id: "",
    code: nextOrderCode(db, trip),
    status: "pending_dp",
    delivery_method: delivery,
    shipping_fee: shipping || 0,
    discount: discount || 0,
    created_at: "",
    items: lines,
    payments: [],
  };
  const s = summarizeOrder(draft, trip);

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e: Errors = {};
    let ce: Errors<keyof CustomerDraft> = {};
    if (customerMode === "existing" && !customerId) e.customer = "Pilih pemesan.";
    if (customerMode === "new") ce = validateCustomer(newCustomer);
    if (lines.length === 0) e.items = "Tambahkan minimal satu barang.";
    custom.forEach((c) => {
      if ((c.name.trim() || c.est_price !== "") && (!c.name.trim() || c.est_price === "")) e.custom = "Lengkapi nama dan harga barang titipan lain.";
    });
    if (s.grandTotal < 0) e.discount = "Diskon melebihi total.";
    setErrors(e);
    setCustErrors(ce);
    if (Object.keys(e).length || Object.keys(ce).length) {
      requestAnimationFrame(() => document.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    const cid = customerMode === "new" ? addCustomer(cleanCustomer(newCustomer)).id : customerId;
    const order = addOrder({
      trip_id: trip!.id,
      customer_id: cid,
      delivery_method: delivery,
      shipping_fee: shipping || 0,
      discount: discount || 0,
      notes: notes.trim() || undefined,
      items: lines.map((l) => ({ ...l, id: newId() })),
    });
    router.push(orderHref(order.id));
  }


  return (
    <>
      <PageHeader title="Pesanan baru" subtitle={<>Kode otomatis: <b>{draft.code}</b></>} back={{ href: "/pesanan/", label: "Pesanan" }} />

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="flex min-w-0 flex-col gap-8">
          <Section title="Sesi & pemesan">
            <Card className="flex flex-col gap-4 p-4">
              <Field label="Sesi">
                <Select
                  value={tripId}
                  onChange={(e) => {
                    setTripId(e.target.value);
                    setQty({});
                  }}
                >
                  {openTrips.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </Select>
              </Field>

              <div className="flex gap-2 text-sm">
                {(["existing", "new"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCustomerMode(m)}
                    className={`rounded-full border px-3 py-1 ${customerMode === m ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900" : "border-zinc-300 dark:border-zinc-700"}`}
                  >
                    {m === "existing" ? "Pelanggan lama" : "+ Pelanggan baru"}
                  </button>
                ))}
              </div>

              {customerMode === "existing" ? (
                <Field label="Pemesan" error={errors.customer}>
                  <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                    <option value="">Pilih pemesan…</option>
                    {[...db.customers].sort((a, b) => a.name.localeCompare(b.name)).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}{c.phone ? ` · ${c.phone}` : ""}</option>
                    ))}
                  </Select>
                </Field>
              ) : (
                <CustomerFields value={newCustomer} onChange={setNewCustomer} errors={custErrors} compact />
              )}
            </Card>
          </Section>

          <Section title="Barang dari katalog">
            {catalog.length === 0 ? (
              <Card className="p-4 text-sm text-zinc-500">Sesi ini belum punya katalog. Pakai &quot;Barang titipan lain&quot; di bawah.</Card>
            ) : (
              <Card className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {catalog.map((i) => {
                  const left = remaining(i.id, i.quota);
                  const soldOut = i.status === "sold_out" || left === 0;
                  return (
                    <div key={i.id} className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${soldOut ? "opacity-50" : ""}`}>
                      <div className="flex flex-col">
                        <span className="font-medium">{i.name}</span>
                        <span className="text-xs text-zinc-500">
                          {i.store && `${i.store} · `}{formatRupiah(i.est_price)} + fee {formatRupiah(i.fee_override ?? feePerUnit(trip, i.est_price))}
                          {" · "}
                          {soldOut ? <span className="text-rose-600">habis</span> : left === undefined ? "tanpa kuota" : `sisa ${left}`}
                        </span>
                      </div>
                      <Stepper value={qty[i.id] ?? 0} max={left} disabled={soldOut} onChange={(n) => setQty((q) => ({ ...q, [i.id]: n }))} />
                    </div>
                  );
                })}
              </Card>
            )}
            <ErrorText>{errors["items"]}</ErrorText>
          </Section>

          <Section title="Barang titipan lain">
            <Card className="flex flex-col gap-3 p-4">
              {custom.length === 0 && <p className="text-sm text-zinc-500">Untuk barang yang tidak ada di katalog.</p>}
              {custom.map((c) => (
                <div key={c.key} className="grid grid-cols-[1fr_140px_auto_auto] items-center gap-2">
                  <Input value={c.name} placeholder="Nama barang" aria-label="Nama barang"
                    onChange={(e) => setCustom((xs) => xs.map((x) => (x.key === c.key ? { ...x, name: e.target.value } : x)))} />
                  <MoneyInput value={c.est_price} placeholder="Harga" aria-label="Harga estimasi"
                    onChange={(v) => setCustom((xs) => xs.map((x) => (x.key === c.key ? { ...x, est_price: v } : x)))} />
                  <Stepper value={c.qty} onChange={(n) => setCustom((xs) => xs.map((x) => (x.key === c.key ? { ...x, qty: Math.max(1, n) } : x)))} />
                  <Button variant="ghost" aria-label="Hapus" onClick={() => setCustom((xs) => xs.filter((x) => x.key !== c.key))}>✕</Button>
                </div>
              ))}
              <ErrorText>{errors["custom"]}</ErrorText>
              <div>
                <Button variant="secondary" onClick={() => setCustom((xs) => [...xs, { key: ++seq, name: "", est_price: "", qty: 1 }])}>+ Barang lain</Button>
              </div>
            </Card>
          </Section>

          <Section title="Pengiriman">
            <Card className="grid gap-4 p-4 sm:grid-cols-3">
              <Field label="Metode">
                <Select value={delivery} onChange={(e) => setDelivery(e.target.value as DeliveryMethod)}>
                  {Object.entries(deliveryMethod).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </Select>
              </Field>
              <Field label="Ongkir" hint="Bisa diisi nanti.">
                <MoneyInput value={shipping} onChange={setShipping} />
              </Field>
              <Field label="Diskon" error={errors.discount}>
                <MoneyInput value={discount} onChange={setDiscount} />
              </Field>
              <Field label="Catatan" className="sm:col-span-3">
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Warna/ukuran, alternatif kalau habis, dll." />
              </Field>
            </Card>
          </Section>
        </div>

        <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-20 lg:self-start">
          <Card className="flex flex-col gap-2 p-4 text-sm">
            <div className="mb-1 font-medium">Ringkasan</div>
            {lines.length === 0 ? (
              <p className="text-zinc-500">Belum ada barang.</p>
            ) : (
              <ul className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                {lines.map((l) => (
                  <li key={l.id} className="flex justify-between gap-2"><span>{l.name} ×{l.qty}</span><span className="tabular-nums">{formatRupiah((l.est_price + l.fee) * l.qty)}</span></li>
                ))}
              </ul>
            )}
            <hr className="my-1 border-zinc-200 dark:border-zinc-800" />
            <div className="flex justify-between"><span className="text-zinc-500">Barang</span><span className="tabular-nums">{formatRupiah(s.itemsTotal)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Fee jastip</span><span className="tabular-nums">{formatRupiah(s.feeTotal)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">Ongkir</span><span className="tabular-nums">{formatRupiah(s.shippingFee)}</span></div>
            {s.discount > 0 && <div className="flex justify-between"><span className="text-zinc-500">Diskon</span><span className="tabular-nums">−{formatRupiah(s.discount)}</span></div>}
            <div className="flex justify-between font-semibold"><span>Total (estimasi)</span><span className="tabular-nums">{formatRupiah(s.grandTotal)}</span></div>
            <div className="flex justify-between text-amber-700 dark:text-amber-400"><span>DP {trip.dp_percent}%</span><span className="tabular-nums">{formatRupiah(s.dpRequired)}</span></div>
          </Card>
          <Button type="submit" className="w-full">Simpan pesanan</Button>
          <Button variant="ghost" className="w-full" onClick={() => router.back()}>Batal</Button>
        </aside>
      </form>
    </>
  );
}
