# Yánnyz Orders Nokos (xyroozy-ordernokos)

Next.js (App Router) untuk EdgeOne Pages. Desain mengikuti design-Dark_minimalist___Premium_SaaS.md.

## Deploy ke EdgeOne Pages
1. Upload folder ini ke repo Git, lalu import di EdgeOne Pages (framework: Next.js, build: `npm run build`).
2. Isi Environment Variables sesuai `.env.example`:
   - `AUTH_SECRET`: string acak panjang
   - `ADMIN_EMAIL` dan `ADMIN_PASSWORD`: login admin (login juga bisa dengan username `admin`)
   - `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`: database gratis di upstash.com
3. Tanpa Upstash, data hanya di memori dan hilang saat server restart.

## Fitur
- Login dan daftar (username atau email), login admin terpisah lewat env.
- Stok nokos: nomor disensor di semua tampilan publik (3 digit awal dan 2 digit akhir), nomor lengkap hanya untuk admin dan pembeli setelah pesanan selesai.
- Order: wajib isi ID akun dan username akun, admin konfirmasi, lalu chat member-admin dan pembayaran lewat WhatsApp admin (+62 883-8467-61579).
- Admin: kelola stok, pesanan, daftar pengguna (online, terakhir aktif), pendaftar hari ini, log aktivitas.
- Tanpa emoji, teks tidak bisa diseleksi/disalin sembarangan (kecuali kolom input).
