import type { ReactNode } from "react";
import { connection } from "next/server";
import { requireInternalAccess } from "@/lib/supabase/require-internal-access";

export const instant = false;

export default async function InternalRoutesLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  await requireInternalAccess();
  return children;
}
