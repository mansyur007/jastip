import { Suspense } from "react";
import { LoadingCard } from "@/views/not-found";
import { OrderDetailFromQuery } from "@/views/order-detail";

export const metadata = { title: "Pesanan" };

export default function Page() {
  return (
    <Suspense fallback={<LoadingCard />}>
      <OrderDetailFromQuery />
    </Suspense>
  );
}
