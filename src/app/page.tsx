const steps = [
  "Buka sesi PO",
  "Pesanan masuk",
  "DP",
  "Tutup PO",
  "Belanja",
  "Harga final",
  "Pelunasan / refund",
  "Kirim / ambil",
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Jastip</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Kelola Open Jastip lokal (mall, event, outlet) dari buka PO sampai barang sampai.
        </p>
      </header>
      <ol className="flex flex-wrap gap-2 text-sm">
        {steps.map((s, i) => (
          <li key={s} className="rounded-full border border-zinc-200 px-3 py-1 dark:border-zinc-800">
            {i + 1}. {s}
          </li>
        ))}
      </ol>
    </main>
  );
}
