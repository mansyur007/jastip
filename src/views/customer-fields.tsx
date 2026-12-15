"use client";

import { Field, Input, Textarea, type Errors } from "@/components/form";
import type { Customer } from "@/lib/types";
import { toWaNumber } from "@/lib/whatsapp";

export type CustomerDraft = Omit<Customer, "id">;
export const emptyCustomer: CustomerDraft = { name: "", phone: "", instagram: "", city: "", address: "" };

export function validateCustomer(c: CustomerDraft): Errors<keyof CustomerDraft> {
  const e: Errors<keyof CustomerDraft> = {};
  if (!c.name.trim()) e.name = "Nama wajib diisi.";
  if (c.phone.trim() && !toWaNumber(c.phone)) e.phone = "Nomor HP tidak valid. Contoh: 0812-3456-7890.";
  return e;
}

export function cleanCustomer(c: CustomerDraft): CustomerDraft {
  return {
    name: c.name.trim(),
    phone: c.phone.trim(),
    instagram: c.instagram?.trim().replace(/^@/, "") || undefined,
    city: c.city.trim(),
    address: c.address?.trim() || undefined,
  };
}

/** Field pelanggan, dipakai di halaman Pelanggan baru dan di form Pesanan. */
export function CustomerFields({
  value,
  onChange,
  errors,
  compact = false,
}: {
  value: CustomerDraft;
  onChange: (v: CustomerDraft) => void;
  errors: Errors<keyof CustomerDraft>;
  compact?: boolean;
}) {
  const set = <K extends keyof CustomerDraft>(k: K, v: CustomerDraft[K]) => onChange({ ...value, [k]: v });
  const wa = toWaNumber(value.phone);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nama *" error={errors.name}>
        <Input value={value.name} onChange={(e) => set("name", e.target.value)} placeholder="Rina Putri" />
      </Field>
      <Field
        label="Nomor WhatsApp"
        error={errors.phone}
        hint={wa ? <>Tagihan akan dikirim ke wa.me/{wa}</> : "Dipakai untuk tombol Kirim ke WA."}
      >
        <Input value={value.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" placeholder="0812-3456-7890" />
      </Field>
      <Field label="Instagram">
        <Input value={value.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} placeholder="@username" />
      </Field>
      <Field label="Kota">
        <Input value={value.city} onChange={(e) => set("city", e.target.value)} placeholder="Jakarta Selatan" />
      </Field>
      {!compact && (
        <Field label="Alamat pengiriman" className="sm:col-span-2">
          <Textarea value={value.address ?? ""} onChange={(e) => set("address", e.target.value)} placeholder="Jalan, nomor rumah, kecamatan, kode pos" />
        </Field>
      )}
    </div>
  );
}
