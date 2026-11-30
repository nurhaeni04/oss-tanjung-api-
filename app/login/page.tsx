import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Login | OSS Tanjung Api",
  description: "Login ke Online Service System Tanjung Api.",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">
            OSS Tanjung Api
          </p>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            Masuk ke aplikasi
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Gunakan akun yang telah terdaftar untuk melanjutkan.
          </p>
        </div>
        <LoginForm />
      </section>
    </main>
  );
}
