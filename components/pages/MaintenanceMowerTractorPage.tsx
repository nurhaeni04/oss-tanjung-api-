"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";

type CheckValue = "" | "V" | "X";

type MaintenanceItem = {
  id: number;
  number: string;
  date: string;
  month: string;
  year: string;
  checks: CheckValue[];
};

type MaintenanceForm = Omit<MaintenanceItem, "id" | "number">;

const cardNumbers = ["1", "2", "3", "4", "5", "6", "7", "8", "12", "13", "14", "15"];
const inspectionLabels = [
  "periksa oli mesin;",
  "periksa air radiator;",
  "periksa saringan udara;",
  "periksa level solar;",
  "periksa ketegangan tali kipas, setel kembali bila perlu;",
  "periksa tekanan ban, tekanan yang diperlukan 15 - 23 PSI;",
  "Periksa oli hidrolik setiap tanki (beberapa menit setelah mesin hidup)",
  "periksa indikator pembersih saringan udara (selagi mesin hidup), bersihkan elemen utama sebelum menguning;",
  "memberi minyak gemuk pada bearing roda dan nepel – nepel nya;",
  "periksa oli gear box, penggantian oli pada 50 jam pertama selanjutnya setiap 500 jam;",
  "periksa oli defferensial penggantian pertama 50 jam selanjutnya 500 jam.",
];

const emptyForm: MaintenanceForm = {
  date: "",
  month: "",
  year: "",
  checks: inspectionLabels.map(() => ""),
};

const demoItems: MaintenanceItem[] = cardNumbers.map((number, index) => ({
  id: index + 1,
  number,
  date: index === 0 ? "9" : "",
  month: index === 0 ? "November" : "",
  year: index === 0 ? "2026" : "",
  checks: inspectionLabels.map(() => ""),
}));

export default function MaintenanceMowerTractorPage() {
  const [items, setItems] = useState<MaintenanceItem[]>(demoItems);
  const [query, setQuery] = useState("");
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<MaintenanceForm>(emptyForm);

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) => item.number.toLowerCase().includes(normalized));
  }, [items, query]);

  function openAddForm() {
    setSelectedId(null);
    setForm({ ...emptyForm, checks: [...emptyForm.checks] });
    setFormMode("add");
  }

  function openEditForm(item: MaintenanceItem) {
    setSelectedId(item.id);
    setForm({
      date: item.date,
      month: item.month,
      year: item.year,
      checks: [...item.checks],
    });
    setFormMode("edit");
  }

  function updateField(field: keyof Omit<MaintenanceForm, "checks">, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateCheck(index: number, value: CheckValue) {
    setForm((current) => {
      const checks = [...current.checks];
      checks[index] = value;
      return { ...current, checks };
    });
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formMode === "edit" && selectedId !== null) {
      setItems((current) => current.map((item) => item.id === selectedId ? { ...item, ...form, checks: [...form.checks] } : item));
    } else {
      setItems((current) => [...current, { id: Date.now(), number: "", ...form, checks: [...form.checks] }]);
    }
    closeForm();
  }

  function deleteItem(id: number) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function closeForm() {
    setFormMode(null);
    setSelectedId(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Maintenance Mower Tractor</span>
          </div>
          <button type="button" onClick={openAddForm} className={addButton}>+ Add</button>
        </div>

        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Maintenance Mower Tractor"
              className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 lg:p-8">
          {visibleItems.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md border border-slate-200 bg-white text-sm text-slate-500">
              Tidak ada kartu yang cocok.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => (
                <article key={item.id} className="flex min-h-32 flex-col justify-between rounded-md border border-slate-300 bg-white p-3">
                  <p className="text-base text-slate-800">{item.number}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={openAddForm} className={cardAction}>ADD</button>
                      <button type="button" onClick={() => openEditForm(item)} className={cardAction}>EDIT</button>
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="button" aria-label="Hapus" onClick={() => deleteItem(item.id)} className={cardIcon}><TrashIcon /></button>
                      <button type="button" aria-label="Bagikan" disabled className={disabledIcon}><ShareIcon /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {formMode && (
        <MaintenanceDrawer
          form={form}
          onChange={updateField}
          onCheckChange={updateCheck}
          onCancel={closeForm}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function MaintenanceDrawer({
  form,
  onChange,
  onCheckChange,
  onCancel,
  onSubmit,
}: {
  form: MaintenanceForm;
  onChange: (field: keyof Omit<MaintenanceForm, "checks">, value: string) => void;
  onCheckChange: (index: number, value: CheckValue) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col bg-white shadow-2xl">
      <div className="flex items-center justify-end gap-3 border-b border-slate-200 px-5 py-3">
        <button type="button" onClick={onCancel} className={cancelButton}>Cancel</button>
        <button type="submit" form="maintenance-form" className={saveButton}>Save</button>
      </div>
      <form id="maintenance-form" onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          <h1 className="text-base font-medium text-slate-800">B FORM MAINTENANCE Form</h1>
          <label className={fieldLabel}>
            Tanggal*
            <input type="text" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Bulan
            <input type="text" value={form.month} onChange={(event) => onChange("month", event.target.value)} className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Tahun
            <input type="text" value={form.year} onChange={(event) => onChange("year", event.target.value)} className={inputStyle} />
          </label>
          {inspectionLabels.map((label, index) => (
            <CheckField key={label} label={label} value={form.checks[index]} onChange={(value) => onCheckChange(index, value)} />
          ))}
        </div>
      </form>
    </aside>
  );
}

function CheckField({ label, value, onChange }: { label: string; value: CheckValue; onChange: (value: CheckValue) => void }) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div className="mt-1 grid grid-cols-2 gap-2">
        {(["V", "X"] as const).map((option) => (
          <button key={option} type="button" onClick={() => onChange(option)} className={segmentedButton(value === option)}>{option}</button>
        ))}
      </div>
    </div>
  );
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50";
const cardAction = "text-[10px] font-medium text-red-500 hover:text-red-700";
const cardIcon = "rounded p-1 text-slate-600 hover:bg-slate-100";
const disabledIcon = "rounded p-1 text-slate-600 opacity-60";
const segmentedButton = (active: boolean) => `rounded-sm border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">{children}</svg>;
}

function SearchIcon() {
  return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>;
}

function TrashIcon() {
  return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>;
}

function ShareIcon() {
  return <Icon><circle cx="6" cy="12" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="18" cy="18" r="2" /><path d="m8 11 8-4M8 13l8 4" /></Icon>;
}
