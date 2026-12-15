// Mirrors supabase/migrations/20261215000000_init_schema.sql
import type { FeeTier } from "./fees";

export type SourceType = "mall" | "event" | "outlet" | "pasar" | "kota_lain" | "lainnya";
export type TripStatus = "draft" | "open" | "closed" | "shopping" | "settling" | "done" | "cancelled";
export type ItemStatus = "available" | "sold_out" | "hidden";
export type OrderStatus =
  | "pending_dp"
  | "dp_paid"
  | "awaiting_payment"
  | "paid"
  | "shipped"
  | "done"
  | "cancelled";
export type OrderItemStatus = "pending" | "bought" | "unavailable" | "replaced";
export type DeliveryMethod = "pickup" | "meetup" | "instant" | "kurir";
export type PaymentType = "dp" | "settlement" | "refund";
export type PaymentMethod = "transfer" | "qris" | "ewallet" | "cash";

export type Trip = {
  id: string;
  title: string;
  code_prefix: string; // awalan kode pesanan, mis. "GI" → GI-001
  source_type: SourceType;
  location: string;
  trip_date: string;
  po_open_at: string;
  po_close_at: string;
  fee_type: "flat" | "percent" | "tiered";
  fee_flat: number;
  fee_percent: number;
  fee_tiers: FeeTier[];
  dp_percent: number;
  notes?: string;
  status: TripStatus;
};

export type Item = {
  id: string;
  trip_id: string;
  name: string;
  store: string;
  est_price: number;
  fee_override?: number;
  quota?: number;
  status: ItemStatus;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  instagram?: string;
  city: string;
  address?: string;
};

export type OrderItem = {
  id: string;
  item_id?: string;
  name: string;
  qty: number;
  est_price: number;
  actual_price?: number;
  fee: number;
  status: OrderItemStatus;
  note?: string;
};

export type Payment = {
  id: string;
  type: PaymentType;
  method: PaymentMethod;
  amount: number;
  paid_at: string;
};

export type Shipment = {
  courier: string;
  tracking_no?: string;
  shipped_at?: string;
};

export type Order = {
  id: string;
  trip_id: string;
  customer_id: string;
  code: string;
  status: OrderStatus;
  delivery_method: DeliveryMethod;
  shipping_fee: number;
  discount: number;
  notes?: string;
  created_at: string;
  items: OrderItem[];
  payments: Payment[];
  shipment?: Shipment;
};
