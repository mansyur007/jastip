import { PageHeader } from "@/components/ui";
import { getCustomer, getTrip, orders } from "@/lib/mock-data";
import { summarizeOrder } from "@/lib/summary";
import { OrdersTable, type OrderRow } from "./orders-table";

export const metadata = { title: "Pesanan" };

export default function OrdersPage() {
  const rows: OrderRow[] = [...orders]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((o) => {
      const s = summarizeOrder(o);
      return {
        id: o.id,
        code: o.code,
        customer: getCustomer(o.customer_id).name,
        trip: getTrip(o.trip_id)!.title,
        status: o.status,
        total: s.grandTotal,
        balance: s.balance,
      };
    });

  return (
    <>
      <PageHeader title="Pesanan" subtitle="Semua pesanan dari semua sesi." />
      <OrdersTable rows={rows} />
    </>
  );
}
