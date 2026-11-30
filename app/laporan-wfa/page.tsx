import DashboardShell from "@/components/layout/DashboardShell";
import LaporanWFAPage from "@/components/pages/LaporanWFAPage";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";

export const instant = false;

export default async function LaporanWFARoute() {
  await requireInternalAccess();

  return (
    <DashboardShell>
      <LaporanWFAPage />
    </DashboardShell>
  );
}
