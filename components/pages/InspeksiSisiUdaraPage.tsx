"use client";

import { FormEvent, useMemo, useState } from "react";

type InspectionItem = {
  id: number;
  date: string;
  time: string;
  weather: string;
  officer1: string;
  officer2: string;
  officer3a: string;
  officer3b: string;
  structure: string;
  surface: string;
  effort: string;
  followUp: string;
};

type InspectionForm = Omit<InspectionItem, "id">;

const demoItems: InspectionItem[] = [
  {
    id: 1,
    date: "2026-08-31",
    time: "14:49",
    weather: "",
    officer1: "",
    officer2: "",
    officer3a: "",
    officer3b: "",
    structure: "",
    surface: "",
    effort: "",
    followUp: "",
  },
];

const emptyForm: InspectionForm = {
  date: "",
  time: "",
  weather: "",
  officer1: "",
  officer2: "",
  officer3a: "",
  officer3b: "",
  structure: "",
  surface: "",
  effort: "",
  followUp: "",
};

const weatherOptions = ["Cerah", "Mendung", "Hujan"];
const structureOptions = ["BAIK", "RUSAK"];
const surfaceOptions = ["BERSIH", "KOTOR"];

export default function InspeksiSisiUdaraPage() {
  const [items, setItems] = useState<InspectionItem[]>(demoItems);
  const [query, setQuery] = useState("");
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<InspectionForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => `${formatDate(item.date)} ${item.time}`.toLowerCase().includes(normalized));
  }, [items, query]);

  function openAddForm() {
    setForm({ ...emptyForm });
    setFormError(null);
    setFormMode("add");
  }

  function openEditForm(item: InspectionItem) {
    setSelectedId(item.id);
    setForm(toForm(item));
    setFormError(null);
    setFormMode("edit");
  }

  function updateField<K extends keyof InspectionForm>(field: K, value: InspectionForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date) {
      setFormError("Tanggal wajib diisi.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) => current.map((item) => item.id === selectedId ? { ...item, ...form } : item));
    } else {
      setItems((current) => [...current, { id: Date.now(), ...form }]);
    }
    closeForm();
  }

  function deleteItem(id: number) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function closeForm() {
    setFormMode(null);
    setSelectedId(null);
    setFormError(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span><span aria-hidden="true">›</span><span className="truncate font-medium text-slate-700">Inspeksi Sisi Udara</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter" disabled className={disabledIconButton}><FilterIcon /></button>
            <button type="button" aria-label="Checklist" disabled className={disabledIconButton}><CheckSquareIcon /></button>
            <button type="button" onClick={openAddForm} className={addButton}>+ Add</button>
          </div>
        </div>

        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Inspeksi Sisi Udara" className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-white">
          {visibleItems.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center px-6 text-center text-sm text-slate-500">Tidak ada data inspeksi yang cocok.</div>
          ) : (
            <div className="divide-y divide-slate-200">
              {visibleItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                  <div><p className="text-sm font-semibold text-slate-800">{formatDate(item.date)}</p><p className="mt-1 text-xs text-slate-600">{formatTime(item.time)}</p></div>
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label="Hapus" onClick={() => deleteItem(item.id)} className={smallIconButton}><TrashIcon /></button>
                    <button type="button" aria-label="Edit" onClick={() => openEditForm(item)} className={smallIconButton}><EditIcon /></button>
                    <button type="button" aria-label="Kirim" disabled className={disabledIconButton}><PaperPlaneIcon /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {formMode && <InspectionDrawer form={form} formError={formError} onChange={updateField} onCancel={closeForm} onSubmit={saveItem} />}
    </section>
  );
}

function InspectionDrawer({ form, formError, onChange, onCancel, onSubmit }: { form: InspectionForm; formError: string | null; onChange: <K extends keyof InspectionForm>(field: K, value: InspectionForm[K]) => void; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4"><button type="button" aria-label="Kembali" onClick={onCancel} className={smallIconButton}><BackIcon /></button><h2 className="text-base font-semibold text-slate-800">B FORM INSPEKSI SISI UDARA</h2></div>
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <label className={fieldLabel}>Tanggal*<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Waktu<input type="time" value={form.time} onChange={(event) => onChange("time", event.target.value)} className={inputStyle} /></label>
            <SegmentedField label="Cuaca" options={weatherOptions} value={form.weather} onChange={(value) => onChange("weather", value)} />
            <SelectField label="Petugas 1" value={form.officer1} onChange={(value) => onChange("officer1", value)} />
            <SelectField label="Petugas 2" value={form.officer2} onChange={(value) => onChange("officer2", value)} />
            <SelectField label="Petugas 3" value={form.officer3a} onChange={(value) => onChange("officer3a", value)} />
            <SelectField label="Petugas 3" value={form.officer3b} onChange={(value) => onChange("officer3b", value)} />
            <h3 className="pt-1 text-base font-medium text-slate-800">APRON (200 X 82 m)</h3>
            <SegmentedField label="Kondisi Struktur" options={structureOptions} value={form.structure} onChange={(value) => onChange("structure", value)} />
            <SegmentedField label="Kondisi Permukaan" options={surfaceOptions} value={form.surface} onChange={(value) => onChange("surface", value)} />
            <label className={fieldLabel}>Upaya<input type="text" value={form.effort} onChange={(event) => onChange("effort", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Tindak Lanjut<input type="text" value={form.followUp} onChange={(event) => onChange("followUp", event.target.value)} className={inputStyle} /></label>
            {formError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4"><button type="button" onClick={onCancel} className={cancelButton}>Cancel</button><button type="submit" className={saveButton}>Save</button></div>
        </form>
      </aside>
    </div>
  );
}

function SelectField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className={fieldLabel}>{label}<select value={value} disabled onChange={(event) => onChange(event.target.value)} className={`${inputStyle} cursor-not-allowed text-slate-400`}><option value="">Opsi belum dikonfigurasi</option>{value && <option value={value}>{value}</option>}</select></label>;
}

function SegmentedField({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return <div><p className={fieldTitle}>{label}</p><div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">{options.map((option) => <button key={option} type="button" onClick={() => onChange(option)} className={segmentedButton(value === option)}>{option}</button>)}</div></div>;
}

function toForm(item: InspectionItem): InspectionForm {
  return {
    date: item.date,
    time: item.time,
    weather: item.weather,
    officer1: item.officer1,
    officer2: item.officer2,
    officer3a: item.officer3a,
    officer3b: item.officer3b,
    structure: item.structure,
    surface: item.surface,
    effort: item.effort,
    followUp: item.followUp,
  };
}

function formatDate(value: string) {
  if (!value) return "Tanggal belum diisi";
  const [year, month, day] = value.split("-");
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

function formatTime(value: string) {
  if (!value) return "Waktu belum diisi";
  return `${value}:00`;
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const fieldTitle = "text-sm font-medium text-slate-700";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const smallIconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
const disabledIconButton = "rounded-md p-2 text-slate-500 opacity-50";
const segmentedButton = (active: boolean) => `rounded-md border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: React.ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function PaperPlaneIcon() { return <Icon><path d="m4 5 16 7-16 7 3-7-3-7Z" /><path d="M7 12h13" /></Icon>; }
function BackIcon() { return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
