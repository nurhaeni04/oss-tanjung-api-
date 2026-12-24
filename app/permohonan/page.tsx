import { connection } from "next/server";
import { Suspense } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import PermohonanPage from "@/components/pages/PermohonanPage";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";

export const instant = false;

export default function PermohonanRoute() {
  return (
    <DashboardShell>
      <Suspense fallback={<PermohonanLoading />}>
        <PermohonanContent />
      </Suspense>
    </DashboardShell>
  );
}

async function PermohonanContent() {
  await connection();
  await requireInternalAccess();
  return <PermohonanPage />;
}

function PermohonanLoading() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8"
    >
      <div className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Memuat permohonan...
      </div>
    </section>
  );
}
