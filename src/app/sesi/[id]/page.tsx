// URL lama /sesi/<id>/ untuk data contoh. Data baru memakai /sesi/detail/?id=…
import { seed } from "@/lib/mock-data";
import { TripDetail } from "@/views/trip-detail";

export const dynamicParams = false;

export function generateStaticParams() {
  return seed.trips.map((t) => ({ id: t.id }));
}

export async function generateMetadata(props: PageProps<"/sesi/[id]">) {
  const { id } = await props.params;
  return { title: seed.trips.find((t) => t.id === id)?.title ?? "Sesi" };
}

export default async function Page(props: PageProps<"/sesi/[id]">) {
  const { id } = await props.params;
  return <TripDetail id={id} />;
}
