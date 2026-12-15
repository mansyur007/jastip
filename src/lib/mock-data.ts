// Data contoh untuk prototype statis. Nanti diganti query Supabase.
import { feePerUnit } from "./fees";
import type { Customer, Item, Order, OrderItem, Trip } from "./types";

export const trips: Trip[] = [
  {
    id: "gi-midnight",
    title: "Midnight Sale Grand Indonesia",
    source_type: "mall",
    location: "Grand Indonesia, Jakarta",
    trip_date: "2026-12-20",
    po_open_at: "2026-12-12T09:00:00+07:00",
    po_close_at: "2026-12-19T21:00:00+07:00",
    fee_type: "tiered",
    fee_flat: 0,
    fee_percent: 0,
    fee_tiers: [
      { max_price: 100000, fee: 10000 },
      { max_price: null, fee: 20000 },
    ],
    dp_percent: 50,
    notes: "Diskon s.d. 70%. Belanja mulai 21.00.",
    status: "open",
  },
  {
    id: "bandung-oleh",
    title: "Oleh-oleh Bandung",
    source_type: "kota_lain",
    location: "Bandung",
    trip_date: "2026-12-13",
    po_open_at: "2026-12-06T09:00:00+07:00",
    po_close_at: "2026-12-11T21:00:00+07:00",
    fee_type: "flat",
    fee_flat: 15000,
    fee_percent: 0,
    fee_tiers: [],
    dp_percent: 100,
    notes: "Bayar penuh di depan. Kirim Senin pagi dari Jakarta.",
    status: "settling",
  },
  {
    id: "popup-blokm",
    title: "Pop-up Store Blok M",
    source_type: "event",
    location: "Blok M Square, Jakarta",
    trip_date: "2026-11-29",
    po_open_at: "2026-11-22T09:00:00+07:00",
    po_close_at: "2026-11-28T21:00:00+07:00",
    fee_type: "percent",
    fee_flat: 0,
    fee_percent: 10,
    fee_tiers: [],
    dp_percent: 50,
    status: "done",
  },
];

export const items: Item[] = [
  { id: "i1", trip_id: "gi-midnight", name: "Kaos basic oversize", store: "Uniqlo", est_price: 99000, quota: 20, status: "available" },
  { id: "i2", trip_id: "gi-midnight", name: "Jaket puffer ringan", store: "Uniqlo", est_price: 399000, quota: 5, status: "available" },
  { id: "i3", trip_id: "gi-midnight", name: "Sneakers kanvas", store: "Converse", est_price: 549000, quota: 6, status: "available" },
  { id: "i4", trip_id: "gi-midnight", name: "Lip tint set", store: "Sephora", est_price: 189000, quota: 10, status: "available" },
  { id: "i5", trip_id: "gi-midnight", name: "Tumbler 500ml", store: "Starbucks", est_price: 329000, quota: 3, status: "sold_out" },
  { id: "i6", trip_id: "bandung-oleh", name: "Brownies kukus original", store: "Amanda", est_price: 45000, status: "available" },
  { id: "i7", trip_id: "bandung-oleh", name: "Bolu susu lembang", store: "Bolu Susu Lembang", est_price: 55000, status: "available" },
  { id: "i8", trip_id: "bandung-oleh", name: "Keripik pedas level 5", store: "Maicih", est_price: 25000, status: "available" },
  { id: "i9", trip_id: "popup-blokm", name: "Tote bag edisi terbatas", store: "Pop-up Lokal", est_price: 150000, quota: 10, status: "sold_out" },
  { id: "i10", trip_id: "popup-blokm", name: "Pin enamel set", store: "Pop-up Lokal", est_price: 60000, status: "available" },
];

export const customers: Customer[] = [
  { id: "c1", name: "Rina Putri", phone: "0812-1111-2222", instagram: "rinaputri", city: "Jakarta Selatan" },
  { id: "c2", name: "Dimas Pratama", phone: "0813-3333-4444", city: "Depok" },
  { id: "c3", name: "Sari Wulandari", phone: "0857-5555-6666", instagram: "sariwulan", city: "Tangerang" },
  { id: "c4", name: "Andi Saputra", phone: "0821-7777-8888", city: "Bekasi" },
  { id: "c5", name: "Maya Lestari", phone: "0878-9999-0000", instagram: "mayalestari", city: "Jakarta Barat" },
  { id: "c6", name: "Yoga Firmansyah", phone: "0819-1212-3434", city: "Bogor" },
];

const tripById = (id: string) => trips.find((t) => t.id === id)!;
const itemById = (id: string) => items.find((i) => i.id === id)!;

/** Buat baris pesanan dari katalog, fee dihitung dari aturan sesi. */
function line(
  id: string,
  itemId: string,
  qty: number,
  extra: Partial<OrderItem> = {},
): OrderItem {
  const item = itemById(itemId);
  const trip = tripById(item.trip_id);
  const fee = item.fee_override ?? feePerUnit(trip, item.est_price);
  return { id, item_id: itemId, name: item.name, qty, est_price: item.est_price, fee, status: "pending", ...extra };
}

export const orders: Order[] = [
  // --- Midnight Sale GI (PO masih buka) ---
  {
    id: "o1", trip_id: "gi-midnight", customer_id: "c1", code: "GI-001", status: "dp_paid",
    delivery_method: "instant", shipping_fee: 0, discount: 0, created_at: "2026-12-12T10:15:00+07:00",
    items: [line("o1a", "i1", 2), line("o1b", "i4", 1)],
    payments: [{ id: "p1", type: "dp", method: "qris", amount: 213500, paid_at: "2026-12-12T10:30:00+07:00" }],
  },
  {
    id: "o2", trip_id: "gi-midnight", customer_id: "c2", code: "GI-002", status: "pending_dp",
    delivery_method: "kurir", shipping_fee: 0, discount: 0, created_at: "2026-12-13T19:02:00+07:00",
    items: [line("o2a", "i3", 1)],
    payments: [],
  },
  {
    id: "o3", trip_id: "gi-midnight", customer_id: "c3", code: "GI-003", status: "dp_paid",
    delivery_method: "meetup", shipping_fee: 0, discount: 0, created_at: "2026-12-14T08:40:00+07:00",
    items: [line("o3a", "i2", 1), line("o3b", "i1", 1), line("o3c", "i5", 1, { status: "unavailable", note: "Sold out sebelum PO tutup" })],
    payments: [{ id: "p2", type: "dp", method: "transfer", amount: 264000, paid_at: "2026-12-14T09:00:00+07:00" }],
  },
  {
    id: "o4", trip_id: "gi-midnight", customer_id: "c5", code: "GI-004", status: "pending_dp",
    delivery_method: "kurir", shipping_fee: 0, discount: 0, created_at: "2026-12-15T07:55:00+07:00",
    items: [line("o4a", "i4", 2), line("o4b", "i1", 3)],
    payments: [],
  },

  // --- Oleh-oleh Bandung (pelunasan) ---
  {
    id: "o5", trip_id: "bandung-oleh", customer_id: "c4", code: "BDG-001", status: "awaiting_payment",
    delivery_method: "kurir", shipping_fee: 18000, discount: 0, created_at: "2026-12-07T12:00:00+07:00",
    items: [
      line("o5a", "i6", 2, { status: "bought", actual_price: 47000 }),
      line("o5b", "i8", 3, { status: "bought", actual_price: 25000 }),
    ],
    payments: [{ id: "p3", type: "dp", method: "transfer", amount: 240000, paid_at: "2026-12-07T13:00:00+07:00" }],
  },
  {
    id: "o6", trip_id: "bandung-oleh", customer_id: "c6", code: "BDG-002", status: "paid",
    delivery_method: "kurir", shipping_fee: 22000, discount: 0, created_at: "2026-12-08T09:30:00+07:00",
    items: [
      line("o6a", "i7", 2, { status: "bought", actual_price: 55000 }),
      line("o6b", "i6", 1, { status: "unavailable", note: "Habis di toko" }),
    ],
    payments: [
      { id: "p4", type: "dp", method: "ewallet", amount: 200000, paid_at: "2026-12-08T09:45:00+07:00" },
      { id: "p5", type: "refund", method: "ewallet", amount: 38000, paid_at: "2026-12-14T10:00:00+07:00" },
    ],
  },
  {
    id: "o7", trip_id: "bandung-oleh", customer_id: "c1", code: "BDG-003", status: "shipped",
    delivery_method: "instant", shipping_fee: 35000, discount: 5000, created_at: "2026-12-09T15:10:00+07:00",
    items: [line("o7a", "i7", 1, { status: "bought", actual_price: 55000 }), line("o7b", "i8", 2, { status: "bought", actual_price: 25000 })],
    payments: [{ id: "p6", type: "dp", method: "qris", amount: 180000, paid_at: "2026-12-09T15:20:00+07:00" }],
    shipment: { courier: "GoSend Same Day", tracking_no: "GK-7723901", shipped_at: "2026-12-14T09:00:00+07:00" },
  },

  // --- Pop-up Blok M (selesai) ---
  {
    id: "o8", trip_id: "popup-blokm", customer_id: "c5", code: "BLM-001", status: "done",
    delivery_method: "kurir", shipping_fee: 12000, discount: 0, created_at: "2026-11-23T11:00:00+07:00",
    items: [line("o8a", "i9", 1, { status: "bought", actual_price: 150000 }), line("o8b", "i10", 2, { status: "bought", actual_price: 60000 })],
    payments: [
      { id: "p7", type: "dp", method: "transfer", amount: 140000, paid_at: "2026-11-23T11:30:00+07:00" },
      { id: "p8", type: "settlement", method: "transfer", amount: 169000, paid_at: "2026-11-30T10:00:00+07:00" },
    ],
    shipment: { courier: "J&T Express", tracking_no: "JT0012345678", shipped_at: "2026-11-30T15:00:00+07:00" },
  },
  {
    id: "o9", trip_id: "popup-blokm", customer_id: "c3", code: "BLM-002", status: "done",
    delivery_method: "pickup", shipping_fee: 0, discount: 0, created_at: "2026-11-24T20:00:00+07:00",
    items: [line("o9a", "i10", 1, { status: "bought", actual_price: 60000 })],
    payments: [{ id: "p9", type: "dp", method: "cash", amount: 66000, paid_at: "2026-11-29T18:00:00+07:00" }],
  },
];

// ---------- Selectors ----------
export const getTrip = (id: string) => trips.find((t) => t.id === id);
export const getCustomer = (id: string) => customers.find((c) => c.id === id)!;
export const getOrder = (id: string) => orders.find((o) => o.id === id);
export const itemsOfTrip = (tripId: string) => items.filter((i) => i.trip_id === tripId);
export const ordersOfTrip = (tripId: string) => orders.filter((o) => o.trip_id === tripId);
export const ordersOfCustomer = (customerId: string) => orders.filter((o) => o.customer_id === customerId);
