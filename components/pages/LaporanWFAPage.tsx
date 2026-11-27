"use client";

import { FormEvent, useState } from "react";
import type { ReactNode } from "react";

type WfaReport = {
  id: string;
  fullName: string;
  position: string;
  unit: string;
  day: string;
  date: string;
  activity: string;
};

type WfaForm = Omit<WfaReport, "id"> & { id: string };

const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jum'at", "Sabtu", "Minggu"];

const initialForm: WfaForm = {
  id: "",
  fullName: "",
  position: "",
  unit: "",
  day: "",
  date: "",
  activity: "",
};

export default function LaporanWFAPage() {
  const [reports, setReports] = useState<WfaReport[]>([]);
  const [form, setForm] = useState<WfaForm>({ ...initialForm });
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");

  function openForm() {
    setForm({ ...initialForm });
    setError("");
    setIsOpen(true);
  }

  function closeForm() {
    setError("");
    setIsOpen(false);
  }

  function updateField(field: keyof WfaForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = form.id.trim();

    if (!id) {
      setError("Id wajib diisi.");
      return;
    }

    if (!form.day) {
      setError("Hari wajib dipilih.");
      return;
    }

    if (reports.some((report) => report.id === id)) {
      setError("Id laporan harus unik.");
      return;
    }

    const report = { ...form, id };
    setReports((current) => [...current, report]);
    closeForm();
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>Other Menus</span>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Laporan WFA</span>
          </div>
          <button type="button" onClick={openForm} className={addButton}>+ Add</button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <section className="overflow-hidden rounded-sm border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-4 py-4">
              <h1 className="text-base font-medium text-slate-800">Laporan Saya</h1>
            </div>
            <div className="grid grid-cols-[minmax(6rem,0.7fr)_minmax(6rem,0.8fr)_minmax(8rem,0.9fr)_minmax(12rem,2fr)_2rem] gap-3 border-b border-slate-200 px-4 py-3 text-xs font-medium text-slate-500">
              <span>Id</span>
              <span>Hari</span>
              <span>Tanggal</span>
              <span>Kegiatan</span>
              <span aria-hidden="true" />
            </div>
            {reports.length > 0 ? reports.map((report) => (
              <ReportRow key={report.id} report={report} />
            )) : (
              <p className="px-4 py-8 text-center text-sm text-slate-500">Belum ada laporan WFA.</p>
            )}
          </section>
        </div>
      </div>

      {isOpen && (
        <WfaDrawer
          form={form}
          error={error}
          onChange={updateField}
          onClose={closeForm}
          onSubmit={saveForm}
        />
      )}
    </section>
  );
}

function ReportRow({ report }: { report: WfaReport }) {
  return (
    <div className="grid grid-cols-[minmax(6rem,0.7fr)_minmax(6rem,0.8fr)_minmax(8rem,0.9fr)_minmax(12rem,2fr)_2rem] items-center gap-3 border-b border-slate-100 px-4 py-3 text-sm text-slate-700 last:border-b-0">
      <span className="truncate">{report.id}</span>
      <span className="truncate">{report.day}</span>
      <span className="truncate">{report.date || "—"}</span>
      <span className="truncate" title={report.activity}>{report.activity || "—"}</span>
      <span className="justify-self-end text-slate-400" aria-label="Detail laporan"><ArrowIcon /></span>
    </div>
  );
}

function WfaDrawer({
  form,
  error,
  onChange,
  onClose,
  onSubmit,
}: {
  form: WfaForm;
  error: string;
  onChange: (field: keyof WfaForm, value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">Form Laporan WFA</h1>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" form="wfa-form" className={saveButton}>Save</button>
        </div>

        <form id="wfa-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10" noValidate>
          <label className={fieldLabel}>
            Id*
            <input required type="text" value={form.id} onChange={(event) => onChange("id", event.target.value)} className={inputStyle} aria-invalid={Boolean(error && !form.id.trim())} />
          </label>
          <label className={fieldLabel}>
            Nama Lengkap
            <input type="text" value={form.fullName} onChange={(event) => onChange("fullName", event.target.value)} className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Jabatan
            <input type="text" value={form.position} onChange={(event) => onChange("position", event.target.value)} className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Nama Unit
            <input type="text" value={form.unit} onChange={(event) => onChange("unit", event.target.value)} className={inputStyle} />
          </label>
          <fieldset>
            <legend className={fieldLabel}>Hari*</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {days.map((day) => (
                <button
                  type="button"
                  key={day}
                  onClick={() => onChange("day", day)}
                  aria-pressed={form.day === day}
                  className={`rounded-md border px-3 py-2 text-xs ${form.day === day ? "border-red-500 bg-red-500 text-white" : "border-slate-300 text-slate-600 hover:border-red-300"}`}
                >
                  {day}
                </button>
              ))}
            </div>
          </fieldset>
          <label className={fieldLabel}>
            Tanggal
            <input type="text" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Kegiatan
            <input type="text" value={form.activity} onChange={(event) => onChange("activity", event.target.value)} className={inputStyle} />
          </label>
          {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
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

function ArrowIcon() {
  return <Icon><path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}
