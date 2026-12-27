"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type DamageLevel = "" | "RINGAN" | "SEDANG" | "BERAT";
type DamageValues = Record<string, string[]>;
type LevelValues = Record<string, DamageLevel>;

type InspectionRecord = {
  recordId: string;
  id: string;
  sheetNumber: number;
  date: string;
  examiner: string;
  damageTypes: DamageValues;
  damageLevels: LevelValues;
};

type InspectionForm = Omit<InspectionRecord, "recordId">;
type InspectionFilters = { examiner: string; level: Exclude<DamageLevel, ""> | ""; damageType: string };

const STORAGE_KEY = "oss-tanjung-api:kondisi-konstruksi-perkerasan:v1";
const sections = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "APN", "B1", "B2"];
const examinerOptions = [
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
const damageTypeOptions = [
  "11. Retak Memanjang dan Melintang",
  "12. Retak Seperti Kulit Buaya (alligator/fatigue crack)",
  "13. Retak Setempat (block cracking)",
  "14. Retak Melengkung (slippage crack)",
  "15. Retak Cermin (reflection crack)",
  "21. Lepas / Terurai (raveling)",
  "22. Lubang (potholes)",
  "23. Mengelupas (asphalt stripping)",
  "24. Erosi Akibat Jet Blast (jetblast erosion)",
  "25. Kerusakan Pada Tepi Patching yang Tidak Sempurna",
];
const levels: Exclude<DamageLevel, "">[] = ["RINGAN", "SEDANG", "BERAT"];
const emptyFilters: InspectionFilters = { examiner: "", level: "", damageType: "" };

export default function KondisiKonstruksiPerkerasanPage() {
  const [items, setItems] = useState<InspectionRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<InspectionFilters>(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit">("add");
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [form, setForm] = useState<InspectionForm>(createEmptyForm);
  const [customExaminer, setCustomExaminer] = useState("");
  const [detailRecordId, setDetailRecordId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed) || !parsed.every(isInspectionRecord)) {
            throw new Error("Data Kondisi Konstruksi Perkerasan memiliki format yang tidak valid; data tersimpan tidak diubah.");
          }
          setItems(parsed);
        }
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Data Kondisi Konstruksi Perkerasan tidak dapat dimuat.");
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const availableExaminers = useMemo(() => Array.from(new Set([
    ...examinerOptions,
    ...items.map((item) => item.examiner).filter(Boolean),
  ])), [items]);
  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return items.filter((item) => {
      if (normalizedQuery && ![
        item.id, String(item.sheetNumber), item.date, item.examiner,
        ...Object.values(item.damageTypes).flat(),
      ].join(" ").toLocaleLowerCase().includes(normalizedQuery)) return false;
      if (filters.examiner && item.examiner !== filters.examiner) return false;
      if (filters.level && !Object.values(item.damageLevels).includes(filters.level)) return false;
      if (filters.damageType && !Object.values(item.damageTypes).some((types) => types.includes(filters.damageType))) return false;
      return true;
    });
  }, [filters, items, query]);
  const selectedItem = items.find((item) => item.recordId === detailRecordId) ?? null;

  function persistItems(nextItems: InspectionRecord[]) {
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
    setEditingRecordId(null);
    setForm(createEmptyForm());
    setCustomExaminer("");
    setFormError(null);
    setFormOpen(true);
    setDetailRecordId(null);
  }

  function openEditForm(item: InspectionRecord) {
    setFormMode("edit");
    setEditingRecordId(item.recordId);
    setForm({
      id: item.id,
      sheetNumber: item.sheetNumber,
      date: item.date,
      examiner: item.examiner,
      damageTypes: cloneDamageTypes(item.damageTypes),
      damageLevels: { ...item.damageLevels },
    });
    setCustomExaminer("");
    setFormError(null);
    setFormOpen(true);
    setDetailRecordId(null);
  }

  function updateField<K extends keyof InspectionForm>(field: K, value: InspectionForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function changeSheetNumber(amount: number) {
    setForm((current) => ({ ...current, sheetNumber: Math.max(0, current.sheetNumber + amount) }));
  }

  function updateDamageLevel(section: string, value: DamageLevel) {
    setForm((current) => ({ ...current, damageLevels: { ...current.damageLevels, [section]: value } }));
  }

  function toggleDamageType(section: string, damageType: string) {
    setForm((current) => {
      const currentTypes = current.damageTypes[section] ?? [];
      const nextTypes = currentTypes.includes(damageType)
        ? currentTypes.filter((type) => type !== damageType)
        : [...currentTypes, damageType];
      return { ...current, damageTypes: { ...current.damageTypes, [section]: nextTypes } };
    });
  }

  function addExaminer() {
    const name = customExaminer.trim();
    if (!name) return;
    setForm((current) => ({ ...current, examiner: name }));
    setCustomExaminer("");
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = form.id.trim();
    if (!id) {
      setFormError("ID wajib diisi.");
      return;
    }
    if (form.date && !isValidDate(form.date)) {
      setFormError("Tanggal tidak valid.");
      return;
    }
    const record: InspectionRecord = {
      recordId: editingRecordId ?? window.crypto.randomUUID(),
      ...form,
      id,
      damageTypes: cloneDamageTypes(form.damageTypes),
      damageLevels: { ...form.damageLevels },
    };
    const nextItems = editingRecordId
      ? items.map((item) => item.recordId === editingRecordId ? record : item)
      : [record, ...items];
    if (!persistItems(nextItems)) {
      setFormError("Catatan tidak tersimpan. Periksa pesan penyimpanan dan coba lagi.");
      return;
    }
    closeForm();
  }

  function deleteItem(recordId: string) {
    if (!window.confirm("Hapus catatan Kondisi Konstruksi Perkerasan ini?")) return;
    if (persistItems(items.filter((item) => item.recordId !== recordId))) {
      if (detailRecordId === recordId) setDetailRecordId(null);
    }
  }

  function closeForm() {
    setFormOpen(false);
    setEditingRecordId(null);
    setFormError(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500"><Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span><span className="font-medium text-slate-700">Kondisi Konstruksi Perkerasan</span></div>
          <div className="flex items-center gap-2"><button type="button" disabled={!isLoaded} onClick={openAddForm} className={addButton}>+ Add</button><button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)} className={iconButton}>Filter</button></div>
        </header>
        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8"><label className="relative block max-w-md"><SearchIcon /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Kondisi Konstruksi Perkerasan" className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" /></label></div>
        {filterOpen && <div className="grid gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:grid-cols-2 lg:grid-cols-3 sm:px-6 lg:px-8">
          <label className={fieldLabel}>Personil Pemeriksa<select value={filters.examiner} onChange={(event) => setFilters((current) => ({ ...current, examiner: event.target.value }))} className={inputStyle}><option value="">Semua personil</option>{availableExaminers.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label className={fieldLabel}>Tingkat Kerusakan<select value={filters.level} onChange={(event) => setFilters((current) => ({ ...current, level: event.target.value as InspectionFilters["level"] }))} className={inputStyle}><option value="">Semua tingkat</option>{levels.map((level) => <option key={level}>{level}</option>)}</select></label>
          <label className={fieldLabel}>Jenis Kerusakan<select value={filters.damageType} onChange={(event) => setFilters((current) => ({ ...current, damageType: event.target.value }))} className={inputStyle}><option value="">Semua jenis</option>{damageTypeOptions.map((type) => <option key={type}>{type}</option>)}</select></label>
        </div>}
        {(storageError || !isLoaded) && <p role="status" className={statusMessage}>{storageError ?? "Memuat catatan tersimpan..."}</p>}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {isLoaded && visibleItems.length === 0 ? <div className="flex min-h-48 items-center justify-center rounded-md border border-slate-200 bg-white text-sm text-slate-500">{items.length === 0 ? "Belum ada catatan pemeriksaan." : "Tidak ada catatan yang cocok."}</div> : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{visibleItems.map((item) => <article key={item.recordId} className="flex min-h-48 flex-col rounded-md border border-slate-300 bg-white p-4">
              <button type="button" onClick={() => setDetailRecordId(item.recordId)} className="flex flex-1 flex-col text-left"><span className="text-base text-slate-800">ID: {item.id}</span><span className="mt-1 text-xs text-slate-500">NO. LEMBAR {item.sheetNumber}</span><span className="mt-auto pt-6 text-sm text-slate-700">{formatDate(item.date)}</span><span className="mt-1 text-xs text-slate-500">{item.examiner || "Personil belum dipilih"}</span></button>
              <div className="mt-5 flex justify-end gap-3 text-xs font-medium text-red-500"><button type="button" onClick={() => openEditForm(item)}>EDIT</button><button type="button" aria-label="Hapus catatan" onClick={() => deleteItem(item.recordId)} className="text-slate-600"><TrashIcon /></button></div>
            </article>)}</div>
          )}
        </div>
      </div>
      {selectedItem && <InspectionDetail item={selectedItem} onClose={() => setDetailRecordId(null)} onEdit={() => openEditForm(selectedItem)} onDelete={() => deleteItem(selectedItem.recordId)} />}
      {formOpen && <ConstructionDrawer mode={formMode} form={form} error={formError} customExaminer={customExaminer} examiners={availableExaminers} onBack={closeForm} onNext={saveItem} onIdChange={(id) => updateField("id", id)} onSheetNumberChange={changeSheetNumber} onDateChange={(date) => updateField("date", date)} onExaminerChange={(examiner) => updateField("examiner", examiner)} onCustomExaminerChange={setCustomExaminer} onAddExaminer={addExaminer} onDamageTypeToggle={toggleDamageType} onDamageLevelChange={updateDamageLevel} />}
    </section>
  );
}

function ConstructionDrawer({ mode, form, error, customExaminer, examiners, onBack, onNext, onIdChange, onSheetNumberChange, onDateChange, onExaminerChange, onCustomExaminerChange, onAddExaminer, onDamageTypeToggle, onDamageLevelChange }: {
  mode: "add" | "edit";
  form: InspectionForm;
  error: string | null;
  customExaminer: string;
  examiners: string[];
  onBack: () => void;
  onNext: (event: FormEvent<HTMLFormElement>) => void;
  onIdChange: (value: string) => void;
  onSheetNumberChange: (amount: number) => void;
  onDateChange: (value: string) => void;
  onExaminerChange: (value: string) => void;
  onCustomExaminerChange: (value: string) => void;
  onAddExaminer: () => void;
  onDamageTypeToggle: (section: string, damageType: string) => void;
  onDamageLevelChange: (section: string, value: DamageLevel) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3"><button type="button" aria-label="Kembali" onClick={onBack} className={iconButton}><BackIcon /></button><h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B FORM KONDISI KONSTRUKSI PERKERA Form</h1><button type="button" onClick={onBack} className={cancelButton}>Cancel</button><button type="submit" form="construction-form" className={nextButton}>Next <span aria-hidden="true">›</span></button></div>
        <form id="construction-form" onSubmit={onNext} className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-10"><div className="space-y-6">
          {error && <p role="alert" className={errorMessage}>{error}</p>}
          <label className={fieldLabel}>ID*<input required type="text" value={form.id} onChange={(event) => onIdChange(event.target.value)} className={inputStyle} /></label>
          <div><p className={fieldLabel}>NO. LEMBAR</p><div className="mt-1 flex items-center rounded-md border border-slate-300"><input type="number" value={form.sheetNumber} readOnly className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 outline-none" /><button type="button" aria-label="Kurangi nomor lembar" onClick={() => onSheetNumberChange(-1)} className={stepperButton}>−</button><button type="button" aria-label="Tambah nomor lembar" onClick={() => onSheetNumberChange(1)} className={stepperButton}>+</button></div></div>
          <label className={fieldLabel}>TANGGAL<input type="date" value={form.date} onChange={(event) => onDateChange(event.target.value)} className={inputStyle} /></label>
          <h2 className="text-sm font-medium text-slate-800">AREA PENGAMATAN: RUNWAY 12-30, TAXIWAY dan APRON</h2>
          <div className="space-y-2"><label className={fieldLabel}>PERSONIL PEMERIKSA<select value={form.examiner} onChange={(event) => onExaminerChange(event.target.value)} className={inputStyle}><option value="">Pilih personil</option>{examiners.map((name) => <option key={name}>{name}</option>)}</select></label><div className="flex gap-2"><input value={customExaminer} onChange={(event) => onCustomExaminerChange(event.target.value)} placeholder="Tambahkan personil" className={inputStyle} /><button type="button" onClick={onAddExaminer} disabled={!customExaminer.trim()} className={addSmallButton}>Tambah</button></div></div>
          {sections.map((section) => <DamageSection key={section} section={section} selectedTypes={form.damageTypes[section] ?? []} level={form.damageLevels[section] ?? ""} onTypeToggle={onDamageTypeToggle} onLevelChange={onDamageLevelChange} />)}
          <span className="sr-only">{mode === "edit" ? "Edit mode" : "Add mode"}</span>
        </div></form>
      </aside>
    </div>
  );
}

function DamageSection({ section, selectedTypes, level, onTypeToggle, onLevelChange }: {
  section: string;
  selectedTypes: string[];
  level: DamageLevel;
  onTypeToggle: (section: string, damageType: string) => void;
  onLevelChange: (section: string, value: DamageLevel) => void;
}) {
  const [choicesOpen, setChoicesOpen] = useState(false);
  return (
    <section className="space-y-3">
      <h2 className="text-base font-medium text-slate-800">{section}</h2>
      <div><p className={fieldTitle}>JENIS KERUSAKAN</p><button type="button" aria-expanded={choicesOpen} onClick={() => setChoicesOpen((value) => !value)} aria-label={`Pilih jenis kerusakan ${section}`} className={damageTypeButton}><span className="flex flex-wrap gap-1">{selectedTypes.length ? selectedTypes.map((type) => <span key={type} className="rounded-full border border-slate-300 px-2 py-1 text-xs text-slate-700">{type}</span>) : <span className="text-slate-400" />}</span><PlusIcon /></button>
        {choicesOpen && <div className="mt-2 max-h-56 space-y-2 overflow-y-auto rounded-md border border-slate-200 bg-white p-3">{damageTypeOptions.map((type) => <label key={type} className="flex items-start gap-2 text-xs text-slate-700"><input type="checkbox" checked={selectedTypes.includes(type)} onChange={() => onTypeToggle(section, type)} /><span>{type}</span></label>)}<p className="text-xs text-slate-500">Daftar pada screenshot menampilkan 8 pilihan tambahan tanpa label yang terbaca; pilihan tersebut belum ditambahkan.</p></div>}
      </div>
      <div><p className={fieldTitle}>TINGKAT KERUSAKAN</p><div className="mt-1 grid grid-cols-3 gap-2">{levels.map((option) => <button key={option} type="button" aria-pressed={level === option} onClick={() => onLevelChange(section, level === option ? "" : option)} className={segmentedButton(level === option)}>{option}</button>)}</div></div>
    </section>
  );
}

function InspectionDetail({ item, onClose, onEdit, onDelete }: { item: InspectionRecord; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  return <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/45 p-0 sm:p-6"><section className="mx-auto min-h-full max-w-5xl bg-white shadow-2xl">
    <header className="sticky top-0 flex justify-end gap-2 border-b border-slate-200 bg-white p-3"><button type="button" aria-label="Kembali ke daftar" onClick={onClose} className={iconButton}><BackIcon /></button><button type="button" aria-label="Hapus catatan" onClick={onDelete} className={iconButton}><TrashIcon /></button><button type="button" onClick={onEdit} className={saveButton}>Edit</button></header>
    <div className="space-y-6 p-5 sm:p-8"><DetailValue label="ID" value={item.id} /><DetailValue label="NO. LEMBAR" value={String(item.sheetNumber)} /><DetailValue label="TANGGAL" value={formatDate(item.date)} /><DetailValue label="PERSONIL PEMERIKSA" value={item.examiner} /><h2 className="text-sm font-medium text-slate-800">AREA PENGAMATAN: RUNWAY 12-30, TAXIWAY dan APRON</h2>{sections.map((section) => <section key={section} className="space-y-2 border-t border-slate-200 pt-4"><h3 className="font-medium text-slate-800">{section}</h3><DetailValue label="JENIS KERUSAKAN" value={(item.damageTypes[section] ?? []).join("; ")} /><DetailValue label="TINGKAT KERUSAKAN" value={item.damageLevels[section] ?? ""} /></section>)}</div>
  </section></div>;
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><p className={fieldLabel}>{label}</p><p className="mt-1 break-words text-sm text-slate-800">{value || "—"}</p></div>;
}

function createEmptyForm(): InspectionForm {
  return {
    id: "",
    sheetNumber: 0,
    date: "",
    examiner: "",
    damageTypes: Object.fromEntries(sections.map((section) => [section, []])),
    damageLevels: Object.fromEntries(sections.map((section) => [section, ""])) as LevelValues,
  };
}

function cloneDamageTypes(value: DamageValues): DamageValues {
  return Object.fromEntries(sections.map((section) => [section, [...(value[section] ?? [])]]));
}

function isInspectionRecord(value: unknown): value is InspectionRecord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  if (typeof item.recordId !== "string" || typeof item.id !== "string" ||
    typeof item.sheetNumber !== "number" || !Number.isInteger(item.sheetNumber) ||
    typeof item.date !== "string" || typeof item.examiner !== "string" ||
    typeof item.damageTypes !== "object" || item.damageTypes === null ||
    typeof item.damageLevels !== "object" || item.damageLevels === null) return false;
  const damageTypes = item.damageTypes as Record<string, unknown>;
  const damageLevels = item.damageLevels as Record<string, unknown>;
  return sections.every((section) =>
    Array.isArray(damageTypes[section]) &&
    (damageTypes[section] as unknown[]).every((type) => typeof type === "string") &&
    (damageLevels[section] === "" || levels.includes(damageLevels[section] as Exclude<DamageLevel, "">)),
  );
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

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const fieldTitle = "text-[10px] font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const addSmallButton = "mt-1 shrink-0 rounded-md bg-red-500 px-3 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded p-1.5 text-slate-600 hover:bg-slate-100";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const nextButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const stepperButton = "px-2 text-xl leading-none text-slate-600 hover:text-slate-900";
const damageTypeButton = "mt-1 flex min-h-12 w-full items-center justify-between gap-2 rounded-md border border-slate-300 px-3 py-2 text-slate-400";
const statusMessage = "border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900";
const errorMessage = "rounded-md bg-red-50 p-3 text-sm text-red-700";
const segmentedButton = (active: boolean) => `rounded-sm border px-3 py-2 text-xs ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function BackIcon() { return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function PlusIcon() { return <Icon><path d="M12 5v14M5 12h14" strokeLinecap="round" /></Icon>; }
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
