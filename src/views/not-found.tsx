import Link from "next/link";
import { Card } from "@/components/ui";

export function NotFoundCard({ what, back }: { what: string; back: { href: string; label: string } }) {
  return (
    <Card className="flex flex-col items-start gap-2 p-6">
      <div className="font-medium">{what} tidak ditemukan.</div>
      <p className="text-sm text-zinc-500">
        Mungkin dibuat di browser lain atau data prototype sudah di-reset.
      </p>
      <Link href={back.href} className="text-sm underline">← {back.label}</Link>
    </Card>
  );
}

export function LoadingCard() {
  return <Card className="h-40 animate-pulse bg-zinc-100 dark:bg-zinc-900" />;
}
