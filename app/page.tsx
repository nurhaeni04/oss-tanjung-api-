import DashboardShell from "@/components/layout/DashboardShell";
import { menuGroups } from "@/components/layout/navigation";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";
import { connection } from "next/server";

export const instant = false;

const dashboardModules = [
  {
    name: "Layanan Publik",
    description: "Akses layanan publik dan informasi untuk pengguna OSS.",
    accent: "bg-blue-50 text-blue-700",
  },
  {
    name: "Admin Perizinan",
    description: "Kelola proses verifikasi dan data perizinan.",
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    name: "AVSEC",
    description: "Akses menu operasional keamanan dan keselamatan.",
    accent: "bg-amber-50 text-amber-700",
  },
  {
    name: "BANGLAND AAB",
    description: "Akses menu operasional BANGLAND dan AAB.",
    accent: "bg-violet-50 text-violet-700",
  },
];

export default async function Home() {
  await connection();
  await requireInternalAccess();

  const menuCount = menuGroups.reduce(
    (total, group) =>
      total +
      group.items.reduce(
        (itemTotal, item) => itemTotal + (item.children?.length ?? 1),
        0,
      ),
    0,
  );

  return (
    <DashboardShell>
      <section className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mb-8 rounded-2xl bg-gradient-to-br from-blue-700 to-blue-900 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-8">
          <p className="mb-2 text-sm font-medium text-blue-100">Dashboard OSS</p>
          <h1 className="text-2xl font-bold sm:text-3xl">Selamat datang, Administrator</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
            Kelola akses layanan dan informasi operasional OSS Tanjung Api
            melalui navigasi yang tersedia.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Kelompok modul</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {dashboardModules.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Tersedia di navigasi</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Menu terdaftar</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{menuCount}</p>
            <p className="mt-1 text-xs text-slate-400">Sesuai struktur menu OSS</p>
          </div>
        </div>

        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-600">Akses cepat</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Kelompok modul OSS</h2>
          </div>
          <p className="hidden text-right text-xs text-slate-400 sm:block">
            Pilih kelompok melalui sidebar
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dashboardModules.map((module) => (
            <article
              key={module.name}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div
                className={`mb-5 inline-flex rounded-xl px-3 py-2 text-xs font-semibold ${module.accent}`}
              >
                Modul OSS
              </div>
              <h2 className="text-lg font-semibold text-slate-900">
                {module.name}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {module.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </DashboardShell>
  );
}
