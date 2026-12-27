"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type CheckValue = "" | "V" | "X";

type MaintenanceItem = {
  id: string;
  equipmentNumber: string;
  date: string;
  month: string;
  year: string;
  checks: CheckValue[];
};

type MaintenanceForm = Omit<MaintenanceItem, "id">;
type MaintenanceFilters = { month: string; year: string; checkV: boolean; checkX: boolean };

const STORAGE_KEY = "oss-tanjung-api:maintenance-mower-tractor:v1";
const months = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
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
const emptyFilters: MaintenanceFilters = { month: "", year: "", checkV: false, checkX: false };

export default function MaintenanceMowerTractorPage() {
  const [items, setItems] = useState<MaintenanceItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<MaintenanceFilters>(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MaintenanceForm>(createEmptyForm);
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed) || !parsed.every(isMaintenanceItem)) {
            throw new Error("Data Maintenance Mower Tractor memiliki format yang tidak valid; data tersimpan tidak diubah.");
          }
          setItems(parsed);
        }
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Data Maintenance Mower Tractor tidak dapat dimuat.");
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return items.filter((item) => {
      if (normalizedQuery && ![
        item.equipmentNumber, item.date, item.month, item.year,
      ].join(" ").toLocaleLowerCase().includes(normalizedQuery)) return false;
      if (filters.month && item.month !== filters.month) return false;
      if (filters.year && item.year !== filters.year) return false;
      if (filters.checkV && !item.checks.includes("V")) return false;
      if (filters.checkX && !item.checks.includes("X")) return false;
      return true;
    });
  }, [filters, items, query]);
  const selectedItem = items.find((item) => item.id === detailId) ?? null;

  function persistItems(nextItems: MaintenanceItem[]) {
    if (!isLoaded) {
      setStorageError("Data belum selesai dimuat. Coba lagi sebentar.");
      return false;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
      setItems(nextItems);
      setStorageError(null);
      return true;
    } catch {
      setStorageError("Penyimpanan browser tidak tersedia atau penuh. Hapus data lama, lalu coba lagi.");
      return false;
    }
  }

  function openAddForm() {
    setForm(createEmptyForm());
    setFormError(null);
    setEditingId(null);
    setDetailId(null);
    setFormMode("add");
  }

  function openEditForm(item: MaintenanceItem) {
    setForm({
      equipmentNumber: item.equipmentNumber,
      date: item.date,
      month: item.month,
      year: item.year,
      checks: [...item.checks],
    });
    setFormError(null);
    setEditingId(item.id);
    setDetailId(null);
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
    if (!/^(0?[1-9]|[12]\d|3[01])$/.test(form.date)) {
      setFormError("Tanggal harus berupa hari antara 1 dan 31.");
      return;
    }
    if (form.month && !months.includes(form.month)) {
      setFormError("Pilih nama bulan yang valid.");
      return;
    }
    if (form.year && !/^\d{4}$/.test(form.year)) {
      setFormError("Tahun harus terdiri dari empat angka.");
      return;
    }

    const record: MaintenanceItem = {
      id: editingId ?? window.crypto.randomUUID(),
      ...form,
      equipmentNumber: form.equipmentNumber.trim(),
      date: String(Number(form.date)),
      checks: [...form.checks],
    };
    const nextItems = editingId
      ? items.map((item) => item.id === editingId ? record : item)
      : [record, ...items];
    if (!persistItems(nextItems)) {
      setFormError("Catatan tidak tersimpan. Periksa pesan penyimpanan dan coba lagi.");
      return;
    }
    closeForm();
  }

  function deleteItem(id: string) {
    if (!window.confirm("Hapus catatan Maintenance Mower Tractor ini?")) return;
    if (persistItems(items.filter((item) => item.id !== id))) {
      if (detailId === id) setDetailId(null);
    }
  }

  async function shareItem(item: MaintenanceItem) {
    const text = [
      "Maintenance Mower Tractor",
      item.equipmentNumber && `Nomor alat: ${item.equipmentNumber}`,
      `Tanggal: ${[item.date, item.month, item.year].filter(Boolean).join(" ")}`,
      ...inspectionLabels.map((label, index) => `${label} ${item.checks[index] || "—"}`),
    ].filter(Boolean).join("\n");
    try {
      if (navigator.share) await navigator.share({ title: "Maintenance Mower Tractor", text });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setStorageError("Ringkasan maintenance disalin ke clipboard.");
      } else setStorageError("Fitur berbagi tidak tersedia pada browser ini.");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setStorageError("Ringkasan maintenance tidak dapat dibagikan.");
    }
  }

  function closeForm() {
    setFormMode(null);
    setEditingId(null);
    setFormError(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500"><Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span><span className="truncate font-medium text-slate-700">Maintenance Mower Tractor</span></div>
          <div className="flex items-center gap-2">
            <button type="button" disabled={!isLoaded} onClick={openAddForm} className={addButton}>+ Add</button>
            <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)} className={iconButton} aria-label="Filter">Filter</button>
          </div>
        </header>
        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Maintenance Mower Tractor" className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" />
          </label>
        </div>
        {filterOpen && (
          <div className="grid gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
            <label className={fieldLabel}>Bulan<select value={filters.month} onChange={(event) => setFilters((current) => ({ ...current, month: event.target.value }))} className={inputStyle}><option value="">Semua bulan</option>{months.map((month) => <option key={month}>{month}</option>)}</select></label>
            <label className={fieldLabel}>Tahun<input inputMode="numeric" value={filters.year} onChange={(event) => setFilters((current) => ({ ...current, year: event.target.value.replace(/\D/g, "").slice(0, 4) }))} className={inputStyle} /></label>
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={filters.checkV} onChange={(event) => setFilters((current) => ({ ...current, checkV: event.target.checked }))} />V</label>
            <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={filters.checkX} onChange={(event) => setFilters((current) => ({ ...current, checkX: event.target.checked }))} />X</label>
          </div>
        )}
        {(storageError || !isLoaded) && <p role="status" className={statusMessage}>{storageError ?? "Memuat catatan tersimpan..."}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 lg:p-8">
          {isLoaded && visibleItems.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md border border-slate-200 bg-white text-sm text-slate-500">{items.length === 0 ? "Belum ada catatan maintenance." : "Tidak ada catatan yang cocok."}</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => (
                <article key={item.id} className="flex min-h-32 flex-col justify-between rounded-md border border-slate-300 bg-white p-3">
                  <button type="button" onClick={() => setDetailId(item.id)} className="mb-5 text-left">
                    <span className="block text-base text-slate-800">{item.equipmentNumber || "Maintenance"}</span>
                    <span className="mt-1 block text-xs text-slate-500">{[item.date, item.month, item.year].filter(Boolean).join(" ")}</span>
                  </button>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3"><button type="button" onClick={openAddForm} className={cardAction}>ADD</button><button type="button" onClick={() => openEditForm(item)} className={cardAction}>EDIT</button></div>
                    <div className="flex items-center gap-3"><button type="button" aria-label="Hapus" onClick={() => deleteItem(item.id)} className={cardIcon}><TrashIcon /></button><button type="button" aria-label="Bagikan" onClick={() => void shareItem(item)} className={cardIcon}><ShareIcon /></button></div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
      {selectedItem && <MaintenanceDetail item={selectedItem} onClose={() => setDetailId(null)} onEdit={() => openEditForm(selectedItem)} onDelete={() => deleteItem(selectedItem.id)} />}
      {formMode && <MaintenanceDrawer mode={formMode} form={form} error={formError} onChange={updateField} onCheckChange={updateCheck} onCancel={closeForm} onSubmit={saveItem} />}
    </section>
  );
}

function MaintenanceDrawer({ mode, form, error, onChange, onCheckChange, onCancel, onSubmit }: {
  mode: "add" | "edit";
  form: MaintenanceForm;
  error: string | null;
  onChange: (field: keyof Omit<MaintenanceForm, "checks">, value: string) => void;
  onCheckChange: (index: number, value: CheckValue) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3"><button type="button" aria-label="Tutup form" onClick={onCancel} className={iconButton}><CloseIcon /></button><h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B FORM MAINTENANCE Form</h1><button type="button" onClick={onCancel} className={cancelButton}>Cancel</button><button type="submit" form="maintenance-form" className={saveButton}>Save</button></div>
        <form id="maintenance-form" onSubmit={onSubmit} className="min-h-0 flex-1 overflow-y-auto px-6 py-5 sm:px-10">
          <div className="space-y-5">
            {error && <p role="alert" className={errorMessage}>{error}</p>}
            <label className={fieldLabel}>Nomor / Identitas Alat<input type="text" value={form.equipmentNumber} onChange={(event) => onChange("equipmentNumber", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Tanggal*<input type="number" min={1} max={31} value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Bulan<input type="text" value={form.month} onChange={(event) => onChange("month", event.target.value)} placeholder="Bulan" className={inputStyle} /></label>
            <label className={fieldLabel}>Tahun<input type="text" inputMode="numeric" value={form.year} onChange={(event) => onChange("year", event.target.value)} className={inputStyle} /></label>
            {inspectionLabels.map((label, index) => <CheckField key={label} label={label} value={form.checks[index]} onChange={(value) => onCheckChange(index, value)} />)}
            <span className="sr-only">{mode === "edit" ? "Edit mode" : "Add mode"}</span>
          </div>
        </form>
      </aside>
    </div>
  );
}

function CheckField({ label, value, onChange }: { label: string; value: CheckValue; onChange: (value: CheckValue) => void }) {
  return <div><p className={fieldLabel}>{label}</p><div className="mt-1 grid grid-cols-2 gap-2">{(["V", "X"] as const).map((option) => <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(value === option ? "" : option)} className={segmentedButton(value === option)}>{option}</button>)}</div></div>;
}

function MaintenanceDetail({ item, onClose, onEdit, onDelete }: { item: MaintenanceItem; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/45 p-0 sm:p-6">
      <section className="mx-auto min-h-full max-w-4xl bg-white shadow-2xl">
        <header className="sticky top-0 flex justify-end gap-2 border-b border-slate-200 bg-white p-3"><button type="button" aria-label="Kembali ke daftar" onClick={onClose} className={iconButton}><CloseIcon /></button><button type="button" aria-label="Hapus catatan" onClick={onDelete} className={iconButton}><TrashIcon /></button><button type="button" onClick={onEdit} className={saveButton}>Edit</button></header>
        <div className="space-y-5 p-5 sm:p-8">
          <DetailValue label="Nomor / Identitas Alat" value={item.equipmentNumber} />
          <DetailValue label="Tanggal" value={[item.date, item.month, item.year].filter(Boolean).join(" ")} />
          {inspectionLabels.map((label, index) => <DetailValue key={label} label={label} value={item.checks[index]} />)}
        </div>
      </section>
    </div>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><p className={fieldLabel}>{label}</p><p className="mt-1 break-words text-sm text-slate-800">{value || "—"}</p></div>;
}

function createEmptyForm(): MaintenanceForm {
  return { equipmentNumber: "", date: "", month: "", year: "", checks: inspectionLabels.map(() => "") };
}

function isMaintenanceItem(value: unknown): value is MaintenanceItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.equipmentNumber === "string" &&
    typeof item.date === "string" && typeof item.month === "string" &&
    typeof item.year === "string" && Array.isArray(item.checks) &&
    item.checks.length === inspectionLabels.length &&
    item.checks.every((check) => check === "" || check === "V" || check === "X");
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50";
const cardAction = "text-[10px] font-medium text-red-500 hover:text-red-700";
const cardIcon = "rounded p-1 text-slate-600 hover:bg-slate-100";
const iconButton = "rounded p-1.5 text-slate-600 hover:bg-slate-100";
const statusMessage = "border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900";
const errorMessage = "rounded-md bg-red-50 p-3 text-sm text-red-700";
const segmentedButton = (active: boolean) => `rounded-sm border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">{children}</svg>;
}
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function ShareIcon() { return <Icon><circle cx="6" cy="12" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="18" cy="18" r="2" /><path d="m8 11 8-4M8 13l8 4" /></Icon>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
