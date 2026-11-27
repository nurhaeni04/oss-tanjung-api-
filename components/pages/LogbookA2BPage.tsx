"use client";

import { FormEvent, useState } from "react";
import type { ReactNode } from "react";

type LogbookForm = {
  day: string;
  date: string;
  activity: string;
  time: string;
  personnel: string;
  documentation: string;
  id: string;
};

const initialForm: LogbookForm = {
  day: "",
  date: "2026-11-09",
  activity: "",
  time: "",
  personnel: "",
  documentation: "",
  id: "",
};

export default function LogbookA2BPage() {
  const [form, setForm] = useState<LogbookForm>(initialForm);
  const [isOpen, setIsOpen] = useState(false);
  const [savedForm, setSavedForm] = useState<LogbookForm | null>(null);

  function openForm() {
    setForm(savedForm ? { ...savedForm } : { ...initialForm });
    setIsOpen(true);
  }

  function updateField(field: keyof LogbookForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedForm({ ...form });
    setIsOpen(false);
  }

  function closeForm() {
    setIsOpen(false);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Logbook A2B</span>
          </div>
          <button type="button" onClick={openForm} className={addButton}>+ Add</button>
        </div>
      </div>

      {isOpen && <LogbookDrawer form={form} onChange={updateField} onCancel={closeForm} onSubmit={saveForm} />}
    </section>
  );
}

function LogbookDrawer({
  form,
  onChange,
  onCancel,
  onSubmit,
}: {
  form: LogbookForm;
  onChange: (field: keyof LogbookForm, value: string) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup" onClick={onCancel} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B LOGBOOK HARIAN AAB Form</h1>
          <button type="button" onClick={onCancel} className={cancelButton}>Cancel</button>
          <button type="submit" form="logbook-a2b-form" className={saveButton}>Save</button>
        </div>

        <form id="logbook-a2b-form" onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
            <label className={fieldLabel}>
              HARI
              <select value={form.day} onChange={(event) => onChange("day", event.target.value)} className={inputStyle}>
                <option value="">Opsi belum dikonfigurasi</option>
              </select>
            </label>
            <label className={fieldLabel}>
              TANGGAL
              <input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} />
            </label>
            <label className={fieldLabel}>
              Kegiatan
              <input type="text" value={form.activity} onChange={(event) => onChange("activity", event.target.value)} className={inputStyle} />
            </label>
            <label className={fieldLabel}>
              Waktu
              <span className="relative mt-1 block">
                <input type="time" value={form.time} onChange={(event) => onChange("time", event.target.value)} className={`${inputStyle} pr-10`} placeholder="--:-- --" />
                <ClockIcon />
              </span>
            </label>
            <label className={fieldLabel}>
              Nama Personil
              <span className="mt-1 flex items-center rounded-md border border-slate-300 px-3 py-2">
                <input type="text" value={form.personnel} onChange={(event) => onChange("personnel", event.target.value)} className="min-w-0 flex-1 text-sm text-slate-800 outline-none" />
                <button type="button" aria-label="Tambah personil" disabled className="cursor-not-allowed text-xl leading-none text-slate-400">+</button>
              </span>
            </label>
            <label className={fieldLabel}>
              Dokumentasi
              <span className="mt-1 flex h-14 items-center justify-center rounded-md border border-slate-300 text-slate-500">
                <DocumentIcon />
              </span>
            </label>
            <label className={fieldLabel}>
              ID
              <input type="text" value={form.id} onChange={(event) => onChange("id", event.target.value)} className={inputStyle} />
            </label>
          </div>
        </form>
      </aside>
    </div>
  );
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}

function CloseIcon() {
  return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>;
}

function ClockIcon() {
  return <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"><Icon><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 2" strokeLinecap="round" /></Icon></span>;
}

function DocumentIcon() {
  return <Icon><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v5h5M9 13h6M9 16h6" /></Icon>;
}
