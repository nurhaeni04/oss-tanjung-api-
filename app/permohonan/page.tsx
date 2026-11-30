import DashboardShell from "@/components/layout/DashboardShell";
import PermohonanPage from "@/components/pages/PermohonanPage";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";

export const instant = false;

export default async function PermohonanRoute() {
  await requireInternalAccess();

  return (
    <DashboardShell>
      <PermohonanPage />
    </DashboardShell>
  );
}
