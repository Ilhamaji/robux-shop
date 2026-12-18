import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { AdminLogin } from "@/components/admin-login";
import { AdminOrders } from "@/components/admin-orders";
import {
  ADMIN_COOKIE,
  isAdminEnabled,
  verifyAdminSession,
} from "@/lib/admin";
import { listOrders } from "@/lib/store";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  if (!isAdminEnabled) {
    return (
      <div className="panel max-w-xl p-6">
        <h1 className="text-xl font-black">Admin dinonaktifkan.</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Set variabel <code className="font-mono">ADMIN_TOKEN</code> di
          environment untuk mengaktifkan halaman ini.
        </p>
      </div>
    );
  }

  const cookieStore = await cookies();
  if (!verifyAdminSession(cookieStore.get(ADMIN_COOKIE)?.value)) {
    return <AdminLogin />;
  }

  const orders = await listOrders(100);
  return <AdminOrders orders={orders} />;
}

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6 md:py-14">
      <p className="chip bg-surface">Internal</p>
      <h1 className="mt-4 text-3xl font-black tracking-[-0.035em]">
        Admin pesanan
      </h1>
      <p className="mt-2 max-w-[60ch] text-sm text-ink-soft">
        Tandai pembayaran dan pengiriman Robux. Perubahan langsung terlihat di
        halaman status pembeli.
      </p>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="panel h-72 animate-pulse bg-surface" aria-hidden="true" />
          }
        >
          <AdminGate />
        </Suspense>
      </div>
    </div>
  );
}
