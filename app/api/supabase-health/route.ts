import { preferIpv4DnsOrder } from "@/lib/supabase/prefer-ipv4";

preferIpv4DnsOrder();

const responseHeaders = {
  "Cache-Control": "no-store",
};

function unavailable() {
  return Response.json(
    {
      status: "error",
      message: "Supabase Auth API tidak dapat dijangkau.",
    },
    { status: 503, headers: responseHeaders },
  );
}

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    return unavailable();
  }

  try {
    const healthUrl = new URL(
      `${supabaseUrl.replace(/\/+$/, "")}/auth/v1/health`,
    );
    const response = await fetch(healthUrl, {
      headers: { apikey: publishableKey },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return unavailable();
    }

    return Response.json(
      {
        status: "connected",
        message: "Supabase Auth API merespons.",
      },
      { headers: responseHeaders },
    );
  } catch {
    return unavailable();
  }
}
