# Robux Shop — Robux via Username

Toko Robux satu halaman: begitu situs dibuka langsung tampil daftar paket Robux, di bawahnya cek username lalu bayar lewat Midtrans. Setelah pembayaran diterima, link grup WhatsApp muncul otomatis di halaman pesanan.

Referensi alur: Mayoblox. Desain, struktur data, dan kode ditulis ulang dari nol (bukan salinan).

## Fitur

- **Daftar paket di halaman pertama** — 8 paket Robux langsung terlihat, plus jumlah custom (kelipatan 5, min. 20).
- **Isi username saja** — tanpa password, tanpa email, tanpa nomor WhatsApp. Kontak dan komplain lewat grup WhatsApp setelah bayar.
- **Auto-check username** — validasi ke API publik Roblox saat mengetik: akun ada, bukan banned, avatar, display name, dan umur akun. Server mengecek ulang sebelum order dibuat.
- **Pembayaran otomatis** — Midtrans Snap: QRIS (semua bank/e-wallet) atau VA bank. Metode dipilih di web, Snap hanya menampilkan metode itu, dan biaya layanannya ikut dihitung. Harga dihitung ulang di server.
- **Status pesanan live** — halaman invoice dengan polling, timeline pembayaran → pengiriman, dan fallback sync ke API Midtrans kalau webhook telat.
- **Grup WhatsApp setelah bayar** — CTA grup muncul begitu status `paid`.
- **Admin ringkas** — `/admin` untuk menandai lunas, terkirim, atau batal.
- **Supabase-ready** — order disimpan di Postgres via REST. Tanpa env Supabase, otomatis pakai penyimpanan memori untuk demo.
- **Mode demo** — tanpa Midtrans, halaman pesanan punya tombol "Simulasikan pembayaran".

## Stack

- Next.js 16 (App Router, Cache Components, Turbopack)
- React 19 + Tailwind CSS 4
- Supabase (Postgres, service role dari server)
- Midtrans Snap
- Firebase App Hosting untuk deploy

## Setup lokal

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`.

Tanpa mengisi env apa pun, aplikasi jalan dalam mode demo:

- Order disimpan di memori proses (hilang saat server restart).
- Pembayaran disimulasikan lewat tombol di halaman pesanan.
- Admin login dengan token `dev-admin` di `/admin`.

## Environment variables

| Variable | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_BRAND_NAME` | ya | Nama toko. |
| `NEXT_PUBLIC_SITE_URL` | ya (prod) | URL publik, dipakai untuk redirect Midtrans dan sitemap. |
| `NEXT_PUBLIC_ROBUX_RATE_IDR` | ya | Harga per 1 Robux. Default `145`. |
| `NEXT_PUBLIC_WHATSAPP_GROUP_URL` | ya | Link grup yang dibagikan setelah bayar. |
| `NEXT_PUBLIC_SUPPORT_WHATSAPP` | tidak | Nomor admin format `62...`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | tidak | Email kontak di footer. |
| `MIDTRANS_SERVER_KEY` | prod | Server key Midtrans. Kosong = mode demo. |
| `MIDTRANS_IS_PRODUCTION` | prod | `true` untuk produksi. |
| `MIDTRANS_ENABLED_PAYMENTS` | tidak | Metode fallback untuk order lama tanpa `payment_method`. Metode baru diatur di `lib/payment-options.ts`. |
| `SUPABASE_URL` | prod | URL project Supabase (Settings → Data API → Project URL). |
| `SUPABASE_SERVICE_ROLE_KEY` | prod | **Secret key** dari Settings → API Keys (`sb_secret_...`, atau legacy `service_role` `eyJ...`). **Jangan** pakai publishable/anon key. |
| `ADMIN_TOKEN` | prod | Token login `/admin`. Di dev default `dev-admin`. |

## Supabase

1. Buat project Supabase.
2. Buka **SQL Editor**, jalankan isi [`supabase/schema.sql`](supabase/schema.sql).
3. Isi `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` di env server.
   - `SUPABASE_URL`: **Settings → Data API → Project URL**.
   - `SUPABASE_SERVICE_ROLE_KEY`: **Settings → API Keys → Secret keys** → reveal & copy (`sb_secret_...`). Boleh juga legacy key `service_role` (`eyJ...`) lewat **View legacy API keys**, tapi yang baru lebih future-proof.
   - Bukan **Publishable key** (`sb_publishable_...`): key itu untuk browser dan akan ditolak RLS.
4. RLS aktif tanpa policy publik — tabel hanya bisa diakses lewat secret key dari server.
5. Sudah punya tabel dari versi sebelumnya? Jalankan juga migrasi di bagian akhir `schema.sql`, minimal:
   ```sql
   alter table public.orders alter column contact_whatsapp drop not null;
   alter table public.orders
     add column if not exists payment_method text,
     add column if not exists fee_idr integer not null default 0;
   ```
   Tanpa ini insert order akan gagal (`23502` untuk kontak, `PGRST204` untuk kolom metode/biaya).

## Midtrans

1. Daftar di [Midtrans](https://midtrans.com), ambil **Server Key** sandbox.
2. Isi `MIDTRANS_SERVER_KEY` dan biarkan `MIDTRANS_IS_PRODUCTION=false` untuk uji coba.
3. Di dashboard Midtrans, set **Payment Notification URL** ke:
   ```
   https://DOMAIN-ANDA/api/webhooks/midtrans
   ```
4. Redirect setelah bayar diarahkan ke `/order/{invoice}` lewat `callbacks.finish`.
5. Signature webhook diverifikasi SHA-512 (`order_id + status_code + gross_amount + server_key`), nominal dicek ulang terhadap harga order.

Metode pembayaran dan biaya layanan diatur di [`lib/payment-options.ts`](lib/payment-options.ts):

- Pembeli memilih metode di web; order menyimpan `payment_method` dan `fee_idr`.
- Saat membuat transaksi Snap, `enabled_payments` diisi hanya metode yang dipilih, jadi halaman Midtrans tidak menawarkan metode lain.
- Biaya layanan ditambahkan ke `gross_amount` sebagai `item_details` terpisah, sehingga total di web = total di Midtrans = nominal transfer.
- Tarif default: QRIS 0,7%, VA Rp4.000. Midtrans memakai tarif berbeda untuk merchant gaming/produk digital — konfirmasi ke Midtrans lalu sesuaikan angkanya.
- Biaya selalu dihitung ulang di server dari `payment_method`, bukan dari nominal yang dikirim browser.

`MIDTRANS_ENABLED_PAYMENTS` hanya dipakai sebagai fallback kalau order lama tidak punya `payment_method`.

## Alur order

1. Pembeli membuka beranda: daftar paket langsung tampil, lalu form cek username, pilih metode pembayaran, dan bayar.
2. `POST /api/orders` memvalidasi input, mengecek username ke Roblox, menghitung harga + biaya metode, menyimpan order `pending`, lalu membuat transaksi Snap yang dikunci ke metode itu.
3. Pembeli diarahkan ke halaman pembayaran Midtrans.
4. Webhook `POST /api/webhooks/midtrans` mengubah status menjadi `paid` / `expired` / dsb.
5. Halaman `/order/{invoice}` polling `GET /api/orders/{invoice}/status`. Kalau webhook telat, status di-sync langsung dari API Midtrans.
6. Link grup WhatsApp tampil saat status sudah `paid`.
7. Admin menandai `delivered` dari `/admin`, status langsung berubah di halaman pembeli.

Jumlah beli mengalikan paket (maks. `MAX_QTY` = 100). Total Robux = paket × jumlah beli; harga = total Robux × tarif (dibulatkan ke Rp50), lalu ditambah biaya layanan metode. Server menghitung ulang semuanya dari `robuxAmount` yang dikirim.

## Auto-check Roblox

Dipakai API publik tanpa cookie:

- `POST https://users.roblox.com/v1/usernames/users` — username → UserID.
- `GET https://users.roblox.com/v1/users/{id}` — tanggal daftar, status banned.
- `GET https://thumbnails.roblox.com/v1/users/avatar-headshot` — avatar.

Batasan: API publik tidak bisa memastikan Robux sudah masuk ke akun. Status pengiriman tetap ditandai admin. Kalau nanti ingin auto-check pembelian gamepass, perlu akun seller + cookie `.ROBLOSECURITY` di server dan perubahan alur delivery.

## Admin

- `/admin` — daftar order terbaru, filter status, tombol lunas/terkirim/batal.
- Login memakai `ADMIN_TOKEN`; cookie berisi hash token (bukan token mentah), `httpOnly`, 12 jam.
- Endpoint terlindungi: `PATCH /api/admin/orders/{invoice}`.

## Deploy ke Firebase

Next.js butuh SSR untuk checkout dan webhook, jadi gunakan **Firebase App Hosting**, bukan Hosting statis.

```bash
npm i -g firebase-tools
firebase login
firebase init apphosting
firebase apphosting:secrets:set MIDTRANS_SERVER_KEY
firebase apphosting:secrets:set SUPABASE_URL
firebase apphosting:secrets:set SUPABASE_SERVICE_ROLE_KEY
firebase apphosting:secrets:set ADMIN_TOKEN
```

`apphosting.yaml` sudah berisi konfigurasi env. Ganti domain dan link grup WA di file itu sebelum deploy. Setelah deploy, daftarkan URL webhook Midtrans ke domain produksi.

## Struktur

```
app/
  page.tsx                     Beranda: daftar paket + cek username + bayar
  checkout/page.tsx            Redirect lama → /#order
  order/page.tsx               Cari invoice
  order/[invoice]/page.tsx     Status pesanan
  admin/page.tsx               Admin order
  api/orders/route.ts          Buat order + transaksi Snap
  api/orders/[invoice]/status  Status publik (polling)
  api/webhooks/midtrans        Webhook pembayaran
  api/roblox/check             Auto-check username
  api/admin/*                  Sesi & update status
components/                    UI (header, footer, form order, receipt)
lib/                           Config, harga, Roblox, Midtrans, store
supabase/schema.sql            Skema tabel order
```

## Sebelum go-live

- Ganti `NEXT_PUBLIC_BRAND_NAME`, link grup WhatsApp, nomor admin, dan email.
- Set `NEXT_PUBLIC_ROBUX_RATE_IDR` sesuai harga jual.
- Isi `ADMIN_TOKEN` yang kuat; jangan pakai `dev-admin`.
- Pastikan `MIDTRANS_IS_PRODUCTION=true` dan server key produksi.
- Jalankan `npm run build` lalu uji satu transaksi sandbox end-to-end.
- Ganti rate limiter in-memory dengan Redis/Upstash kalau trafik sudah tinggi atau berjalan di banyak instance.
