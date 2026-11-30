"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton({
  autoLogout = false,
}: {
  autoLogout?: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasStartedAutoLogout = useRef(false);

  const handleLogout = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        setErrorMessage("Logout gagal. Silakan coba kembali.");
        return;
      }

      window.location.replace("/login");
    } catch {
      setErrorMessage("Logout belum dapat diproses. Silakan coba kembali.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!autoLogout || hasStartedAutoLogout.current) return;

    hasStartedAutoLogout.current = true;
    void handleLogout();
  }, [autoLogout, handleLogout]);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        onClick={handleLogout}
        type="button"
      >
        {isLoading ? "Keluar..." : "Logout"}
      </button>
      {errorMessage ? (
        <p aria-live="polite" className="text-xs text-red-700" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
