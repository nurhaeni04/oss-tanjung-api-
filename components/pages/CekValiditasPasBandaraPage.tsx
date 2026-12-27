"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type PasForm = {
  timestamp: string;
  noId: string;
};

const initialForm: PasForm = {
  timestamp: "",
  noId: "",
};

export default function CekValiditasPasBandaraPage() {
  const [form, setForm] = useState<PasForm>(initialForm);
  const [message, setMessage] = useState<string | null>(null);

  function updateField(field: keyof PasForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage(null);
  }

  function cancelForm() {
    setForm({ ...initialForm });
    setMessage(null);
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.timestamp || !form.noId.trim()) {
      setMessage("Timestamp dan No ID wajib diisi.");
      return;
    }

    setMessage("Validitas tidak dapat dipastikan karena data PAS Bandara untuk pencocokan belum tersedia. Tidak ada status yang diubah.");
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link>
            <span aria-hidden="true">›</span>
            <span className="font-medium text-slate-700">Cek Validitas PAS Bandara</span>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-white">
          <div className="mx-auto w-full max-w-2xl px-6 py-6 sm:px-10 lg:px-16">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h1 className="text-base font-medium text-slate-800">Cek Validitas PAS Bandara</h1>
              <div className="flex gap-2">
                <button type="button" onClick={cancelForm} className={cancelButton}>Cancel</button>
                <button type="submit" form="pas-validation-form" className={saveButton}>Save</button>
              </div>
            </div>

            <form id="pas-validation-form" onSubmit={saveForm} className="space-y-5 py-6">
              <label className={fieldLabel}>
                Timestamp*
                <span className="relative mt-1 block">
                  <input
                    type="datetime-local"
                    value={form.timestamp}
                    onChange={(event) => updateField("timestamp", event.target.value)}
                    className={`${inputStyle} pr-10`}
                    required
                  />
                  <CalendarIcon />
                </span>
              </label>

              <label className={fieldLabel}>
                No ID*
                <input
                  type="text"
                  value={form.noId}
                  onChange={(event) => updateField("noId", event.target.value)}
                  className={inputStyle}
                  required
                />
              </label>

              {message && (
                <p className={`rounded-md px-3 py-2 text-sm ${message.startsWith("Data") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                  {message}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

const inputStyle = "block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600";

function CalendarIcon() {
  return (
    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M4 10h16" />
      </svg>
    </span>
  );
}
