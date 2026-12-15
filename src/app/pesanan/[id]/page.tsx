// URL lama /pesanan/<id>/ untuk data contoh. Data baru memakai /pesanan/detail/?id=…
import { seed } from "@/lib/mock-data";
import { OrderDetail } from "@/views/order-detail";

export const dynamicParams = false;

export function generateStaticParams() {
  return seed.orders.map((o) => ({ id: o.id }));
}

export async function generateMetadata(props: PageProps<"/pesanan/[id]">) {
  const { id } = await props.params;
  return { title: seed.orders.find((o) => o.id === id)?.code ?? "Pesanan" };
}

export default async function Page(props: PageProps<"/pesanan/[id]">) {
  const { id } = await props.params;
  return <OrderDetail id={id} />;
}
