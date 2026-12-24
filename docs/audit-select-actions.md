# Audit fitur pemilihan data dan tindakan lanjutan

## Cakupan dan dasar pemeriksaan

Audit memeriksa komponen aplikasi di `components/pages/`, `components/layout/`, dan `app/`, serta implementasi checkbox, state item terpilih, klik baris/kartu, detail, toolbar, dan dialog. Pilihan dropdown untuk filter/form dan pemilih file bukan pemilihan record, sehingga tidak dihitung sebagai aksi lanjutan record.

Referensi yang diperiksa:

- `STRUKTUR MENU DAN FITUR oss.docx`, terutama screenshot Permohonan Izin Pegawai, BMN, dan Permohonan Izin Saya.
- `Menu PPID.docx`, termasuk keterangan fitur Select pada Database PAS Orang, Database TIM, Verifikasi TIM, dan Permohonan Belum Diajukan, beserta screenshot pilihan.
- `PPID.docx` untuk struktur halaman PPID.
- Kode halaman dan komponen yang disebut di setiap temuan.

Penyimpanan data pada halaman-halaman yang diaudit umumnya berupa state lokal atau `localStorage`; audit ini tidak mengubah Supabase, autentikasi, atau RLS. Tidak ditemukan model/backend permohonan izin pegawai di kode yang diperiksa.

## 1. Sudah lengkap

| Modul / halaman | Lokasi | Jenis pilih | Tindakan tersedia dan hasil pemeriksaan |
|---|---|---|---|
| Other Menus / Permohonan Izin Pegawai | [`components/pages/PermohonanPage.tsx`](../components/pages/PermohonanPage.tsx) | Banyak pegawai via checkbox | **Telah Kembali** hanya muncul jika ada pilihan. Konfirmasi membatalkan atau melanjutkan; jika dilanjutkan, hanya ID terpilih yang statusnya diubah, tabel dan detail diperbarui, lalu checkbox dibersihkan. Data tidak dihapus. Status disimpan pada `localStorage` key `oss-permohonan-employee-requests` dan tetap terlihat setelah refresh. |
| Menu BMN / Daftar Barang Aktif | [`components/pages/BmnActiveItemsPage.tsx`](../components/pages/BmnActiveItemsPage.tsx) | Banyak barang via checkbox dan pilih semua yang terlihat | **Hentikan Penggunaan** menampilkan konfirmasi, memindahkan item terpilih ke daftar tidak aktif melalui `localStorage`, mempertahankan data, lalu membersihkan pilihan. |
| Menu BMN / Status Permintaan Unit | [`components/pages/BmnUnitRequestStatusPage.tsx`](../components/pages/BmnUnitRequestStatusPage.tsx) | Banyak permintaan via checkbox dan pilih semua yang terlihat; detail satu permintaan | **Hapus** massal dan hapus satu permintaan meminta konfirmasi dan memperbarui penyimpanan lokal serta tampilan. Detail juga menyediakan edit. Screenshot referensi Status Permintaan Unit menampilkan tindakan hapus. |
| Admin Perizinan / Nilai CBT PAS Orang (All) | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Satu hasil melalui tombol detail di baris | Tombol detail membuka dialog untuk record yang dipilih. Dokumen menyebut filter pada halaman ini, dan filter tersedia. Tidak ada bulk select pada halaman ini. |
| Admin Perizinan / Database PAS Orang | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Banyak PAS via checkbox; satu baris membuka detail | **Pas Dicabut** meminta konfirmasi dan memperbarui status hanya pada ID terpilih tanpa menghapus data. Daftar dan detail ikut diperbarui; Edit/Save juga menyimpan perubahan. Key `oss-admin-perizinan-pas-database`. |
| Admin Perizinan / Database TIM | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Banyak anggota via checkbox; satu baris membuka detail | **Hapus** meminta konfirmasi dan menghapus pilihan dari daftar tersimpan; tombstone mencegah data awal muncul kembali. **Setujui Cetak** membuka data terpilih untuk dicetak tanpa mengubah status atau menghapusnya. Edit/Save menyimpan perubahan. Key `oss-admin-perizinan-team-database`. |
| Admin Perizinan / Verifikasi TIM | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Banyak permohonan via checkbox; satu permohonan membuka detail | **Tolak** meminta konfirmasi dan mengubah status menjadi `Ditolak` tanpa menghapus data. **Hapus** adalah aksi terpisah dengan konfirmasi; **Setujui Cetak** mencetak tanpa perubahan status. Add menyimpan record baru. Key `oss-admin-perizinan-team-verification`. |
| Admin Perizinan / Verifikasi PAS Orang | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Satu permohonan melalui klik baris | **Verifikasi Berkas** memindahkan record dari `Berkas Terkirim` ke `Berkas Terverifikasi`; daftar dan detail diperbarui. Edit/Save menyimpan perubahan. Key `oss-admin-perizinan-pas-verification`. |
| AVSEC / E-Learning | [`components/pages/ELearningPage.tsx`](../components/pages/ELearningPage.tsx) | Satu materi melalui klik item | Detail menyediakan Edit dan Hapus; kedua aksi memperbarui daftar. Screenshot referensi image48 menunjukkan tindakan yang sama. |

## 2. Belum lengkap

| Modul / halaman | Lokasi | Jenis pilih | Tindakan tersedia | Kekurangan / bukti |
|---|---|---|---|---|
| AVSEC / Log Kegiatan, Barang Pos Depan, CCTV, Ceklist Kendaraan, Laporan Kejadian, Laporan Temuan, Pengendalian Hewan Liar, Penyisiran, SCP, dan Perizinan PAS Visitor | [`components/pages/LogKegiatanPage.tsx`](../components/pages/LogKegiatanPage.tsx), [`components/pages/BarangPosDepanPage.tsx`](../components/pages/BarangPosDepanPage.tsx), [`components/pages/CctvPage.tsx`](../components/pages/CctvPage.tsx), [`components/pages/CeklistKendaraanPage.tsx`](../components/pages/CeklistKendaraanPage.tsx), [`components/pages/LaporanKejadianPage.tsx`](../components/pages/LaporanKejadianPage.tsx), [`components/pages/LaporanTemuanPage.tsx`](../components/pages/LaporanTemuanPage.tsx), [`components/pages/PengendalianHewanLiarPage.tsx`](../components/pages/PengendalianHewanLiarPage.tsx), [`components/pages/PenyisiranPage.tsx`](../components/pages/PenyisiranPage.tsx), [`components/pages/SCPPage.tsx`](../components/pages/SCPPage.tsx), [`components/pages/PerizinanPasVisitorPage.tsx`](../components/pages/PerizinanPasVisitorPage.tsx) | Banyak record melalui mode pilih dan checkbox | Tombol mode pilih dan checkbox berfungsi, tetapi `selectedIds` hanya disimpan di komponen dan tidak dipakai oleh toolbar/aksi apa pun. Tindakan edit/hapus per record tetap tersedia sesuai halaman. Jangan menambah aksi massal yang mengubah atau menghapus data tanpa keputusan bisnis; tetapkan aksi dan konfirmasi terlebih dahulu, atau tampilkan pilihan hanya bila ada tindakan yang disetujui. |

## 3. Belum dapat dipastikan

| Modul / halaman | Lokasi | Jenis pilih | Tindakan tersedia | Yang belum dapat dipastikan |
|---|---|---|---|---|
| Other Menus / Permohonan Izin Saya dan detail Permohonan Izin Pegawai | [`components/pages/PermohonanPage.tsx`](../components/pages/PermohonanPage.tsx) | Satu permohonan melalui klik baris/kartu | **Kirim WA** | Field nomor WhatsApp/telepon tidak tersedia pada data permohonan. Tombol kini menampilkan validasi yang jelas dan tidak membuka kontak generik atau mengklaim pesan terkirim. Pengiriman WhatsApp baru dapat diaktifkan jika data tujuan tersedia. |
| Admin Perizinan / Verifikasi PAS Kendaraan | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Banyak kendaraan via checkbox | **Selesai** hanya membersihkan pilihan; Add dan Filter | Referensi yang ditemukan mendokumentasikan Add, tetapi tidak menetapkan aksi lanjutan untuk pilihan banyak. Tidak ada dasar untuk menyimpulkan aksi bisnis yang seharusnya. |
| Admin Perizinan / Permohonan Belum Diajukan | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Banyak permohonan via checkbox | **Hapus Pilihan** menghapus baris terpilih dari state halaman; Edit/Hapus per baris; Add | `Menu PPID.docx` menyebut Add dan Select, tetapi tidak menjelaskan aksi yang seharusnya mengikuti Select. Hapus Pilihan berfungsi di state lokal; kesesuaian dengan aksi bisnis yang dimaksud belum bisa dipastikan. |
| Admin Perizinan / Database PAS Orang dan Database TIM | [`components/pages/AdminPerizinanPage.tsx`](../components/pages/AdminPerizinanPage.tsx) | Satu record lewat klik baris, di samping pilihan massal | Panel detail dan Edit | Tindakan lanjutan selain yang disebut pada bagian belum lengkap tidak ditentukan oleh dokumentasi. |
| AVSEC / E-Learning dan BANGLAND AAB / Logbook BANGLAND, Maintenance Mower Tractor | [`components/pages/ELearningPage.tsx`](../components/pages/ELearningPage.tsx), [`components/pages/LogbookBanglandPage.tsx`](../components/pages/LogbookBanglandPage.tsx), [`components/pages/MaintenanceMowerTractorPage.tsx`](../components/pages/MaintenanceMowerTractorPage.tsx) | Satu record/card untuk detail atau form Edit | Edit/Hapus tersedia pada item | Referensi yang diperiksa tidak menentukan tindakan tambahan untuk item yang dipilih. |
| Menu BMN / Daftar Barang Tidak Aktif dan Inventarisasi Barang Milik Negara | [`components/pages/BmnInactiveItemsPage.tsx`](../components/pages/BmnInactiveItemsPage.tsx), [`components/pages/InventarisBarangMilikNegaraPage.tsx`](../components/pages/InventarisBarangMilikNegaraPage.tsx) | Satu barang melalui klik baris | Form Edit/Simpan; inventarisasi juga menyediakan Hapus dengan konfirmasi | Dokumentasi yang diperiksa tidak cukup untuk menentukan apakah diperlukan tindakan tambahan. |
| Other Menus / Laporan Layanan PPID | [`components/pages/PpidLayananInformasiPage.tsx`](../components/pages/PpidLayananInformasiPage.tsx) | Satu permohonan melalui klik baris | Membuka dan menutup detail permohonan | Referensi tidak menetapkan tindakan lanjut selain melihat detail. |

## Kontrol yang bukan pemilihan record

- Checkbox pemilihan record yang aktif ditemukan pada halaman Database PAS Orang, Database TIM, Verifikasi PAS Kendaraan, Verifikasi TIM, Permohonan Belum Diajukan, Daftar Barang Aktif, Status Permintaan Unit, Permohonan Izin Pegawai, dan 10 halaman AVSEC yang tercantum pada bagian “Belum lengkap”. Pada 10 halaman AVSEC, pilihan belum terhubung ke tindakan lanjutan.
- Dropdown filter/form, pilihan kategori inventaris, pilihan field filter, tombol pilihan segmented pada form, dan pemilih foto profil tidak menampilkan toolbar aksi lanjutan untuk record terpilih.
- Menu PPID / Profil PPID memilih konten profil untuk ditampilkan pada panel, bukan record untuk tindakan lanjutan. Tidak ada aksi toolbar terkait pilihan tersebut.
- Halaman Menu Utama adalah navigasi; tidak ditemukan mekanisme pemilihan record dan toolbar bulk action.

## Batas validasi audit

Status “berfungsi” merujuk pada implementasi UI dan penyimpanan browser (`localStorage`), bukan operasi backend atau data produksi. Perubahan data pada halaman Admin Perizinan dan permohonan pegawai hanya berlaku di browser tersebut; tidak ada perubahan Supabase, autentikasi, RLS, atau Storage.

## Validasi implementasi

Pengujian interaktif pada komponen terkait memverifikasi pemilihan beberapa pegawai dan perubahan status terpilih, status yang sama pada tabel/detail setelah refresh, Edit/Save dan Add, pemisahan Tolak dari Hapus, penyimpanan status verifikasi, tombstone penghapusan, serta validasi Kirim WA saat nomor tujuan tidak tersedia. Aksi **Setujui Cetak** meneruskan baris terpilih ke jendela cetak; jika browser memblokir pop-up, halaman menampilkan instruksi untuk mengizinkannya. Hasil cetak fisik bergantung pada dialog cetak browser.

Data contoh pada Verifikasi PAS Orang memuat nilai detail yang ditanam sebagai fixture UI; kebenaran nilai tersebut untuk pemohon nyata tidak dapat diverifikasi dari referensi.
