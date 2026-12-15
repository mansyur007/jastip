// Same math as the order_summaries view in the migration.
// Pure functions: they take the data they need, so the same math works
// for the localStorage prototype and, later, Supabase rows.
import type { Customer, Item, Order, Trip } from "./types";

export type OrderSummary = {
  itemsTotal: number;
  feeTotal: number;
  shippingFee: number;
  discount: number;
  grandTotal: number;
  paidTotal: number;
  balance: number; // > 0: kurang bayar, < 0: perlu refund
  dpRequired: number;
};

export function summarizeOrder(order: Order, trip: Trip): OrderSummary {
  const active = order.items.filter((i) => i.status !== "unavailable");
  const itemsTotal = active.reduce((s, i) => s + (i.actual_price ?? i.est_price) * i.qty, 0);
  const feeTotal = active.reduce((s, i) => s + i.fee * i.qty, 0);
  const grandTotal = itemsTotal + feeTotal + order.shipping_fee - order.discount;
  const paidTotal = order.payments.reduce((s, p) => s + (p.type === "refund" ? -p.amount : p.amount), 0);
  const dpRequired = Math.round(((itemsTotal + feeTotal) * trip.dp_percent) / 100);
  return {
    itemsTotal,
    feeTotal,
    shippingFee: order.shipping_fee,
    discount: order.discount,
    grandTotal,
    paidTotal,
    balance: grandTotal - paidTotal,
    dpRequired,
  };
}

/** `tripOrders`: the trip's orders. */
export function summarizeTrip(trip: Trip, tripOrders: Order[]) {
  const orders = tripOrders.filter((o) => o.status !== "cancelled");
  const sums = orders.map((o) => summarizeOrder(o, trip));
  const add = (k: keyof OrderSummary) => sums.reduce((s, x) => s + x[k], 0);
  return {
    orderCount: orders.length,
    customerCount: new Set(orders.map((o) => o.customer_id)).size,
    gross: add("grandTotal"),
    fee: add("feeTotal"),
    paid: add("paidTotal"),
    outstanding: sums.reduce((s, x) => s + Math.max(x.balance, 0), 0),
  };
}

/** Jumlah unit yang dipesan per item (untuk kuota & daftar belanja). */
export function orderedQtyByItem(tripOrders: Order[]) {
  const map = new Map<string, number>();
  for (const o of tripOrders) {
    if (o.status === "cancelled") continue;
    for (const li of o.items) {
      if (!li.item_id || li.status === "unavailable") continue;
      map.set(li.item_id, (map.get(li.item_id) ?? 0) + li.qty);
    }
  }
  return map;
}

/** Daftar belanja hari-H, dikelompokkan per toko. */
export function shoppingList(tripItems: Item[], tripOrders: Order[]) {
  const qty = orderedQtyByItem(tripOrders);
  const byStore = new Map<string, { name: string; qty: number; est_price: number }[]>();
  for (const item of tripItems) {
    const q = qty.get(item.id) ?? 0;
    if (q === 0) continue;
    const list = byStore.get(item.store) ?? [];
    list.push({ name: item.name, qty: q, est_price: item.est_price });
    byStore.set(item.store, list);
  }
  return [...byStore.entries()].map(([store, lines]) => ({
    store,
    lines,
    total: lines.reduce((s, l) => s + l.qty * l.est_price, 0),
  }));
}

/** Pesan tagihan siap kirim via WhatsApp. */
export function invoiceText(order: Order, trip: Trip, c: Customer): string {
  const s = summarizeOrder(order, trip);
  const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
  const lines = order.items.map((i) => {
    const price = i.actual_price ?? i.est_price;
    const mark = i.status === "unavailable" ? " (kosong, tidak ditagih)" : "";
    return `• ${i.name} x${i.qty} @ ${rp(price)} + fee ${rp(i.fee)}${mark}`;
  });
  const status =
    s.balance > 0 ? `Sisa tagihan: *${rp(s.balance)}*` : s.balance < 0 ? `Refund: *${rp(-s.balance)}*` : "Status: *LUNAS* ✅";
  return [
    `Halo kak ${c.name} 👋`,
    `Rekap pesanan *${order.code}*, ${trip.title}`,
    "",
    ...lines,
    "",
    `Subtotal barang: ${rp(s.itemsTotal)}`,
    `Fee jastip: ${rp(s.feeTotal)}`,
    `Ongkir: ${rp(s.shippingFee)}`,
    ...(s.discount ? [`Diskon: -${rp(s.discount)}`] : []),
    `Total: ${rp(s.grandTotal)}`,
    `Sudah dibayar: ${rp(s.paidTotal)}`,
    status,
    ...(order.status === "pending_dp" && s.dpRequired > s.paidTotal
      ? ["", `Mohon transfer DP ${trip.dp_percent}%: *${rp(s.dpRequired - s.paidTotal)}* supaya pesanan dikunci 🙏`]
      : []),
  ].join("\n");
}
