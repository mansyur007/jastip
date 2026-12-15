"use client";

// Penyimpanan prototype di localStorage browser.
// Semua baca/tulis data lewat modul ini, supaya nanti tinggal diganti ke Supabase.
import { useSyncExternalStore } from "react";
import { seed } from "./mock-data";
import { summarizeOrder } from "./summary";
import type { Customer, Item, Order, OrderStatus, Payment, Trip } from "./types";

export type DB = {
  trips: Trip[];
  items: Item[];
  customers: Customer[];
  orders: Order[];
};

const KEY = "jastip:v1";
const listeners = new Set<() => void>();
let cache: DB | null = null;

function load(): DB {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as DB) : seed;
  } catch {
    cache = seed;
  }
  return cache;
}

function save(next: DB) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Penyimpanan penuh atau diblokir: data tetap ada sampai halaman ditutup.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage); // sinkron antar-tab
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Data saat ini. Saat build (prerender) berisi data contoh. */
export function useDB(): DB {
  return useSyncExternalStore(subscribe, load, () => seed);
}

export const newId = () => crypto.randomUUID();

// ---------- Selectors ----------
export const tripOf = (db: DB, id: string) => db.trips.find((t) => t.id === id);
export const customerOf = (db: DB, id: string) => db.customers.find((c) => c.id === id);
export const orderOf = (db: DB, id: string) => db.orders.find((o) => o.id === id);
export const itemsOf = (db: DB, tripId: string) => db.items.filter((i) => i.trip_id === tripId);
export const ordersOf = (db: DB, tripId: string) => db.orders.filter((o) => o.trip_id === tripId);
export const ordersOfCustomer = (db: DB, customerId: string) => db.orders.filter((o) => o.customer_id === customerId);

export function nextOrderCode(db: DB, trip: Trip): string {
  const prefix = trip.code_prefix || "PO";
  const used = ordersOf(db, trip.id)
    .map((o) => Number(o.code.split("-").pop()))
    .filter((n) => Number.isFinite(n));
  const n = (used.length ? Math.max(...used) : 0) + 1;
  return `${prefix}-${String(n).padStart(3, "0")}`;
}

// ---------- Actions ----------
export function addTrip(trip: Omit<Trip, "id">, items: Omit<Item, "id" | "trip_id">[]): Trip {
  const db = load();
  const t: Trip = { ...trip, id: newId() };
  const its: Item[] = items.map((i) => ({ ...i, id: newId(), trip_id: t.id }));
  save({ ...db, trips: [t, ...db.trips], items: [...db.items, ...its] });
  return t;
}

export function addCustomer(customer: Omit<Customer, "id">): Customer {
  const db = load();
  const c: Customer = { ...customer, id: newId() };
  save({ ...db, customers: [...db.customers, c] });
  return c;
}

export function addOrder(order: Omit<Order, "id" | "code" | "created_at" | "payments" | "status">): Order {
  const db = load();
  const trip = tripOf(db, order.trip_id);
  if (!trip) throw new Error("Sesi tidak ditemukan");
  const o: Order = {
    ...order,
    id: newId(),
    code: nextOrderCode(db, trip),
    status: trip.dp_percent === 0 ? "dp_paid" : "pending_dp",
    created_at: new Date().toISOString(),
    payments: [],
  };
  save({ ...db, orders: [...db.orders, o] });
  return o;
}

/** Status pesanan setelah ada pembayaran baru. */
function statusAfterPayment(order: Order, trip: Trip): OrderStatus {
  const s = summarizeOrder(order, trip);
  if (["shipped", "done", "cancelled"].includes(order.status)) return order.status;
  if (s.balance <= 0 && order.items.every((i) => i.status !== "pending")) return "paid";
  if (order.status === "pending_dp" && s.paidTotal >= s.dpRequired) return "dp_paid";
  return order.status;
}

export function addPayment(orderId: string, payment: Omit<Payment, "id">): Order {
  const db = load();
  const order = orderOf(db, orderId);
  if (!order) throw new Error("Pesanan tidak ditemukan");
  const trip = tripOf(db, order.trip_id)!;
  const withPayment: Order = { ...order, payments: [...order.payments, { ...payment, id: newId() }] };
  const updated: Order = { ...withPayment, status: statusAfterPayment(withPayment, trip) };
  save({ ...db, orders: db.orders.map((o) => (o.id === orderId ? updated : o)) });
  return updated;
}

/** Hapus semua perubahan dan kembali ke data contoh. */
export function resetDB() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  cache = null;
  listeners.forEach((l) => l());
}
