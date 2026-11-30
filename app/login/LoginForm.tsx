"use client";

import { useState, type FormEvent } from "react";
import { verifyLoginProfile } from "./actions";
import { createClient } from "@/lib/supabase/client";

async function signOutAndConfirmSessionCleared(
  supabase: ReturnType<typeof createClient>,
): Promise<boolean> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) return false;

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    return !sessionError && session === null;
  } catch {
    return false;
  }
}

export default function LoginForm() {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMessage(
          error.status === 400
            ? "Email atau password salah. Periksa kembali lalu coba lagi."
            : "Login belum dapat diproses. Silakan coba beberapa saat lagi.",
        );
        return;
      }

      let verification: Awaited<ReturnType<typeof verifyLoginProfile>>;
      try {
        verification = await verifyLoginProfile();
      } catch {
        const sessionCleared = await signOutAndConfirmSessionCleared(supabase);
        setErrorMessage(
          sessionCleared
            ? "Profil tidak dapat diverifikasi. Sesi telah diakhiri; silakan login kembali."
            : "Verifikasi profil gagal dan sesi belum dapat dibersihkan. Silakan coba logout kembali.",
        );
        return;
      }

      if (verification.status === "allowed") {
        window.location.replace("/");
        return;
      }

      const sessionCleared = await signOutAndConfirmSessionCleared(supabase);
      if (!sessionCleared) {
        setErrorMessage(
          "Profil ini tidak memiliki akses, dan sesi belum dapat dibersihkan. Silakan coba logout kembali.",
        );
        return;
      }

      if (verification.reason === "unauthenticated") {
        setErrorMessage(
          "Sesi login tidak dapat diverifikasi. Silakan coba login kembali.",
        );
        return;
      }

      window.location.replace("/access-denied");
    } catch {
      setErrorMessage(
        "Layanan login belum dapat dihubungi. Periksa koneksi atau konfigurasi Supabase.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-700"
          htmlFor="email"
        >
          Email
        </label>
        <input
          autoComplete="username"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
          id="email"
          name="email"
          required
          type="email"
        />
      </div>

      <div>
        <label
          className="mb-2 block text-sm font-medium text-slate-700"
          htmlFor="password"
        >
          Password
        </label>
        <div className="relative">
          <input
            autoComplete="current-password"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-24 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            id="password"
            name="password"
            required
            type={isPasswordVisible ? "text" : "password"}
          />
          <button
            aria-label={isPasswordVisible ? "Sembunyikan password" : "Tampilkan password"}
            className="absolute inset-y-0 right-3 my-auto h-fit text-sm font-medium text-blue-700 hover:text-blue-900"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            type="button"
          >
            {isPasswordVisible ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>
      </div>

      {errorMessage ? (
        <p
          aria-live="polite"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}

      <button
        className="flex w-full items-center justify-center rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? "Memverifikasi..." : "Login"}
      </button>
    </form>
  );
}
