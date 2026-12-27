"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";

const STORAGE_KEY = "oss-tanjung-api:inspeksi-sisi-udara:v1";

const weatherOptions = ["Cerah", "Mendung", "Hujan"] as const;
const structureOptions = ["BAIK", "RUSAK"] as const;
const surfaceOptions = ["BERSIH", "KOTOR"] as const;
const officers = [
  "SOFYAN HABIBI",
  "BRYAN CANDYTO DENGAH, A.Md",
  "Fadli",
  "FAESAL AHMAD",
  "HADIS FURKON",
  "IBNU SADIK A",
  "M. FIRDAUS",
  "MAHFUD SAINI",
  "IRFAN KARIM, A.Md",
  "MAJID, ST",
  "DISTA NARAYANA ANGGRAENI, A.Md",
  "MOHAMMAD RIZAL FERDIANSYAH, A.Md",
  "BAGUS WIDIANTO, A.Md",
  "AGUS UMULA, S. Ag",
  "AHMAD AFFANDI",
] as const;

const airsideAreas = [
  { id: "apron", label: "APRON (200 X 82 m)" },
  { id: "taxiway", label: "TAXIWAY (187,5 X 23 m)" },
  { id: "runway", label: "RUNWAY (2110 X 30 m)" },
  { id: "shoulder", label: "SHOULDER" },
  { id: "openDrain", label: "SALURAN TERBUKA" },
  { id: "apronMarking", label: "MARKA APRON" },
  { id: "taxiwayMarking", label: "MARKA TAXIWAY" },
  { id: "runwayMarking", label: "MARKA RUNWAY" },
] as const;

type AirsideArea = (typeof airsideAreas)[number]["id"];
type StructureCondition = "" | (typeof structureOptions)[number];
type SurfaceCondition = "" | (typeof surfaceOptions)[number];
type Weather = "" | (typeof weatherOptions)[number];
type Officer = "" | (typeof officers)[number];

type AreaInspection = {
  structure: StructureCondition;
  surface: SurfaceCondition;
  effort: string;
  followUp: string;
  notes: string;
};

type AreaInspections = Record<AirsideArea, AreaInspection>;

type InspectionForm = {
  date: string;
  time: string;
  weather: Weather;
  officer1: Officer;
  officer2: Officer;
  officer3a: Officer;
  areas: AreaInspections;
};

type InspectionItem = InspectionForm & { id: string };

type InspectionFilters = {
  date: string;
  time: string;
  officer1: Officer;
  officer2: Officer;
  officer3: Officer;
  weather: Weather;
  structure: StructureCondition;
  surface: SurfaceCondition;
};

const emptyFilters: InspectionFilters = {
  date: "",
  time: "",
  officer1: "",
  officer2: "",
  officer3: "",
  weather: "",
  structure: "",
  surface: "",
};

function createEmptyAreas(): AreaInspections {
  return {
    apron: createEmptyArea(),
    taxiway: createEmptyArea(),
    runway: createEmptyArea(),
    shoulder: createEmptyArea(),
    openDrain: createEmptyArea(),
    apronMarking: createEmptyArea(),
    taxiwayMarking: createEmptyArea(),
    runwayMarking: createEmptyArea(),
  };
}

function createEmptyArea(): AreaInspection {
  return { structure: "", surface: "", effort: "", followUp: "", notes: "" };
}

function createEmptyForm(): InspectionForm {
  return {
    date: "",
    time: "",
    weather: "",
    officer1: "",
    officer2: "",
    officer3a: "",
    areas: createEmptyAreas(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInspectionItem(value: unknown): value is InspectionItem {
  if (!isRecord(value) || typeof value.id !== "string") return false;
  const areas = value.areas;
  if (
    typeof value.date !== "string" ||
    typeof value.time !== "string" ||
    !isWeather(value.weather) ||
    !isOfficer(value.officer1) ||
    !isOfficer(value.officer2) ||
    !isOfficer(value.officer3a) ||
    !isRecord(areas)
  ) {
    return false;
  }

  return airsideAreas.every(({ id }) => {
    const area = areas[id];
    return (
      isRecord(area) &&
      isStructureCondition(area.structure) &&
      isSurfaceCondition(area.surface) &&
      typeof area.effort === "string" &&
      typeof area.followUp === "string" &&
      typeof area.notes === "string"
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

function isWeather(value: unknown): value is Weather {
  return value === "" || weatherOptions.some((option) => option === value);
}

function isOfficer(value: unknown): value is Officer {
  return value === "" || officers.some((officer) => officer === value);
}

function isStructureCondition(value: unknown): value is StructureCondition {
  return value === "" || structureOptions.some((option) => option === value);
}

function isSurfaceCondition(value: unknown): value is SurfaceCondition {
  return value === "" || surfaceOptions.some((option) => option === value);
}

export default function InspeksiSisiUdaraPage() {
  const [items, setItems] = useState<InspectionItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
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
  const [detailExpanded, setDetailExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!isInspectionList(parsed)) {
            throw new Error("Data inspeksi sisi udara memiliki format yang tidak valid.");
          }
          const hasLegacyPetugas3 = parsed.some((item) => Object.prototype.hasOwnProperty.call(item, "officer3b"));
          const normalizedItems = parsed.map(normalizeInspectionItem);
          setItems(normalizedItems);
          if (hasLegacyPetugas3) {
            try {
              window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedItems));
            } catch {
              setStorageError("Data lama berhasil dimuat, tetapi properti Petugas 3 lama belum dapat dibersihkan dari browser.");
            }
          }
        }
      } catch (error) {
        setStorageError(
          error instanceof SyntaxError
            ? "Data inspeksi sisi udara di browser rusak dan tidak dapat dibaca."
            : error instanceof Error
              ? error.message
              : "Data inspeksi sisi udara tidak dapat dibaca dari browser.",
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

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return items.filter((item) => {
      const searchable = `${formatDate(item.date)} ${item.time} ${formatListTime(item.time)}`.toLocaleLowerCase();
      if (normalizedQuery && !searchable.includes(normalizedQuery)) return false;
      if (filters.date && item.date !== filters.date) return false;
      if (filters.time && !matchesTime(item.time, filters.time)) return false;
      if (filters.officer1 && item.officer1 !== filters.officer1) return false;
      if (filters.officer2 && item.officer2 !== filters.officer2) return false;
      if (filters.officer3 && item.officer3a !== filters.officer3) return false;
      if (filters.weather && item.weather !== filters.weather) return false;
      if (filters.structure && !airsideAreas.some(({ id }) => item.areas[id].structure === filters.structure)) return false;
      if (filters.surface && !airsideAreas.some(({ id }) => item.areas[id].surface === filters.surface)) return false;
      return true;
    });
  }, [filters, items, query]);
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
    setFormError(null);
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
    setDetailExpanded(false);
  }

  function closeDetail() {
    removeDetailQuery();
    setDetailId(null);
    setDetailExpanded(false);
  }

  function updateField<K extends keyof Omit<InspectionForm, "areas">>(field: K, value: InspectionForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateArea<K extends keyof AreaInspection>(areaId: AirsideArea, field: K, value: AreaInspection[K]) {
    setForm((current) => ({
      ...current,
      areas: {
        ...current.areas,
        [areaId]: { ...current.areas[areaId], [field]: value },
      },
    }));
    setFormError(null);
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date) {
      setFormError("Tanggal wajib diisi.");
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
      {selectedItem && (
        <AirsideDetail
          item={selectedItem}
          isExpanded={detailExpanded}
          storageError={storageError}
          onBack={closeDetail}
          onEdit={() => openEditForm(selectedItem)}
          onDelete={() => deleteItem(selectedItem.id)}
          onToggleExpanded={() => setDetailExpanded((current) => !current)}
        />
      )}
      <div hidden={Boolean(selectedItem)} className={`min-h-[calc(100vh-5rem)] flex-col ${selectedItem ? "hidden" : "flex"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span><span className="truncate font-medium text-slate-700">Inspeksi Sisi Udara</span>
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

        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Inspeksi Sisi Udara" className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-white">
          {!isLoaded ? (
            <EmptyState>Memuat data inspeksi...</EmptyState>
          ) : visibleItems.length === 0 ? (
            <EmptyState>{items.length === 0 ? "Belum ada data inspeksi sisi udara." : "Tidak ada data inspeksi yang cocok."}</EmptyState>
          ) : (
            <div className="divide-y divide-slate-200">
              {visibleItems.map((item) => (
                <div key={item.id} className={`flex items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8 ${selectedIds.includes(item.id) ? "bg-red-100" : ""}`}>
                  <div className="flex min-w-0 items-center gap-3">
                    {isSelectMode && <input type="checkbox" aria-label={`Pilih inspeksi ${formatDate(item.date)}`} checked={selectedIds.includes(item.id)} onChange={() => toggleSelected(item.id)} className="h-4 w-4 accent-red-600" />}
                    {isSelectMode ? (
                      <div><p className="text-sm font-semibold text-slate-800">{formatDate(item.date)}</p><p className="mt-1 text-xs text-slate-600">{formatTime(item.time)}</p></div>
                    ) : (
                      <button type="button" onClick={() => openDetail(item.id)} className="text-left">
                        <p className="text-sm font-semibold text-slate-800">{formatDate(item.date)}</p>
                        <p className="mt-1 text-xs text-slate-600">{formatTime(item.time)}</p>
                      </button>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" aria-label="Hapus" title="Hapus" onClick={() => deleteItem(item.id)} className={smallIconButton}><TrashIcon /></button>
                    <button type="button" aria-label="Edit" title="Edit" onClick={() => openEditForm(item)} className={smallIconButton}><EditIcon /></button>
                    <button type="button" aria-label="Kirim (belum aktif)" title="Kirim (belum aktif)" disabled className={disabledIconButton}><PaperPlaneIcon /></button>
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
          onChange={updateField}
          onAreaChange={updateArea}
          onCancel={closeForm}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function AirsideDetail({
  item,
  isExpanded,
  storageError,
  onBack,
  onEdit,
  onDelete,
  onToggleExpanded,
}: {
  item: InspectionItem;
  isExpanded: boolean;
  storageError: string | null;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleExpanded: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40">
      <aside className={`flex h-full w-full flex-col bg-white shadow-2xl ${isExpanded ? "" : "max-w-3xl"}`}>
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <button type="button" aria-label="Kembali ke daftar" title="Kembali ke daftar" onClick={onBack} className={smallIconButton}><BackIcon /></button>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Hapus inspeksi" title="Hapus" onClick={onDelete} className={`${smallIconButton} text-red-600`}><TrashIcon /></button>
            <button type="button" onClick={onEdit} className={saveButton}>Edit</button>
            <button type="button" aria-label={isExpanded ? "Perkecil detail" : "Perbesar detail"} title={isExpanded ? "Perkecil" : "Perbesar"} onClick={onToggleExpanded} className={smallIconButton}><ExpandIcon /></button>
          </div>
        </header>
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-8">
          {storageError && <StorageMessage message={storageError} />}
          <section className="space-y-5">
            <DetailValue label="Tanggal" value={formatDate(item.date)} />
            <DetailValue label="Waktu" value={item.time ? item.time.replace(/:/g, ".") : ""} />
            <DetailValue label="Cuaca" value={item.weather} />
            <DetailValue label="Petugas 1" value={item.officer1} />
            <DetailValue label="Petugas 2" value={item.officer2} />
            <DetailValue label="Petugas 3" value={item.officer3a} />
          </section>
          {airsideAreas.map((area) => {
            const inspection = item.areas[area.id];
            return (
              <section key={area.id} className="space-y-5 border-t border-slate-200 pt-5">
                <h2 className="text-base font-semibold text-slate-800">{area.label.replace(" X ", " × ")}</h2>
                <DetailValue label="Kondisi Struktur" value={inspection.structure} />
                <DetailValue label="Kondisi Permukaan" value={inspection.surface} />
                <DetailValue label="Upaya" value={inspection.effort} />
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
  onChange,
  onAreaChange,
  onCancel,
  onSubmit,
}: {
  form: InspectionForm;
  formError: string | null;
  storageError: string | null;
  onChange: <K extends keyof Omit<InspectionForm, "areas">>(field: K, value: InspectionForm[K]) => void;
  onAreaChange: <K extends keyof AreaInspection>(areaId: AirsideArea, field: K, value: AreaInspection[K]) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 sm:gap-3 sm:px-5">
          <button type="button" aria-label="Kembali" onClick={onCancel} className={smallIconButton}><BackIcon /></button>
          <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800 sm:text-base">B FORM INSPEKSI SISI UDARA</h2>
          <button type="button" onClick={onCancel} className={cancelButton}>Cancel</button>
          <button type="submit" form="airside-inspection-form" className={saveButton}>Save</button>
        </div>
        <form id="airside-inspection-form" onSubmit={onSubmit} className="min-h-0 flex-1 overflow-y-auto">
          <div className="space-y-5 px-5 py-5">
            {storageError && <StorageMessage message={storageError} />}
            <label className={fieldLabel}>Tanggal*<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Waktu<input type="time" step="1" value={form.time} onChange={(event) => onChange("time", event.target.value)} className={inputStyle} /></label>
            <SegmentedField label="Cuaca" options={weatherOptions} value={form.weather} onChange={(value) => onChange("weather", value)} />
            <SelectField label="Petugas 1" value={form.officer1} options={officers} placeholder="Pilih Petugas 1" onChange={(value) => onChange("officer1", value)} />
            <SelectField label="Petugas 2" value={form.officer2} options={officers} placeholder="Pilih Petugas 2" onChange={(value) => onChange("officer2", value)} />
            <SelectField label="Petugas 3" value={form.officer3a} options={officers} placeholder="Pilih Petugas 3" onChange={(value) => onChange("officer3a", value)} />

            {airsideAreas.map((area) => (
              <section key={area.id} className="space-y-5 border-t border-slate-200 pt-5">
                <h3 className="text-base font-medium text-slate-800">{area.label}</h3>
                <SegmentedField label="Kondisi Struktur" options={structureOptions} value={form.areas[area.id].structure} onChange={(value) => onAreaChange(area.id, "structure", value)} />
                <SegmentedField label="Kondisi Permukaan" options={surfaceOptions} value={form.areas[area.id].surface} onChange={(value) => onAreaChange(area.id, "surface", value)} />
                <label className={fieldLabel}>Upaya<input type="text" value={form.areas[area.id].effort} onChange={(event) => onAreaChange(area.id, "effort", event.target.value)} className={inputStyle} /></label>
                <label className={fieldLabel}>Tindak Lanjut<input type="text" value={form.areas[area.id].followUp} onChange={(event) => onAreaChange(area.id, "followUp", event.target.value)} className={inputStyle} /></label>
                <label className={fieldLabel}>Keterangan<input type="text" value={form.areas[area.id].notes} onChange={(event) => onAreaChange(area.id, "notes", event.target.value)} className={inputStyle} /></label>
              </section>
            ))}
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
          <h2 className="text-base font-semibold text-slate-800">Filter Inspeksi Sisi Udara</h2>
          <button type="button" aria-label="Tutup filter" onClick={onCancel} className={smallIconButton}><BackIcon /></button>
        </div>
        <form onSubmit={onApply} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            <label className={fieldLabel}>Tanggal<input type="date" value={filters.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Waktu<input type="time" step="1" value={filters.time} onChange={(event) => onChange("time", event.target.value)} className={inputStyle} /></label>
            <SelectField label="Petugas 1" value={filters.officer1} options={officers} placeholder="Semua petugas" onChange={(value) => onChange("officer1", value)} />
            <SelectField label="Petugas 2" value={filters.officer2} options={officers} placeholder="Semua petugas" onChange={(value) => onChange("officer2", value)} />
            <SelectField label="Petugas 3" value={filters.officer3} options={officers} placeholder="Semua petugas" onChange={(value) => onChange("officer3", value)} />
            <SelectField label="Cuaca" value={filters.weather} options={weatherOptions} placeholder="Semua cuaca" onChange={(value) => onChange("weather", value)} />
            <SelectField label="Kondisi Struktur" value={filters.structure} options={structureOptions} placeholder="Semua kondisi" onChange={(value) => onChange("structure", value)} />
            <SelectField label="Kondisi Permukaan" value={filters.surface} options={surfaceOptions} placeholder="Semua kondisi" onChange={(value) => onChange("surface", value)} />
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
      <p className={fieldTitle}>{label}</p>
      <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((option) => (
          <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)} className={segmentedButton(value === option)}>{option}</button>
        ))}
      </div>
    </div>
  );
}

function cloneForm(form: InspectionForm): InspectionForm {
  return {
    ...form,
    areas: Object.fromEntries(airsideAreas.map(({ id }) => [id, { ...form.areas[id] }])) as AreaInspections,
  };
}

function normalizeInspectionItem(item: InspectionItem): InspectionItem {
  const normalized = { ...item };
  Reflect.deleteProperty(normalized, "officer3b");
  return normalized;
}

function createUniqueId(items: InspectionItem[]) {
  let id = window.crypto.randomUUID();
  while (items.some((item) => item.id === id)) id = window.crypto.randomUUID();
  return id;
}

function matchesTime(value: string, filter: string) {
  return value === filter || value.startsWith(`${filter}:`);
}

function formatDate(value: string) {
  if (!value) return "Tanggal belum diisi";
  const [year, month, day] = value.split("-");
  const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const monthNumber = Number(month);
  if (!year || !day || monthNumber < 1 || monthNumber > 12) return value;
  return `${Number(day)} ${months[monthNumber - 1]} ${year}`;
}

function formatTime(value: string) {
  return value ? formatListTime(value) : "Waktu belum diisi";
}

function formatListTime(value: string) {
  return value.replace(/:/g, ".");
}

function StorageMessage({ message }: { message: string }) {
  return <p role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 sm:px-6 lg:px-8">{message}</p>;
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-48 items-center justify-center px-6 text-center text-sm text-slate-500">{children}</div>;
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const fieldTitle = "text-sm font-medium text-slate-700";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const deleteSelectedButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
const smallIconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const disabledIconButton = "cursor-not-allowed rounded-md p-2 text-slate-500 opacity-50";
const segmentedButton = (active: boolean) => `rounded-md border px-3 py-2 text-sm ${active ? "border-red-500 bg-red-50 font-semibold text-red-700" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`;

function Icon({ children }: { children: React.ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function PaperPlaneIcon() { return <Icon><path d="m4 5 16 7-16 7 3-7-3-7Z" /><path d="M7 12h13" /></Icon>; }
function BackIcon() { return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
