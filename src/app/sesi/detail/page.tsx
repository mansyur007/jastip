import { Suspense } from "react";
import { LoadingCard } from "@/views/not-found";
import { TripDetailFromQuery } from "@/views/trip-detail";

export const metadata = { title: "Sesi" };

export default function Page() {
  return (
    <Suspense fallback={<LoadingCard />}>
      <TripDetailFromQuery />
    </Suspense>
  );
}
