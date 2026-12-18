import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col items-start px-4 py-20 sm:px-6">
      <span className="stamp text-danger">404</span>
      <h1 className="mt-4 text-3xl font-black tracking-[-0.035em] sm:text-4xl">
        Halaman tidak ditemukan.
      </h1>
      <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-soft">
        Link-nya mungkin salah atau sudah tidak dipakai. Kamu bisa balik ke
        beranda atau langsung cek pesanan.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link href="/" className="btn btn-primary">
          Ke beranda
        </Link>
        <Link href="/order" className="btn btn-ghost">
          Cek pesanan
        </Link>
      </div>
    </div>
  );
}
