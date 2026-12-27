"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type Documentation = {
  name: string;
  type: string;
  dataUrl: string;
};

type EquipmentLoanRecord = {
  id: string;
  recordId: string;
  no: string;
  date: string;
  name: string;
  unit: string;
  equipment: string;
  documentation: Documentation | null;
};

type EquipmentLoanForm = Omit<EquipmentLoanRecord, "id">;
type LoanFilters = { no: string; day: string; month: string; unit: string };

const STORAGE_KEY = "oss-tanjung-api:pinjaman-peralatan:v1";
const units = [
  "Administrasi",
  "Avsec",
  "Bangland",
  "Hs & tata terminal",
  "Listrik",
  "Pkp-pk",
  "lainnya",
];
const weekdays = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const months = [
  ["01", "Januari"], ["02", "Februari"], ["03", "Maret"], ["04", "April"],
  ["05", "Mei"], ["06", "Juni"], ["07", "Juli"], ["08", "Agustus"],
  ["09", "September"], ["10", "Oktober"], ["11", "November"], ["12", "Desember"],
];
const emptyFilters: LoanFilters = { no: "", day: "", month: "", unit: "" };

export default function PinjamanPeralatanPage() {
  const [items, setItems] = useState<EquipmentLoanRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EquipmentLoanForm>(createEmptyForm);
  const [filters, setFilters] = useState<LoanFilters>(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailExpanded, setDetailExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed) || !parsed.every(isEquipmentLoanRecord)) {
            throw new Error("Data Pinjaman Peralatan tersimpan memiliki format yang tidak valid; data tidak diubah.");
          }
          setItems(parsed);
        }
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Data Pinjaman Peralatan tidak dapat dimuat.");
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const visibleItems = useMemo(() => items.filter((item) => {
    if (filters.no && !item.no.toLocaleLowerCase().includes(filters.no.trim().toLocaleLowerCase())) return false;
    if (filters.day && getWeekday(item.date) !== filters.day) return false;
    if (filters.month && item.date.slice(5, 7) !== filters.month) return false;
    if (filters.unit && item.unit !== filters.unit) return false;
    return true;
  }), [filters, items]);
  const selectedItem = items.find((item) => item.id === detailId) ?? null;

  function persistItems(nextItems: EquipmentLoanRecord[]) {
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
    setEditingId(null);
    setForm(createEmptyForm());
    setFormError(null);
    setFormOpen(true);
  }

  function openEditForm(item: EquipmentLoanRecord) {
    setFormMode("edit");
    setEditingId(item.id);
    setForm({
      recordId: item.recordId,
      no: item.no,
      date: item.date,
      name: item.name,
      unit: item.unit,
      equipment: item.equipment,
      documentation: item.documentation,
    });
    setFormError(null);
    setFormOpen(true);
    setDetailId(null);
  }

  function updateForm<K extends keyof EquipmentLoanForm>(field: K, value: EquipmentLoanForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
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
      updateForm("documentation", { name: file.name, type: file.type, dataUrl });
    } catch {
      setFormError("Gambar dokumentasi tidak dapat dibaca.");
    } finally {
      setIsUploading(false);
    }
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const no = form.no.trim();
    if (!no) {
      setFormError("No wajib diisi.");
      return;
    }
    if (form.date && !isValidDate(form.date)) {
      setFormError("Tanggal tidak valid.");
      return;
    }

    const record: EquipmentLoanRecord = {
      id: editingId ?? window.crypto.randomUUID(),
      ...form,
      no,
      name: form.name.trim(),
      equipment: form.equipment.trim(),
    };
    const nextItems = formMode === "edit"
      ? items.map((item) => item.id === editingId ? record : item)
      : [record, ...items];
    if (!persistItems(nextItems)) {
      setFormError("Record tidak tersimpan. Periksa pesan penyimpanan dan coba lagi.");
      return;
    }
    setFormOpen(false);
    setEditingId(null);
  }

  function deleteItem(id: string) {
    if (!window.confirm("Hapus record Pinjaman Peralatan ini?")) return;
    const nextItems = items.filter((item) => item.id !== id);
    if (persistItems(nextItems)) {
      setSelectedIds((current) => current.filter((selectedId) => selectedId !== id));
      if (detailId === id) setDetailId(null);
    }
  }

  function deleteSelected() {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Hapus ${selectedIds.length} record terpilih?`)) return;
    const selected = new Set(selectedIds);
    if (persistItems(items.filter((item) => !selected.has(item.id)))) {
      setSelectedIds([]);
      setSelectMode(false);
    }
  }

  async function shareItem(item: EquipmentLoanRecord) {
    const text = [
      `Pinjaman Peralatan No. ${item.no}`,
      item.date && `Tanggal: ${item.date}`,
      item.name && `Nama: ${item.name}`,
      item.unit && `Unit: ${item.unit}`,
      item.equipment && `Peralatan: ${item.equipment}`,
    ].filter(Boolean).join("\n");
    try {
      if (navigator.share) {
        await navigator.share({ title: "Pinjaman Peralatan", text });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setStorageError("Rincian pinjaman disalin ke clipboard.");
      } else {
        setStorageError("Fitur berbagi tidak tersedia pada browser ini.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setStorageError("Rincian pinjaman tidak dapat dibagikan.");
      }
    }
  }

  function openDetail(id: string) {
    setDetailId(id);
    setDetailExpanded(false);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Pinjaman Peralatan</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" disabled={!isLoaded} onClick={openAddForm} className={addButton}>+ Add</button>
            <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)} className={iconButton} aria-label="Filter"><FilterIcon /></button>
            <button type="button" disabled={!isLoaded} aria-pressed={selectMode} onClick={() => { setSelectMode((value) => !value); setSelectedIds([]); }} className={toolbarButton}>
              {selectMode ? "Cancel select" : "Select"}
            </button>
            {selectMode && <button type="button" disabled={selectedIds.length === 0} onClick={deleteSelected} className={iconButton} aria-label="Hapus record terpilih"><TrashIcon /></button>}
          </div>
        </header>

        {filterOpen && (
          <div className="grid gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
            <label className={fieldLabel}>No<input value={filters.no} onChange={(event) => setFilters((current) => ({ ...current, no: event.target.value }))} className={inputStyle} /></label>
            <label className={fieldLabel}>Hari<select value={filters.day} onChange={(event) => setFilters((current) => ({ ...current, day: event.target.value }))} className={inputStyle}><option value="">Semua hari</option>{weekdays.map((day) => <option key={day}>{day}</option>)}</select></label>
            <label className={fieldLabel}>Bulan<select value={filters.month} onChange={(event) => setFilters((current) => ({ ...current, month: event.target.value }))} className={inputStyle}><option value="">Semua bulan</option>{months.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label className={fieldLabel}>Unit<select value={filters.unit} onChange={(event) => setFilters((current) => ({ ...current, unit: event.target.value }))} className={inputStyle}><option value="">Semua unit</option>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label>
          </div>
        )}

        {(storageError || !isLoaded) && <p role="status" className={statusMessage}>{storageError ?? "Memuat data tersimpan..."}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {isLoaded && visibleItems.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md bg-white text-sm text-slate-500">Belum ada record Pinjaman Peralatan.</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleItems.map((item) => (
                <article key={item.id} className="flex min-h-64 flex-col rounded-sm border border-slate-300 bg-white p-4">
                  {selectMode && <label className="mb-3 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={selectedIds.includes(item.id)} onChange={(event) => setSelectedIds((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} />Pilih record</label>}
                  <button type="button" onClick={() => openDetail(item.id)} className="flex flex-1 flex-col text-left">
                    <span className="text-xl text-slate-800">{item.no}</span>
                    <span className="mt-1 text-xs text-slate-500">{item.recordId}</span>
                    {item.date && <span className="mt-auto pt-8 text-sm text-slate-700">{formatDate(item.date)}</span>}
                    {item.unit && <span className="mt-1 text-xs text-slate-500">{item.unit}</span>}
                  </button>
                  <div className="mt-5 flex items-center justify-between gap-3 text-xs font-medium text-red-500">
                    <div className="flex gap-3"><button type="button" onClick={openAddForm}>ADD</button><button type="button" onClick={() => openEditForm(item)}>EDIT</button></div>
                    <div className="flex gap-3 text-slate-600">
                      <button type="button" aria-label={`Bagikan ${item.no}`} onClick={() => void shareItem(item)}><ShareIcon /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedItem && (
        <LoanDetail
          item={selectedItem}
          expanded={detailExpanded}
          onClose={() => setDetailId(null)}
          onEdit={() => openEditForm(selectedItem)}
          onDelete={() => deleteItem(selectedItem.id)}
          onToggleExpand={() => setDetailExpanded((value) => !value)}
        />
      )}
      {formOpen && (
        <LoanDrawer
          mode={formMode}
          form={form}
          error={formError}
          isUploading={isUploading}
          onChange={updateForm}
          onUpload={(file) => void readDocumentation(file)}
          onRemoveDocumentation={() => updateForm("documentation", null)}
          onClose={() => { setFormOpen(false); setFormError(null); }}
          onSubmit={submitForm}
        />
      )}
    </section>
  );
}

function LoanDrawer({
  mode, form, error, isUploading, onChange, onUpload, onRemoveDocumentation, onClose, onSubmit,
}: {
  mode: "add" | "edit";
  form: EquipmentLoanForm;
  error: string | null;
  isUploading: boolean;
  onChange: <K extends keyof EquipmentLoanForm>(field: K, value: EquipmentLoanForm[K]) => void;
  onUpload: (file: File) => void;
  onRemoveDocumentation: () => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B FORM PEMINJAMAN PERALATAN Form</h1>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" form="equipment-loan-form" disabled={isUploading} className={saveButton}>Save</button>
        </div>
        <form id="equipment-loan-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          {error && <p role="alert" className={errorMessage}>{error}</p>}
          <label className={fieldLabel}>No*<input required value={form.no} onChange={(event) => onChange("no", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Id<input value={form.recordId} onChange={(event) => onChange("recordId", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Hari Tanggal<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Nama<input value={form.name} onChange={(event) => onChange("name", event.target.value)} className={inputStyle} /></label>
          <label className={fieldLabel}>Unit<select value={form.unit} onChange={(event) => onChange("unit", event.target.value)} className={inputStyle}><option value="">Pilih unit</option>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></label>
          <label className={fieldLabel}>Peralatan<input value={form.equipment} onChange={(event) => onChange("equipment", event.target.value)} className={inputStyle} /></label>
          <div>
            <p className={fieldLabel}>Dokumentasi</p>
            <label className="mt-1 flex min-h-14 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-slate-300 p-3 text-sm text-slate-600 hover:bg-slate-50">
              {form.documentation ? <Image src={form.documentation.dataUrl} alt={form.documentation.name} width={320} height={200} unoptimized className="max-h-48 w-auto object-contain" /> : <CameraIcon />}
              <span>{form.documentation ? form.documentation.name : "Pilih gambar"}</span>
              <input type="file" accept="image/*" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) onUpload(file); }} className="sr-only" />
            </label>
            {form.documentation && <button type="button" onClick={onRemoveDocumentation} className="mt-2 text-xs text-red-600">Hapus dokumentasi</button>}
            {isUploading && <p className="mt-1 text-xs text-slate-500">Membaca gambar...</p>}
          </div>
          <span className="sr-only">{mode === "edit" ? "Edit mode" : "Add mode"}</span>
        </form>
      </aside>
    </div>
  );
}

function LoanDetail({ item, expanded, onClose, onEdit, onDelete, onToggleExpand }: {
  item: EquipmentLoanRecord;
  expanded: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleExpand: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/45 p-0 sm:p-6">
      <section className={`mx-auto flex min-h-full flex-col bg-white shadow-2xl ${expanded ? "max-w-none" : "max-w-4xl"}`}>
        <header className="sticky top-0 flex justify-end gap-2 border-b border-slate-200 bg-white p-3">
          <button type="button" aria-label="Kembali ke daftar" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <button type="button" aria-label="Hapus record" onClick={onDelete} className={iconButton}><TrashIcon /></button>
          <button type="button" onClick={onEdit} className={saveButton}>Edit</button>
          <button type="button" aria-label={expanded ? "Perkecil detail" : "Perbesar detail"} onClick={onToggleExpand} className={iconButton}><ExpandIcon /></button>
        </header>
        <div className="space-y-5 p-5 sm:p-8">
          <DetailValue label="No" value={item.no} />
          <DetailValue label="Id" value={item.recordId} />
          <DetailValue label="Hari Tanggal" value={formatDate(item.date)} />
          <DetailValue label="Nama" value={item.name} />
          <DetailValue label="Unit" value={item.unit} />
          <DetailValue label="Peralatan" value={item.equipment} />
          <div><p className={fieldLabel}>Dokumentasi</p>{item.documentation ? <Image src={item.documentation.dataUrl} alt={item.documentation.name} width={640} height={480} unoptimized className="mt-1 max-h-96 w-auto rounded object-contain" /> : <p className="mt-1 text-sm text-slate-500">—</p>}</div>
        </div>
      </section>
    </div>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><p className={fieldLabel}>{label}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-800">{value || "—"}</p></div>;
}

function createEmptyForm(): EquipmentLoanForm {
  return { recordId: "", no: "", date: "", name: "", unit: "", equipment: "", documentation: null };
}

function isEquipmentLoanRecord(value: unknown): value is EquipmentLoanRecord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.recordId === "string" && typeof item.no === "string" &&
    typeof item.date === "string" && typeof item.name === "string" &&
    typeof item.unit === "string" && typeof item.equipment === "string" &&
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

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function getWeekday(value: string) {
  if (!isValidDate(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  return weekdays[new Date(year, month - 1, day).getDay()];
}

function formatDate(value: string) {
  if (!isValidDate(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const toolbarButton = "rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50";
const iconButton = "rounded p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const statusMessage = "border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900";
const errorMessage = "rounded-md bg-red-50 p-3 text-sm text-red-700";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function ShareIcon() { return <Icon><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.7 10.7 6.6-4.4m-6.6 9 6.6 4.1" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M3 8l6-5m12 5-6-5M3 16l6 5m12-5-6 5" /></Icon>; }
