import Link from "next/link";
import LogoutButton from "@/components/layout/LogoutButton";

export default function AccessDeniedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-600">
          Akses ditolak
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Profil belum memenuhi persyaratan
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Akun harus memiliki profil lengkap yang cocok dengan email Auth dan
          berstatus aktif. Hubungi administrator OSS Tanjung Api jika Anda
          memerlukan bantuan.
        </p>
        <Link
          className="mt-7 inline-flex rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
          href="/login"
        >
          Kembali ke login
        </Link>
        <div className="mt-4 flex justify-center">
          <LogoutButton />
        </div>
      </section>
    </main>
  );
}
