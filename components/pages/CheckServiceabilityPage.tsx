"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type ServiceabilityRecord = {
  id: string;
  formId: string;
  timestamp: string;
  email: string;
  day: string;
  date: string;
  officer1: string;
  officer2: string;
  officer3: string;
  temperature: number;
  visibility: number;
  windSpeed: string;
  pavement: string;
};

type ServiceabilityForm = Omit<ServiceabilityRecord, "id">;
type ServiceabilityFilters = {
  day: string;
  month: string;
  year: string;
  officer1: string;
  officer2: string;
  pavement: string;
};

const STORAGE_KEY = "oss-tanjung-api:check-serviceability:v1";
const weekdays = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const months = [
  ["01", "Januari"], ["02", "Februari"], ["03", "Maret"], ["04", "April"],
  ["05", "Mei"], ["06", "Juni"], ["07", "Juli"], ["08", "Agustus"],
  ["09", "September"], ["10", "Oktober"], ["11", "November"], ["12", "Desember"],
];
const emptyFilters: ServiceabilityFilters = {
  day: "", month: "", year: "", officer1: "", officer2: "", pavement: "",
};

export default function CheckServiceabilityPage() {
  const [items, setItems] = useState<ServiceabilityRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<ServiceabilityFilters>(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formPage, setFormPage] = useState<1 | 2>(1);
  const [form, setForm] = useState<ServiceabilityForm>({
    formId: "",
    timestamp: "",
    email: "",
    day: "",
    date: "",
    officer1: "",
    officer2: "",
    officer3: "",
    temperature: 0,
    visibility: 0,
    windSpeed: "",
    pavement: "",
  });
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailExpanded, setDetailExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed) || !parsed.every(isServiceabilityRecord)) {
            throw new Error("Data Check Serviceability tersimpan memiliki format yang tidak valid; data tidak diubah.");
          }
          setItems(parsed);
        }
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Data Check Serviceability tidak dapat dimuat.");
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
        item.formId, item.email, item.day, item.date, item.officer1, item.officer2,
        item.officer3, item.pavement,
      ].join(" ").toLocaleLowerCase().includes(normalizedQuery)) return false;
      if (filters.day && item.day !== filters.day) return false;
      if (filters.month && item.date.slice(5, 7) !== filters.month) return false;
      if (filters.year && item.date.slice(0, 4) !== filters.year) return false;
      if (filters.officer1 && !includesText(item.officer1, filters.officer1)) return false;
      if (filters.officer2 && !includesText(item.officer2, filters.officer2)) return false;
      if (filters.pavement && !includesText(item.pavement, filters.pavement)) return false;
      return true;
    });
  }, [filters, items, query]);
  const selectedItem = items.find((item) => item.id === detailId) ?? null;

  function persistItems(nextItems: ServiceabilityRecord[]) {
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
    setFormMode("add");
    setEditingId(null);
    setForm(createEmptyForm());
    setFormPage(1);
    setFormError(null);
    setFormOpen(true);
    setDetailId(null);
  }

  function openEditForm(item: ServiceabilityRecord) {
    setFormMode("edit");
    setEditingId(item.id);
    setForm({
      formId: item.formId,
      timestamp: item.timestamp,
      email: item.email,
      day: item.day,
      date: item.date,
      officer1: item.officer1,
      officer2: item.officer2,
      officer3: item.officer3,
      temperature: item.temperature,
      visibility: item.visibility,
      windSpeed: item.windSpeed,
      pavement: item.pavement,
    });
    setFormPage(1);
    setFormError(null);
    setFormOpen(true);
    setDetailId(null);
  }

  function updateForm<K extends keyof ServiceabilityForm>(field: K, value: ServiceabilityForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formId = form.formId;
    if (!formId.trim()) {
      setFormError("id wajib diisi.");
      setFormPage(1);
      return;
    }
    if (form.date && !isValidDate(form.date)) {
      setFormError("Tanggal tidak valid.");
      setFormPage(1);
      return;
    }
    if (form.email && !isValidEmail(form.email)) {
      setFormError("Alamat email tidak valid.");
      setFormPage(1);
      return;
    }
    if (items.some((item) => item.formId === formId && item.id !== editingId)) {
      setFormError("id sudah digunakan. Gunakan id yang berbeda.");
      setFormPage(1);
      return;
    }

    const record: ServiceabilityRecord = {
      id: editingId ?? window.crypto.randomUUID(),
      ...form,
      formId,
      email: form.email.trim(),
      officer1: form.officer1.trim(),
      officer2: form.officer2.trim(),
      officer3: form.officer3.trim(),
      windSpeed: form.windSpeed.trim(),
      pavement: form.pavement.trim(),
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
    setFormPage(1);
  }

  function deleteItem(id: string) {
    if (!window.confirm("Hapus record Check Serviceability ini?")) return;
    if (persistItems(items.filter((item) => item.id !== id))) {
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

  function openDetail(id: string) {
    setDetailId(id);
    setDetailExpanded(false);
  }

  function navigateDetail(direction: -1 | 1) {
    if (!detailId) return;
    const index = visibleItems.findIndex((item) => item.id === detailId);
    const next = visibleItems[index + direction];
    if (next) setDetailId(next.id);
  }

  const detailIndex = visibleItems.findIndex((item) => item.id === detailId);

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Check Serviceability</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" disabled={!isLoaded} aria-label="Tambah serviceability" onClick={openAddForm} className={addButton}>+ Add</button>
            <button type="button" aria-expanded={filterOpen} aria-label="Filter" onClick={() => setFilterOpen((value) => !value)} className={iconButton}><FilterIcon /></button>
            <button type="button" disabled={!isLoaded} aria-pressed={selectMode} onClick={() => { setSelectMode((value) => !value); setSelectedIds([]); }} className={toolbarButton}>{selectMode ? "Cancel select" : "Select"}</button>
            {selectMode && <button type="button" disabled={selectedIds.length === 0} onClick={deleteSelected} className={iconButton} aria-label="Hapus record terpilih"><TrashIcon /></button>}
          </div>
        </header>

        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Check Serviceability" className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" />
          </label>
        </div>

        {filterOpen && (
          <div className="grid gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:grid-cols-2 lg:grid-cols-3 sm:px-6 lg:px-8">
            <label className={fieldLabel}>Hari<select value={filters.day} onChange={(event) => setFilters((current) => ({ ...current, day: event.target.value }))} className={inputStyle}><option value="">Semua hari</option>{weekdays.map((day) => <option key={day}>{day}</option>)}</select></label>
            <label className={fieldLabel}>Bulan<select value={filters.month} onChange={(event) => setFilters((current) => ({ ...current, month: event.target.value }))} className={inputStyle}><option value="">Semua bulan</option>{months.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <label className={fieldLabel}>Tahun<input inputMode="numeric" value={filters.year} onChange={(event) => setFilters((current) => ({ ...current, year: event.target.value.replace(/\D/g, "").slice(0, 4) }))} className={inputStyle} /></label>
            <label className={fieldLabel}>Nama Petugas 1<input value={filters.officer1} onChange={(event) => setFilters((current) => ({ ...current, officer1: event.target.value }))} className={inputStyle} /></label>
            <label className={fieldLabel}>Nama Petugas 2<input value={filters.officer2} onChange={(event) => setFilters((current) => ({ ...current, officer2: event.target.value }))} className={inputStyle} /></label>
            <label className={fieldLabel}>Jenis Perkerasan / PCN<input value={filters.pavement} onChange={(event) => setFilters((current) => ({ ...current, pavement: event.target.value }))} className={inputStyle} /></label>
          </div>
        )}

        {(storageError || !isLoaded) && <p role="status" className={statusMessage}>{storageError ?? "Memuat data tersimpan..."}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {isLoaded && visibleItems.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md bg-white text-sm text-slate-500">Tidak ada record Check Serviceability.</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleItems.map((item) => (
                <ServiceabilityCardView
                  key={item.id}
                  item={item}
                  selectMode={selectMode}
                  selected={selectedIds.includes(item.id)}
                  onSelect={(checked) => setSelectedIds((current) => checked ? [...current, item.id] : current.filter((id) => id !== item.id))}
                  onOpen={() => openDetail(item.id)}
                  onAdd={openAddForm}
                  onEdit={() => openEditForm(item)}
                  onDelete={() => deleteItem(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedItem && (
        <ServiceabilityDetail
          item={selectedItem}
          expanded={detailExpanded}
          canPrevious={detailIndex > 0}
          canNext={detailIndex >= 0 && detailIndex < visibleItems.length - 1}
          onClose={() => setDetailId(null)}
          onEdit={() => openEditForm(selectedItem)}
          onDelete={() => deleteItem(selectedItem.id)}
          onPrevious={() => navigateDetail(-1)}
          onNext={() => navigateDetail(1)}
          onToggleExpand={() => setDetailExpanded((value) => !value)}
        />
      )}
      {formOpen && (
        <ServiceabilityDrawer
          key={`${formMode}-${editingId ?? "new"}-${formPage}`}
          page={formPage}
          mode={formMode}
          form={form}
          error={formError}
          onChange={updateForm}
          onClose={() => { setFormOpen(false); setFormError(null); }}
          onNext={() => { setFormError(null); setFormPage(2); }}
          onBack={() => { setFormError(null); setFormPage(1); }}
          onSubmit={submitForm}
        />
      )}
    </section>
  );
}

function ServiceabilityCardView({ item, selectMode, selected, onSelect, onOpen, onAdd, onEdit, onDelete }: {
  item: ServiceabilityRecord;
  selectMode: boolean;
  selected: boolean;
  onSelect: (checked: boolean) => void;
  onOpen: () => void;
  onAdd: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="flex min-h-[324px] flex-col rounded-sm border border-slate-300 bg-white p-3">
      <div className="flex items-start gap-2">
        {selectMode && <input aria-label={`Pilih ${item.formId}`} type="checkbox" checked={selected} onChange={(event) => onSelect(event.target.checked)} />}
        <div className="min-w-0">
          {item.officer1 && <p className="text-xs font-semibold text-slate-800">{item.officer1}</p>}
          <p className="text-[11px] text-slate-500">{item.formId}</p>
        </div>
      </div>
      <button type="button" onClick={onOpen} className="mt-auto text-left">
        <p className="text-base text-slate-800">{formatDate(item.date) || item.formId}</p>
        <p className="mt-1 text-xs text-slate-500">{item.officer2 || item.email}</p>
      </button>
      <div className="mt-8 flex items-end justify-between gap-2">
        <div className="flex items-end gap-3 text-[10px] font-medium text-red-500">
          <button type="button" onClick={onAdd}>ADD</button>
          {item.email ? <a href={composeEmailUrl(item)} className="max-w-20 text-left leading-4">COMPOSE EMAIL (EMAIL)</a> : <span className="max-w-20 leading-4 text-slate-400" title="Email belum diisi">COMPOSE EMAIL (EMAIL)</span>}
        </div>
        <div className="flex gap-3 text-slate-600">
          <button type="button" aria-label={`Edit ${item.formId}`} onClick={onEdit}><EditIcon /></button>
          {selectMode && <button type="button" aria-label={`Hapus ${item.formId}`} onClick={onDelete}><TrashIcon /></button>}
        </div>
      </div>
    </article>
  );
}

function ServiceabilityDrawer({
  page, mode, form, error, onChange, onClose, onNext, onBack, onSubmit,
}: {
  page: 1 | 2;
  mode: "add" | "edit";
  form: ServiceabilityForm;
  error: string | null;
  onChange: <K extends keyof ServiceabilityForm>(field: K, value: ServiceabilityForm[K]) => void;
  onClose: () => void;
  onNext: () => void;
  onBack: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          <button type="button" aria-label="Tutup" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B Form Data Serviceability Inspection Form</h1>
          {page === 2 && <button type="button" onClick={onBack} className={cancelButton}>Back</button>}
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          {page === 1
            ? <button type="button" onClick={onNext} className={nextButton}>Next <span aria-hidden="true">›</span></button>
            : <button type="submit" form="serviceability-form" className={nextButton}>Save</button>}
        </div>
        <form id="serviceability-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          {error && <p role="alert" className={errorMessage}>{error}</p>}
          {page === 1 ? (
            <>
              <label className={fieldLabel}>id*<input required value={form.formId} onChange={(event) => onChange("formId", event.target.value)} className={inputStyle} /></label>
              <label className={fieldLabel}>Timestamp<input type="datetime-local" step="1" value={toDateTimeLocalInput(form.timestamp)} onChange={(event) => onChange("timestamp", fromDateTimeLocalInput(event.target.value))} className={inputStyle} /></label>
              <label className={fieldLabel}>Email<input type="email" value={form.email} onChange={(event) => onChange("email", event.target.value)} className={inputStyle} /></label>
              <label className={fieldLabel}>Hari<select value={form.day} onChange={(event) => onChange("day", event.target.value)} className={inputStyle}><option value="">Pilih hari</option>{weekdays.map((day) => <option key={day}>{day}</option>)}</select></label>
              <label className={fieldLabel}>Tanggal<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
              <label className={fieldLabel}>Nama Petugas 1<input value={form.officer1} onChange={(event) => onChange("officer1", event.target.value)} className={inputStyle} /></label>
              <label className={fieldLabel}>Nama Petugas 2<input value={form.officer2} onChange={(event) => onChange("officer2", event.target.value)} className={inputStyle} /></label>
              <label className={fieldLabel}>Nama Petugas 3<input value={form.officer3} onChange={(event) => onChange("officer3", event.target.value)} className={inputStyle} /></label>
            </>
          ) : (
            <>
              <StepperField label="Temperatur (dalam Celcius)" value={form.temperature} onChange={(value) => onChange("temperature", value)} />
              <StepperField label="Visibilitas (dalam KM)" value={form.visibility} onChange={(value) => onChange("visibility", value)} />
              <label className={fieldLabel}>Kecepatan Angin (dalam Knot)<input inputMode="decimal" value={form.windSpeed} onChange={(event) => onChange("windSpeed", event.target.value)} className={inputStyle} /></label>
              <label className={fieldLabel}>Jenis Perkerasan / PCN<input value={form.pavement} onChange={(event) => onChange("pavement", event.target.value)} className={inputStyle} /></label>
            </>
          )}
          <span className="sr-only">{mode === "edit" ? "Edit mode" : "Add mode"}</span>
        </form>
      </aside>
    </div>
  );
}

function StepperField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div>
      <label className={fieldLabel}>{label}<input type="number" step="any" value={value} onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))} className={inputStyle} /></label>
      <div className="mt-1 flex justify-end gap-2">
        <button type="button" aria-label={`Kurangi ${label}`} onClick={() => onChange(value - 1)} className={stepperButton}>−</button>
        <button type="button" aria-label={`Tambah ${label}`} onClick={() => onChange(value + 1)} className={stepperButton}>+</button>
      </div>
    </div>
  );
}

function ServiceabilityDetail({ item, expanded, canPrevious, canNext, onClose, onEdit, onDelete, onPrevious, onNext, onToggleExpand }: {
  item: ServiceabilityRecord;
  expanded: boolean;
  canPrevious: boolean;
  canNext: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleExpand: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/45 p-0 sm:p-6">
      <section className={`mx-auto flex min-h-full flex-col bg-white shadow-2xl ${expanded ? "max-w-none" : "max-w-5xl"}`}>
        <header className="sticky top-0 flex justify-end gap-2 border-b border-slate-200 bg-white p-3">
          <button type="button" aria-label="Kembali ke daftar" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <button type="button" aria-label="Hapus record" onClick={onDelete} className={iconButton}><TrashIcon /></button>
          <button type="button" onClick={onEdit} className={saveButton}>Edit</button>
          <button type="button" disabled={!canPrevious} aria-label="Record sebelumnya" onClick={onPrevious} className={iconButton}><ChevronLeftIcon /></button>
          <button type="button" disabled={!canNext} aria-label="Record berikutnya" onClick={onNext} className={iconButton}><ChevronRightIcon /></button>
          <button type="button" aria-label={expanded ? "Perkecil detail" : "Perbesar detail"} onClick={onToggleExpand} className={iconButton}><ExpandIcon /></button>
        </header>
        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
          <DetailValue label="Tanggal" value={formatDate(item.date)} />
          <DetailValue label="id" value={item.formId} />
          <DetailValue label="Timestamp" value={formatTimestamp(item.timestamp)} />
          <DetailValue label="Email" value={item.email} />
          <DetailValue label="Hari" value={item.day} />
          <DetailValue label="Nama Petugas 1" value={item.officer1} />
          <DetailValue label="Nama Petugas 2" value={item.officer2} />
          <DetailValue label="Nama Petugas 3" value={item.officer3} />
          <DetailValue label="Temperatur (dalam Celcius)" value={String(item.temperature)} />
          <DetailValue label="Visibilitas (dalam KM)" value={String(item.visibility)} />
          <DetailValue label="Kecepatan Angin (dalam Knot)" value={item.windSpeed} />
          <DetailValue label="Jenis Perkerasan / PCN" value={item.pavement} />
        </div>
      </section>
    </div>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><p className={fieldLabel}>{label}</p><p className="mt-1 break-words text-sm text-slate-800">{value || "—"}</p></div>;
}

function createEmptyForm(): ServiceabilityForm {
  return {
    formId: "",
    timestamp: new Date().toISOString(),
    email: "",
    day: "",
    date: getLocalDate(),
    officer1: "",
    officer2: "",
    officer3: "",
    temperature: 0,
    visibility: 0,
    windSpeed: "",
    pavement: "",
  };
}

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function isServiceabilityRecord(value: unknown): value is ServiceabilityRecord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.formId === "string" &&
    typeof item.timestamp === "string" && typeof item.email === "string" &&
    typeof item.day === "string" && typeof item.date === "string" &&
    typeof item.officer1 === "string" && typeof item.officer2 === "string" &&
    typeof item.officer3 === "string" && typeof item.temperature === "number" &&
    typeof item.visibility === "number" && typeof item.windSpeed === "string" &&
    typeof item.pavement === "string";
}

function includesText(value: string, query: string) {
  return value.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}

function composeEmailUrl(item: ServiceabilityRecord) {
  const subject = `Check Serviceability ${item.formId}`;
  const body = [
    `Tanggal: ${formatDate(item.date)}`,
    `Nama Petugas 1: ${item.officer1}`,
    `Nama Petugas 2: ${item.officer2}`,
    `Jenis Perkerasan / PCN: ${item.pavement}`,
  ].join("\n");
  return `mailto:${item.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function formatDate(value: string) {
  if (!isValidDate(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function formatTimestamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("id-ID");
}

function toDateTimeLocalInput(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 19);
}

function fromDateTimeLocalInput(value: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";
const toolbarButton = "rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const nextButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const stepperButton = "rounded border border-slate-300 px-3 py-1 text-xl leading-none text-slate-600 hover:bg-slate-50";
const statusMessage = "border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900";
const errorMessage = "rounded-md bg-red-50 p-3 text-sm text-red-700";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function ChevronLeftIcon() { return <Icon><path d="m15 18-6-6 6-6" /></Icon>; }
function ChevronRightIcon() { return <Icon><path d="m9 18 6-6-6-6" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /></Icon>; }
