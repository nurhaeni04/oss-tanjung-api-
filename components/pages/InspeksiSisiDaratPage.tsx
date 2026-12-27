"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { ReactNode } from "react";

const STORAGE_KEY = "oss-tanjung-api:inspeksi-sisi-darat:v1";

const dayOptions = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;
const weatherOptions = ["Cerah", "Mendung", "Hujan"] as const;
const conditionOptions = ["Baik", "Sedang", "Rusak"] as const;
const locationOptions = ["Gedung Administrasi, Operasional, dan Musholla", "Gedung Terminal"] as const;
const buildingOptions = [
  "Workshop Bangland A2B",
  "Gudang BMN",
  "Gedung Power House",
  "Gedung Administrasi",
  "Gedung Pos Polisi",
  "Gedung Pos Security",
  "Gedung PKP-PK",
  "Musholla",
  "Hall Keberangkatan",
  "Counter Check In",
  "R. Tunggu Keberangkatan",
  "Hall Kedatangan",
  "Musholla Lantai 1",
  "Musholla Lantai 2",
  "Ruang VIP",
  "Ruang Panel",
] as const;
const facilitySections = [
  "Dinding",
  "ACP",
  "Keramik",
  "Gypsum",
  "Kaca",
  "Pintu",
  "Kursi",
  "Toilet",
  "Konstruksi",
  "Atap Gedung",
] as const;

type Day = (typeof dayOptions)[number];
type Weather = (typeof weatherOptions)[number];
type Condition = "" | (typeof conditionOptions)[number];
type Location = (typeof locationOptions)[number];
type Building = (typeof buildingOptions)[number];
type Facility = (typeof facilitySections)[number];

type FacilityInspection = {
  condition: Condition;
  followUp: string;
  notes: string;
};

type FacilityInspections = Record<Facility, FacilityInspection>;

type InspectionForm = {
  day: Day | "";
  date: string;
  time: string;
  weather: Weather | "";
  location: Location | "";
  building: Building | "";
  facilities: FacilityInspections;
};

type InspectionItem = InspectionForm & { id: string };

type InspectionFilters = {
  day: Day | "";
  weather: Weather | "";
  location: Location | "";
  building: Building | "";
  condition: Condition;
};

const emptyFilters: InspectionFilters = {
  day: "",
  weather: "",
  location: "",
  building: "",
  condition: "",
};

function createEmptyFacility(): FacilityInspection {
  return { condition: "", followUp: "", notes: "" };
}

function createEmptyFacilities(): FacilityInspections {
  return {
    Dinding: createEmptyFacility(),
    ACP: createEmptyFacility(),
    Keramik: createEmptyFacility(),
    Gypsum: createEmptyFacility(),
    Kaca: createEmptyFacility(),
    Pintu: createEmptyFacility(),
    Kursi: createEmptyFacility(),
    Toilet: createEmptyFacility(),
    Konstruksi: createEmptyFacility(),
    "Atap Gedung": createEmptyFacility(),
  };
}

function createEmptyForm(): InspectionForm {
  return {
    day: "",
    date: "",
    time: "",
    weather: "",
    location: "",
    building: "",
    facilities: createEmptyFacilities(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInspectionItem(value: unknown): value is InspectionItem {
  const facilities = isRecord(value) ? value.facilities : null;
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isDay(value.day) ||
    typeof value.date !== "string" ||
    typeof value.time !== "string" ||
    !isWeather(value.weather) ||
    !isLocation(value.location) ||
    !isBuilding(value.building) ||
    !isRecord(facilities)
  ) {
    return false;
  }

  return facilitySections.every((section) => {
    const facility = facilities[section];
    return (
      isRecord(facility) &&
      isCondition(facility.condition) &&
      typeof facility.followUp === "string" &&
      typeof facility.notes === "string"
    );
  });
}

function isInspectionList(value: unknown): value is InspectionItem[] {
  return (
    Array.isArray(value) &&
    value.every(isInspectionItem) &&
    new Set(value.map((item) => item.id)).size === value.length
  );
}

function isDay(value: unknown): value is Day | "" {
  return value === "" || dayOptions.some((day) => day === value);
}

function isWeather(value: unknown): value is Weather | "" {
  return value === "" || weatherOptions.some((weather) => weather === value);
}

function isLocation(value: unknown): value is Location | "" {
  return value === "" || locationOptions.some((location) => location === value);
}

function isBuilding(value: unknown): value is Building | "" {
  return value === "" || buildingOptions.some((building) => building === value);
}

function isCondition(value: unknown): value is Condition {
  return value === "" || conditionOptions.some((condition) => condition === value);
}

export default function InspeksiSisiDaratPage() {
  const [items, setItems] = useState<InspectionItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [filters, setFilters] = useState<InspectionFilters>(emptyFilters);
  const [filterDraft, setFilterDraft] = useState<InspectionFilters>(emptyFilters);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<InspectionForm>(createEmptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!isInspectionList(parsed)) {
            throw new Error("Data inspeksi sisi darat memiliki format yang tidak valid.");
          }
          setItems(parsed);
        }
      } catch (error) {
        setStorageError(
          error instanceof SyntaxError
            ? "Data inspeksi sisi darat di browser rusak dan tidak dapat dibaca."
            : error instanceof Error
              ? error.message
              : "Data inspeksi sisi darat tidak dapat dibaca dari browser.",
        );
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
      const recordExists = requestedId !== null && items.some((item) => item.id === requestedId);
      setDetailId(recordExists ? requestedId : null);
      if (requestedId && !recordExists) removeDetailQuery();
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
    if (filters.day && item.day !== filters.day) return false;
    if (filters.weather && item.weather !== filters.weather) return false;
    if (filters.location && item.location !== filters.location) return false;
    if (filters.building && item.building !== filters.building) return false;
    if (filters.condition && !facilitySections.some((section) => item.facilities[section].condition === filters.condition)) return false;
    return true;
  }), [filters, items]);
  const selectedItem = items.find((item) => item.id === detailId) ?? null;

  function persistItems(nextItems: InspectionItem[]) {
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
      setStorageError("Data tidak dapat disimpan di browser. Periksa ruang penyimpanan dan izin browser.");
      return false;
    }
  }

  function openAddForm() {
    setEditingId(null);
    setForm(createEmptyForm());
    setFormError("This entry is invalid");
    setFormMode("add");
  }

  function openEditForm(item: InspectionItem) {
    setEditingId(item.id);
    setForm(cloneForm(item));
    setFormError(null);
    setFormMode("edit");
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

  function updateText<K extends keyof Omit<InspectionForm, "facilities">>(field: K, value: InspectionForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    if (field === "date") setFormError(null);
  }

  function updateFacility<K extends keyof FacilityInspection>(section: Facility, field: K, value: FacilityInspection[K]) {
    setForm((current) => ({
      ...current,
      facilities: {
        ...current.facilities,
        [section]: { ...current.facilities[section], [field]: value },
      },
    }));
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date) {
      setFormError("This entry is invalid");
      return;
    }

    if (formMode === "edit" && editingId !== null) {
      const nextItems = items.map((item) => item.id === editingId ? { ...cloneForm(form), id: item.id } : item);
      if (persistItems(nextItems)) closeForm();
      return;
    }

    const id = createUniqueId(items);
    if (persistItems([...items, { ...cloneForm(form), id }])) closeForm();
  }

  function deleteItem(id: string) {
    if (!window.confirm("Hapus catatan inspeksi ini? Tindakan ini tidak dapat dibatalkan.")) return;
    if (persistItems(items.filter((item) => item.id !== id))) {
      setSelectedIds((current) => current.filter((selectedId) => selectedId !== id));
      if (detailId === id) closeDetail();
    }
  }

  function deleteSelectedItems() {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Hapus ${selectedIds.length} catatan inspeksi terpilih? Tindakan ini tidak dapat dibatalkan.`)) return;
    const selected = new Set(selectedIds);
    if (persistItems(items.filter((item) => !selected.has(item.id)))) {
      setSelectedIds([]);
      setIsSelectMode(false);
    }
  }

  function toggleSelected(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id]);
  }

  function toggleSelectMode() {
    setIsSelectMode((current) => !current);
    setSelectedIds([]);
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({ ...filterDraft });
    setIsFilterOpen(false);
  }

  function clearFilters() {
    setFilterDraft({ ...emptyFilters });
    setFilters({ ...emptyFilters });
    setIsFilterOpen(false);
  }

  function closeForm() {
    setFormMode(null);
    setEditingId(null);
    setFormError(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      {selectedItem && <LandsideDetail item={selectedItem} storageError={storageError} onBack={closeDetail} />}
      <div hidden={Boolean(selectedItem)} className={`min-h-[calc(100vh-5rem)] flex-col ${selectedItem ? "hidden" : "flex"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span><span className="font-medium text-slate-700">Inspeksi Sisi Darat</span>
          </div>
          <div className="flex items-center gap-2">
            {isSelectMode ? (
              <>
                <span className="text-sm text-slate-700">{selectedIds.length} dipilih</span>
                <button type="button" onClick={deleteSelectedItems} disabled={selectedIds.length === 0 || !isLoaded} className={deleteSelectedButton}>Delete</button>
                <button type="button" onClick={toggleSelectMode} className={cancelButton}>Batal</button>
              </>
            ) : (
              <>
                <button type="button" aria-label="Filter" title="Filter" disabled={!isLoaded} onClick={() => { setFilterDraft({ ...filters }); setIsFilterOpen(true); }} className={iconButton}><FilterIcon /></button>
                <button type="button" aria-label="Select" title="Select" disabled={!isLoaded} onClick={toggleSelectMode} className={iconButton}><CheckSquareIcon /></button>
                <button type="button" onClick={openAddForm} disabled={!isLoaded} className={addButton}>+ Add</button>
              </>
            )}
          </div>
        </div>

        {storageError && <StorageMessage message={storageError} />}

        <div className="min-h-0 flex-1 overflow-y-auto bg-white">
          {!isLoaded ? (
            <EmptyState>Memuat data inspeksi...</EmptyState>
          ) : visibleItems.length === 0 ? (
            <EmptyState>{items.length === 0 ? "Belum ada data inspeksi sisi darat." : "Tidak ada data inspeksi yang cocok."}</EmptyState>
          ) : (
            <div className="divide-y divide-slate-200">
              {visibleItems.map((item) => (
                <div key={item.id} className={`flex items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8 ${selectedIds.includes(item.id) ? "bg-red-100" : ""}`}>
                  <div className="flex min-w-0 items-center gap-3">
                    {isSelectMode && <input type="checkbox" aria-label={`Pilih inspeksi ${formatDate(item.date)}`} checked={selectedIds.includes(item.id)} onChange={() => toggleSelected(item.id)} className="h-4 w-4 accent-red-600" />}
                    {isSelectMode ? (
                      <div><p className="text-sm font-semibold text-slate-800">{item.day || "Hari belum diisi"}</p><p className="mt-1 text-xs text-slate-600">{formatDate(item.date)}</p></div>
                    ) : (
                      <button type="button" onClick={() => openDetail(item.id)} className="text-left">
                        <p className="text-sm font-semibold text-slate-800">{item.day || "Hari belum diisi"}</p>
                        <p className="mt-1 text-xs text-slate-600">{formatDate(item.date)}</p>
                      </button>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" aria-label="Hapus" title="Hapus" onClick={() => deleteItem(item.id)} className={smallIconButton}><TrashIcon /></button>
                    <button type="button" aria-label="Edit" title="Edit" onClick={() => openEditForm(item)} className={smallIconButton}><EditIcon /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {isFilterOpen && !selectedItem && (
        <FilterDrawer
          filters={filterDraft}
          onChange={(field, value) => setFilterDraft((current) => ({ ...current, [field]: value }))}
          onApply={applyFilters}
          onClear={clearFilters}
          onCancel={() => setIsFilterOpen(false)}
        />
      )}
      {formMode && (
        <InspectionDrawer
          form={form}
          formError={formError}
          storageError={storageError}
          onBack={closeForm}
          onSubmit={saveForm}
          onTextChange={updateText}
          onFacilityChange={updateFacility}
        />
      )}
    </section>
  );
}

function LandsideDetail({
  item,
  storageError,
  onBack,
}: {
  item: InspectionItem;
  storageError: string | null;
  onBack: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40">
      <aside className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl">
        <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <button type="button" aria-label="Kembali ke daftar" title="Kembali ke daftar" onClick={onBack} className={smallIconButton}><BackIcon /></button>
          <h1 className="text-sm font-semibold text-slate-800 sm:text-base">Detail Inspeksi Sisi Darat</h1>
        </header>
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-8">
          {storageError && <StorageMessage message={storageError} />}
          <section className="space-y-5">
            <DetailValue label="Hari" value={item.day} />
            <DetailValue label="Tanggal" value={formatDate(item.date)} />
            <DetailValue label="Jam" value={item.time} />
            <DetailValue label="Cuaca" value={item.weather} />
            <DetailValue label="Lokasi" value={item.location} />
            <DetailValue label="Gedung" value={item.building} />
          </section>
          {facilitySections.map((section) => {
            const inspection = item.facilities[section];
            return (
              <section key={section} className="space-y-5 border-t border-slate-200 pt-5">
                <h2 className="text-base font-semibold text-slate-800">{section}</h2>
                <DetailValue label="Kondisi" value={inspection.condition} />
                <DetailValue label="Tindak Lanjut" value={inspection.followUp} />
                <DetailValue label="Keterangan" value={inspection.notes} />
              </section>
            );
          })}
        </div>
      </aside>
    </div>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm text-slate-800">{value || "—"}</p>
    </div>
  );
}

function removeDetailQuery() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("detail")) return;
  url.searchParams.delete("detail");
  window.history.replaceState(null, "", url);
}

function InspectionDrawer({
  form,
  formError,
  storageError,
  onBack,
  onSubmit,
  onTextChange,
  onFacilityChange,
}: {
  form: InspectionForm;
  formError: string | null;
  storageError: string | null;
  onBack: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onTextChange: (field: keyof Omit<InspectionForm, "facilities">, value: string) => void;
  onFacilityChange: <K extends keyof FacilityInspection>(section: Facility, field: K, value: FacilityInspection[K]) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 sm:gap-3 sm:px-5">
          <button type="button" aria-label="Kembali" onClick={onBack} className={iconButton}><BackIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 sm:text-base">B FORM 1 LEMBAR INSPEKSI SISI DARAT Form</h1>
          <button type="button" onClick={onBack} className={cancelButton}>Cancel</button>
          <button type="submit" form="landside-inspection-form" className={saveButton}>Save</button>
        </div>

        <form id="landside-inspection-form" onSubmit={onSubmit} className="min-h-0 flex-1 overflow-y-auto">
          <div className="space-y-5 px-5 py-5 sm:px-10">
            {storageError && <StorageMessage message={storageError} />}
            <SelectField label="Hari" value={form.day} options={dayOptions} placeholder="Pilih Hari" onChange={(value) => onTextChange("day", value)} />
            <label className={fieldLabel}>
              Tanggal*
              <input type="date" value={form.date} onChange={(event) => onTextChange("date", event.target.value)} className={inputStyle} />
              {formError && <span role="alert" className="mt-1 flex items-center gap-1 text-xs text-red-500"><ErrorIcon />{formError}</span>}
            </label>
            <label className={fieldLabel}>Jam<input type="time" step="1" value={form.time} onChange={(event) => onTextChange("time", event.target.value)} className={inputStyle} /></label>
            <SegmentedField label="Cuaca" options={weatherOptions} value={form.weather} onChange={(value) => onTextChange("weather", value)} />
            <SelectField label="Lokasi" value={form.location} options={locationOptions} placeholder="Pilih Lokasi" onChange={(value) => onTextChange("location", value)} />
            <SelectField label="Gedung" value={form.building} options={buildingOptions} placeholder="Pilih Gedung" onChange={(value) => onTextChange("building", value)} />

            {facilitySections.map((section) => (
              <section key={section} className="border-t border-slate-200 pt-5">
                <FacilityField
                  section={section}
                  value={form.facilities[section]}
                  onChange={(field, value) => onFacilityChange(section, field, value)}
                />
              </section>
            ))}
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
  filters: InspectionFilters;
  onChange: <K extends keyof InspectionFilters>(field: K, value: InspectionFilters[K]) => void;
  onApply: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-800">Filter Inspeksi Sisi Darat</h2>
          <button type="button" aria-label="Tutup filter" onClick={onCancel} className={iconButton}><BackIcon /></button>
        </div>
        <form onSubmit={onApply} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            <SelectField label="Hari" value={filters.day} options={dayOptions} placeholder="Semua hari" onChange={(value) => onChange("day", value)} />
            <SelectField label="Cuaca" value={filters.weather} options={weatherOptions} placeholder="Semua cuaca" onChange={(value) => onChange("weather", value)} />
            <SelectField label="Lokasi" value={filters.location} options={locationOptions} placeholder="Semua lokasi" onChange={(value) => onChange("location", value)} />
            <SelectField label="Gedung" value={filters.building} options={buildingOptions} placeholder="Semua gedung" onChange={(value) => onChange("building", value)} />
            <SelectField label="Kondisi" value={filters.condition} options={conditionOptions} placeholder="Semua kondisi" onChange={(value) => onChange("condition", value)} />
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

function SelectField<T extends string>({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: T | "";
  options: readonly T[];
  placeholder: string;
  onChange: (value: T | "") => void;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <select value={value} onChange={(event) => {
        const selected = event.target.value;
        if (selected === "") onChange("");
        else {
          const option = options.find((candidate) => candidate === selected);
          if (option !== undefined) onChange(option);
        }
      }} className={inputStyle}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function SegmentedField<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | "";
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div className="mt-1 grid grid-cols-3 gap-2">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)} className={segmentedButton(value === option)}>{option}</button>
        ))}
      </div>
    </div>
  );
}

function FacilityField({
  section,
  value,
  onChange,
}: {
  section: Facility;
  value: FacilityInspection;
  onChange: <K extends keyof FacilityInspection>(field: K, value: FacilityInspection[K]) => void;
}) {
  return (
    <div>
      <SegmentedField label={section} options={conditionOptions} value={value.condition} onChange={(condition) => onChange("condition", condition)} />
      <label className={`${fieldLabel} mt-4`}>Tindak Lanjut<input type="text" value={value.followUp} onChange={(event) => onChange("followUp", event.target.value)} className={inputStyle} /></label>
      <label className={`${fieldLabel} mt-4`}>Keterangan<input type="text" value={value.notes} onChange={(event) => onChange("notes", event.target.value)} className={inputStyle} /></label>
    </div>
  );
}

function cloneForm(form: InspectionForm): InspectionForm {
  return {
    ...form,
    facilities: Object.fromEntries(facilitySections.map((section) => [section, { ...form.facilities[section] }])) as FacilityInspections,
  };
}

function createUniqueId(items: InspectionItem[]) {
  let id = window.crypto.randomUUID();
  while (items.some((item) => item.id === id)) id = window.crypto.randomUUID();
  return id;
}

function formatDate(value: string) {
  if (!value) return "Tanggal belum diisi";
  const [year, month, day] = value.split("-");
  const monthNumber = Number(month);
  if (!year || !day || monthNumber < 1 || monthNumber > 12) return value;
  return `${Number(day)}/${monthNumber}/${year}`;
}

function StorageMessage({ message }: { message: string }) {
  return <p role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 sm:px-6 lg:px-8">{message}</p>;
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="flex min-h-48 items-center justify-center px-6 text-center text-sm text-slate-500">{children}</div>;
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
const smallIconButton = "rounded p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton = "rounded-md border border-red-400 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600";
const deleteSelectedButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const segmentedButton = (active: boolean) => `rounded-sm border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">{children}</svg>;
}

function BackIcon() {
  return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}

function FilterIcon() {
  return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>;
}

function CheckSquareIcon() {
  return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>;
}

function EditIcon() {
  return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>;
}

function TrashIcon() {
  return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>;
}

function ErrorIcon() {
  return <Icon><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" strokeLinecap="round" /></Icon>;
}
