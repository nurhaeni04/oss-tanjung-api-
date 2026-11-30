import type { ReactNode } from "react";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";

export const instant = false;

export default async function InternalRoutesLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireInternalAccess();
  return children;
}
