"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, ErrorText, Field, Input, MoneyInput, Select, Textarea, type Errors } from "@/components/form";
import { Card, PageHeader, Section } from "@/components/ui";
import { feePerUnit, formatRupiah, type FeeRule, type FeeTier } from "@/lib/fees";
import { sourceType, tripStatus } from "@/lib/labels";
import { tripHref } from "@/lib/routes";
import { addTrip } from "@/lib/store";
import type { SourceType, Trip, TripStatus } from "@/lib/types";

type ItemDraft = { key: number; name: string; store: string; est_price: number | ""; quota: number | ""; fee_override: number | "" };
type TierDraft = { key: number; max_price: number | "" | null; fee: number | "" };

let seq = 0;
const k = () => ++seq;
const emptyItem = (): ItemDraft => ({ key: k(), name: "", store: "", est_price: "", quota: "", fee_override: "" });

/** "Midnight Sale Grand Indonesia" → "MSG" */
const initials = (s: string) =>
  s.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 3);

const num = (v: number | "" | null) => (v === "" || v === null ? 0 : v);

export function NewTripView() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [prefix, setPrefix] = useState("");
  const [prefixTouched, setPrefixTouched] = useState(false);
  const [source, setSource] = useState<SourceType>("mall");
  const [location, setLocation] = useState("");
  const [tripDate, setTripDate] = useState("");
  const [poOpen, setPoOpen] = useState("");
  const [poClose, setPoClose] = useState("");
  const [status, setStatus] = useState<TripStatus>("open");
  const [feeType, setFeeType] = useState<Trip["fee_type"]>("flat");
  const [feeFlat, setFeeFlat] = useState<number | "">(10000);
  const [feePercent, setFeePercent] = useState<number | "">(10);
  const [tiers, setTiers] = useState<TierDraft[]>([
    { key: k(), max_price: 100000, fee: 10000 },
    { key: k(), max_price: null, fee: 20000 },
  ]);
  const [dp, setDp] = useState<number | "">(50);
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ItemDraft[]>([emptyItem()]);
  const [errors, setErrors] = useState<Errors>({});

  const rule: FeeRule =
    feeType === "flat" ? { fee_type: "flat", fee_flat: num(feeFlat) }
    : feeType === "percent" ? { fee_type: "percent", fee_percent: num(feePercent) }
    : { fee_type: "tiered", fee_tiers: tiers.map((t) => ({ max_price: t.max_price === null ? null : num(t.max_price), fee: num(t.fee) })) };

  const setItem = (key: number, patch: Partial<ItemDraft>) => setItems((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const setTier = (key: number, patch: Partial<TierDraft>) => setTiers((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));

  function validate(): Errors {
    const e: Errors = {};
    if (!title.trim()) e.title = "Nama sesi wajib diisi.";
    if (!/^[A-Z0-9]{1,6}$/.test(prefix)) e.prefix = "1–6 huruf/angka, mis. GI.";
    if (!location.trim()) e.location = "Lokasi wajib diisi.";
    if (!tripDate) e.tripDate = "Tanggal belanja wajib diisi.";
    if (!poOpen) e.poOpen = "Wajib diisi.";
    if (!poClose) e.poClose = "Wajib diisi.";
    if (poOpen && poClose && poClose <= poOpen) e.poClose = "Harus setelah PO dibuka.";
    if (dp === "" || dp < 0 || dp > 100) e.dp = "0–100%.";
    if (feeType === "percent" && (feePercent === "" || feePercent > 100)) e.fee = "Persentase 0–100.";
    if (feeType === "tiered") {
      const caps = tiers.filter((t) => t.max_price !== null).map((t) => num(t.max_price));
      if (caps.some((c, i) => c <= 0 || (i > 0 && c <= caps[i - 1]))) e.fee = "Batas harga tiap tingkat harus naik.";
    }
    items.forEach((it) => {
      const blank = !it.name.trim() && it.est_price === "";
      if (blank) return;
      if (!it.name.trim()) e[`item-${it.key}`] = "Nama barang wajib diisi.";
      else if (it.est_price === "") e[`item-${it.key}`] = "Isi harga estimasi.";
    });
    return e;
  }

  function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.querySelector("[data-error]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const tierList: FeeTier[] = rule.fee_type === "tiered" ? rule.fee_tiers : [];
    const trip = addTrip(
      {
        title: title.trim(),
        code_prefix: prefix,
        source_type: source,
        location: location.trim(),
        trip_date: tripDate,
        po_open_at: new Date(poOpen).toISOString(),
        po_close_at: new Date(poClose).toISOString(),
        fee_type: feeType,
        fee_flat: feeType === "flat" ? num(feeFlat) : 0,
        fee_percent: feeType === "percent" ? num(feePercent) : 0,
        fee_tiers: tierList,
        dp_percent: num(dp),
        notes: notes.trim() || undefined,
        status,
      },
      items
        .filter((it) => it.name.trim())
        .map((it) => ({
          name: it.name.trim(),
          store: it.store.trim(),
          est_price: num(it.est_price),
          quota: it.quota === "" ? undefined : it.quota,
          fee_override: it.fee_override === "" ? undefined : it.fee_override,
          status: "available" as const,
        })),
    );
    router.push(tripHref(trip.id));
  }


  return (
    <>
      <PageHeader title="Sesi baru" subtitle="Buka sesi Open Jastip beserta katalog barangnya." back={{ href: "/sesi/", label: "Semua sesi" }} />

      <form onSubmit={submit} className="flex flex-col gap-8">
        <Section title="Info sesi">
          <Card className="grid gap-4 p-4 sm:grid-cols-2">
            <Field label="Nama sesi *" error={errors.title} className="sm:col-span-2">
              <Input
                value={title}
                placeholder="Midnight Sale Grand Indonesia"
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!prefixTouched) setPrefix(initials(e.target.value));
                }}
              />
            </Field>
            <Field label="Jenis lokasi">
              <Select value={source} onChange={(e) => setSource(e.target.value as SourceType)}>
                {Object.entries(sourceType).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
            <Field label="Lokasi *" error={errors.location}>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Grand Indonesia, Jakarta" />
            </Field>
            <Field label="Tanggal belanja *" error={errors.tripDate}>
              <Input type="date" value={tripDate} onChange={(e) => setTripDate(e.target.value)} />
            </Field>
            <Field label="Kode pesanan *" error={errors.prefix} hint={`Pesanan jadi ${prefix || "XX"}-001, ${prefix || "XX"}-002, …`}>
              <Input
                value={prefix}
                maxLength={6}
                onChange={(e) => {
                  setPrefixTouched(true);
                  setPrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                }}
              />
            </Field>
            <Field label="PO dibuka *" error={errors.poOpen}>
              <Input type="datetime-local" value={poOpen} onChange={(e) => setPoOpen(e.target.value)} />
            </Field>
            <Field label="PO ditutup *" error={errors.poClose}>
              <Input type="datetime-local" value={poClose} onChange={(e) => setPoClose(e.target.value)} />
            </Field>
            <Field label="Status">
              <Select value={status} onChange={(e) => setStatus(e.target.value as TripStatus)}>
                {(["draft", "open"] as const).map((s) => <option key={s} value={s}>{tripStatus[s][0]}</option>)}
              </Select>
            </Field>
            <Field label="Catatan untuk pemesan" className="sm:col-span-2">
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Diskon s.d. 70%, belanja mulai 21.00, kirim H+1…" />
            </Field>
          </Card>
        </Section>

        <Section title="Fee & DP">
          <Card className="flex flex-col gap-4 p-4">
            <div className="flex flex-wrap gap-2">
              {([
                ["flat", "Flat per item"],
                ["percent", "Persen dari harga"],
                ["tiered", "Bertingkat"],
              ] as const).map(([v, l]) => (
                <label
                  key={v}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-sm ${
                    feeType === v ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900" : "border-zinc-300 dark:border-zinc-700"
                  }`}
                >
                  <input type="radio" name="fee_type" value={v} checked={feeType === v} onChange={() => setFeeType(v)} className="sr-only" />
                  {l}
                </label>
              ))}
            </div>

            {feeType === "flat" && (
              <Field label="Fee per item" className="max-w-xs">
                <MoneyInput value={feeFlat} onChange={setFeeFlat} />
              </Field>
            )}
            {feeType === "percent" && (
              <Field label="Persentase fee" className="max-w-xs" error={errors.fee}>
                <Input type="number" min={0} max={100} step={0.5} value={feePercent} onChange={(e) => setFeePercent(e.target.value === "" ? "" : Number(e.target.value))} />
              </Field>
            )}
            {feeType === "tiered" && (
              <div className="flex flex-col gap-2">
                {tiers.map((t, i) => (
                  <div key={t.key} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                    <Field label={i === 0 ? "Harga barang s.d." : ""}>
                      {t.max_price === null ? (
                        <div className="py-2 text-sm text-zinc-500">di atasnya</div>
                      ) : (
                        <MoneyInput value={t.max_price} onChange={(v) => setTier(t.key, { max_price: v })} />
                      )}
                    </Field>
                    <Field label={i === 0 ? "Fee per item" : ""}>
                      <MoneyInput value={t.fee} onChange={(v) => setTier(t.key, { fee: v })} />
                    </Field>
                    <Button
                      variant="ghost"
                      aria-label="Hapus tingkat"
                      disabled={t.max_price === null || tiers.length <= 2}
                      onClick={() => setTiers((xs) => xs.filter((x) => x.key !== t.key))}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
                <div>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      setTiers((xs) => {
                        const caps = xs.filter((x) => x.max_price !== null).map((x) => num(x.max_price));
                        const next = (caps.length ? Math.max(...caps) : 0) + 100000;
                        return [...xs.slice(0, -1), { key: k(), max_price: next, fee: "" }, xs[xs.length - 1]];
                      })
                    }
                  >
                    + Tingkat
                  </Button>
                </div>
                {errors.fee && <span data-error className="text-xs text-rose-600">{errors.fee}</span>}
              </div>
            )}

            <Field label="DP (%)" className="max-w-xs" error={errors.dp} hint="Persen dari harga barang + fee. 100 = bayar penuh di depan.">
              <Input type="number" min={0} max={100} step={5} value={dp} onChange={(e) => setDp(e.target.value === "" ? "" : Number(e.target.value))} />
            </Field>
          </Card>
        </Section>

        <Section title="Katalog barang" action={<span className="text-xs text-zinc-500">Bisa dikosongkan kalau pemesan bebas titip apa saja.</span>}>
          <Card className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
            {items.map((it, i) => {
              const fee = it.fee_override !== "" ? it.fee_override : feePerUnit(rule, num(it.est_price));
              return (
                <div key={it.key} className="flex flex-col gap-2 p-4">
                  <div className="grid gap-2 sm:grid-cols-[2fr_1.2fr_1fr_0.7fr_1fr_auto] sm:items-end">
                    <Field label={i === 0 ? "Barang" : ""}>
                      <Input value={it.name} onChange={(e) => setItem(it.key, { name: e.target.value })} placeholder="Nama barang" aria-label="Nama barang" />
                    </Field>
                    <Field label={i === 0 ? "Toko" : ""}>
                      <Input value={it.store} onChange={(e) => setItem(it.key, { store: e.target.value })} placeholder="Toko/booth" aria-label="Toko" />
                    </Field>
                    <Field label={i === 0 ? "Harga est." : ""}>
                      <MoneyInput value={it.est_price} onChange={(v) => setItem(it.key, { est_price: v })} aria-label="Harga estimasi" />
                    </Field>
                    <Field label={i === 0 ? "Kuota" : ""}>
                      <Input type="number" min={0} value={it.quota} placeholder="∞" aria-label="Kuota"
                        onChange={(e) => setItem(it.key, { quota: e.target.value === "" ? "" : Math.max(0, Math.round(Number(e.target.value))) })} />
                    </Field>
                    <Field label={i === 0 ? "Fee khusus" : ""}>
                      <MoneyInput value={it.fee_override} onChange={(v) => setItem(it.key, { fee_override: v })} placeholder="otomatis" aria-label="Fee khusus" />
                    </Field>
                    <Button variant="ghost" aria-label="Hapus barang" onClick={() => setItems((xs) => (xs.length > 1 ? xs.filter((x) => x.key !== it.key) : [emptyItem()]))}>
                      ✕
                    </Button>
                  </div>
                  <div className="flex justify-between text-xs">
                    <ErrorText>{errors[`item-${it.key}`]}</ErrorText>
                    {it.est_price !== "" && <span className="ml-auto text-zinc-500">Fee: {formatRupiah(fee)} / item</span>}
                  </div>
                </div>
              );
            })}
            <div className="p-4">
              <Button variant="secondary" onClick={() => setItems((xs) => [...xs, emptyItem()])}>+ Barang</Button>
            </div>
          </Card>
        </Section>

        <div className="flex flex-wrap gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <Button type="submit">Simpan sesi</Button>
          <Button variant="ghost" onClick={() => router.back()}>Batal</Button>
          {Object.keys(errors).length > 0 && <span className="self-center text-sm text-rose-600">Periksa isian yang ditandai.</span>}
        </div>
      </form>
    </>
  );
}
