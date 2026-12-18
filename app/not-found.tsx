import Link from "next/link";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="aurora noise relative flex min-h-[60vh] w-full flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <span className="chip border-danger/50 bg-danger/10 font-mono text-danger">
        404
      </span>
      <h1 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
        Halaman tidak ditemukan.
      </h1>
      <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-soft">
        Link-nya mungkin salah atau sudah tidak dipakai. Kamu bisa balik ke
        beranda atau langsung cek pesanan.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link href="/" className="btn btn-primary">
          <Home className="h-4 w-4" aria-hidden="true" />
          Ke beranda
        </Link>
        <Link href="/order" className="btn btn-ghost">
          <Search className="h-4 w-4" aria-hidden="true" />
          Cek pesanan
        </Link>
      </div>
    </div>
  );
}
