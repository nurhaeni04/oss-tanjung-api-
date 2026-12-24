import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./lib/supabase/database.types";
import { preferIpv4DnsOrder } from "./lib/supabase/prefer-ipv4";

preferIpv4DnsOrder();

function logClaimsVerificationFailure(error: unknown) {
  const errorName =
    error instanceof Error && /^[A-Za-z][A-Za-z0-9]*Error$/.test(error.name)
      ? error.name
      : "UnknownError";

  console.warn("Supabase session claims could not be verified.", {
    errorName,
  });
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    const pathname = request.nextUrl.pathname;
    if (
      pathname === "/login" ||
      pathname === "/access-denied" ||
      pathname === "/api/supabase-health"
    ) {
      supabaseResponse.headers.set(
        "Cache-Control",
        "private, no-store, max-age=0",
      );
      return supabaseResponse;
    }

    return NextResponse.json(
      { error: "Supabase authentication is not configured." },
      {
        status: 503,
        headers: { "Cache-Control": "private, no-store, max-age=0" },
      },
    );
  }

  const supabase = createServerClient<Database>(
    supabaseUrl,
    supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([name, value]) =>
            supabaseResponse.headers.set(name, value),
          );
        },
      },
    },
  );

  try {
    const { error } = await supabase.auth.getClaims();
    if (error) {
      logClaimsVerificationFailure(error);
      // Protected routes still make their access decision in server-side guards.
    }
  } catch (error) {
    logClaimsVerificationFailure(error);
    // Keep the existing cookies; protected routes still verify access server-side.
  }

  supabaseResponse.headers.set(
    "Cache-Control",
    "private, no-store, max-age=0",
  );

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
