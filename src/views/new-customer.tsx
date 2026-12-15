"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, type Errors } from "@/components/form";
import { Card, PageHeader } from "@/components/ui";
import { addCustomer } from "@/lib/store";
import { CustomerFields, cleanCustomer, emptyCustomer, validateCustomer, type CustomerDraft } from "./customer-fields";

export function NewCustomerView() {
  const router = useRouter();
  const [draft, setDraft] = useState<CustomerDraft>(emptyCustomer);
  const [errors, setErrors] = useState<Errors<keyof CustomerDraft>>({});

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateCustomer(draft);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    addCustomer(cleanCustomer(draft));
    router.push("/pelanggan/");
  }

  return (
    <>
      <PageHeader title="Pelanggan baru" back={{ href: "/pelanggan/", label: "Pelanggan" }} />
      <form onSubmit={submit} className="flex max-w-2xl flex-col gap-6">
        <Card className="p-4">
          <CustomerFields value={draft} onChange={setDraft} errors={errors} />
        </Card>
        <div className="flex gap-2">
          <Button type="submit">Simpan pelanggan</Button>
          <Button variant="ghost" onClick={() => router.back()}>Batal</Button>
        </div>
      </form>
    </>
  );
}
