"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  bmnInactiveItemsStorageKey,
  bmnRegistrationsStorageKey,
  readBmnInactiveItems,
  readBmnRegistrations,
  type BmnCondition,
  type BmnInactiveItem,
  type BmnRegistration,
} from "@/components/pages/bmnRegistrationStorage";

type FilterKey =
  | "responsibleUnit"
  | "itemName"
  | "brand"
  | "year"
  | "initialDescription"
  | "firstInventoryDate"
  | "firstLocation"
  | "bmnId"
  | "secondInventoryDate"
  | "photo"
  | "condition"
  | "goodQuantity"
  | "damagedQuantity"
  | "lostQuantity"
  | "description"
  | "currentLocation"
  | "date"
  | "secondInventoryTimestamp"
  | "secondInventoryEmail"
  | "secondInventoryName"
  | "itemCode"
  | "nup";

type FilterValue = string;
type ActiveFilters = Record<FilterKey, FilterValue>;
type FilterInputType = "text" | "number" | "date" | "select" | "unsupported";

type FilterDefinition = {
  key: FilterKey;
  label: string;
  inputType: FilterInputType;
  placeholder?: string;
};

const filterDefinitions: FilterDefinition[] = [
  { key: "responsibleUnit", label: "Unit Penanggung Jawab", inputType: "unsupported" },
  { key: "itemName", label: "Nama Barang", inputType: "text" },
  { key: "brand", label: "Merk", inputType: "text" },
  { key: "year", label: "Tahun", inputType: "text" },
  { key: "initialDescription", label: "Keterangan Awal", inputType: "unsupported" },
  { key: "firstInventoryDate", label: "Tanggal Inventarisasi Pertama", inputType: "unsupported" },
  { key: "firstLocation", label: "Lokasi Pertama", inputType: "unsupported" },
  { key: "bmnId", label: "Id BMN", inputType: "text" },
  { key: "secondInventoryDate", label: "Tanggal Inventarisasi Kedua", inputType: "unsupported" },
  { key: "photo", label: "Foto", inputType: "select" },
  { key: "condition", label: "Kondisi", inputType: "select" },
  { key: "goodQuantity", label: "Jumlah Baik", inputType: "unsupported" },
  { key: "damagedQuantity", label: "Jumlah Rusak", inputType: "unsupported" },
  { key: "lostQuantity", label: "Jumlah Hilang", inputType: "unsupported" },
  { key: "description", label: "Keterangan", inputType: "text" },
  { key: "currentLocation", label: "Lokasi Terkini", inputType: "unsupported" },
  { key: "date", label: "Tanggal", inputType: "text", placeholder: "Contoh: 9 November 2026" },
  { key: "secondInventoryTimestamp", label: "Timestamp Inv Kedua", inputType: "unsupported" },
  { key: "secondInventoryEmail", label: "Email Inv Kedua", inputType: "unsupported" },
  { key: "secondInventoryName", label: "Nama Inv Kedua", inputType: "unsupported" },
  { key: "itemCode", label: "Kode Barang", inputType: "unsupported" },
  { key: "nup", label: "NUP", inputType: "unsupported" },
];

const emptyFilters = (): ActiveFilters =>
  Object.fromEntries(filterDefinitions.map((field) => [field.key, ""])) as ActiveFilters;

export default function BmnActiveItemsPage() {
  const [items, setItems] = useState<BmnRegistration[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [appliedFilters, setAppliedFilters] = useState<ActiveFilters>(emptyFilters);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [isStopUseConfirmOpen, setIsStopUseConfirmOpen] = useState(false);
  const [stopUseMessage, setStopUseMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedItems = readBmnRegistrations();
        setItems(savedItems);
        setSelectedId(savedItems[0]?.id ?? null);
      } catch {
        setItems([]);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const visibleItems = useMemo(
    () => items.filter((item) => matchesFilters(item, appliedFilters)),
    [items, appliedFilters],
  );
  const visibleIds = visibleItems.map((item) => item.id);
  const selectedVisibleCount = visibleIds.filter((id) => selectedIds.has(id)).length;
  const allVisibleSelected = visibleItems.length > 0 && selectedVisibleCount === visibleItems.length;
  const selectedItem = items.find((item) => item.id === selectedId) ?? null;

  function toggleSelection(id: number) {
    setStopUseMessage("");
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    setStopUseMessage("");
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }

  function toggleSelectMode() {
    setIsSelectMode((current) => {
      if (current) setSelectedIds(new Set());
      return !current;
    });
  }

  function cancelSelection() {
    setSelectedIds(new Set());
    setIsSelectMode(false);
    setStopUseMessage("");
  }

  function moveSelectedToInactive() {
    const selectedItems = items.filter((item) => selectedIds.has(item.id));
    if (selectedItems.length === 0) return;

    const previousActiveData = window.localStorage.getItem(bmnRegistrationsStorageKey);
    const previousInactiveData = window.localStorage.getItem(bmnInactiveItemsStorageKey);

    try {
      const inactiveItems = readBmnInactiveItems();
      const updatedInactiveItems = mergeInactiveItems(inactiveItems, selectedItems);
      const updatedActiveItems = items.filter((item) => !selectedIds.has(item.id));

      window.localStorage.setItem(
        bmnInactiveItemsStorageKey,
        JSON.stringify(updatedInactiveItems),
      );
      window.localStorage.setItem(
        bmnRegistrationsStorageKey,
        JSON.stringify(updatedActiveItems),
      );

      setItems(updatedActiveItems);
      setSelectedIds(new Set());
      setIsSelectMode(false);
      setStopUseMessage(
        `${selectedItems.length} barang berhasil dipindahkan ke Daftar Barang Tidak Aktif.`,
      );

      if (selectedId !== null && selectedItems.some((item) => item.id === selectedId)) {
        setSelectedId(updatedActiveItems[0]?.id ?? null);
      }
    } catch {
      restoreStorageValue(bmnInactiveItemsStorageKey, previousInactiveData);
      restoreStorageValue(bmnRegistrationsStorageKey, previousActiveData);
      setStopUseMessage("Barang tidak dapat dipindahkan. Data tidak diubah.");
    } finally {
      setIsStopUseConfirmOpen(false);
    }
  }

  return (
    <section className="relative flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Link href="/menu-bmn" className="transition-colors hover:text-blue-600">Menu BMN</Link>
            <span aria-hidden="true">›</span>
            <span className="font-medium text-slate-700">Daftar Barang Aktif</span>
          </div>
          {selectedIds.size > 0 ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={cancelSelection}
                aria-label="Batalkan seluruh seleksi"
                className={iconButton}
              >
                <CloseIcon />
              </button>
              <span className="text-sm font-medium text-slate-700">
                {selectedIds.size} Selected
              </span>
              <button
                type="button"
                onClick={toggleSelectMode}
                aria-label="Akhiri mode Select"
                className={iconButton}
              >
                <SelectIcon />
              </button>
              <button
                type="button"
                onClick={() => setIsStopUseConfirmOpen(true)}
                className={stopUseButton}
              >
                <BanIcon />
                Hentikan Penggunaan
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsFilterOpen(true)}
                className={iconButton}
                aria-label="Buka filter"
              >
                <FilterIcon />
              </button>
              <button
                type="button"
                onClick={toggleSelectMode}
                aria-label={isSelectMode ? "Akhiri mode Select" : "Aktifkan mode Select"}
                aria-pressed={isSelectMode}
                className={`${iconButton} ${isSelectMode ? "bg-slate-100 text-slate-800" : ""}`}
              >
                <SelectIcon />
              </button>
              <button
                type="button"
                aria-label="Perluas daftar barang"
                className={iconButton}
              >
                <ExpandIcon />
              </button>
            </div>
          )}
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,42%)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            {stopUseMessage && (
              <p role="status" className="border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-800">
                {stopUseMessage}
              </p>
            )}
            <div className={`${isSelectMode ? "grid-cols-[2rem_1.3fr_1fr_0.8fr]" : "grid-cols-[1.3fr_1fr_0.8fr]"} grid items-center border-b border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600`}>
              {isSelectMode && (
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAll}
                  aria-label="Pilih semua barang yang tampil"
                />
              )}
              <span>Nama Barang</span>
              <span>Merk</span>
              <span>Jumlah</span>
            </div>
            {visibleItems.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                {items.length === 0
                  ? "Belum ada barang aktif yang terdaftar."
                  : "Tidak ada barang yang sesuai filter."}
              </p>
            ) : (
              visibleItems.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (isSelectMode) toggleSelection(item.id);
                    else setSelectedId(item.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      if (isSelectMode) toggleSelection(item.id);
                      else setSelectedId(item.id);
                    }
                  }}
                  className={`${isSelectMode ? "grid-cols-[2rem_1.3fr_1fr_0.8fr]" : "grid-cols-[1.3fr_1fr_0.8fr]"} grid w-full items-center border-b border-slate-200 px-4 py-3 text-left text-xs ${
                    item.id === selectedId
                      ? "bg-blue-50 text-blue-700"
                      : selectedIds.has(item.id)
                        ? "bg-slate-50 text-slate-700"
                        : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {isSelectMode && (
                    <input
                      type="checkbox"
                      checked={selectedIds.has(item.id)}
                      onChange={() => toggleSelection(item.id)}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Pilih ${item.itemName}`}
                    />
                  )}
                  <span className="truncate">{item.itemName}</span>
                  <span className="truncate">{item.brand || "—"}</span>
                  <span>{item.quantity}</span>
                </div>
              ))
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? (
              <BmnItemDetail item={selectedItem} />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">
                Data hasil registrasi akan tampil di sini.
              </div>
            )}
          </section>
        </div>
      </div>

      {isFilterOpen && (
        <ActiveFilterPanel
          filters={appliedFilters}
          onClose={() => setIsFilterOpen(false)}
          onApply={(filters) => {
            setAppliedFilters(filters);
            setIsFilterOpen(false);
          }}
        />
      )}
      {isStopUseConfirmOpen && (
        <StopUseConfirmation
          selectedCount={selectedIds.size}
          onCancel={() => setIsStopUseConfirmOpen(false)}
          onConfirm={moveSelectedToInactive}
        />
      )}
    </section>
  );
}

function StopUseConfirmation({
  selectedCount,
  onCancel,
  onConfirm,
}: {
  selectedCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stop-use-title"
        className="w-full max-w-md rounded-lg bg-white p-5 shadow-2xl"
      >
        <h2 id="stop-use-title" className="text-base font-semibold text-slate-800">
          Hentikan Penggunaan
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {selectedCount} barang akan dipindahkan ke Daftar Barang Tidak Aktif.
          Data barang tetap dipertahankan.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={cancelButton}>
            Batal
          </button>
          <button type="button" onClick={onConfirm} className={saveButton}>
            Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
}

function mergeInactiveItems(
  existingItems: BmnInactiveItem[],
  selectedItems: BmnRegistration[],
): BmnInactiveItem[] {
  const updatedItems = existingItems.map((item) => ({ ...item }));
  const usedIds = new Set(updatedItems.map((item) => item.id));

  selectedItems.forEach((registration) => {
    const existingIndex = registration.bmnId
      ? updatedItems.findIndex((item) => item.itemId === registration.bmnId)
      : updatedItems.findIndex(
          (item) => !item.itemId && item.id === registration.id,
        );
    const existingItem = existingIndex >= 0 ? updatedItems[existingIndex] : null;
    let inactiveId = existingItem?.id ?? registration.id;

    if (!existingItem && usedIds.has(inactiveId)) {
      inactiveId = Math.max(0, ...usedIds) + 1;
    }

    const inactiveItem: BmnInactiveItem = {
      id: inactiveId,
      itemId: registration.bmnId,
      responsibleUnit: existingItem?.responsibleUnit ?? "",
      itemName: registration.itemName,
      photo: registration.photo,
      brand: registration.brand,
      quantity: registration.quantity,
      year: registration.acquisitionYear,
      removalCriteria: existingItem?.removalCriteria ?? "",
      additionalDescription: registration.description,
      documentName: existingItem?.documentName ?? "",
      documentData: existingItem?.documentData ?? "",
      condition: registration.condition,
      acquisitionYear: registration.acquisitionYear,
      description: registration.description,
      includedInLbp: registration.includedInLbp,
      recordDate: registration.recordDate,
      savedAt: registration.savedAt,
    };

    if (existingIndex >= 0) updatedItems[existingIndex] = inactiveItem;
    else updatedItems.push(inactiveItem);
    usedIds.add(inactiveId);
  });

  return updatedItems;
}

function restoreStorageValue(key: string, value: string | null) {
  if (value === null) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, value);
}

function ActiveFilterPanel({
  filters,
  onClose,
  onApply,
}: {
  filters: ActiveFilters;
  onClose: () => void;
  onApply: (filters: ActiveFilters) => void;
}) {
  const [draft, setDraft] = useState<ActiveFilters>({ ...filters });
  const [selectedField, setSelectedField] = useState<FilterKey | null>(null);
  const activeField = filterDefinitions.find((field) => field.key === selectedField);

  function updateFilter(value: string) {
    if (!selectedField) return;
    setDraft((current) => ({ ...current, [selectedField]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          {activeField ? (
            <button
              type="button"
              onClick={() => setSelectedField(null)}
              aria-label="Kembali ke daftar filter"
              className={iconButton}
            >
              <BackIcon />
            </button>
          ) : (
            <button type="button" onClick={onClose} aria-label="Tutup filter" className={iconButton}>
              <CloseIcon />
            </button>
          )}
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">
            {activeField?.label ?? "Filter"}
          </h1>
          <button
            type="button"
            onClick={() => {
              const clearedFilters = emptyFilters();
              setDraft(clearedFilters);
              onApply(clearedFilters);
            }}
            className={cancelButton}
          >
            Clear
          </button>
          <button type="button" onClick={() => onApply(draft)} className={saveButton}>
            Done
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {activeField ? (
            <FilterEditor field={activeField} value={draft[activeField.key]} onChange={updateFilter} />
          ) : (
            <div className="divide-y divide-slate-100">
              {filterDefinitions.map((field) => (
                <button
                  type="button"
                  key={field.key}
                  onClick={() => setSelectedField(field.key)}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm text-slate-700"
                >
                  <span>{field.label}</span>
                  <span className="flex items-center gap-2 text-xs text-slate-400">
                    {draft[field.key] && "Aktif"}
                    <ArrowIcon />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function FilterEditor({
  field,
  value,
  onChange,
}: {
  field: FilterDefinition;
  value: string;
  onChange: (value: string) => void;
}) {
  if (field.inputType === "unsupported") {
    return (
      <div className="rounded-md bg-slate-50 p-4 text-sm text-slate-600">
        Field ini belum tersedia pada model barang saat ini, sehingga filter belum dapat diterapkan.
      </div>
    );
  }

  if (field.inputType === "select" && field.key === "photo") {
    return (
      <label className={fieldLabel}>
        {field.label}
        <select value={value} onChange={(event) => onChange(event.target.value)} className={inputStyle}>
          <option value="">Semua</option>
          <option value="ada">Ada foto</option>
          <option value="tidak-ada">Tidak ada foto</option>
        </select>
      </label>
    );
  }

  if (field.inputType === "select" && field.key === "condition") {
    return (
      <label className={fieldLabel}>
        {field.label}
        <select value={value} onChange={(event) => onChange(event.target.value)} className={inputStyle}>
          <option value="">Semua</option>
          {(["Baik", "Rusak Ringan", "Rusak Berat"] as BmnCondition[]).map((condition) => (
            <option key={condition} value={condition}>{condition}</option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className={fieldLabel}>
      {field.label}
      <input
        autoFocus
        type={field.inputType === "number" ? "number" : field.inputType === "date" ? "date" : "text"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={field.placeholder ?? `Filter ${field.label}`}
        className={inputStyle}
      />
    </label>
  );
}

function matchesFilters(item: BmnRegistration, filters: ActiveFilters) {
  const checks: Array<[FilterKey, string]> = [
    ["itemName", item.itemName],
    ["brand", item.brand],
    ["year", item.acquisitionYear],
    ["bmnId", item.bmnId],
    ["description", item.description],
    ["date", item.recordDate],
  ];

  if (filters.photo === "ada" && !item.photo) return false;
  if (filters.photo === "tidak-ada" && item.photo) return false;
  if (filters.condition && item.condition !== filters.condition) return false;

  return checks.every(([key, value]) => {
    const filterValue = filters[key].trim().toLowerCase();
    return !filterValue || value.toLowerCase().includes(filterValue);
  });
}

function BmnItemDetail({ item }: { item: BmnRegistration }) {
  return (
    <div className="mx-auto max-w-2xl p-6 sm:p-8">
      <div className="mb-6 flex h-48 items-center justify-center overflow-hidden bg-slate-100">
        {item.photo ? (
          <img src={item.photo} alt={`Foto ${item.itemName}`} className="h-full w-full object-contain" />
        ) : (
          <span className="text-sm text-slate-400">Tidak ada foto</span>
        )}
      </div>

      <h1 className="mb-5 text-lg font-medium text-slate-800">ALL BMN Detail</h1>
      <div className="grid grid-cols-[10rem_1fr] gap-y-4 text-sm">
        <DetailField label="Id BMN" value={item.bmnId} />
        <DetailField label="Nama Barang" value={item.itemName} />
        <DetailField label="Merk" value={item.brand || "—"} />
        <DetailField label="Jumlah Total Awal" value={String(item.quantity)} />
        <DetailField label="Kondisi" value={item.condition || "—"} />
        <DetailField label="Tahun" value={item.acquisitionYear || "—"} />
        <DetailField label="Keterangan" value={item.description || "—"} />
        <DetailField label="Termasuk di LBP?" value={item.includedInLbp} />
        <DetailField label="Tanggal Rekam" value={item.recordDate} />
      </div>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <>
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-700">{value}</span>
    </>
  );
}

const inputStyle =
  "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const iconButton =
  "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton =
  "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton =
  "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const stopUseButton =
  "inline-flex items-center gap-1.5 rounded-md bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      {children}
    </svg>
  );
}

function FilterIcon() {
  return <Icon><path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" /></Icon>;
}

function SelectIcon() {
  return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 12l2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}

function ExpandIcon() {
  return <Icon><path d="M8 4H4v4M16 4h4v4M4 16v4h4M20 16v4h-4" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}

function BanIcon() {
  return <Icon><circle cx="12" cy="12" r="8" /><path d="m7 7 10 10" strokeLinecap="round" /></Icon>;
}

function CloseIcon() {
  return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>;
}

function BackIcon() {
  return <Icon><path d="m15 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}

function ArrowIcon() {
  return <Icon><path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>;
}
