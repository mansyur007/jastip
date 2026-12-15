import type { ComponentProps, ReactNode } from "react";

const control =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 disabled:bg-zinc-50 disabled:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-300 dark:focus:ring-zinc-100/10";

export function Field({
  label,
  hint,
  error,
  children,
  className = "",
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm ${className}`}>
      <span className="font-medium">{label}</span>
      {children}
      {error ? (
        <span data-error className="text-xs text-rose-600">{error}</span>
      ) : (
        hint && <span className="text-xs text-zinc-500">{hint}</span>
      )}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${control} ${props.className ?? ""}`} />;
}

/** Angka Rupiah (bilangan bulat ≥ 0). */
export function MoneyInput({
  value,
  onChange,
  ...rest
}: Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: number | "";
  onChange: (v: number | "") => void;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-zinc-400">Rp</span>
      <input
        {...rest}
        type="number"
        inputMode="numeric"
        min={0}
        step={500}
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? "" : Math.max(0, Math.round(Number(e.target.value))))}
        className={`${control} pl-9 tabular-nums ${rest.className ?? ""}`}
      />
    </div>
  );
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={`${control} ${props.className ?? ""}`} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea rows={3} {...props} className={`${control} ${props.className ?? ""}`} />;
}

const buttonVariant = {
  primary: "bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300",
  secondary: "border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800",
  ghost: "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800",
  danger: "text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950",
};

export const buttonClass = (variant: keyof typeof buttonVariant = "primary") =>
  `inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariant[variant]}`;

export function Button({ variant = "primary", ...props }: ComponentProps<"button"> & { variant?: keyof typeof buttonVariant }) {
  return <button type="button" {...props} className={`${buttonClass(variant)} ${props.className ?? ""}`} />;
}

/** Kumpulan error per field; form valid jika objeknya kosong. */
export type Errors<K extends string = string> = Partial<Record<K, string>>;

export function ErrorText({ children }: { children?: ReactNode }) {
  return children ? <span data-error className="text-xs text-rose-600">{children}</span> : null;
}
