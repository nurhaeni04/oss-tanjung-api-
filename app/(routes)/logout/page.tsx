import { requireInternalAccess } from "@/lib/supabase/require-internal-access";
import LogoutButton from "@/components/layout/LogoutButton";

export default async function LogoutPage() {
  await requireInternalAccess();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5">
        <h1 className="text-xl font-bold text-slate-900">
          Mengakhiri sesi
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Anda akan diarahkan kembali ke halaman login.
        </p>
        <div className="mt-6 flex justify-center">
          <LogoutButton autoLogout />
        </div>
      </section>
    </main>
  );
}
