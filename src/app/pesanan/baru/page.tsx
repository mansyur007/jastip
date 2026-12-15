import { Suspense } from "react";
import { NewOrderView } from "@/views/new-order";
import { LoadingCard } from "@/views/not-found";

export const metadata = { title: "Pesanan baru" };

export default function Page() {
  return (
    <Suspense fallback={<LoadingCard />}>
      <NewOrderView />
    </Suspense>
  );
}
