# Pulang-Pergi

Simulator berangkat dan pulang kerja naik motor, dari Situ Cipondoh di Tangerang ke Kompleks Kemenkeu di Lapangan Banteng, Jakarta. Ada dua jalur: Daan Mogot (sekitar 14 menit kalau tertib) dan Meruya (sekitar 16 menit).

## Cara main

Buka `index.html` di browser, pilih jalur, lalu pilih berangkat atau pulang. Tidak perlu memasang apa pun.

- Ikuti garis biru. Jalur Daan Mogot lebar dan banyak lampu merah. Jalur Meruya lewat Pondok Bahar, Raden Saleh, dan Kebon Jeruk, lebih sempit dan berkelok.
- Nilai kerapian turun kalau jatuh atau melanggar.
- Di perlintasan Poris (jalur Daan Mogot), berhentilah saat palang turun. Kereta benar-benar lewat.
- Mode Sakti dan robot raksasa dari Ojol Rush tetap ada.

## Peta

Letak jalan utama, rel, dan danau mengikuti OpenStreetMap, dengan jarak yang dipadatkan. Kawasan Cipondoh dibuat sedikit lebih longgar daripada kawasan lain. Nama toko dan gerbang perumahan rekaan. Rinciannya ada di `KREDIT.txt`.

## Statistik anonim

`js/lacak.js` mencatat pemakaian dan galat program untuk Dasbor Game: kode perangkat acak, mode, hasil, dan jenis perangkat. Nama dan kode ruang tidak dikirim. Bisa dimatikan di menu dan layar jeda.

## Pengembangan

Sumbernya ada di folder Ojol Rush. Untuk memperbarui salinan di sini:

```
node scripts/siapkan.mjs 1.1 "../18. Ojol Rush"
```

Setiap push ke `main` menayangkan situs lewat GitHub Pages.
