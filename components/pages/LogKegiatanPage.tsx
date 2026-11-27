"use client";

import Link from "next/link";

const fieldClassName =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function LogKegiatanPage() {
  return (
    <section className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400">
          <Link href="/" className="transition-colors hover:text-blue-600">
            Dashboard
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span>AVSEC</span>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="text-slate-600">Log Kegiatan</span>
        </nav>

        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">AVSEC</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Log Kegiatan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Catat kegiatan AVSEC beserta dokumentasi dan keterangan kegiatan.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Daftar Log Kegiatan
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Log kegiatan yang telah ditambahkan akan tampil di sini.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                Belum ada data
              </span>
            </div>

            <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
                <svg
                  aria-hidden="true"
                  className="h-7 w-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z"
                    strokeLinejoin="round"
                  />
                  <path d="m7 16 3.2-3.2 2.2 2.2 2.6-3 2 2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="9" cy="8.5" r="1" />
                </svg>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-800">
                Belum ada log kegiatan
              </h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                Data log kegiatan akan ditampilkan setelah tersedia.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Form Log Kegiatan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Isi data kegiatan sesuai dokumentasi yang tersedia.
              </p>
            </div>

            <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Timestamp" htmlFor="timestamp">
                  <input id="timestamp" name="timestamp" type="datetime-local" className={fieldClassName} />
                </FormField>
                <FormField label="Tanggal" htmlFor="tanggal">
                  <input id="tanggal" name="tanggal" type="date" className={fieldClassName} />
                </FormField>
                <FormField label="Waktu" htmlFor="waktu">
                  <input id="waktu" name="waktu" type="time" className={fieldClassName} />
                </FormField>
                <FormField label="Jenis Kegiatan" htmlFor="jenis-kegiatan">
                  <select id="jenis-kegiatan" name="jenis-kegiatan" className={fieldClassName} defaultValue="">
                    <option value="" disabled>
                      Pilih jenis kegiatan
                    </option>
                    <option value="Individu">Individu</option>
                    <option value="Tim">Tim</option>
                  </select>
                </FormField>
                <FormField label="Waktu Mulai" htmlFor="waktu-mulai">
                  <input id="waktu-mulai" name="waktu-mulai" type="time" className={fieldClassName} />
                </FormField>
                <FormField label="Waktu Selesai" htmlFor="waktu-selesai">
                  <input id="waktu-selesai" name="waktu-selesai" type="time" className={fieldClassName} />
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FileField label="Dokumentasi 1" htmlFor="dokumentasi-1" />
                <FileField label="Dokumentasi 2" htmlFor="dokumentasi-2" />
              </div>

              <FormField label="Keterangan" htmlFor="keterangan">
                <textarea
                  id="keterangan"
                  name="keterangan"
                  rows={4}
                  className={fieldClassName}
                />
              </FormField>

              <div className="border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  disabled
                  className="w-full cursor-not-allowed rounded-xl bg-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-500"
                >
                  Simpan Log Kegiatan
                </button>
                <p className="mt-2 text-center text-xs text-slate-400">
                  Penyimpanan data belum tersedia pada tahap ini.
                </p>
              </div>
            </form>
          </section>
        </div>
      </div>
    </section>
  );
}

function FormField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700">
      {label}
      {children}
    </label>
  );
}

function FileField({ label, htmlFor }: { label: string; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700">
      {label}
      <input
        id={htmlFor}
        name={htmlFor}
        type="file"
        accept="image/*"
        className="mt-2 block w-full cursor-pointer rounded-xl border border-slate-200 bg-white text-sm text-slate-500 file:mr-3 file:border-0 file:border-r file:border-slate-200 file:bg-slate-50 file:px-3 file:py-2.5 file:text-sm file:font-medium file:text-slate-600"
      />
    </label>
  );
}
