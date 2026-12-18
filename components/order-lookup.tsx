"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const INVOICE_PATTERN = /RBX-\d{8}-[A-Z2-9]{6}/i;

export function OrderLookup() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const match = value.match(INVOICE_PATTERN);

    if (!match) {
      setError("Format invoice tidak dikenali. Contoh: RBX-20260101-AB12CD.");
      return;
    }

    setError(null);
    setLoading(true);
    router.push(`/order/${match[0].toUpperCase()}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6">
      <label htmlFor="invoice" className="field-label">
        Invoice ID
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="invoice"
          name="invoice"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="RBX-20260101-AB12CD"
          className="field font-mono"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "invoice-error" : undefined}
          autoComplete="off"
          spellCheck={false}
          required
        />
        <button type="submit" disabled={loading} className="btn btn-primary shrink-0">
          {loading ? "Membuka…" : "Cek pesanan"}
        </button>
      </div>
      {error && (
        <p id="invoice-error" role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
