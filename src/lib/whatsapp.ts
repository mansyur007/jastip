/**
 * Normalisasi nomor HP Indonesia ke format internasional tanpa "+",
 * seperti yang diminta wa.me: "0812-1111-2222" → "6281211112222".
 * Mengembalikan null kalau nomornya tidak valid.
 */
export function toWaNumber(phone: string | undefined): string | null {
  if (!phone) return null;
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : null;
}

/** Link wa.me yang membuka chat ke nomor tersebut dengan pesan terisi. */
export function waLink(phone: string | undefined, text: string): string | null {
  const n = toWaNumber(phone);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null;
}
