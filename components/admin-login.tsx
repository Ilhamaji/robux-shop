"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLogin() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      if (!response.ok) {
        setError("Token admin salah.");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel max-w-md p-6">
      <label htmlFor="admin-token" className="field-label">
        Token admin
      </label>
      <input
        id="admin-token"
        type="password"
        value={token}
        onChange={(event) => setToken(event.target.value)}
        className="field"
        autoComplete="current-password"
        required
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="btn btn-primary mt-4 w-full">
        {loading ? "Masuk…" : "Masuk"}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Di mode development, token default adalah{" "}
        <code className="font-mono font-bold">dev-admin</code>.
      </p>
    </form>
  );
}
