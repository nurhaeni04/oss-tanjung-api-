import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    const missing = [
      !supabaseUrl ? "NEXT_PUBLIC_SUPABASE_URL" : null,
      !supabasePublishableKey
        ? "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
        : null,
    ].filter((name): name is string => name !== null);

    throw new Error(
      `Supabase configuration is missing: ${missing.join(", ")}`,
    );
  }

  return createBrowserClient<Database>(
    supabaseUrl,
    supabasePublishableKey,
  );
}
