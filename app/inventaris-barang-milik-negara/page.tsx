import DashboardShell from "@/components/layout/DashboardShell";
import InventarisBarangMilikNegaraPage from "@/components/pages/InventarisBarangMilikNegaraPage";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";

export const instant = false;

export default async function InventarisBarangMilikNegaraRoute() {
  await requireInternalAccess();

  return (
    <DashboardShell>
      <InventarisBarangMilikNegaraPage />
    </DashboardShell>
  );
}
