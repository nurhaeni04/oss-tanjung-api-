# Rancangan integrasi Auth dan `profiles`

Migration final disiapkan pada `supabase/migrations/20261126134358_create_profiles.sql`. Migration ini belum dijalankan. Struktur dirancang untuk database Supabase kosong dan tidak membuat tabel selain `public.profiles`.

## Struktur tabel

| Kolom | Tipe | Ketentuan |
|---|---|---|
| `id` | `uuid` | Primary key, tanpa default dan tanpa foreign key |
| `full_name` | `text` | Wajib dan tidak boleh kosong/whitespace |
| `email` | `text` | Wajib, tidak boleh kosong, unik melalui index `lower(email)` |
| `nik` | `text` | Wajib, unik, tepat 16 digit ASCII |
| `birth_place` | `text` | Wajib dan tidak boleh kosong/whitespace |
| `birth_date` | `date` | Wajib |
| `gender` | `text` | Wajib; hanya `Laki-laki` atau `Perempuan` |
| `phone` | `text` | Wajib; pola `^[+]628[1-9][0-9]{7,10}$` |
| `is_active` | `boolean` | Wajib, default `false` |
| `disabled_at` | `timestamptz` | Nullable; tidak boleh terisi ketika `is_active = true` |
| `created_at` | `timestamptz` | Wajib, default `now()` |
| `updated_at` | `timestamptz` | Wajib, default `now()`, diperbarui trigger saat row berubah |

Validasi NIK hanya menerima 16 angka `0-9`. Pola nomor telepon menerima nomor seluler Indonesia `+62` dengan awalan `8` dan panjang angka yang wajar; pola ini tidak memvalidasi alokasi operator. Tidak ada kolom `avatar_url`, `avatar_path`, password, role, position, NIP, atau kolom audit pengguna.

## Pembuatan akun dan profil

Opsi resmi adalah membuat akun Auth lebih dahulu, lalu profil secara terpisah:

1. Admin membuat satu akun uji dengan data sintetis melalui **Supabase Dashboard > Authentication > Users**.
2. Admin menyalin UUID akun Auth.
3. Setelah migration diterapkan, Admin membuka Table Editor dan menambahkan row `public.profiles`. Nilai `id` harus sama dengan UUID Auth; `email` harus sama dengan email Auth. Trigger validasi menolak UUID yang tidak ada di `auth.users` atau email yang tidak cocok.
4. Lengkapi semua kolom wajib. Biarkan `is_active = false`; `created_at` dan `updated_at` memakai default.
5. Admin memeriksa kelengkapan data. Setelah disetujui, Admin mengubah `is_active` menjadi `true`.

Password hanya dikelola Supabase Auth. Tidak ada signup mandiri, pembuatan profil otomatis, trigger pada INSERT `auth.users`, atau fitur Admin di aplikasi. Pengelolaan awal dilakukan lewat Dashboard.

Untuk menonaktifkan akun, Admin mengubah `is_active` menjadi `false` dan mengisi `disabled_at` dengan waktu penonaktifan. Akun baru yang belum pernah aktif boleh memiliki `disabled_at = NULL`. Saat mengaktifkan kembali, Admin mengisi `is_active = true` dan mengosongkan `disabled_at`.

## Sinkronisasi dan identitas email

- `profiles.id` dan email divalidasi saat row profil dibuat atau kolom identitas diubah. Tidak ada foreign key ke `auth.users`.
- Email tidak dapat diubah pengguna melalui tabel karena tidak diberi privilege UPDATE kolom `email`. Perubahan email dimulai melalui Supabase Auth dan harus dikonfirmasi sesuai pengaturan Auth.
- Setelah email baru terlihat sebagai email Auth yang terkonfirmasi, Admin memperbarui `profiles.email` melalui Dashboard. Trigger validasi hanya menerima email yang cocok dengan Auth.
- Tidak ada trigger sinkronisasi otomatis dari Auth ke profil. Jika email Auth berubah lebih dahulu, pemeriksaan RLS dan server-side menolak akses sampai Admin menyelaraskan profil. Konflik dengan unique index email harus diselesaikan sebelum profil dapat diperbarui.
- Supabase Auth menyediakan endpoint perubahan email untuk pengguna yang telah login. Tidak ada UI perubahan email di aplikasi, tetapi migration ini tidak dapat menonaktifkan pemanggilan endpoint Auth tersebut. Bila perubahan email benar-benar harus Admin-only, pengaturan/kontrol Auth proyek perlu ditinjau sebelum produksi. Perubahan mandiri yang terkonfirmasi tidak menyelaraskan row profil dan karenanya gagal melewati pemeriksaan akses.

## RLS dan privilege

Migration mengaktifkan RLS pada `public.profiles`, mencabut privilege tabel dari `PUBLIC`, `anon`, dan `authenticated`, lalu memberi `authenticated` hanya:

- `SELECT` dengan policy yang membatasi row ke profil milik UUID sesi yang aktif.
- `UPDATE` hanya untuk `full_name`, `birth_place`, `birth_date`, `gender`, dan `phone`, dengan policy `USING` dan `WITH CHECK` yang sama-sama memverifikasi pemilik dan status aktif.

Tidak ada grant/policy `INSERT` atau `DELETE` untuk pengguna aplikasi. Tidak ada privilege UPDATE bagi pengguna pada `id`, `email`, `nik`, `is_active`, `disabled_at`, `created_at`, atau `updated_at`. `updated_at` ditulis oleh trigger database.

Fungsi `public.current_user_has_active_profile()` memeriksa bahwa UUID sesi masih ada di `auth.users`, profil cocok, email profil cocok dengan email Auth saat ini, data wajib valid, dan profil aktif. Fungsi ini `SECURITY DEFINER` dengan `search_path` kosong, nama objek dikualifikasi, tanpa argumen yang dapat memilih user lain, dan hak EXECUTE diberikan hanya ke `authenticated`. Fungsi validasi identitas trigger juga memakai `SECURITY DEFINER` dengan `search_path` aman dan EXECUTE dicabut dari peran API biasa. Tidak ada key `service_role` di kode aplikasi; peran service-role Supabase tetap merupakan peran tepercaya yang dapat melewati RLS dan tidak boleh diekspos ke browser.

Untuk setiap tabel internal yang dibuat kemudian, RLS tabel itu sendiri harus aktif dan policy-nya harus memanggil `public.current_user_has_active_profile()` serta membatasi row sesuai pemiliknya. RLS pada `profiles` tidak otomatis melindungi tabel lain.

## Pemeriksaan akses di Next.js

`lib/supabase/profile-access.ts` menyediakan `requireActiveProfile()` yang hanya berjalan di server. Fungsi ini:

1. Memvalidasi sesi terhadap Auth dengan `supabase.auth.getUser()` (bukan mempercayai `getSession()`).
2. Mengambil profil dengan UUID user melalui server client yang memakai cookie/session pengguna.
3. Memeriksa kecocokan UUID dan email Auth, kelengkapan nilai, validasi NIK/telepon/gender, `is_active`, dan `disabled_at`.
4. Melempar `ProfileAccessError` jika sesi, profil, atau pemeriksaan tidak lolos; error verifikasi tidak mengembalikan detail konfigurasi.

Fungsi mengembalikan hanya `userId`, tidak mengirim NIK atau data profil ke client. Setiap Server Component, Route Handler, Server Action, atau DAL yang nantinya mengakses data internal harus memanggil pemeriksaan ini sendiri dan menangani error dengan respons yang sesuai. Proxy saat ini hanya membantu refresh session; ia bukan batas keamanan dan tidak melakukan redirect global. Route publik, termasuk `/api/supabase-health`, tetap publik. Belum ada route OSS yang diproteksi otomatis dan belum ada halaman login.

Client browser dan server menggunakan tipe `Database` sesuai skema final. Keduanya hanya memakai URL dan publishable key; tidak ada service-role/secret key pada client.

## Migration dan tindakan manual

Satu-satunya SQL aplikasi yang perlu diterapkan adalah seluruh migration `supabase/migrations/20261126134358_create_profiles.sql`, satu kali dan berurutan. Jalankan melalui Supabase SQL Editor dengan role `postgres`/pemilik database yang dapat membaca `auth.users`, atau melalui Supabase CLI setelah project target terhubung dan riwayat migration diperiksa. File menggunakan `CREATE` eksplisit agar tidak menyembunyikan drift jika tabel/fungsi/trigger ternyata sudah ada. Jika migration ini pernah diterapkan, buat migration lanjutan; jangan menjalankan ulang atau mengedit riwayat yang telah diterapkan. Tidak ada SQL yang perlu dijalankan di luar file migration tersebut.

Setelah migration diterapkan, langkah manual Dashboard:

- Buat akun uji sintetis di **Authentication > Users**, lalu catat UUID.
- Masukkan profil lengkap dengan UUID dan email yang cocok di Table Editor.
- Periksa row dalam keadaan tidak aktif, lalu aktifkan setelah verifikasi.
- Uji penolakan akses untuk akun tanpa profil, profil tidak aktif, email tidak cocok, dan perubahan data identitas oleh pengguna.
- Untuk perubahan email, selesaikan konfirmasi Auth lebih dahulu lalu selaraskan `profiles.email` lewat Dashboard.

Belum ada Supabase CLI project-link/config yang diverifikasi dalam repository. Penerapan harus dilakukan hanya setelah project target dan status migration dipastikan oleh Admin.

## Batasan dan risiko tersisa

- SQL belum dijalankan dan belum diuji terhadap database Supabase. Policy, grant, trigger Auth, serta fungsi `SECURITY DEFINER` perlu divalidasi di proyek staging sebelum produksi.
- Tanpa foreign key, integritas UUID bergantung pada trigger validasi dan pemeriksaan aktif. Penghapusan akun Auth melalui Dashboard meninggalkan row profil, tetapi fungsi aktif memeriksa keberadaan user Auth sehingga row tersebut tidak memberi akses. Kebijakan retensi/pembersihan data belum ditentukan; tidak ada fitur penghapusan akun.
- Sinkronisasi email memerlukan langkah Admin setelah konfirmasi Auth; sampai selesai, akses ditolak. Penanganan konflik email harus dilakukan Admin.
- Perubahan email mandiri di Auth belum dinonaktifkan pada tingkat proyek. Migration memastikan mismatch tidak memperoleh akses, tetapi tidak mencegah pengguna memanggil endpoint Auth di luar UI aplikasi.
- Belum ada halaman login, registrasi, profil, fitur Admin, role/permission, atau policy untuk tabel internal lain.
