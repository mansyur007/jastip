export type FeeTier = { max_price: number | null; fee: number };

export type FeeRule =
  | { fee_type: "flat"; fee_flat: number }
  | { fee_type: "percent"; fee_percent: number }
  | { fee_type: "tiered"; fee_tiers: FeeTier[] };

/** Fee jastip per unit (Rupiah) untuk harga satuan tertentu. */
export function feePerUnit(rule: FeeRule, price: number): number {
  switch (rule.fee_type) {
    case "flat":
      return rule.fee_flat;
    case "percent":
      return Math.round((price * rule.fee_percent) / 100);
    case "tiered": {
      const tiers = [...rule.fee_tiers].sort(
        (a, b) => (a.max_price ?? Infinity) - (b.max_price ?? Infinity),
      );
      const tier = tiers.find((t) => t.max_price === null || price <= t.max_price);
      return tier?.fee ?? 0;
    }
  }
}

export const formatRupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
