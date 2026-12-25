# Peta Routing OSS Tanjung Api

Dokumen ini mencatat kondisi implementasi aktual proyek OSS Tanjung Api.
Struktur nama menu dan acuan tampilan merujuk pada dokumen
`STRUKTUR MENU DAN FITUR oss.docx`.

## Status implementasi utama

| Area | Status | Keterangan |
|---|---|---|
| Dashboard | Selesai | Dashboard utama tersedia di `/`. |
| DashboardShell | Selesai | Layout bersama untuk halaman dashboard dan modul. |
| Sidebar | Selesai | Navigasi kelompok, submenu, active state, dan tampilan responsif. |
| Navbar | Selesai | Breadcrumb singkat, judul halaman, dan identitas administrator. |
| Struktur navigasi | Selesai | Sumber menu dan submenu berada di `components/layout/navigation.ts`. |
| Routing seluruh menu | Selesai | Semua entri navigasi memiliki URL dan dirender melalui App Router. |
| Placeholder halaman | Selesai | Menu yang belum dikembangkan menggunakan halaman placeholder generik. |
| AVSEC - Log Kegiatan | UI statis | Form dan empty state tersedia; penyimpanan belum aktif. |
| AVSEC - E-Learning | Implemented, local state | Add, Edit, Delete, pemilihan materi, form media, dan empty state tersedia. |

## Struktur routing aktual

Route menggunakan Next.js App Router. Dua modul AVSEC memiliki route khusus:

```text
app/
├── page.tsx
├── (routes)/
│   ├── avsec/
│   │   ├── log-kegiatan/page.tsx
│   │   └── e-learning/page.tsx
│   └── [...slug]/page.tsx
```

`app/(routes)/[...slug]/page.tsx` menangani entri yang terdaftar di
`navigationEntries`. Modul yang sudah tersedia diarahkan ke komponennya;
entri yang belum memiliki implementasi khusus menampilkan `PlaceholderPage`.

## Peta menu dan status halaman

Semua route berikut sudah terdaftar dan dapat dibuka. Kecuali yang diberi
status khusus di bawah, halaman masih berupa placeholder.

### Menu

| Label | Route | Status |
|---|---|---|
| Flight Status Information | `/flight-status-information` | Placeholder |
| Ticketing | `/ticketing` | Placeholder |
| Nearby Destination | `/nearby-destination` | Placeholder |
| E-Information | `/e-information` | Placeholder |
| Layanan Perizinan | `/layanan-perizinan` | Placeholder |
| Ajukan Permohonan | `/layanan-perizinan/ajukan-permohonan` | Placeholder |
| Pas Orang | `/layanan-perizinan/pas-orang` | Placeholder |
| Tanda Izin Mengemudi | `/layanan-perizinan/tanda-izin-mengemudi` | Placeholder |
| Pas Kendaraan | `/layanan-perizinan/pas-kendaraan` | Placeholder |
| Informasi Pelayanan PAS | `/layanan-perizinan/informasi-pelayanan-pas` | Placeholder |
| Track Permohonan | `/layanan-perizinan/track-permohonan` | Placeholder |
| Draft Permohonan | `/layanan-perizinan/draft-permohonan` | Placeholder |
| Permohonan Anda | `/layanan-perizinan/permohonan-anda` | Placeholder |
| CBT PAS Orang | `/cbt-pas-orang` | Placeholder |
| Nilai CBT Saya | `/cbt-pas-orang/nilai-cbt-saya` | Placeholder |
| Buat Akun OSS | `/buat-akun-oss` | Placeholder |
| Survei Kepuasan Masyarakat | `/survei-kepuasan-masyarakat` | Placeholder |
| Kontak Kami | `/kontak-kami` | Placeholder |
| Layanan Pengaduan | `/layanan-pengaduan` | Placeholder |

### Admin Perizinan

| Label | Route | Status |
|---|---|---|
| Database PAS Orang | `/admin-perizinan/database-pas-orang` | Placeholder |
| Database Tim | `/admin-perizinan/database-tim` | Placeholder |
| Verifikasi PAS Orang | `/admin-perizinan/verifikasi-pas-orang` | Placeholder |
| Verifikasi PAS Kendaraan | `/admin-perizinan/verifikasi-pas-kendaraan` | Placeholder |
| Verifikasi Tim | `/admin-perizinan/verifikasi-tim` | Placeholder |
| Nilai CBT PAS Orang (All) | `/admin-perizinan/nilai-cbt-pas-orang-all` | Placeholder |
| Permohonan Belum Diajukan | `/admin-perizinan/permohonan-belum-diajukan` | Placeholder |

### AVSEC

| Label | Route | Status |
|---|---|---|
| Log Kegiatan | `/avsec/log-kegiatan` | UI statis |
| E-Learning | `/avsec/e-learning` | Implemented, local state |
| Ceklist Kendaraan | `/avsec/ceklist-kendaraan` | Implemented, local state |
| Penyisiran | `/avsec/penyisiran` | Implemented, local state |
| CCTV | `/avsec/cctv` | Implemented, local state |
| Pengendalian Hewan Liar | `/avsec/pengendalian-hewan-liar` | Implemented, local state |
| Log DKT | `/avsec/log-dkt` | Implemented, local state |
| SCP | `/avsec/scp` | Implemented, local state |
| Barang Pos Depan | `/avsec/barang-pos-depan` | Implemented, local state |
| Buku Tamu | `/avsec/buku-tamu` | Implemented, local state |
| Peminjaman Kunci | `/avsec/peminjaman-kunci` | Implemented, local state |
| Laporan Kejadian | `/avsec/laporan-kejadian` | Implemented, local state |
| Data Pekebun | `/avsec/data-pekebun` | Placeholder |
| Laporan Temuan | `/avsec/laporan-temuan` | Implemented, local state |
| Kinerja Petugas | `/avsec/kinerja-petugas` | Placeholder |
| Master Data Laporan | `/avsec/master-data-laporan` | Placeholder |
| Laporan Dinas | `/avsec/laporan-dinas` | Implemented, local state |
| Cek Validitas PAS Bandara | `/avsec/cek-validitas-pas-bandara` | Implemented, local state |
| Perizinan PAS Visitor | `/avsec/perizinan-pas-visitor` | Implemented, local state |

### BANGLAND AAB

| Label | Route | Status |
|---|---|---|
| Inspeksi Sisi Udara | `/bangland-aab/inspeksi-sisi-udara` | Implemented, local state |
| Logbook BANGLAND | `/bangland-aab/logbook-bangland` | Implemented, local state |
| Kondisi Konstruksi Perkerasan | `/bangland-aab/kondisi-konstruksi-perkerasan` | Implemented |
| Maintenance Mower Tractor | `/bangland-aab/maintenance-mower-tractor` | Implemented |
| Inspeksi Sisi Darat | `/bangland-aab/inspeksi-sisi-darat` | Implemented |
| Logbook A2B | `/bangland-aab/logbook-a2b` | Implemented |
| Logbook Solar | `/bangland-aab/logbook-solar` | Implemented |
| Pinjaman Peralatan | `/bangland-aab/pinjaman-peralatan` | Implemented, local state |
| Weekly Assessment | `/bangland-aab/weekly-assessment` | Placeholder |
| Check Serviceability | `/bangland-aab/check-serviceability` | Implemented, local state |
| E-Learning BANGLAND | `/bangland-aab/e-learning-bangland` | Implemented, local state |

### Menu BMN

| Label | Route | Status |
|---|---|---|
| Menu BMN | `/menu-bmn` | Implemented; landing page |
| Registrasi Barang Baru | `/menu-bmn/registrasi-barang-baru` | Implemented, local state |
| Daftar Barang Aktif | `/menu-bmn/daftar-barang-aktif` | Implemented, localStorage |
| Daftar Barang Tidak Aktif | `/menu-bmn/daftar-barang-tidak-aktif` | Implemented, localStorage |
| Status Permintaan Unit | `/menu-bmn/status-permintaan-unit` | Implemented, localStorage |
| History Perbaikan | `/menu-bmn/history-perbaikan` | Implemented, localStorage |

### PPID

| Label | Route | Status |
|---|---|---|
| Profil PPID | `/ppid/profil-ppid` | Placeholder |
| Informasi Publik | `/ppid/informasi-publik` | Placeholder |
| Layanan Informasi | `/ppid/layanan-informasi` | Placeholder |

### Other Menus

| Label | Route | Status |
|---|---|---|
| Permohonan | `/permohonan` | Implemented, local state; mencakup Permohonan Izin Saya dan Permohonan Izin Pegawai |
| Laporan WFA | `/laporan-wfa` | Implemented, local state; form WFA tersedia melalui tombol Add |
| Inventaris Barang Milik Negara | `/inventaris-barang-milik-negara` | Implemented, local state; also the destination of Form Inventarisasi |
| Nearby Destination | `/nearby-destination` | Placeholder |
| Profil | `/profil` | Placeholder |
| Logout | `/logout` | Placeholder; autentikasi belum tersedia |
| About | `/about` | Implemented; menggunakan konten resmi |

`Nearby Destination` muncul pada dua lokasi menu, tetapi keduanya saat ini
menggunakan route yang sama karena belum ada bukti bahwa fungsinya berbeda.

## Batasan implementasi saat ini

Fitur berikut belum tersedia:

- Autentikasi pengguna.
- Role access dan pembatasan menu berdasarkan peran.
- Integrasi Supabase atau database lain.
- Penyimpanan data permanen.
- Penyimpanan media ke object storage.
- Proses bisnis untuk seluruh menu placeholder.

Karena itu, data pada Log Kegiatan dan E-Learning tidak dianggap sebagai data
produksi. E-Learning hanya menyimpan perubahan selama halaman/browser masih
aktif untuk kebutuhan pengujian UI.

## Konfigurasi proyek

- Framework: Next.js `16.4.5` dengan App Router.
- Bahasa: TypeScript.
- UI: Tailwind CSS.
- Validasi tersedia melalui `npm run lint`.
- Build produksi tersedia melalui `npm run build`.
