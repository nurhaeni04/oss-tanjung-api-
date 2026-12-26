"use client";

import { FormEvent, useMemo, useState } from "react";
import type { ReactNode } from "react";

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
  const [form, setForm] = useState<InventoryForm>(cloneForm(initialForm));
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const visibleItems = useMemo(
    () => selectedCategory === "All" ? items : items.filter((item) => item.category === selectedCategory),
    [items, selectedCategory],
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

  function openForm() {
    setForm(cloneForm(initialForm));
    setEditingId(null);
    setIsOpen(true);
  }

  function openEditForm() {
    if (!selectedItem) return;
    setForm(formFromItem(selectedItem));
    setEditingId(selectedItem.id);
    setIsOpen(true);
  }

  function selectCategory(category: string) {
    setSelectedCategory(category);
    const nextItem = category === "All" ? items[0] : items.find((item) => item.category === category);
    setSelectedId(nextItem?.id ?? null);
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

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const category = selectedCategory === "All" ? "Administrasi" : selectedCategory;
    const location = form.room.trim() || "Inventaris Baru";
    const timestamp = Date.now();
    const firstItem = form.items[0];

    if (editingId) {
      if (firstItem.name.trim()) {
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
      return;
    }

    const savedItems = form.items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.name.trim())
      .map(({ item, index }) => ({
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

    if (savedItems.length > 0) {
      setItems((current) => [...current, ...savedItems]);
      setSelectedId(savedItems[0].id);
    }
    setIsOpen(false);
  }

  function deleteSelectedItem() {
    if (!selectedItem) return;
    const confirmed = window.confirm(`Hapus barang "${selectedItem.name}"?`);
    if (!confirmed) return;
    const nextItem = visibleItems.find((item) => item.id !== selectedItem.id) ?? null;
    setItems((current) => current.filter((item) => item.id !== selectedItem.id));
    setSelectedId(nextItem?.id ?? null);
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
                      {roomItems.map((item) => <InventoryRow key={item.id} item={item} selected={item.id === selectedItem?.id} onSelect={() => setSelectedId(item.id)} />)}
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
          />
        </div>
      </div>

      {isOpen && (
        <InventoryDrawer
          form={form}
          onGeneralChange={updateGeneralField}
          onGroupChange={updateGroup}
          onClose={() => setIsOpen(false)}
          onSubmit={saveForm}
        />
      )}
      {previewImage && <ImagePreview src={previewImage} onClose={() => setPreviewImage(null)} />}
    </section>
  );
}

function InventoryRow({ item, selected, onSelect }: { item: InventoryItem; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} className={`flex w-full items-center gap-3 border-b border-slate-200 px-3 py-2 text-left ${selected ? "bg-red-50" : "hover:bg-slate-50"}`}>
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-slate-100 text-slate-400">
        {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <span className="text-xs">—</span>}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-slate-800">{item.name}</p>
        {item.brand && <p className="mt-1 text-[11px] text-slate-500">{item.brand}</p>}
      </div>
      <span className="text-xs text-slate-700">{item.quantity}</span>
    </button>
  );
}

function InventoryDetail({
  item,
  onEdit,
  onDelete,
  onClose,
  onPreview,
}: {
  item: InventoryItem | null;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
  onPreview: (src: string) => void;
}) {
  return (
    <aside className="min-h-0 border-t border-slate-200 bg-white lg:border-l lg:border-t-0">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-3">
        <button type="button" aria-label="Hapus barang" onClick={onDelete} disabled={!item} className={iconButton}><TrashIcon /></button>
        <button type="button" onClick={onEdit} disabled={!item} className={editButton}>Edit</button>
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
          <DetailValue label="Dokumentasi" value={item.documentation ? "Tersedia" : "Belum tersedia"} />
          <DetailValue label="Keterangan" value={item.notes} />
        </div>
      ) : <p className="p-4 text-sm text-slate-500">Pilih barang untuk melihat detail.</p>}
    </aside>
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
  onGeneralChange,
  onGroupChange,
  onClose,
  onSubmit,
}: {
  form: InventoryForm;
  onGeneralChange: (field: keyof Omit<InventoryForm, "items">, value: string) => void;
  onGroupChange: (index: number, field: keyof InventoryGroup, value: string | number) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h2 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">Form Inventarisasi</h2>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" form="inventory-form" className={saveButton}>Save</button>
        </div>

        <form id="inventory-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          <TextField label="Tahun Inventarisasi" value={form.year} onChange={(value) => onGeneralChange("year", value)} />
          <TextField label="Bulan Inventarisasi" value={form.month} onChange={(value) => onGeneralChange("month", value)} />
          <TextField label="Tanggal Pendataan" value={form.collectionDate} onChange={(value) => onGeneralChange("collectionDate", value)} />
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
          {form.items.map((item, index) => (
            <InventoryGroupFields key={index} index={index} item={item} onChange={onGroupChange} />
          ))}
        </form>
      </aside>
    </div>
  );
}

function InventoryGroupFields({ index, item, onChange }: { index: number; item: InventoryGroup; onChange: (index: number, field: keyof InventoryGroup, value: string | number) => void }) {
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
        <div className="mt-1 flex h-14 items-center justify-center rounded-md border border-slate-300 text-slate-500"><CameraIcon /></div>
      </div>
      <TextField label={`Keterangan ${index + 1}`} value={item.notes} onChange={(value) => onChange(index, "notes", value)} />
    </fieldset>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className={fieldLabel}>{label}<input type="text" value={value} onChange={(event) => onChange(event.target.value)} className={inputStyle} /></label>;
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
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 4H4v4M16 4h4v4M20 16v4h-4M4 16v4h4M4 4l6 6M20 4l-6 6M4 20l6-6M20 20l-6-6" /></Icon>; }
