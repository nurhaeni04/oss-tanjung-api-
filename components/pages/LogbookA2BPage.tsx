"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";

const STORAGE_KEY = "oss-tanjung-api:logbook-a2b:v1";
const dayOptions = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU", "MINGGU"] as const;

type Documentation = { name: string; type: string; dataUrl: string };
type LogbookForm = {
  day: string;
  date: string;
  activity: string;
  time: string;
  personnel: string[];
  documentation: Documentation | null;
  recordId: string;
};
type LogbookItem = LogbookForm & { id: string };
type LegacyLogbookItem = Omit<LogbookItem, "id" | "personnel" | "documentation"> & {
  id: string | number;
  personnel: string | string[];
  documentation: Documentation | string | null;
};
type LogbookFilters = {
  day: string;
  month: string;
  year: string;
  personnel: string;
};

const emptyFilters: LogbookFilters = { day: "", month: "", year: "", personnel: "" };

function createEmptyForm(date = ""): LogbookForm {
  return { day: "", date, activity: "", time: "", personnel: [""], documentation: null, recordId: "" };
}

function currentLocalDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDocumentation(value: unknown): value is Documentation | string | null {
  return value === null || typeof value === "string" || (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.type === "string" &&
    typeof value.dataUrl === "string"
  );
}

function isLegacyLogbookItem(value: unknown): value is LegacyLogbookItem {
  return isRecord(value) &&
    (typeof value.id === "string" || typeof value.id === "number") &&
    typeof value.day === "string" &&
    typeof value.date === "string" &&
    typeof value.activity === "string" &&
    typeof value.time === "string" &&
    (typeof value.personnel === "string" || (Array.isArray(value.personnel) && value.personnel.every((person) => typeof person === "string"))) &&
    isDocumentation(value.documentation) &&
    typeof value.recordId === "string";
}

function isLogbookList(value: unknown): value is LegacyLogbookItem[] {
  return Array.isArray(value) &&
    value.every(isLegacyLogbookItem) &&
    new Set(value.map((item) => String(item.id))).size === value.length;
}

function normalizeDocumentation(value: Documentation | string | null): Documentation | null {
  if (value === null) return null;
  if (typeof value !== "string") return { ...value };
  if (!value.startsWith("data:")) return null;
  const type = value.slice(5, value.indexOf(";")) || "application/octet-stream";
  return { name: "Dokumentasi", type, dataUrl: value };
}

function normalizeItem(value: LegacyLogbookItem): LogbookItem {
  const personnel = Array.isArray(value.personnel)
    ? value.personnel.filter((person): person is string => typeof person === "string")
    : value.personnel
      ? [value.personnel]
      : [""];
  return {
    id: String(value.id),
    day: value.day,
    date: value.date,
    activity: value.activity,
    time: value.time,
    personnel,
    documentation: normalizeDocumentation(value.documentation),
    recordId: value.recordId,
  };
}

function cloneForm(form: LogbookForm): LogbookForm {
  return { ...form, personnel: form.personnel.length > 0 ? [...form.personnel] : [""], documentation: form.documentation ? { ...form.documentation } : null };
}

export default function LogbookA2BPage() {
  const [items, setItems] = useState<LogbookItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [filters, setFilters] = useState<LogbookFilters>(emptyFilters);
  const [filterDraft, setFilterDraft] = useState<LogbookFilters>(emptyFilters);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LogbookForm>(createEmptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const uploadGeneration = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!isLogbookList(parsed)) throw new Error("Data Logbook A2B memiliki format yang tidak valid; data tersimpan tidak diubah.");
          const normalized = parsed.map(normalizeItem);
          setItems(normalized);
          if (JSON.stringify(parsed) !== JSON.stringify(normalized)) {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
          }
        }
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Data Logbook A2B tidak dapat dimuat dari browser.");
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    const timer = window.setTimeout(() => {
      const requestedId = new URL(window.location.href).searchParams.get("detail");
      const exists = requestedId !== null && items.some((item) => item.id === requestedId);
      setDetailId(exists ? requestedId : null);
      if (requestedId && !exists) removeDetailQuery();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isLoaded, items]);

  useEffect(() => {
    function syncDetailFromHistory() {
      setDetailId(new URL(window.location.href).searchParams.get("detail"));
    }
    window.addEventListener("popstate", syncDetailFromHistory);
    return () => window.removeEventListener("popstate", syncDetailFromHistory);
  }, []);

  const visibleItems = useMemo(() => items.filter((item) => {
    const [, month, year] = item.date.split("-");
    if (filters.day && item.day !== filters.day) return false;
    if (filters.month && month !== filters.month.padStart(2, "0")) return false;
    if (filters.year && year !== filters.year) return false;
    if (filters.personnel && !item.personnel.join(" ").toLocaleLowerCase().includes(filters.personnel.trim().toLocaleLowerCase())) return false;
    return true;
  }), [filters, items]);
  const selectedItem = items.find((item) => item.id === detailId) ?? null;

  function persistItems(nextItems: LogbookItem[]) {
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
      setStorageError("Penyimpanan browser tidak tersedia atau penuh. Kurangi dokumentasi atau hapus data lama, lalu coba lagi.");
      return false;
    }
  }

  function openAddForm() {
    uploadGeneration.current += 1;
    setIsUploading(false);
    setEditingId(null);
    setForm(createEmptyForm(currentLocalDate()));
    setFormError(null);
    setFormMode("add");
  }

  function openEditForm(item: LogbookItem) {
    uploadGeneration.current += 1;
    setIsUploading(false);
    setEditingId(item.id);
    setForm(cloneForm(item));
    setFormError(null);
    setFormMode("edit");
  }

  function updateField<K extends keyof LogbookForm>(field: K, value: LogbookForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updatePersonnel(index: number, value: string) {
    setForm((current) => ({
      ...current,
      personnel: current.personnel.map((person, personIndex) => personIndex === index ? value : person),
    }));
  }

  function addPersonnel() {
    setForm((current) => ({ ...current, personnel: [...current.personnel, ""] }));
  }

  function updateDocumentation(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const generation = ++uploadGeneration.current;
    setIsUploading(false);
    const type = file.type || (file.name.toLocaleLowerCase().endsWith(".pdf") ? "application/pdf" : "");
    if (!type.startsWith("image/") && type !== "application/pdf") {
      setFormError("Pilih file gambar atau PDF untuk dokumentasi.");
      return;
    }
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (generation !== uploadGeneration.current) return;
      setIsUploading(false);
      const dataUrl = reader.result;
      if (typeof dataUrl === "string") {
        setForm((current) => ({ ...current, documentation: { name: file.name, type, dataUrl } }));
        setFormError(null);
      } else {
        setFormError("Dokumentasi tidak dapat dibaca.");
      }
    };
    reader.onerror = () => {
      if (generation === uploadGeneration.current) {
        setIsUploading(false);
        setFormError("Dokumentasi tidak dapat dibaca.");
      }
    };
    reader.readAsDataURL(file);
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isUploading) {
      setFormError("Tunggu hingga dokumentasi selesai diproses sebelum menyimpan.");
      return;
    }
    const savedForm = {
      ...cloneForm(form),
      personnel: form.personnel.filter((person) => person.trim() !== ""),
    };
    if (formMode === "edit" && editingId !== null) {
      if (!items.some((item) => item.id === editingId)) {
        setFormError("Record yang akan diedit sudah tidak tersedia.");
        return;
      }
      if (persistItems(items.map((item) => item.id === editingId ? { ...savedForm, id: item.id } : item))) closeForm();
      return;
    }
    if (persistItems([...items, { ...savedForm, id: createUniqueId(items) }])) closeForm();
  }

  function deleteItem(id: string) {
    if (!window.confirm("Hapus catatan Logbook A2B ini? Tindakan ini tidak dapat dibatalkan.")) return;
    if (persistItems(items.filter((item) => item.id !== id))) {
      setSelectedIds((current) => current.filter((selectedId) => selectedId !== id));
      if (detailId === id) closeDetail();
    }
  }

  function deleteSelectedItems() {
    if (selectedIds.length === 0 || !window.confirm(`Hapus ${selectedIds.length} catatan terpilih? Tindakan ini tidak dapat dibatalkan.`)) return;
    const selected = new Set(selectedIds);
    if (persistItems(items.filter((item) => !selected.has(item.id)))) {
      setSelectedIds([]);
      setIsSelectMode(false);
    }
  }

  function toggleSelected(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id]);
  }

  function openDetail(id: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("detail", id);
    window.history.pushState(null, "", url);
    setDetailId(id);
  }

  function closeDetail() {
    removeDetailQuery();
    setDetailId(null);
  }

  function closeForm() {
    uploadGeneration.current += 1;
    setIsUploading(false);
    setFormMode(null);
    setEditingId(null);
    setFormError(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      {selectedItem && <A2BDetail item={selectedItem} storageError={storageError} onBack={closeDetail} />}
      <div hidden={Boolean(selectedItem)} className={`min-h-[calc(100vh-5rem)] flex-col ${selectedItem ? "hidden" : "flex"}`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span><span className="font-medium text-slate-700">Logbook A2B</span>
          </div>
          <div className="flex items-center gap-2">
            {isSelectMode ? (
              <>
                <span className="text-sm text-slate-700">{selectedIds.length} dipilih</span>
                <button type="button" onClick={deleteSelectedItems} disabled={selectedIds.length === 0 || !isLoaded} className={deleteSelectedButton}>Delete</button>
                <button type="button" onClick={() => { setIsSelectMode(false); setSelectedIds([]); }} className={cancelButton}>Batal</button>
              </>
            ) : (
              <>
                <button type="button" aria-label="Filter" title="Filter" onClick={() => { setFilterDraft({ ...filters }); setIsFilterOpen(true); }} className={iconButton}><FilterIcon /></button>
                <button type="button" aria-label="Select" title="Select" onClick={() => { setIsSelectMode(true); setSelectedIds([]); }} className={iconButton}><CheckSquareIcon /></button>
                <button type="button" onClick={openAddForm} disabled={!isLoaded} className={addButton}>+ Add</button>
              </>
            )}
          </div>
        </header>
        {storageError && <StorageMessage message={storageError} />}
        <main className="min-h-0 flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 lg:p-8">
          {!isLoaded ? (
            <EmptyState>Memuat Logbook A2B...</EmptyState>
          ) : visibleItems.length === 0 ? (
            <EmptyState>{items.length === 0 ? "Belum ada data Logbook A2B." : "Tidak ada record yang cocok dengan filter."}</EmptyState>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => (
                <article key={item.id} className={`flex min-h-72 flex-col rounded-md border border-slate-300 bg-white p-4 shadow-sm ${selectedIds.includes(item.id) ? "bg-red-50" : ""}`}>
                  <div className="flex items-start gap-3">
                    {isSelectMode && <input type="checkbox" aria-label={`Pilih record ${formatDate(item.date)}`} checked={selectedIds.includes(item.id)} onChange={() => toggleSelected(item.id)} className="mt-1 h-4 w-4 accent-red-600" />}
                    <button type="button" onClick={() => openDetail(item.id)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                      {item.documentation?.type.startsWith("image/") ? (
                        <Image src={item.documentation.dataUrl} alt="" width={32} height={32} unoptimized className="h-8 w-8 rounded object-cover" />
                      ) : <DocumentIcon />}
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-800">{item.recordId || "Logbook A2B"}</span>
                        <span className="block truncate text-xs text-slate-600">{item.day || "Hari belum diisi"}</span>
                      </span>
                    </button>
                  </div>
                  <button type="button" onClick={() => openDetail(item.id)} className="mt-auto min-h-36 w-full pt-6 text-left">
                    <span className="block text-sm text-slate-600">{formatDate(item.date)}{item.time ? ` · ${item.time}` : ""}</span>
                    <span className="mt-3 block line-clamp-3 text-base text-slate-800">{item.activity || "—"}</span>
                    <span className="mt-2 block line-clamp-2 text-xs text-slate-600">{item.personnel.filter(Boolean).join(", ") || "—"}</span>
                  </button>
                  <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                    <button type="button" onClick={() => openEditForm(item)} aria-label="Edit" title="Edit" className={cardIcon}><EditIcon /></button>
                    <button type="button" onClick={() => deleteItem(item.id)} aria-label="Hapus" title="Hapus" className={cardIcon}><TrashIcon /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>

      {isFilterOpen && (
        <FilterDrawer
          filters={filterDraft}
          onChange={(field, value) => setFilterDraft((current) => ({ ...current, [field]: value }))}
          onApply={(event) => { event.preventDefault(); setFilters({ ...filterDraft }); setIsFilterOpen(false); }}
          onClear={() => { setFilterDraft({ ...emptyFilters }); setFilters({ ...emptyFilters }); setIsFilterOpen(false); }}
          onCancel={() => setIsFilterOpen(false)}
        />
      )}
      {formMode && (
        <LogbookDrawer
          form={form}
          formError={formError}
          isUploading={isUploading}
          storageError={storageError}
          onChange={updateField}
          onPersonnelChange={updatePersonnel}
          onAddPersonnel={addPersonnel}
          onDocumentationChange={updateDocumentation}
          onCancel={closeForm}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function A2BDetail({ item, storageError, onBack }: { item: LogbookItem; storageError: string | null; onBack: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40">
      <aside className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl">
        <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <button type="button" aria-label="Kembali ke daftar" title="Kembali ke daftar" onClick={onBack} className={cardIcon}><BackIcon /></button>
          <h1 className="text-sm font-semibold text-slate-800 sm:text-base">Detail Logbook A2B</h1>
        </header>
        <main className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-8">
          {storageError && <StorageMessage message={storageError} />}
          <DetailValue label="HARI" value={item.day} />
          <DetailValue label="TANGGAL" value={formatDate(item.date)} />
          <DetailValue label="KEGIATAN" value={item.activity} />
          <DetailValue label="WAKTU" value={item.time} />
          <DetailValue label="NAMA PERSONIL" value={item.personnel.filter(Boolean).join(", ")} />
          <DetailDocumentation documentation={item.documentation} />
          <DetailValue label="ID" value={item.recordId} />
        </main>
      </aside>
    </div>
  );
}

function LogbookDrawer({
  form,
  formError,
  isUploading,
  storageError,
  onChange,
  onPersonnelChange,
  onAddPersonnel,
  onDocumentationChange,
  onCancel,
  onSubmit,
}: {
  form: LogbookForm;
  formError: string | null;
  isUploading: boolean;
  storageError: string | null;
  onChange: <K extends keyof LogbookForm>(field: K, value: LogbookForm[K]) => void;
  onPersonnelChange: (index: number, value: string) => void;
  onAddPersonnel: () => void;
  onDocumentationChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <header className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup" onClick={onCancel} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B LOGBOOK HARIAN AAB Form</h1>
          <button type="button" onClick={onCancel} className={cancelButton}>Cancel</button>
          <button type="submit" form="logbook-a2b-form" disabled={isUploading} className={saveButton}>Save</button>
        </header>
        <form id="logbook-a2b-form" onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
            {storageError && <StorageMessage message={storageError} />}
            <SelectField label="HARI" value={form.day} options={dayOptions} placeholder="Pilih Hari" onChange={(value) => onChange("day", value)} />
            <label className={fieldLabel}>TANGGAL<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Kegiatan<input type="text" value={form.activity} onChange={(event) => onChange("activity", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Waktu<input type="time" step="1" value={form.time} onChange={(event) => onChange("time", event.target.value)} className={inputStyle} /></label>
            <div>
              <p className={fieldLabel}>Nama Personil</p>
              <div className="mt-1 space-y-2">
                {form.personnel.map((person, index) => (
                  <span key={index} className="flex items-center rounded-md border border-slate-300 px-3 py-2">
                    <input type="text" aria-label={`Nama Personil ${index + 1}`} value={person} onChange={(event) => onPersonnelChange(index, event.target.value)} className="min-w-0 flex-1 text-sm text-slate-800 outline-none" />
                    {index === form.personnel.length - 1 && <button type="button" aria-label="Tambah personil" onClick={onAddPersonnel} className="ml-2 text-xl leading-none text-slate-500">+</button>}
                  </span>
                ))}
              </div>
            </div>
            <DocumentationInput documentation={form.documentation} accept="image/*,application/pdf" label="Dokumentasi" onChange={onDocumentationChange} />
            <label className={fieldLabel}>ID<input type="text" value={form.recordId} onChange={(event) => onChange("recordId", event.target.value)} className={inputStyle} /></label>
            {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          </div>
        </form>
      </aside>
    </div>
  );
}

function FilterDrawer({
  filters,
  onChange,
  onApply,
  onClear,
  onCancel,
}: {
  filters: LogbookFilters;
  onChange: <K extends keyof LogbookFilters>(field: K, value: LogbookFilters[K]) => void;
  onApply: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-800">Filter Logbook A2B</h2>
          <button type="button" aria-label="Tutup filter" onClick={onCancel} className={cardIcon}><BackIcon /></button>
        </header>
        <form onSubmit={onApply} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            <SelectField label="Hari" value={filters.day} options={dayOptions} placeholder="Semua hari" onChange={(value) => onChange("day", value)} />
            <label className={fieldLabel}>Bulan<input type="number" min="1" max="12" value={filters.month} onChange={(event) => onChange("month", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Tahun<input type="number" min="1" value={filters.year} onChange={(event) => onChange("year", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Nama Personil<input type="search" value={filters.personnel} onChange={(event) => onChange("personnel", event.target.value)} className={inputStyle} /></label>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4">
            <button type="button" onClick={onClear} className={cancelButton}>Clear / Reset</button>
            <button type="submit" className={saveButton}>Apply</button>
          </div>
        </form>
      </aside>
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className={inputStyle}>
        <option value="">{placeholder}</option>
        {value && !options.includes(value) && <option value={value}>{value}</option>}
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function DocumentationInput({ documentation, accept, label, onChange }: { documentation: Documentation | null; accept: string; label: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <label className="relative mt-1 flex min-h-14 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-4 text-sm text-slate-500 hover:bg-slate-50">
        {documentation?.type.startsWith("image/") ? (
          <Image src={documentation.dataUrl} alt={documentation.name} width={160} height={120} unoptimized className="max-h-24 max-w-full rounded object-contain" />
        ) : <DocumentIcon />}
        <span>{documentation?.name ?? "Pilih file atau foto"}</span>
        <input type="file" accept={accept} onChange={onChange} aria-label={label} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
    </div>
  );
}

function DetailDocumentation({ documentation }: { documentation: Documentation | null }) {
  if (!documentation) return <DetailValue label="DOKUMENTASI" value="" />;
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">DOKUMENTASI</p>
      {documentation.type.startsWith("image/") ? (
        <Image src={documentation.dataUrl} alt={documentation.name} width={640} height={480} unoptimized className="mt-2 max-h-64 max-w-full rounded object-contain" />
      ) : (
        <a href={documentation.dataUrl} download={documentation.name} className="mt-1 inline-block break-all text-sm text-red-600 underline">{documentation.name}</a>
      )}
    </div>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-1 break-words text-sm text-slate-800">{value || "—"}</p></div>;
}

function formatDate(value: string) {
  if (!value) return "Tanggal belum diisi";
  const [year, month, day] = value.split("-");
  const number = Number(month);
  if (!year || !day || number < 1 || number > 12) return value;
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  return `${Number(day)} ${months[number - 1]} ${year}`;
}

function createUniqueId(items: LogbookItem[]) {
  let id = window.crypto.randomUUID();
  while (items.some((item) => item.id === id)) id = window.crypto.randomUUID();
  return id;
}

function removeDetailQuery() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("detail")) return;
  url.searchParams.delete("detail");
  window.history.replaceState(null, "", url);
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-48 items-center justify-center rounded-lg border border-slate-200 bg-white px-6 text-center text-sm text-slate-500">{children}</div>;
}

function StorageMessage({ message }: { message: string }) {
  return <p role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{message}</p>;
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const deleteSelectedButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const cardIcon = "inline-flex items-center justify-center rounded p-1 text-slate-600 hover:bg-slate-100";

function Icon({ children }: { children: React.ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function DocumentIcon() { return <span className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400"><Icon><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v5h5M9 13h6M9 16h6" /></Icon></span>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function BackIcon() { return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
