import type {
  DeliveryMethod,
  ItemStatus,
  OrderItemStatus,
  OrderStatus,
  PaymentMethod,
  PaymentType,
  SourceType,
  Trip,
  TripStatus,
} from "./types";
import { formatRupiah } from "./fees";

export type Tone = "neutral" | "info" | "warning" | "success" | "danger";

export const tripStatus: Record<TripStatus, [string, Tone]> = {
  draft: ["Draft", "neutral"],
  open: ["PO dibuka", "info"],
  closed: ["PO ditutup", "neutral"],
  shopping: ["Belanja", "warning"],
  settling: ["Pelunasan", "warning"],
  done: ["Selesai", "success"],
  cancelled: ["Batal", "danger"],
};

export const orderStatus: Record<OrderStatus, [string, Tone]> = {
  pending_dp: ["Menunggu DP", "warning"],
  dp_paid: ["DP masuk", "info"],
  awaiting_payment: ["Menunggu pelunasan", "warning"],
  paid: ["Lunas", "success"],
  shipped: ["Dikirim", "info"],
  done: ["Selesai", "success"],
  cancelled: ["Batal", "danger"],
};

export const orderItemStatus: Record<OrderItemStatus, [string, Tone]> = {
  pending: ["Belum dibeli", "neutral"],
  bought: ["Terbeli", "success"],
  unavailable: ["Kosong", "danger"],
  replaced: ["Diganti", "warning"],
};

export const itemStatus: Record<ItemStatus, [string, Tone]> = {
  available: ["Tersedia", "success"],
  sold_out: ["Sold out", "danger"],
  hidden: ["Disembunyikan", "neutral"],
};

export const sourceType: Record<SourceType, string> = {
  mall: "Mall",
  event: "Event / bazaar",
  outlet: "Outlet",
  pasar: "Pasar",
  kota_lain: "Kota lain",
  lainnya: "Lainnya",
};

export const deliveryMethod: Record<DeliveryMethod, string> = {
  pickup: "Ambil sendiri",
  meetup: "Ketemuan",
  instant: "Kurir instan",
  kurir: "Kurir reguler",
};

export const paymentType: Record<PaymentType, string> = {
  dp: "DP",
  settlement: "Pelunasan",
  refund: "Refund",
};

export const paymentMethod: Record<PaymentMethod, string> = {
  transfer: "Transfer bank",
  qris: "QRIS",
  ewallet: "E-wallet",
  cash: "Tunai",
};

export function feeRuleText(t: Trip): string {
  switch (t.fee_type) {
    case "flat":
      return `${formatRupiah(t.fee_flat)} / item`;
    case "percent":
      return `${t.fee_percent}% dari harga`;
    case "tiered":
      return t.fee_tiers
        .map((tier) =>
          tier.max_price === null
            ? `${formatRupiah(tier.fee)} di atasnya`
            : `${formatRupiah(tier.fee)} s.d. ${formatRupiah(tier.max_price)}`,
        )
        .join(", ");
  }
}

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const dateTimeFmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});
export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));
