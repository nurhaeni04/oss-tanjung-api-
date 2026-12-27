"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type Documentation = { name: string; type: string; dataUrl: string };

type SolarRecord = {
  recordId: string;
  id: string;
  day: string;
  date: string;
  personnel: string[];
  solarUsage: number;
  documentation: Documentation | null;
};

type SolarForm = Omit<SolarRecord, "recordId">;
type SolarFilters = { day: string; date: string; personnel: string; solarUsage: string };

const STORAGE_KEY = "oss-tanjung-api:logbook-solar:v1";
const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const personnelOptions = [
  "IRFAN KARIM, A.Md",
  "MAJID, ST",
  "DISTA NARAYANA ANGGRAENI, A.Md",
  "MOHAMMAD RIZAL FERDIANSYAH, A.Md",
  "BAGUS WIDIANTO, A.Md",
  "AGUS UMULA, S. Ag",
  "AHMAD AFFANDI",
  "BRYAN CANDYTO DENGAH, A.Md",
  "FADLI",
  "FAESAL AHMAD",
  "HADIS FURKON",
  "IBNU SADIK A",
  "M. FIRDAUS",
  "MAHFUD SAINI",
  "SOFYAN HABIBI",
];
const emptyFilters: SolarFilters = { day: "", date: "", personnel: "", solarUsage: "" };

export default function LogbookSolarPage() {
  const [items, setItems] = useState<SolarRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [filters, setFilters] = useState<SolarFilters>(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit">("add");
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [form, setForm] = useState<SolarForm>(createEmptyForm);
  const [idError, setIdError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [solarUsageError, setSolarUsageError] = useState<string | null>(null);
  const [detailRecordId, setDetailRecordId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed) || !parsed.every(isSolarRecord)) {
            throw new Error("Data Logbook Solar memiliki format yang tidak valid; data tersimpan tidak diubah.");
          }
          setItems(parsed);
        }
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Data Logbook Solar tidak dapat dimuat.");
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const visibleItems = useMemo(() => items.filter((item) => {
    if (filters.day && item.day !== filters.day) return false;
    if (filters.date && item.date !== filters.date) return false;
    if (filters.personnel && !item.personnel.some((name) => name.toLocaleLowerCase().includes(filters.personnel.trim().toLocaleLowerCase()))) return false;
    if (filters.solarUsage && item.solarUsage !== Number(filters.solarUsage)) return false;
    return true;
  }), [filters, items]);
  const selectedItem = items.find((item) => item.recordId === detailRecordId) ?? null;

  function persistItems(nextItems: SolarRecord[]) {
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
      setStorageError("Penyimpanan browser tidak tersedia atau penuh. Kurangi ukuran dokumentasi atau hapus data lama, lalu coba lagi.");
      return false;
    }
  }

  function openAddForm() {
    setFormMode("add");
    setEditingRecordId(null);
    setForm(createEmptyForm());
    clearErrors();
    setFormOpen(true);
    setDetailRecordId(null);
  }

  function openEditForm(item: SolarRecord) {
    setFormMode("edit");
    setEditingRecordId(item.recordId);
    setForm({
      id: item.id,
      day: item.day,
      date: item.date,
      personnel: [...item.personnel],
      solarUsage: item.solarUsage,
      documentation: item.documentation,
    });
    clearErrors();
    setFormOpen(true);
    setDetailRecordId(null);
  }

  function clearErrors() {
    setIdError(null);
    setDateError(null);
    setSolarUsageError(null);
    setFormError(null);
  }

  function updateField(field: keyof Omit<SolarForm, "solarUsage" | "personnel">, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "id") setIdError(value.trim() ? null : "Id wajib diisi.");
    if (field === "date") setDateError(getDateValidationError(value));
  }

  function togglePersonnel(name: string) {
    setForm((current) => ({
      ...current,
      personnel: current.personnel.includes(name)
        ? current.personnel.filter((person) => person !== name)
        : [...current.personnel, name],
    }));
  }

  function toggleAllPersonnel(checked: boolean) {
    setForm((current) => ({
      ...current,
      personnel: checked ? [...personnelOptions] : [],
    }));
  }

  function updateSolarUsage(amount: number) {
    setSolarUsageError(null);
    setForm((current) => {
      const currentUsage = Number.isSafeInteger(current.solarUsage) && current.solarUsage >= 0 ? current.solarUsage : 0;
      return { ...current, solarUsage: Math.max(0, currentUsage + amount) };
    });
  }

  async function readDocumentation(file: File) {
    if (!file.type.startsWith("image/")) {
      setFormError("Pilih file gambar untuk dokumentasi.");
      return;
    }
    setIsUploading(true);
    setFormError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((current) => ({ ...current, documentation: { name: file.name, type: file.type, dataUrl } }));
    } catch {
      setFormError("Gambar dokumentasi tidak dapat dibaca.");
    } finally {
      setIsUploading(false);
    }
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
    setFormError(null);

    if (isUploading) {
      setFormError("Tunggu sampai gambar selesai dibaca sebelum menyimpan.");
      return;
    }
    if (nextIdError || nextDateError || nextSolarUsageError) return;

    const record: SolarRecord = {
      recordId: editingRecordId ?? window.crypto.randomUUID(),
      ...form,
      id: form.id.trim(),
      solarUsage,
    };
    const nextItems = editingRecordId
      ? items.map((item) => item.recordId === editingRecordId ? record : item)
      : [record, ...items];
    if (!persistItems(nextItems)) {
      setFormError("Catatan tidak tersimpan. Periksa pesan penyimpanan dan coba lagi.");
      return;
    }
    setFormOpen(false);
    setEditingRecordId(null);
  }

  function deleteItem(recordId: string) {
    if (!window.confirm("Hapus catatan Logbook Solar ini?")) return;
    if (persistItems(items.filter((item) => item.recordId !== recordId))) {
      if (detailRecordId === recordId) setDetailRecordId(null);
    }
  }

  function closeForm() {
    setFormOpen(false);
    setEditingRecordId(null);
    clearErrors();
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500"><Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span><span className="truncate font-medium text-slate-700">Logbook Solar</span></div>
          <div className="flex items-center gap-2"><button type="button" disabled={!isLoaded} onClick={openAddForm} className={addButton}>+ Add</button><button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)} className={iconButton} aria-label="Filter">Filter</button></div>
        </header>
        {filterOpen && (
          <div className="grid gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
            <label className={fieldLabel}>Hari<select value={filters.day} onChange={(event) => setFilters((current) => ({ ...current, day: event.target.value }))} className={inputStyle}><option value="">Semua hari</option>{weekdays.map((day) => <option key={day}>{day}</option>)}</select></label>
            <label className={fieldLabel}>Tanggal<input type="date" value={filters.date} onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))} className={inputStyle} /></label>
            <label className={fieldLabel}>Nama Personil<input value={filters.personnel} onChange={(event) => setFilters((current) => ({ ...current, personnel: event.target.value }))} className={inputStyle} /></label>
            <label className={fieldLabel}>Penggunaan Solar<input type="number" min={0} step={1} value={filters.solarUsage} onChange={(event) => setFilters((current) => ({ ...current, solarUsage: event.target.value }))} className={inputStyle} /></label>
          </div>
        )}
        {(storageError || !isLoaded) && <p role="status" className={statusMessage}>{storageError ?? "Memuat catatan tersimpan..."}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {isLoaded && visibleItems.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md border border-slate-200 bg-white text-sm text-slate-500">{items.length === 0 ? "Belum ada catatan Logbook Solar." : "Tidak ada catatan yang cocok."}</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleItems.map((item) => (
                <article key={item.recordId} className="flex min-h-64 flex-col rounded-sm border border-slate-300 bg-white p-4">
                  <button type="button" onClick={() => setDetailRecordId(item.recordId)} className="flex flex-1 flex-col text-left">
                    <span className="text-xl text-slate-800">{item.id}</span>
                    <span className="mt-1 text-xs text-slate-500">{item.day}</span>
                    <span className="mt-auto pt-8 text-sm text-slate-700">{formatDate(item.date)}</span>
                    <span className="mt-1 text-xs text-slate-500">{item.personnel.join(", ") || "Personil belum dipilih"}</span>
                    <span className="mt-1 text-xs text-slate-500">Penggunaan Solar: {item.solarUsage}</span>
                  </button>
                  <div className="mt-5 flex justify-end gap-3 text-xs font-medium text-red-500"><button type="button" onClick={() => openEditForm(item)}>EDIT</button><button type="button" onClick={() => deleteItem(item.recordId)} className="text-slate-600" aria-label="Hapus catatan"><TrashIcon /></button></div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
      {selectedItem && <SolarDetail item={selectedItem} onClose={() => setDetailRecordId(null)} onEdit={() => openEditForm(selectedItem)} onDelete={() => deleteItem(selectedItem.recordId)} />}
      {formOpen && (
        <SolarDrawer
          form={form}
          mode={formMode}
          idError={idError}
          dateError={dateError}
          solarUsageError={solarUsageError}
          formError={formError}
          isUploading={isUploading}
          onChange={updateField}
          onPersonnelToggle={togglePersonnel}
          onSelectAllPersonnel={toggleAllPersonnel}
          onSolarUsageChange={updateSolarUsage}
          onDocumentationUpload={(file) => void readDocumentation(file)}
          onDocumentationRemove={() => setForm((current) => ({ ...current, documentation: null }))}
          onCancel={closeForm}
          onSubmit={saveForm}
        />
      )}
    </section>
  );
}

function SolarDrawer({
  form, mode, idError, dateError, solarUsageError, formError, isUploading, onChange, onPersonnelToggle, onSelectAllPersonnel, onSolarUsageChange, onDocumentationUpload, onDocumentationRemove, onCancel, onSubmit,
}: {
  form: SolarForm;
  mode: "add" | "edit";
  idError: string | null;
  dateError: string | null;
  solarUsageError: string | null;
  formError: string | null;
  isUploading: boolean;
  onChange: (field: keyof Omit<SolarForm, "solarUsage" | "personnel">, value: string) => void;
  onPersonnelToggle: (name: string) => void;
  onSelectAllPersonnel: (checked: boolean) => void;
  onSolarUsageChange: (amount: number) => void;
  onDocumentationUpload: (file: File) => void;
  onDocumentationRemove: () => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const allSelected = personnelOptions.every((name) => form.personnel.includes(name));
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3"><button type="button" aria-label="Tutup" onClick={onCancel} className={iconButton}><CloseIcon /></button><h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B LOG BOOK SOLAR Form</h1><button type="button" onClick={onCancel} className={cancelButton}>Cancel</button><button type="submit" form="logbook-solar-form" disabled={isUploading} className={saveButton}>Save</button></div>
        <form id="logbook-solar-form" onSubmit={onSubmit} className="min-h-0 flex-1 overflow-y-auto px-6 py-5 sm:px-10">
          <div className="space-y-5">
            {formError && <p role="alert" className={errorMessage}>{formError}</p>}
            <label className={fieldLabel}>Id*<input type="text" value={form.id} onChange={(event) => onChange("id", event.target.value)} aria-invalid={Boolean(idError)} className={inputStyle} />{idError && <span className="mt-1 block text-xs text-red-500">{idError}</span>}</label>
            <label className={fieldLabel}>Hari<select value={form.day} onChange={(event) => onChange("day", event.target.value)} className={inputStyle}><option value="">Pilih hari</option>{weekdays.map((day) => <option key={day}>{day}</option>)}</select></label>
            <label className={fieldLabel}>Tanggal<span className="relative mt-1 block"><input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} aria-invalid={Boolean(dateError)} className={`${inputStyle} pr-10`} /><CalendarIcon /></span>{dateError && <span role="alert" className="mt-1 block text-xs text-red-500">{dateError}</span>}</label>
            <fieldset className="space-y-2"><legend className={fieldLabel}>Nama Personil</legend><label className="flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700"><input type="checkbox" checked={allSelected} onChange={(event) => onSelectAllPersonnel(event.target.checked)} />Select All</label><div className="grid gap-2 rounded-md border border-slate-200 p-3 sm:grid-cols-2">{personnelOptions.map((name) => <label key={name} className="flex items-start gap-2 text-xs text-slate-700"><input type="checkbox" checked={form.personnel.includes(name)} onChange={() => onPersonnelToggle(name)} /><span>{name}</span></label>)}</div></fieldset>
            <div><p className={fieldLabel}>Penggunaan Solar</p><div className="mt-1 flex items-center rounded-md border border-slate-300"><input type="number" value={form.solarUsage} min={0} readOnly aria-invalid={Boolean(solarUsageError)} className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 outline-none" /><button type="button" aria-label="Kurangi penggunaan solar" onClick={() => onSolarUsageChange(-1)} className={stepperButton}>−</button><button type="button" aria-label="Tambah penggunaan solar" onClick={() => onSolarUsageChange(1)} className={stepperButton}>+</button></div>{solarUsageError && <span role="alert" className="mt-1 block text-xs text-red-500">{solarUsageError}</span>}</div>
            <div><p className={fieldLabel}>Dokumentasi</p><label className="mt-1 flex min-h-14 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-slate-300 p-3 text-slate-500 hover:bg-slate-50">{form.documentation ? <Image src={form.documentation.dataUrl} alt={form.documentation.name} width={480} height={300} unoptimized className="max-h-56 w-auto object-contain" /> : <CameraIcon />}<span className="text-xs">{form.documentation?.name ?? "Pilih file atau gambar"}</span><input type="file" accept="image/*" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) onDocumentationUpload(file); }} className="sr-only" /></label>{form.documentation && <button type="button" onClick={onDocumentationRemove} className="mt-2 text-xs text-red-600">Hapus dokumentasi</button>}{isUploading && <p className="mt-1 text-xs text-slate-500">Membaca gambar...</p>}</div>
            <span className="sr-only">{mode === "edit" ? "Edit mode" : "Add mode"}</span>
          </div>
        </form>
      </aside>
    </div>
  );
}

function SolarDetail({ item, onClose, onEdit, onDelete }: { item: SolarRecord; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/45 p-0 sm:p-6"><section className="mx-auto min-h-full max-w-4xl bg-white shadow-2xl">
      <header className="sticky top-0 flex justify-end gap-2 border-b border-slate-200 bg-white p-3"><button type="button" aria-label="Kembali ke daftar" onClick={onClose} className={iconButton}><CloseIcon /></button><button type="button" aria-label="Hapus catatan" onClick={onDelete} className={iconButton}><TrashIcon /></button><button type="button" onClick={onEdit} className={saveButton}>Edit</button></header>
      <div className="space-y-5 p-5 sm:p-8"><DetailValue label="Id" value={item.id} /><DetailValue label="Hari" value={item.day} /><DetailValue label="Tanggal" value={formatDate(item.date)} /><DetailValue label="Nama Personil" value={item.personnel.join(", ")} /><DetailValue label="Penggunaan Solar" value={String(item.solarUsage)} /><div><p className={fieldLabel}>Dokumentasi</p>{item.documentation ? <Image src={item.documentation.dataUrl} alt={item.documentation.name} width={720} height={480} unoptimized className="mt-2 max-h-96 w-auto rounded object-contain" /> : <p className="mt-1 text-sm text-slate-500">—</p>}</div></div>
    </section></div>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><p className={fieldLabel}>{label}</p><p className="mt-1 break-words text-sm text-slate-800">{value || "—"}</p></div>;
}

function createEmptyForm(): SolarForm {
  return { id: "", day: "", date: "", personnel: [], solarUsage: 0, documentation: null };
}

function isSolarRecord(value: unknown): value is SolarRecord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.recordId === "string" && typeof item.id === "string" &&
    typeof item.day === "string" && typeof item.date === "string" &&
    Array.isArray(item.personnel) && item.personnel.every((person) => typeof person === "string") &&
    typeof item.solarUsage === "number" && Number.isSafeInteger(item.solarUsage) && item.solarUsage >= 0 &&
    (item.documentation === null || isDocumentation(item.documentation));
}

function isDocumentation(value: unknown): value is Documentation {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.name === "string" && typeof item.type === "string" &&
    typeof item.dataUrl === "string" && item.dataUrl.startsWith("data:image/");
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Invalid image result"));
    reader.onerror = () => reject(reader.error ?? new Error("Image read failed"));
    reader.readAsDataURL(file);
  });
}

function getDateValidationError(value: string): string | null {
  if (!value) return "Tanggal wajib diisi.";
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return "Tanggal tidak valid.";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isValid = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return isValid ? null : "Tanggal tidak valid.";
}

function formatDate(value: string) {
  if (getDateValidationError(value)) return value;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded p-1.5 text-slate-600 hover:bg-slate-100";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const stepperButton = "px-2 text-xl leading-none text-slate-600 hover:text-slate-900";
const statusMessage = "border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900";
const errorMessage = "rounded-md bg-red-50 p-3 text-sm text-red-700";

function Icon({ children }: { children: ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function CalendarIcon() { return <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"><Icon><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 9h16" /></Icon></span>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
