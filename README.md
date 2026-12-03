# AuthentiCode – Product Authentication & Anti-Counterfeit System

Aplikasi web statis (React + Vite + Tailwind + Recharts + qrcode.react + LocalStorage) untuk simulasi autentikasi produk berbasis kode unik.

**Penting:** ini adalah simulasi autentikasi berbasis data lokal, bukan sistem keamanan kriptografis atau verifikasi server yang sebenarnya. Status dan riwayat pemindaian hanya berlaku pada browser yang menyimpan datanya.

## Menjalankan
```
npm install
npm run dev
npm run build
```

## Deploy GitHub Pages
1. Ubah `base` di `vite.config.js` menjadi `/NAMA-REPO/`.
2. Push ke `main`, lalu Settings → Pages → Source: GitHub Actions.

## Alur demo
Produk → Generate kode unik (QR) → Halaman konsumen (`#/konsumen`, input manual / kamera) → Monitoring pemindaian → Analitik wilayah → Investigasi. Pemindaian berulang dari wilayah berbeda dalam 24 jam otomatis menandai kode (Flagged) dan membuka kasus baru.
