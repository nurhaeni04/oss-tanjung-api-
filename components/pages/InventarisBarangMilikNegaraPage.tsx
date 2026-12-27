"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

const inventoryDocumentationStorageKey = "oss-tanjung-inventory-documentation";
const maxDocumentationImageSize = 5 * 1024 * 1024;
const allowedDocumentationImageTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

const categories = [
  { name: "All" },
  { name: "Administrasi" },
  { name: "Avsec" },
  { name: "Bangland A2B" },
  { name: "Listrik" },
  { name: "PKP-PK" },
];

type InventoryItem = {
  id: string;
  category: string;
  location: string;
  name: string;
  brand: string;
  quantity: number;
  inventoryYear: string;
  inventoryMonth: string;
  collectionDate: string;
  responsibleUnit: string;
  building: string;
  room: string;
  itemYear: string;
  good: number;
  damaged: number;
  missing: number;
  notes: string;
  documentation: string | null;
  image: string | null;
};

type InventoryForm = {
  year: string;
  month: string;
  collectionDate: string;
  responsibleUnit: string;
  building: string;
  room: string;
  items: InventoryGroup[];
};

type InventoryGroup = {
  name: string;
  brand: string;
  total: number;
  year: string;
  good: number;
  damaged: number;
  missing: number;
  notes: string;
};

type InventoryDocumentationByItem = Record<string, string[]>;
type InventoryDateSort = "" | "ascending" | "descending";
type InventoryFilters = {
  collectionDate: InventoryDateSort;
  responsibleUnit: string;
  building: string;
  room: string;
};

const emptyInventoryFilters: InventoryFilters = {
  collectionDate: "",
  responsibleUnit: "",
  building: "",
  room: "",
};

const collectionDateMonthNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const referenceMetadata = {
  inventoryYear: "2026",
  inventoryMonth: "November",
  collectionDate: "9 November 2026",
  responsibleUnit: "",
  building: "",
  room: "",
  itemYear: "",
  good: 0,
  damaged: 0,
  missing: 0,
  notes: "",
  documentation: null,
};

const initialItems: InventoryItem[] = [
  { ...referenceMetadata, id: "ac-center", category: "Administrasi", location: "ATM Center", name: "Ac", brand: "Panasonic", quantity: 2, image: "/inventaris-bmn/ac.png" },
  { ...referenceMetadata, id: "fridge-center", category: "Administrasi", location: "ATM Center", name: "Kulkas", brand: "Polytron", quantity: 1, image: "/inventaris-bmn/kulkas.png" },
  { ...referenceMetadata, id: "chair-center", category: "Administrasi", location: "ATM Center", name: "Kursi Hitam", brand: "", quantity: 2, image: "/inventaris-bmn/kursi-hitam.png" },
  { ...referenceMetadata, id: "ac-bl2", category: "Avsec", location: "BL. 2", name: "Ac Tanpa Remot 0,5 Pk", brand: "Panasonic", quantity: 1, image: "/inventaris-bmn/ac-tanpa-remot.png" },
  { ...referenceMetadata, id: "scrubbing-bl2", category: "Avsec", location: "BL. 2", name: "Scrubbing Machine", brand: "Krisbow", quantity: 1, image: "/inventaris-bmn/scrubbing-machine.png" },
  { ...referenceMetadata, id: "table-kitchen", category: "Bangland A2B", location: "Dapur", name: "Meja 1 Biro", brand: "", quantity: 1, image: "/inventaris-bmn/meja-1-biro.png" },
  { ...referenceMetadata, id: "table-kitchen-2", category: "Listrik", location: "Dapur", name: "Meja 1/2 Biro", brand: "", quantity: 1, image: "/inventaris-bmn/meja-setengah-biro.png" },
];

const emptyGroup = (): InventoryGroup => ({
  name: "",
  brand: "",
  total: 0,
  year: "",
  good: 0,
  damaged: 0,
  missing: 0,
  notes: "",
});

const initialForm: InventoryForm = {
  year: "2026",
  month: "November",
  collectionDate: "9 November 2026",
  responsibleUnit: "",
  building: "",
  room: "",
  items: Array.from({ length: 7 }, emptyGroup),
};

const responsibleUnitOptions = [
  "Administrasi",
  "AVSEC",
  "BANGLAND A2B",
  "Hygiene Sanitasi",
  "Listrik",
  "PKP-PK",
];

const buildingOptions = [
  "Administrasi",
  "Terminal",
  "Pos Penjagaan",
  "Pos Polisi",
  "Workshop",
  "Fire Station",
  "Power House",
];

export default function InventarisBarangMilikNegaraPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(initialItems[0]?.id ?? null);
  const [filters, setFilters] = useState<InventoryFilters>(emptyInventoryFilters);
  const [draftFilters, setDraftFilters] = useState<InventoryFilters>(emptyInventoryFilters);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<keyof InventoryFilters | null>(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [bulkDeleteError, setBulkDeleteError] = useState("");
  const [form, setForm] = useState<InventoryForm>(cloneForm(initialForm));
  const [formDocumentation, setFormDocumentation] = useState<string[][]>(createEmptyDocumentationGroups);
  const [formDocumentationDirty, setFormDocumentationDirty] = useState(false);
  const [formDocumentationError, setFormDocumentationError] = useState("");
  const [formDocumentationMessage, setFormDocumentationMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [documentationByItem, setDocumentationByItem] = useState<InventoryDocumentationByItem>({});
  const [documentationLoaded, setDocumentationLoaded] = useState(false);
  const [isProcessingDocumentation, setIsProcessingDocumentation] = useState(false);
  const [documentationError, setDocumentationError] = useState("");
  const [documentationMessage, setDocumentationMessage] = useState("");
  const documentationByItemRef = useRef<InventoryDocumentationByItem>({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedDocumentation = readInventoryDocumentation();
        documentationByItemRef.current = savedDocumentation;
        setDocumentationByItem(savedDocumentation);
      } catch {
        setDocumentationError("Dokumentasi tersimpan tidak dapat dibaca dari penyimpanan browser.");
      } finally {
        setDocumentationLoaded(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  function persistDocumentation(documentation: InventoryDocumentationByItem) {
    window.localStorage.setItem(inventoryDocumentationStorageKey, JSON.stringify(documentation));
    documentationByItemRef.current = documentation;
    setDocumentationByItem(documentation);
  }

  const roomFilterOptions = useMemo(
    () => uniqueInventoryValues(items.map((item) => item.room.trim() || item.location.trim())),
    [items],
  );
  const activeFilterOptions = activeFilter ? getFilterOptions(activeFilter, roomFilterOptions) : [];

  const visibleItems = useMemo(
    () => getVisibleInventoryItems(items, selectedCategory, filters),
    [items, selectedCategory, filters],
  );

  const categoryCounts = useMemo(
    () => items.reduce<Record<string, number>>((counts, item) => {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
      return counts;
    }, {}),
    [items],
  );

  const groupedItems = useMemo(
    () => visibleItems.reduce<Record<string, Record<string, InventoryItem[]>>>((groups, item) => {
      const categoryGroups = groups[item.category] ?? {};
      const room = item.room.trim() || item.location.trim();
      categoryGroups[room] = [...(categoryGroups[room] ?? []), item];
      groups[item.category] = categoryGroups;
      return groups;
    }, {}),
    [visibleItems],
  );

  const selectedItem = visibleItems.find((item) => item.id === selectedId) ?? null;
  const visibleSelectedIds = visibleItems
    .filter((item) => selectedItemIds.includes(item.id))
    .map((item) => item.id);
  const allVisibleItemsSelected = visibleItems.length > 0
    && visibleItems.every((item) => selectedItemIds.includes(item.id));

  function openForm() {
    setForm(cloneForm(initialForm));
    setFormDocumentation(createEmptyDocumentationGroups());
    setFormDocumentationDirty(false);
    setFormDocumentationError("");
    setFormDocumentationMessage("");
    setEditingId(null);
    setIsOpen(true);
  }

  function openEditForm() {
    if (!selectedItem || !documentationLoaded) return;
    setForm(formFromItem(selectedItem));
    setFormDocumentation([
      getItemDocumentation(selectedItem, documentationByItemRef.current),
      ...Array.from({ length: 6 }, () => [] as string[]),
    ]);
    setFormDocumentationDirty(false);
    setFormDocumentationError("");
    setFormDocumentationMessage("");
    setEditingId(selectedItem.id);
    setIsOpen(true);
  }

  function selectCategory(category: string) {
    setSelectedCategory(category);
    const nextItem = getVisibleInventoryItems(items, category, filters)[0];
    setSelectedId(nextItem?.id ?? null);
    setSelectedItemIds([]);
    setBulkDeleteError("");
  }

  function openFilterDrawer() {
    setDraftFilters(filters);
    setActiveFilter(null);
    setIsFilterDrawerOpen(true);
  }

  function applyFilters() {
    setFilters(draftFilters);
    const nextItem = getVisibleInventoryItems(items, selectedCategory, draftFilters)[0];
    setSelectedId(nextItem?.id ?? null);
    setSelectedItemIds([]);
    setBulkDeleteError("");
    setIsFilterDrawerOpen(false);
    setActiveFilter(null);
  }

  function updateDraftFilter(field: keyof InventoryFilters, value: string) {
    setDraftFilters((current) => ({
      ...current,
      [field]: current[field] === value ? "" : value,
    }));
    setActiveFilter(null);
  }

  function cancelSelectionMode() {
    setIsSelectionMode(false);
    setSelectedItemIds([]);
    setBulkDeleteError("");
  }

  function toggleItemSelection(itemId: string) {
    setBulkDeleteError("");
    setSelectedItemIds((current) => current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId]);
  }

  function toggleSelectAllVisible() {
    setBulkDeleteError("");
    setSelectedItemIds(allVisibleItemsSelected ? [] : visibleItems.map((item) => item.id));
  }

  function deleteSelectedItems() {
    const itemIdsToDelete = visibleSelectedIds;
    if (itemIdsToDelete.length === 0) return;

    const confirmed = window.confirm(
      `Hapus ${itemIdsToDelete.length} barang yang dipilih beserta dokumentasi fotonya?`,
    );
    if (!confirmed) return;

    const deletedIds = new Set(itemIdsToDelete);
    const nextDocumentation = { ...documentationByItemRef.current };
    for (const id of deletedIds) delete nextDocumentation[id];

    try {
      persistDocumentation(nextDocumentation);
    } catch {
      setBulkDeleteError("Barang tidak dihapus karena dokumentasi gagal dibersihkan dari penyimpanan browser.");
      return;
    }

    setItems((current) => current.filter((item) => !deletedIds.has(item.id)));
    setSelectedItemIds([]);
    setIsSelectionMode(false);
    setSelectedId((current) => current && !deletedIds.has(current) ? current : null);
    setBulkDeleteError("");
  }

  function updateGeneralField(field: keyof Omit<InventoryForm, "items">, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateGroup(index: number, field: keyof InventoryGroup, value: string | number) {
    setForm((current) => {
      const items = [...current.items];
      items[index] = { ...items[index], [field]: value };
      return { ...current, items };
    });
  }

  async function addFormDocumentation(index: number, event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setFormDocumentationError("");
    setFormDocumentationMessage("");
    if (files.length === 0) return;

    if (!documentationLoaded) {
      setFormDocumentationError("Dokumentasi tersimpan masih dimuat. Silakan coba kembali.");
      return;
    }

    const { validFiles, rejectedFiles } = validateDocumentationFiles(files);
    if (validFiles.length === 0) {
      setFormDocumentationError(`Pilih gambar JPG, JPEG, PNG, atau WebP maksimal 5 MB. File dilewati: ${rejectedFiles.join(", ")}.`);
      return;
    }

    setIsProcessingDocumentation(true);
    const { images, unreadableFiles } = await readDocumentationFiles(validFiles);
    setIsProcessingDocumentation(false);

    if (images.length === 0) {
      setFormDocumentationError(`Gambar tidak dapat dibaca: ${unreadableFiles.join(", ")}.`);
      return;
    }

    setFormDocumentation((current) => {
      const next = [...current];
      next[index] = [...(next[index] ?? []), ...images];
      return next;
    });
    setFormDocumentationDirty(true);
    setFormDocumentationMessage(`${images.length} gambar siap disimpan bersama barang.`);

    if (rejectedFiles.length > 0 || unreadableFiles.length > 0) {
      setFormDocumentationError(`Sebagian file tidak ditambahkan: ${[...rejectedFiles, ...unreadableFiles].join(", ")}.`);
    }
  }

  function removeFormDocumentation(groupIndex: number, imageIndex: number) {
    setFormDocumentation((current) => current.map((images, index) => (
      index === groupIndex ? images.filter((_, currentImageIndex) => currentImageIndex !== imageIndex) : images
    )));
    setFormDocumentationDirty(true);
    setFormDocumentationError("");
    setFormDocumentationMessage("Gambar dihapus dari formulir. Tekan Save untuk menyimpan perubahan.");
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!documentationLoaded || isProcessingDocumentation) {
      setFormDocumentationError("Tunggu sampai dokumentasi selesai dimuat atau dibaca sebelum menyimpan.");
      return;
    }
    if (formDocumentation.some((images, index) => images.length > 0 && !form.items[index].name.trim())) {
      setFormDocumentationError("Isi nama barang untuk setiap grup yang memiliki dokumentasi.");
      return;
    }

    const category = selectedCategory === "All" ? "Administrasi" : selectedCategory;
    const location = form.room.trim() || "Inventaris Baru";
    const timestamp = Date.now();
    const firstItem = form.items[0];

    if (editingId) {
      if (firstItem.name.trim()) {
        if (formDocumentationDirty) {
          const nextDocumentation = {
            ...documentationByItemRef.current,
            [editingId]: formDocumentation[0] ?? [],
          };
          try {
            persistDocumentation(nextDocumentation);
          } catch {
            setFormDocumentationError("Dokumentasi gagal disimpan. Penyimpanan browser mungkin penuh atau tidak tersedia.");
            return;
          }
        }
        setItems((current) => current.map((item) => item.id === editingId ? {
          ...item,
          name: firstItem.name,
          brand: firstItem.brand,
          quantity: firstItem.total,
          inventoryYear: form.year,
          inventoryMonth: form.month,
          collectionDate: form.collectionDate,
          responsibleUnit: form.responsibleUnit,
          building: form.building,
          room: form.room,
          location,
          itemYear: firstItem.year,
          good: firstItem.good,
          damaged: firstItem.damaged,
          missing: firstItem.missing,
          notes: firstItem.notes,
        } : item));
      }
      setIsOpen(false);
      setSelectedItemIds([]);
      return;
    }

    const savedEntries = form.items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.name.trim());
    const savedItems = savedEntries.map(({ item, index }) => ({
        id: `local-${timestamp}-${index + 1}`,
        category,
        location,
        name: item.name,
        brand: item.brand,
        quantity: item.total,
        inventoryYear: form.year,
        inventoryMonth: form.month,
        collectionDate: form.collectionDate,
        responsibleUnit: form.responsibleUnit,
        building: form.building,
        room: form.room,
        itemYear: item.year,
        good: item.good,
        damaged: item.damaged,
        missing: item.missing,
        notes: item.notes,
        documentation: null,
        image: null,
      }));

    const nextDocumentation = { ...documentationByItemRef.current };
    let hasDocumentation = false;
    savedEntries.forEach(({ index }, savedIndex) => {
      const images = formDocumentation[index] ?? [];
      if (images.length === 0) return;
      nextDocumentation[savedItems[savedIndex].id] = images;
      hasDocumentation = true;
    });

    if (hasDocumentation) {
      try {
        persistDocumentation(nextDocumentation);
      } catch {
        setFormDocumentationError("Dokumentasi gagal disimpan. Penyimpanan browser mungkin penuh atau tidak tersedia.");
        return;
      }
    }

    if (savedItems.length > 0) {
      setItems((current) => [...current, ...savedItems]);
      setSelectedId(savedItems[0].id);
    }
    setSelectedItemIds([]);
    setIsOpen(false);
  }

  function deleteSelectedItem() {
    if (!selectedItem) return;
    const confirmed = window.confirm(`Hapus barang "${selectedItem.name}"?`);
    if (!confirmed) return;
    const nextDocumentation = { ...documentationByItemRef.current };
    delete nextDocumentation[selectedItem.id];
    try {
      persistDocumentation(nextDocumentation);
    } catch {
      setDocumentationError("Dokumentasi barang gagal dibersihkan dari penyimpanan browser.");
    }
    const nextItem = visibleItems.find((item) => item.id !== selectedItem.id) ?? null;
    setItems((current) => current.filter((item) => item.id !== selectedItem.id));
    setSelectedItemIds((current) => current.filter((id) => id !== selectedItem.id));
    setSelectedId(nextItem?.id ?? null);
  }

  async function addDocumentation(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setDocumentationError("");
    setDocumentationMessage("");

    if (!selectedItem || files.length === 0) return;
    if (!documentationLoaded) {
      setDocumentationError("Dokumentasi masih dimuat. Silakan coba kembali.");
      return;
    }

    const item = selectedItem;
    const { validFiles, rejectedFiles } = validateDocumentationFiles(files);

    if (validFiles.length === 0) {
      setDocumentationError(`Pilih gambar JPG, JPEG, PNG, atau WebP maksimal 5 MB. File dilewati: ${rejectedFiles.join(", ")}.`);
      return;
    }

    setIsProcessingDocumentation(true);
    const { images: readImages, unreadableFiles } = await readDocumentationFiles(validFiles);

    if (readImages.length === 0) {
      setDocumentationError(`Gambar tidak dapat dibaca: ${unreadableFiles.join(", ")}.`);
      setIsProcessingDocumentation(false);
      return;
    }

    const existingImages = getItemDocumentation(item, documentationByItemRef.current);
    const nextDocumentation = {
      ...documentationByItemRef.current,
      [item.id]: [...existingImages, ...readImages],
    };

    let storageError = "";
    try {
      persistDocumentation(nextDocumentation);
      setDocumentationMessage(`${readImages.length} gambar dokumentasi berhasil disimpan.`);
    } catch {
      storageError = "Dokumentasi gagal disimpan. Penyimpanan browser mungkin penuh atau tidak tersedia.";
    }

    if (rejectedFiles.length > 0 || unreadableFiles.length > 0) {
      const skippedFiles = [...rejectedFiles, ...unreadableFiles].join(", ");
      setDocumentationError(storageError
        ? `${storageError} File yang dilewati: ${skippedFiles}.`
        : `Sebagian file tidak ditambahkan: ${skippedFiles}.`);
    } else if (storageError) {
      setDocumentationError(storageError);
    }
    setIsProcessingDocumentation(false);
  }

  function removeDocumentation(index: number) {
    if (!selectedItem) return;
    setDocumentationError("");
    setDocumentationMessage("");

    const currentImages = documentationByItemRef.current[selectedItem.id]
      ?? (selectedItem.documentation ? [selectedItem.documentation] : []);
    const nextDocumentation = {
      ...documentationByItemRef.current,
      [selectedItem.id]: currentImages.filter((_, imageIndex) => imageIndex !== index),
    };

    try {
      persistDocumentation(nextDocumentation);
      setDocumentationMessage("Gambar dokumentasi berhasil dihapus.");
    } catch {
      setDocumentationError("Gambar dokumentasi gagal dihapus dari penyimpanan browser.");
    }
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="truncate text-base font-medium text-slate-800">Inventarisasi Barang Milik Negara</h1>
          <button type="button" onClick={openForm} className={addButton}>+ Add</button>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[230px_minmax(0,1fr)_360px]">
          <aside className="border-b border-slate-200 bg-white p-3 lg:border-b-0 lg:border-r">
            <div className="space-y-1">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category.name}
                  onClick={() => selectCategory(category.name)}
                  className={`flex w-full items-center justify-between rounded-full px-3 py-2 text-left text-xs ${selectedCategory === category.name ? "bg-red-100 font-medium text-red-500" : "text-slate-700 hover:bg-slate-50"}`}
                >
                  <span>{category.name}</span>
                  {category.name !== "All" && <span className="rounded bg-slate-100 px-1.5 text-[10px] text-slate-500">{categoryCounts[category.name] ?? 0}</span>}
                </button>
              ))}
            </div>
          </aside>

          <div className="min-h-0 overflow-y-auto bg-white">
            <section className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white p-3">
              <button
                type="button"
                onClick={openFilterDrawer}
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <FilterIcon />
                Filter
                {Object.values(filters).filter(Boolean).length > 0 && (
                  <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-[10px] text-red-600">
                    {Object.values(filters).filter(Boolean).length}
                  </span>
                )}
              </button>
              {isSelectionMode ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600">Dipilih: {visibleSelectedIds.length}</span>
                  <button
                    type="button"
                    aria-label={`Hapus ${visibleSelectedIds.length} barang yang dipilih`}
                    title="Hapus yang dipilih"
                    onClick={deleteSelectedItems}
                    disabled={visibleSelectedIds.length === 0 || isProcessingDocumentation}
                    className="rounded-md border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <TrashIcon />
                  </button>
                  <button
                    type="button"
                    onClick={cancelSelectionMode}
                    className="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedItemIds([]);
                    setBulkDeleteError("");
                    setIsSelectionMode(true);
                  }}
                  className="rounded-md border border-red-300 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Select
                </button>
              )}
            </section>
            {isSelectionMode && (
              <section className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={allVisibleItemsSelected}
                    disabled={visibleItems.length === 0}
                    onChange={toggleSelectAllVisible}
                    className="h-4 w-4 accent-red-500"
                  />
                  Pilih Semua ({visibleItems.length})
                </label>
                {bulkDeleteError && <p role="alert" className="w-full text-xs text-red-600">{bulkDeleteError}</p>}
              </section>
            )}
            {Object.entries(groupedItems).map(([categoryName, roomGroups]) => {
              const categoryItemCount = Object.values(roomGroups).reduce(
                (count, roomItems) => count + roomItems.length,
                0,
              );

              return (
                <section key={categoryName}>
                  <h2 className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">{categoryName} ({categoryItemCount})</h2>
                  {Object.entries(roomGroups).map(([room, roomItems]) => (
                    <section key={`${categoryName}-${room}`}>
                      <h3 className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">{room} ({roomItems.length})</h3>
                      {roomItems.map((item) => (
                        <InventoryRow
                          key={item.id}
                          item={item}
                          selected={item.id === selectedItem?.id}
                          selectionMode={isSelectionMode}
                          checkedForDeletion={selectedItemIds.includes(item.id)}
                          documentationThumbnail={getItemDocumentation(item, documentationByItem)[0] ?? null}
                          onToggleSelection={() => toggleItemSelection(item.id)}
                          onSelect={() => {
                            setSelectedId(item.id);
                            setDocumentationError("");
                            setDocumentationMessage("");
                          }}
                          onPreview={setPreviewImage}
                        />
                      ))}
                    </section>
                  ))}
                </section>
              );
            })}
            {visibleItems.length === 0 && <p className="p-6 text-sm text-slate-500">Tidak ada inventaris pada kategori ini.</p>}
          </div>

          <InventoryDetail
            item={selectedItem}
            onEdit={openEditForm}
            onDelete={deleteSelectedItem}
            onClose={() => setSelectedId(null)}
            onPreview={setPreviewImage}
            documentation={selectedItem
              ? documentationByItem[selectedItem.id] ?? (selectedItem.documentation ? [selectedItem.documentation] : [])
              : []}
            documentationLoaded={documentationLoaded}
            isProcessingDocumentation={isProcessingDocumentation}
            documentationError={documentationError}
            documentationMessage={documentationMessage}
            disableDelete={isProcessingDocumentation}
            onAddDocumentation={addDocumentation}
            onRemoveDocumentation={removeDocumentation}
          />
        </div>
      </div>

      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-[60]" role="presentation">
          <button
            type="button"
            aria-label="Tutup filter"
            onClick={() => {
              setIsFilterDrawerOpen(false);
              setActiveFilter(null);
            }}
            className="absolute inset-0 bg-slate-950/40"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Filter inventaris"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-xl"
          >
            <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-5">
              <button
                type="button"
                aria-label={activeFilter ? "Kembali ke pilihan filter" : "Tutup filter"}
                onClick={() => {
                  if (activeFilter) {
                    setActiveFilter(null);
                  } else {
                    setIsFilterDrawerOpen(false);
                  }
                }}
                className="rounded p-1 text-slate-700 hover:bg-slate-100"
              >
                <BackArrowIcon />
              </button>
              <h2 className="text-base font-medium text-slate-800">
                {activeFilter ? filterLabel(activeFilter) : "Filter"}
              </h2>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {activeFilter ? (
                <div className="py-2">
                  {activeFilter === "room" && activeFilterOptions.length === 0 ? (
                    <p className="px-5 py-4 text-sm text-slate-500">Belum ada pilihan ruangan.</p>
                  ) : activeFilterOptions.map((option) => (
                    <button
                      type="button"
                      key={option.value}
                      onClick={() => updateDraftFilter(activeFilter, option.value)}
                      className={`flex w-full items-center justify-between border-b border-slate-100 px-5 py-4 text-left text-sm ${draftFilters[activeFilter] === option.value ? "bg-red-50 text-red-700" : "text-slate-700 hover:bg-slate-50"}`}
                    >
                      <span>{option.label}</span>
                      {draftFilters[activeFilter] === option.value && <CheckIcon />}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-2">
                  {([
                    ["collectionDate", "Tanggal Pendataan"],
                    ["responsibleUnit", "Unit Penanggung Jawab"],
                    ["building", "Nama Gedung"],
                    ["room", "Nama Ruangan"],
                  ] as const).map(([field, label]) => (
                    <button
                      type="button"
                      key={field}
                      onClick={() => setActiveFilter(field)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <span>{label}{draftFilters[field] && <span className="ml-2 text-xs text-slate-500">({filterSelectionLabel(field, draftFilters[field])})</span>}</span>
                      <ChevronRightIcon />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <footer className="flex shrink-0 items-center justify-between border-t border-slate-200 px-5 py-4">
              <button
                type="button"
                onClick={() => setDraftFilters(emptyInventoryFilters)}
                className="rounded px-3 py-2 text-sm text-slate-500 hover:bg-slate-50"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={applyFilters}
                className="rounded-md bg-red-500 px-5 py-2 text-sm font-medium text-white hover:bg-red-600"
              >
                Done
              </button>
            </footer>
          </aside>
        </div>
      )}

      {isOpen && (
        <InventoryDrawer
          form={form}
          formDocumentation={formDocumentation}
          onGeneralChange={updateGeneralField}
          onGroupChange={updateGroup}
          documentationLoaded={documentationLoaded}
          isProcessingDocumentation={isProcessingDocumentation}
          documentationError={formDocumentationError}
          documentationMessage={formDocumentationMessage}
          onDocumentationChange={addFormDocumentation}
          onDocumentationRemove={removeFormDocumentation}
          onPreview={setPreviewImage}
          onClose={() => setIsOpen(false)}
          onSubmit={saveForm}
        />
      )}
      {previewImage && <ImagePreview src={previewImage} onClose={() => setPreviewImage(null)} />}
    </section>
  );
}

function InventoryRow({
  item,
  selected,
  selectionMode,
  checkedForDeletion,
  documentationThumbnail,
  onToggleSelection,
  onSelect,
  onPreview,
}: {
  item: InventoryItem;
  selected: boolean;
  selectionMode: boolean;
  checkedForDeletion: boolean;
  documentationThumbnail: string | null;
  onToggleSelection: () => void;
  onSelect: () => void;
  onPreview: (src: string) => void;
}) {
  return (
    <div className={`flex w-full items-center gap-3 border-b border-slate-200 px-3 py-2 ${selected ? "bg-red-50" : "hover:bg-slate-50"}`}>
      {selectionMode && (
        <input
          type="checkbox"
          checked={checkedForDeletion}
          onChange={onToggleSelection}
          aria-label={`Pilih ${item.name} untuk dihapus`}
          className="h-4 w-4 shrink-0 accent-red-500"
        />
      )}
      <button
        type="button"
        onClick={() => documentationThumbnail ? onPreview(documentationThumbnail) : onSelect()}
        aria-label={documentationThumbnail ? `Perbesar dokumentasi ${item.name}` : `Pilih ${item.name}; belum ada foto dokumentasi`}
        className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-slate-400"
      >
        {documentationThumbnail
          ? <img src={documentationThumbnail} alt={`Dokumentasi ${item.name}`} className="h-full w-full object-cover" />
          : <CameraIcon />}
      </button>
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-slate-800">{item.name}</p>
        {item.brand && <p className="mt-1 text-[11px] text-slate-500">{item.brand}</p>}
        </div>
        <span className="text-xs text-slate-700">{item.quantity}</span>
      </button>
    </div>
  );
}

function InventoryDetail({
  item,
  onEdit,
  onDelete,
  onClose,
  onPreview,
  documentation,
  documentationLoaded,
  isProcessingDocumentation,
  documentationError,
  documentationMessage,
  disableDelete,
  onAddDocumentation,
  onRemoveDocumentation,
}: {
  item: InventoryItem | null;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
  onPreview: (src: string) => void;
  documentation: string[];
  documentationLoaded: boolean;
  isProcessingDocumentation: boolean;
  documentationError: string;
  documentationMessage: string;
  disableDelete: boolean;
  onAddDocumentation: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveDocumentation: (index: number) => void;
}) {
  return (
    <aside className="min-h-0 border-t border-slate-200 bg-white lg:border-l lg:border-t-0">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-3">
        <button type="button" aria-label="Hapus barang" onClick={onDelete} disabled={!item || disableDelete} className={iconButton}><TrashIcon /></button>
        <button type="button" onClick={onEdit} disabled={!item || !documentationLoaded} className={editButton}>Edit</button>
        <button type="button" aria-label="Perbesar panel detail" disabled className={iconButton}><ExpandIcon /></button>
        <button type="button" aria-label="Tutup panel detail" onClick={onClose} disabled={!item} className={iconButton}><CloseIcon /></button>
      </div>
      {item ? (
        <div className="min-h-0 overflow-y-auto p-4">
          {item.image && (
            <button type="button" onClick={() => onPreview(item.image as string)} className="mb-4 block w-full overflow-hidden rounded border border-slate-200">
              <img src={item.image} alt="" className="max-h-48 w-full object-contain" />
            </button>
          )}
          <h2 className="mb-3 text-base font-medium text-slate-800">{item.name}</h2>
          <DetailValue label="Tahun Inventarisasi" value={item.inventoryYear} />
          <DetailValue label="Bulan Inventarisasi" value={item.inventoryMonth} />
          <DetailValue label="Tanggal Pendataan" value={item.collectionDate} />
          <DetailValue label="Unit Penanggung Jawab" value={item.responsibleUnit} />
          <DetailValue label="Nama Gedung" value={item.building} />
          <DetailValue label="Nama Ruangan" value={item.room || item.location} />
          <DetailValue label="Nama Barang" value={item.name} />
          <DetailValue label="Merek" value={item.brand} />
          <DetailValue label="Jumlah Total" value={String(item.quantity)} />
          <DetailValue label="Jml Kondisi Baik" value={String(item.good)} />
          <DetailValue label="Jml Kondisi Rusak" value={String(item.damaged)} />
          <DetailValue label="Jml Kondisi Hilang" value={String(item.missing)} />
          <section className="mt-4 border-t border-slate-100 pt-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-xs font-medium text-slate-700">Dokumentasi ({documentation.length})</h3>
              <DocumentationUploadButton
                disabled={!documentationLoaded || isProcessingDocumentation}
                isProcessing={isProcessingDocumentation}
                onChange={onAddDocumentation}
              />
            </div>
            {documentationError && <p role="alert" className="mb-3 text-xs text-red-600">{documentationError}</p>}
            {documentationMessage && <p role="status" className="mb-3 text-xs text-emerald-700">{documentationMessage}</p>}
            {!documentationLoaded ? (
              <p className="text-xs text-slate-500">Memuat dokumentasi...</p>
            ) : documentation.length === 0 ? (
              <p className="rounded border border-dashed border-slate-300 px-3 py-5 text-center text-xs text-slate-500">
                Belum ada gambar. Klik Tambah Dokumentasi untuk memilih gambar.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {documentation.map((image, index) => (
                  <div key={`${item.id}-documentation-${index}`} className="overflow-hidden rounded border border-slate-200">
                    <button
                      type="button"
                      onClick={() => onPreview(image)}
                      aria-label={`Perbesar dokumentasi ${index + 1}`}
                      className="block aspect-square w-full bg-slate-50"
                    >
                      <img src={image} alt={`Dokumentasi ${item.name} ${index + 1}`} className="h-full w-full object-cover" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveDocumentation(index)}
                      disabled={isProcessingDocumentation}
                      className="w-full border-t border-slate-200 px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Hapus gambar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
          <DetailValue label="Keterangan" value={item.notes} />
        </div>
      ) : <p className="p-4 text-sm text-slate-500">Pilih barang untuk melihat detail.</p>}
    </aside>
  );
}

function DocumentationUploadButton({
  disabled,
  isProcessing,
  onChange,
}: {
  disabled: boolean;
  isProcessing: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className={`inline-flex cursor-pointer items-center rounded border border-red-400 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 ${disabled ? "cursor-not-allowed opacity-50" : ""}`}>
      <input
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/jpg,image/png,image/webp"
        multiple
        disabled={disabled}
        onChange={onChange}
        className="sr-only"
      />
      {isProcessing ? "Menyimpan..." : "Tambah Dokumentasi"}
    </label>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3 border-b border-slate-100 py-2 text-xs"><span className="text-slate-500">{label}</span><span className="break-words text-slate-800">{value || "—"}</span></div>;
}

function ImagePreview({ src, onClose }: { src: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4">
      <div className="relative max-h-full max-w-4xl rounded bg-white p-2 shadow-2xl">
        <button type="button" aria-label="Tutup preview" onClick={onClose} className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-slate-700 shadow"><CloseIcon /></button>
        <img src={src} alt="" className="max-h-[90vh] max-w-full object-contain" />
      </div>
    </div>
  );
}

function InventoryDrawer({
  form,
  formDocumentation,
  onGeneralChange,
  onGroupChange,
  documentationLoaded,
  isProcessingDocumentation,
  documentationError,
  documentationMessage,
  onDocumentationChange,
  onDocumentationRemove,
  onPreview,
  onClose,
  onSubmit,
}: {
  form: InventoryForm;
  formDocumentation: string[][];
  onGeneralChange: (field: keyof Omit<InventoryForm, "items">, value: string) => void;
  onGroupChange: (index: number, field: keyof InventoryGroup, value: string | number) => void;
  documentationLoaded: boolean;
  isProcessingDocumentation: boolean;
  documentationError: string;
  documentationMessage: string;
  onDocumentationChange: (index: number, event: ChangeEvent<HTMLInputElement>) => void;
  onDocumentationRemove: (groupIndex: number, imageIndex: number) => void;
  onPreview: (src: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} disabled={isProcessingDocumentation} className={iconButton}><CloseIcon /></button>
          <h2 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">Form Inventarisasi</h2>
          <button type="button" onClick={onClose} disabled={isProcessingDocumentation} className={cancelButton}>Cancel</button>
          <button
            type="submit"
            form="inventory-form"
            disabled={!documentationLoaded || isProcessingDocumentation}
            className={saveButton}
          >
            Save
          </button>
        </div>

        <form id="inventory-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          <TextField label="Tahun Inventarisasi" value={form.year} onChange={(value) => onGeneralChange("year", value)} />
          <TextField label="Bulan Inventarisasi" value={form.month} onChange={(value) => onGeneralChange("month", value)} />
          <DatePickerField
            label="Tanggal Pendataan"
            value={form.collectionDate}
            onChange={(value) => onGeneralChange("collectionDate", value)}
          />
          <SelectField
            label="Unit Penanggung Jawab"
            value={form.responsibleUnit}
            options={responsibleUnitOptions}
            onChange={(value) => onGeneralChange("responsibleUnit", value)}
          />
          <SelectField
            label="Nama Gedung"
            value={form.building}
            options={buildingOptions}
            onChange={(value) => onGeneralChange("building", value)}
          />
          <TextField label="Nama Ruangan" value={form.room} onChange={(value) => onGeneralChange("room", value)} />
          {documentationError && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-xs text-red-600">{documentationError}</p>}
          {documentationMessage && <p role="status" className="rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{documentationMessage}</p>}
          {form.items.map((item, index) => (
            <InventoryGroupFields
              key={index}
              index={index}
              item={item}
              documentation={formDocumentation[index] ?? []}
              documentationLoaded={documentationLoaded}
              isProcessingDocumentation={isProcessingDocumentation}
              onChange={onGroupChange}
              onDocumentationChange={onDocumentationChange}
              onDocumentationRemove={onDocumentationRemove}
              onPreview={onPreview}
            />
          ))}
        </form>
      </aside>
    </div>
  );
}

function InventoryGroupFields({
  index,
  item,
  documentation,
  documentationLoaded,
  isProcessingDocumentation,
  onChange,
  onDocumentationChange,
  onDocumentationRemove,
  onPreview,
}: {
  index: number;
  item: InventoryGroup;
  documentation: string[];
  documentationLoaded: boolean;
  isProcessingDocumentation: boolean;
  onChange: (index: number, field: keyof InventoryGroup, value: string | number) => void;
  onDocumentationChange: (index: number, event: ChangeEvent<HTMLInputElement>) => void;
  onDocumentationRemove: (groupIndex: number, imageIndex: number) => void;
  onPreview: (src: string) => void;
}) {
  const numberField = (field: keyof InventoryGroup, label: string) => (
    <StepperField label={label} value={item[field] as number} onChange={(value) => onChange(index, field, value)} />
  );

  return (
    <fieldset className="space-y-4 border-t border-slate-200 pt-5">
      <legend className="text-sm font-medium text-slate-800">Barang {index + 1}</legend>
      <TextField label={`Nama Barang ${index + 1}`} value={item.name} onChange={(value) => onChange(index, "name", value)} />
      <TextField label={`Merk ${index + 1}`} value={item.brand} onChange={(value) => onChange(index, "brand", value)} />
      {numberField("total", `Jumlah Total ${index + 1}`)}
      <TextField label={`Tahun ${index + 1}`} value={item.year} onChange={(value) => onChange(index, "year", value)} />
      {numberField("good", `Jml Kondisi Baik ${index + 1}`)}
      {numberField("damaged", `Jml Kondisi Rusak ${index + 1}`)}
      {numberField("missing", `Jml Kondisi Hilang ${index + 1}`)}
      <div>
        <p className={fieldLabel}>{`Dokumentasi ${index + 1}`}</p>
        <label className={`mt-1 flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 px-3 text-xs text-slate-600 hover:bg-slate-50 ${!documentationLoaded || isProcessingDocumentation ? "cursor-not-allowed opacity-50" : ""}`}>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/jpg,image/png,image/webp"
            multiple
            disabled={!documentationLoaded || isProcessingDocumentation}
            onChange={(event) => onDocumentationChange(index, event)}
            className="sr-only"
          />
          <CameraIcon />
          <span>{isProcessingDocumentation ? "Membaca gambar..." : "Klik untuk memilih gambar (JPG, PNG, WebP; maks. 5 MB per gambar)"}</span>
        </label>
        {!documentationLoaded && <p className="mt-1 text-xs text-slate-500">Memuat dokumentasi tersimpan...</p>}
        {documentation.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-2">
            {documentation.map((image, imageIndex) => (
              <div key={`form-documentation-${index}-${imageIndex}`} className="overflow-hidden rounded border border-slate-200">
                <button
                  type="button"
                  onClick={() => onPreview(image)}
                  aria-label={`Perbesar dokumentasi ${imageIndex + 1} barang ${index + 1}`}
                  className="block aspect-square w-full bg-slate-50"
                >
                  <img src={image} alt={`Dokumentasi barang ${index + 1} ${imageIndex + 1}`} className="h-full w-full object-cover" />
                </button>
                <button
                  type="button"
                  onClick={() => onDocumentationRemove(index, imageIndex)}
                  disabled={isProcessingDocumentation}
                  className="w-full border-t border-slate-200 px-1 py-1 text-xs text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <TextField label={`Keterangan ${index + 1}`} value={item.notes} onChange={(value) => onChange(index, "notes", value)} />
    </fieldset>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className={fieldLabel}>{label}<input type="text" value={value} onChange={(event) => onChange(event.target.value)} className={inputStyle} /></label>;
}

function DatePickerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [displayMonth, setDisplayMonth] = useState(() => {
    const timestamp = parseInventoryDate(value) ?? 0;
    const selectedDate = new Date(timestamp);
    return new Date(selectedDate.getUTCFullYear(), selectedDate.getUTCMonth(), 1);
  });
  const pickerRef = useRef<HTMLDivElement>(null);
  const selectedTimestamp = parseInventoryDate(value);
  const daysInMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 0).getDate();
  const firstWeekday = (new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1).getDay() + 6) % 7;

  useEffect(() => {
    if (!isOpen) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isOpen]);

  function moveCalendar(monthOffset: number) {
    setDisplayMonth((current) => new Date(current.getFullYear(), current.getMonth() + monthOffset, 1));
  }

  function chooseDate(day: number) {
    onChange(formatCollectionDate(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day)));
    setIsOpen(false);
  }

  return (
    <label className={fieldLabel}>
      {label}
      <div className="relative mt-1" ref={pickerRef}>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => {
            if (isOpen) {
              setIsOpen(false);
              return;
            }
            const timestamp = parseInventoryDate(value);
            const date = timestamp === null ? new Date() : new Date(timestamp);
            setDisplayMonth(new Date(date.getUTCFullYear(), date.getUTCMonth(), 1));
            setIsOpen(true);
          }}
          className={`${inputStyle} mt-0 flex items-center justify-between bg-white text-left`}
        >
          <span className={value ? "text-slate-800" : "text-slate-400"}>{value || "Pilih tanggal"}</span>
          <CalendarIcon />
        </button>
        {isOpen && (
          <div
            role="dialog"
            aria-label="Pilih tanggal pendataan"
            className="absolute left-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-3rem))] rounded-lg border border-slate-200 bg-white p-3 shadow-xl"
          >
            <div className="mb-3 flex items-center justify-between gap-1">
              <button
                type="button"
                aria-label="Tahun sebelumnya"
                onClick={() => moveCalendar(-12)}
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
              >
                <PreviousYearIcon />
              </button>
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => moveCalendar(-1)}
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
              >
                <ChevronLeftIcon />
              </button>
              <p className="min-w-0 flex-1 text-center text-sm font-medium text-slate-800">
                {collectionDateMonthNames[displayMonth.getMonth()]} {displayMonth.getFullYear()}
              </p>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => moveCalendar(1)}
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
              >
                <ChevronRightIcon />
              </button>
              <button
                type="button"
                aria-label="Tahun berikutnya"
                onClick={() => moveCalendar(12)}
                className="rounded p-1 text-slate-600 hover:bg-slate-100"
              >
                <NextYearIcon />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-slate-500">
              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((weekday) => (
                <span key={weekday} className="py-1">{weekday}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstWeekday }, (_, index) => (
                <span key={`empty-${index}`} aria-hidden="true" />
              ))}
              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const dateTimestamp = Date.UTC(displayMonth.getFullYear(), displayMonth.getMonth(), day);
                const isSelected = selectedTimestamp === dateTimestamp;
                return (
                  <button
                    type="button"
                    key={day}
                    aria-label={`${day} ${collectionDateMonthNames[displayMonth.getMonth()]} ${displayMonth.getFullYear()}`}
                    aria-pressed={isSelected}
                    onClick={() => chooseDate(day)}
                    className={`h-9 rounded-md text-xs ${isSelected ? "bg-red-500 font-semibold text-white" : "text-slate-700 hover:bg-red-50 hover:text-red-600"}`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </label>
  );
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return (
    <label className={fieldLabel}>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className={inputStyle}>
        <option value="">Pilih...</option>
        {value && !options.includes(value) && <option value={value}>{value}</option>}
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function StepperField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div className="mt-1 flex items-center rounded-md border border-slate-300">
        <input type="number" value={value} readOnly className="min-w-0 flex-1 px-3 py-2 text-sm text-slate-800 outline-none" />
        <button type="button" aria-label={`Kurangi ${label}`} onClick={() => onChange(Math.max(0, value - 1))} className={stepperButton}>−</button>
        <button type="button" aria-label={`Tambah ${label}`} onClick={() => onChange(value + 1)} className={stepperButton}>+</button>
      </div>
    </div>
  );
}

function cloneForm(form: InventoryForm): InventoryForm {
  return { ...form, items: form.items.map((item) => ({ ...item })) };
}

function uniqueInventoryValues(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)))
    .sort((left, right) => left.localeCompare(right));
}

function filterLabel(field: keyof InventoryFilters): string {
  const labels: Record<keyof InventoryFilters, string> = {
    collectionDate: "Tanggal Pendataan",
    responsibleUnit: "Unit Penanggung Jawab",
    building: "Nama Gedung",
    room: "Nama Ruangan",
  };
  return labels[field];
}

function getFilterOptions(
  field: keyof InventoryFilters,
  roomOptions: string[],
): { value: string; label: string }[] {
  const values: Record<Exclude<keyof InventoryFilters, "collectionDate" | "room">, string[]> = {
    responsibleUnit: responsibleUnitOptions,
    building: buildingOptions,
  };
  if (field === "collectionDate") {
    return [
      { value: "ascending", label: "Ascending" },
      { value: "descending", label: "Descending" },
    ];
  }
  const options = field === "room" ? roomOptions : values[field];
  return options.map((value) => ({ value, label: value }));
}

function filterSelectionLabel(field: keyof InventoryFilters, value: string): string {
  if (field === "collectionDate") {
    return value === "ascending" ? "Ascending" : "Descending";
  }
  return value;
}

function getVisibleInventoryItems(
  items: InventoryItem[],
  category: string,
  filters: InventoryFilters,
): InventoryItem[] {
  const visibleItems = items.filter((item) =>
    (category === "All" || item.category === category)
    && matchesInventoryFilters(item, filters),
  );
  if (!filters.collectionDate) return visibleItems;

  const direction = filters.collectionDate === "ascending" ? 1 : -1;
  return visibleItems.sort((left, right) => {
    const leftDate = parseInventoryDate(left.collectionDate);
    const rightDate = parseInventoryDate(right.collectionDate);
    if (leftDate === null && rightDate === null) return 0;
    if (leftDate === null) return 1;
    if (rightDate === null) return -1;
    return (leftDate - rightDate) * direction;
  });
}

function parseInventoryDate(value: string): number | null {
  const normalized = value.trim().toLowerCase();
  const monthNumbers: Record<string, number> = {
    januari: 0, jan: 0, january: 0,
    februari: 1, feb: 1, february: 1,
    maret: 2, mar: 2, march: 2,
    april: 3, apr: 3,
    mei: 4, may: 4,
    juni: 5, jun: 5, june: 5,
    juli: 6, jul: 6, july: 6,
    agustus: 7, agu: 7, aug: 7, august: 7,
    september: 8, sep: 8,
    oktober: 9, okt: 9, oct: 9, october: 9,
    november: 10, nov: 10,
    desember: 11, des: 11, dec: 11, december: 11,
  };
  const isoDate = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const numericDate = normalized.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  const namedDate = normalized.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  let year: number;
  let month: number;
  let day: number;

  if (isoDate) {
    year = Number(isoDate[1]);
    month = Number(isoDate[2]) - 1;
    day = Number(isoDate[3]);
  } else if (numericDate) {
    day = Number(numericDate[1]);
    month = Number(numericDate[2]) - 1;
    year = Number(numericDate[3]);
  } else if (namedDate && monthNumbers[namedDate[2]] !== undefined) {
    day = Number(namedDate[1]);
    month = monthNumbers[namedDate[2]];
    year = Number(namedDate[3]);
  } else {
    const timestamp = Date.parse(value);
    return Number.isNaN(timestamp) ? null : timestamp;
  }

  const timestamp = Date.UTC(year, month, day);
  const parsed = new Date(timestamp);
  return parsed.getUTCFullYear() === year
    && parsed.getUTCMonth() === month
    && parsed.getUTCDate() === day
    ? timestamp
    : null;
}

function formatCollectionDate(date: Date): string {
  return `${date.getDate()} ${collectionDateMonthNames[date.getMonth()]} ${date.getFullYear()}`;
}

function matchesInventoryFilters(item: InventoryItem, filters: InventoryFilters): boolean {
  return (!filters.responsibleUnit || item.responsibleUnit === filters.responsibleUnit)
    && (!filters.building || item.building === filters.building)
    && (!filters.room || (item.room.trim() || item.location.trim()) === filters.room);
}

function createEmptyDocumentationGroups(): string[][] {
  return Array.from({ length: 7 }, () => []);
}

function getItemDocumentation(
  item: InventoryItem,
  documentationByItem: InventoryDocumentationByItem,
): string[] {
  return documentationByItem[item.id] ?? (item.documentation ? [item.documentation] : []);
}

function validateDocumentationFiles(files: File[]) {
  const validFiles: File[] = [];
  const rejectedFiles: string[] = [];

  for (const file of files) {
    if (!allowedDocumentationImageTypes.has(file.type)) {
      rejectedFiles.push(`${file.name} (format tidak didukung)`);
    } else if (file.size > maxDocumentationImageSize) {
      rejectedFiles.push(`${file.name} (lebih dari 5 MB)`);
    } else {
      validFiles.push(file);
    }
  }

  return { validFiles, rejectedFiles };
}

async function readDocumentationFiles(files: File[]) {
  const images: string[] = [];
  const unreadableFiles: string[] = [];

  for (const file of files) {
    try {
      images.push(await readImageAsDataUrl(file));
    } catch {
      unreadableFiles.push(file.name);
    }
  }

  return { images, unreadableFiles };
}

function readInventoryDocumentation(): InventoryDocumentationByItem {
  const saved = window.localStorage.getItem(inventoryDocumentationStorageKey);
  if (!saved) return {};

  const parsed: unknown = JSON.parse(saved);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Format dokumentasi inventaris tidak valid.");
  }

  const documentation: InventoryDocumentationByItem = {};
  for (const [itemId, images] of Object.entries(parsed)) {
    if (!Array.isArray(images) || !images.every((image) => typeof image === "string")) {
      throw new Error("Data dokumentasi inventaris tidak valid.");
    }
    documentation[itemId] = images;
  }
  return documentation;
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Hasil pembacaan gambar bukan Data URL."));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("Gambar tidak dapat dibaca."));
    reader.onabort = () => reject(new Error("Pembacaan gambar dibatalkan."));
    reader.readAsDataURL(file);
  });
}

function formFromItem(item: InventoryItem): InventoryForm {
  return {
    year: item.inventoryYear,
    month: item.inventoryMonth,
    collectionDate: item.collectionDate,
    responsibleUnit: item.responsibleUnit,
    building: item.building,
    room: item.room,
    items: [
      {
        name: item.name,
        brand: item.brand,
        total: item.quantity,
        year: item.itemYear,
        good: item.good,
        damaged: item.damaged,
        missing: item.missing,
        notes: item.notes,
      },
      ...Array.from({ length: 6 }, emptyGroup),
    ],
  };
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const editButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";
const stepperButton = "px-2 text-xl leading-none text-slate-600 hover:text-slate-900";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function CalendarIcon() { return <Icon><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" strokeLinecap="round" /></Icon>; }
function ChevronLeftIcon() { return <Icon><path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function PreviousYearIcon() { return <Icon><path d="m11 17-5-5 5-5M18 17l-5-5 5-5" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function NextYearIcon() { return <Icon><path d="m13 7 5 5-5 5M6 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function FilterIcon() { return <Icon><path d="M4 6h16M7 12h10m-7 6h4" strokeLinecap="round" /></Icon>; }
function BackArrowIcon() { return <Icon><path d="m15 18-6-6 6-6M9 12h11" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function ChevronRightIcon() { return <Icon><path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function CheckIcon() { return <Icon><path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4M4 4l6 6M20 4l-6 6M4 20l6-6M20 20l-6-6" /></Icon>; }
