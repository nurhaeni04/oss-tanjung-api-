"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";

type ReportRow = {
  id: number;
  date: string;
  rowNumber: string;
  officer: string;
};

type ReportForm = {
  date: string;
  officer: string;
  shift: string;
  day: string;
  reportType: string;
  note: string;
  documentation1: string | null;
  documentation2: string | null;
  documentation3: string | null;
  documentation4: string | null;
};

const demoRows: ReportRow[] = [
  { id: 1, date: "9/2/2026", rowNumber: "2", officer: "Enggar Safira Julistia" },
  { id: 2, date: "2 September 2026", rowNumber: "3", officer: "Ilham Azhar" },
  { id: 3, date: "2 September 2026", rowNumber: "4", officer: "Abd. Wahid" },
  { id: 4, date: "2 September 2026", rowNumber: "5", officer: "Djamal Yasir" },
  { id: 5, date: "3 September 2026", rowNumber: "6", officer: "Fahrul Muslaini" },
];

const emptyForm: ReportForm = {
  date: "",
  officer: "",
  shift: "",
  day: "",
  reportType: "",
  note: "",
  documentation1: null,
  documentation2: null,
  documentation3: null,
  documentation4: null,
};

const shifts = ["Pagi", "Sore", "Malam"];
const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const reportTypes = ["Laporan Dinas", "Laporan Patroli"];
const officerOptions = Array.from(new Set(demoRows.map((row) => row.officer)));

export default function LaporanDinasPage() {
  const [rows, setRows] = useState<ReportRow[]>(demoRows);
  const [form, setForm] = useState<ReportForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);

  function updateField<K extends keyof ReportForm>(field: K, value: ReportForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(field: keyof Pick<ReportForm, "documentation1" | "documentation2" | "documentation3" | "documentation4">, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) updateField(field, URL.createObjectURL(file));
  }

  function saveReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date || !form.officer || !form.shift || !form.day || !form.reportType || !form.documentation1) {
      setFormError("Lengkapi Tanggal, Petugas Piket, Shift, Hari, Jenis Laporan, dan Dokumentasi 1.");
      return;
    }

    setRows((current) => [
      ...current,
      {
        id: Date.now(),
        date: form.date,
        rowNumber: String(current.length + 2),
        officer: form.officer,
      },
    ]);
    setIsDrawerOpen(false);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link><span aria-hidden="true">›</span><span className="font-medium text-slate-700">Laporan Dinas</span>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-auto bg-white px-4 py-4 sm:px-6 lg:px-8">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                <th className="border-r border-slate-200 px-3 py-2">Tanggal</th>
                <th className="border-r border-slate-200 px-3 py-2">_RowNumber</th>
                <th className="px-3 py-2">Petugas Piket</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-x border-b border-slate-200 text-slate-700">
                  <td className="border-r border-slate-200 px-3 py-2">{row.date}</td>
                  <td className="border-r border-slate-200 px-3 py-2">{row.rowNumber}</td>
                  <td className="px-3 py-2">{row.officer}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isDrawerOpen && (
        <ReportDrawer
          form={form}
          formError={formError}
          onChange={updateField}
          onDocumentationChange={updateDocumentation}
          onCancel={() => { setIsDrawerOpen(false); setFormError(null); }}
          onSubmit={saveReport}
        />
      )}
    </section>
  );
}

function ReportDrawer({ form, formError, onChange, onDocumentationChange, onCancel, onSubmit }: {
  form: ReportForm;
  formError: string | null;
  onChange: <K extends keyof ReportForm>(field: K, value: ReportForm[K]) => void;
  onDocumentationChange: (field: keyof Pick<ReportForm, "documentation1" | "documentation2" | "documentation3" | "documentation4">, event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-8 py-8">
            <label className={fieldLabel}>Tanggal*<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Petugas Piket*
              <select value={form.officer} onChange={(event) => onChange("officer", event.target.value)} className={inputStyle}>
                <option value="">Pilih Petugas Piket</option>
                {officerOptions.map((officer) => <option key={officer} value={officer}>{officer}</option>)}
              </select>
            </label>
            <SegmentedField label="Shift*" options={shifts} value={form.shift} onChange={(value) => onChange("shift", value)} />
            <SegmentedField label="Hari*" options={days} value={form.day} onChange={(value) => onChange("day", value)} />
            <SegmentedField label="Jenis Laporan*" options={reportTypes} value={form.reportType} onChange={(value) => onChange("reportType", value)} />
            <label className={fieldLabel}>Catatan<input type="text" value={form.note} onChange={(event) => onChange("note", event.target.value)} className={inputStyle} /></label>
            <UploadField label="Dokumentasi 1*" source={form.documentation1} onChange={(event) => onDocumentationChange("documentation1", event)} />
            <UploadField label="Dokumentasi 2" source={form.documentation2} onChange={(event) => onDocumentationChange("documentation2", event)} />
            <UploadField label="Dokumentasi 3" source={form.documentation3} onChange={(event) => onDocumentationChange("documentation3", event)} />
            <UploadField label="Dokumentasi 4" source={form.documentation4} onChange={(event) => onDocumentationChange("documentation4", event)} />
            {formError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 px-8 py-4">
            <button type="button" onClick={onCancel} className={cancelButton}>Cancel</button>
            <button type="submit" className={saveButton}>Save</button>
          </div>
        </form>
      </aside>
    </div>
  );
}

function SegmentedField({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <p className={fieldTitle}>{label}</p>
      <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((option) => <button key={option} type="button" onClick={() => onChange(option)} className={segmentedButton(value === option)}>{option}</button>)}
      </div>
    </div>
  );
}

function UploadField({ label, source, onChange }: { label: string; source: string | null; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className={fieldLabel}>
      {label}
      <span className="mt-1 flex cursor-pointer items-center justify-center rounded-md border border-slate-300 px-3 py-5 text-sm text-slate-500 hover:bg-slate-50">
        <CameraIcon />
        <input type="file" accept="image/*" onChange={onChange} className="sr-only" />
      </span>
      {source && <img src={source} alt="" className="mt-2 h-24 w-full rounded object-cover" />}
    </label>
  );
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const fieldTitle = "text-sm font-medium text-slate-700";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const segmentedButton = (active: boolean) => `rounded-md border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function CameraIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true"><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></svg>;
}
