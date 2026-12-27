"use client";

import { FormEvent, useState } from "react";
import type { ReactNode } from "react";

type SolarForm = {
  id: string;
  day: string;
  date: string;
  personnel: string;
  solarUsage: number;
};

const initialForm: SolarForm = {
  id: "9378a7f6",
  day: "",
  date: "",
  personnel: "",
  solarUsage: 0,
};

export default function LogbookSolarPage() {
  const [form, setForm] = useState<SolarForm>(initialForm);
  const [isOpen, setIsOpen] = useState(false);
  const [idError, setIdError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [solarUsageError, setSolarUsageError] = useState<string | null>(null);
  const [savedForm, setSavedForm] = useState<SolarForm | null>(null);

  function openForm() {
    setForm(savedForm ? { ...savedForm } : { ...initialForm });
    setIdError(null);
    setDateError(null);
    setSolarUsageError(null);
    setIsOpen(true);
  }

  function updateField(field: keyof Omit<SolarForm, "solarUsage">, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "id") setIdError(value.trim() ? null : "Id wajib diisi.");
    if (field === "date") setDateError(getDateValidationError(value));
  }

  function updateSolarUsage(amount: number) {
    setSolarUsageError(null);
    setForm((current) => {
      const currentUsage = Number.isSafeInteger(current.solarUsage) && current.solarUsage >= 0
        ? current.solarUsage
        : 0;
      return { ...current, solarUsage: Math.max(0, currentUsage + amount) };
    });
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextIdError = form.id.trim() ? null : "Id wajib diisi.";
    const nextDateError = getDateValidationError(form.date);
    const solarUsage = Number(form.solarUsage);
    const nextSolarUsageError = Number.isSafeInteger(solarUsage) && solarUsage >= 0
      ? null
      : "Penggunaan solar harus berupa angka nol atau lebih.";
    setIdError(nextIdError);
    setDateError(nextDateError);
    setSolarUsageError(nextSolarUsageError);

    if (nextIdError || nextDateError || nextSolarUsageError) {
      return;
    }

    setSavedForm({ ...form, solarUsage });
    setIsOpen(false);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Logbook Solar</span>
          </div>
          <button type="button" onClick={openForm} className={addButton}>+ Add</button>
        </div>
      </div>

      {isOpen && (
        <SolarDrawer
          form={form}
          idError={idError}
          dateError={dateError}
          solarUsageError={solarUsageError}
          onChange={updateField}
          onSolarUsageChange={updateSolarUsage}
          onCancel={() => setIsOpen(false)}
          onSubmit={saveForm}
        />
      )}
    </section>
  );
}

function SolarDrawer({
  form,
  idError,
  dateError,
  solarUsageError,
  onChange,
  onSolarUsageChange,
  onCancel,
  onSubmit,
}: {
  form: SolarForm;
  idError: string | null;
  dateError: string | null;
  solarUsageError: string | null;
  onChange: (field: keyof Omit<SolarForm, "solarUsage">, value: string) => void;
  onSolarUsageChange: (amount: number) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup" onClick={onCancel} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B LOG BOOK SOLAR Form</h1>
          <button type="button" onClick={onCancel} className={cancelButton}>Cancel</button>
          <button type="submit" form="logbook-solar-form" className={saveButton}>Save</button>
        </div>

        <form id="logbook-solar-form" onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
            <label className={fieldLabel}>
              Id*
              <input type="text" value={form.id} onChange={(event) => onChange("id", event.target.value)} aria-invalid={Boolean(idError)} className={inputStyle} />
              {idError && <span className="mt-1 block text-xs text-red-500">{idError}</span>}
            </label>
            <label className={fieldLabel}>
              Hari
              <select value={form.day} onChange={(event) => onChange("day", event.target.value)} className={inputStyle}>
                <option value="">Opsi belum dikonfigurasi</option>
              </select>
            </label>
            <label className={fieldLabel}>
              Tanggal
              <span className="relative mt-1 block">
                <input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} placeholder="mm/dd/yyyy" aria-invalid={Boolean(dateError)} className={`${inputStyle} pr-10`} />
                <CalendarIcon />
              </span>
              {dateError && <span role="alert" className="mt-1 flex items-center gap-1 text-xs text-red-500"><ErrorIcon />{dateError}</span>}
            </label>
            <label className={fieldLabel}>
              Nama Personil
              <span className="mt-1 flex items-center rounded-md border border-slate-300 px-3 py-2">
                <input type="text" value={form.personnel} onChange={(event) => onChange("personnel", event.target.value)} className="min-w-0 flex-1 text-sm text-slate-800 outline-none" />
                <button type="button" aria-label="Tambah personil" disabled className="cursor-not-allowed text-xl leading-none text-slate-400">+</button>
              </span>
            </label>
            <div>
              <p className={fieldLabel}>Penggunaan Solar</p>
              <div className="mt-1 flex items-center rounded-md border border-slate-300">
                <input type="number" value={form.solarUsage} min={0} readOnly aria-invalid={Boolean(solarUsageError)} className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 outline-none" />
                <button type="button" aria-label="Kurangi penggunaan solar" onClick={() => onSolarUsageChange(-1)} className={stepperButton}>−</button>
                <button type="button" aria-label="Tambah penggunaan solar" onClick={() => onSolarUsageChange(1)} className={stepperButton}>+</button>
              </div>
              {solarUsageError && <span role="alert" className="mt-1 block text-xs text-red-500">{solarUsageError}</span>}
            </div>
            <div>
              <p className={fieldLabel}>Dokumentasi</p>
              <div className="mt-1 flex h-14 items-center justify-center rounded-md border border-slate-300 text-slate-500">
                <CameraIcon />
              </div>
            </div>
          </div>
        </form>
      </aside>
    </div>
  );
}

function getDateValidationError(value: string): string | null {
  if (!value) return "Tanggal wajib diisi.";

  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "Tanggal tidak valid.";

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isValid = date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;

  return isValid ? null : "Tanggal tidak valid.";
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const stepperButton = "px-2 text-xl leading-none text-slate-600 hover:text-slate-900";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}

function CloseIcon() {
  return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>;
}

function CalendarIcon() {
  return <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"><Icon><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 9h16" /></Icon></span>;
}

function ErrorIcon() {
  return <Icon><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" strokeLinecap="round" /></Icon>;
}

function CameraIcon() {
  return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>;
}
