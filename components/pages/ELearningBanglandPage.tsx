"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

type Attachment = {
  name: string;
  type: string;
  dataUrl: string;
};

type LearningRecord = {
  id: string;
  publishedAt: string;
  title: string;
  header: Attachment | null;
  texts: string[];
  images: Array<Attachment | null>;
};

type LearningForm = Omit<LearningRecord, "id">;

type DisplayMaterial = { data: LearningRecord; key: string };

const STORAGE_KEY = "oss-tanjung-api:e-learning-bangland:v1";

export default function ELearningBanglandPage() {
  const [items, setItems] = useState<LearningRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingUploads, setPendingUploads] = useState(0);
  const [query, setQuery] = useState("");
  const [publishedFilter, setPublishedFilter] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<LearningForm>(createEmptyForm);
  const [detailKey, setDetailKey] = useState<string | null>(null);
  const [detailExpanded, setDetailExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          const parsed: unknown = JSON.parse(saved);
          if (!Array.isArray(parsed) || !parsed.every(isLearningRecord)) {
            throw new Error("Data E-Learning BANGLAND tersimpan memiliki format yang tidak valid; data tidak diubah.");
          }
          setItems(parsed);
        }
      } catch (error) {
        setStorageError(error instanceof Error ? error.message : "Data E-Learning BANGLAND tidak dapat dimuat.");
      } finally {
        setIsLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const materials = useMemo<DisplayMaterial[]>(() => items.map((data) => ({
    data,
    key: `saved:${data.id}`,
  })), [items]);
  const visibleMaterials = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return materials.filter((material) => {
      if (normalizedQuery) {
        const content = [material.data.title, ...material.data.texts].join(" ");
        if (!content.toLocaleLowerCase().includes(normalizedQuery)) return false;
      }
      if (publishedFilter && !material.data.publishedAt.toLocaleLowerCase().includes(publishedFilter.trim().toLocaleLowerCase())) return false;
      return true;
    });
  }, [materials, publishedFilter, query]);
  const selectedMaterial = materials.find((material) => material.key === detailKey) ?? null;
  const detailIndex = visibleMaterials.findIndex((material) => material.key === detailKey);

  function persistItems(nextItems: LearningRecord[]) {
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
      setStorageError("Penyimpanan browser tidak tersedia atau penuh. Kurangi ukuran gambar atau hapus data lama, lalu coba lagi.");
      return false;
    }
  }

  function openAddForm() {
    setFormMode("add");
    setEditingId(null);
    setForm(createEmptyForm());
    setFormError(null);
    setFormOpen(true);
    setDetailKey(null);
  }

  function openEditForm(item: LearningRecord) {
    setFormMode("edit");
    setEditingId(item.id);
    setForm({
      publishedAt: item.publishedAt,
      title: item.title,
      header: item.header,
      texts: [...item.texts],
      images: [...item.images],
    });
    setFormError(null);
    setFormOpen(true);
    setDetailKey(null);
  }

  async function readAttachment(file: File, target: "header" | number) {
    if (!file.type.startsWith("image/")) {
      setFormError("Pilih file gambar untuk materi.");
      return;
    }
    setPendingUploads((count) => count + 1);
    setFormError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const attachment = { name: file.name, type: file.type, dataUrl };
      setForm((current) => {
        if (target === "header") return { ...current, header: attachment };
        const images = [...current.images];
        images[target] = attachment;
        return { ...current, images };
      });
    } catch {
      setFormError("Gambar tidak dapat dibaca.");
    } finally {
      setPendingUploads((count) => Math.max(0, count - 1));
    }
  }

  function updateText(index: number, value: string) {
    setForm((current) => {
      const texts = [...current.texts];
      texts[index] = value;
      return { ...current, texts };
    });
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingUploads > 0) {
      setFormError("Tunggu sampai gambar selesai dibaca sebelum menyimpan.");
      return;
    }
    const publishedAt = form.publishedAt.trim();
    if (!publishedAt) {
      setFormError("Tanggal Terbit wajib diisi.");
      return;
    }
    const title = form.title.trim();
    const record: LearningRecord = {
      id: editingId ?? window.crypto.randomUUID(),
      ...form,
      publishedAt,
      title,
      texts: form.texts.map((text) => text.trim()),
    };
    const nextItems = formMode === "edit"
      ? items.map((item) => item.id === editingId ? record : item)
      : [record, ...items];
    if (!persistItems(nextItems)) {
      setFormError("Materi tidak tersimpan. Periksa pesan penyimpanan dan coba lagi.");
      return;
    }
    setFormOpen(false);
    setEditingId(null);
  }

  function deleteItem(id: string) {
    if (!window.confirm("Hapus materi E-Learning BANGLAND ini?")) return;
    if (persistItems(items.filter((item) => item.id !== id))) {
      setSelectedIds((current) => current.filter((selectedId) => selectedId !== id));
      if (detailKey === `saved:${id}`) setDetailKey(null);
    }
  }

  function deleteSelected() {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Hapus ${selectedIds.length} materi terpilih?`)) return;
    const selected = new Set(selectedIds);
    if (persistItems(items.filter((item) => !selected.has(item.id)))) {
      setSelectedIds([]);
      setSelectMode(false);
    }
  }

  function openDetail(key: string) {
    setDetailKey(key);
    setDetailExpanded(false);
  }

  function navigateDetail(direction: -1 | 1) {
    if (detailIndex < 0) return;
    const next = visibleMaterials[detailIndex + direction];
    if (next) setDetailKey(next.key);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/bangland-aab" className="transition-colors hover:text-blue-600">BANGLAND AAB</Link><span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">E-Learning Bangland</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" disabled={!isLoaded} aria-label="Tambah materi" onClick={openAddForm} className={addButton}>+ Add</button>
            <button type="button" aria-expanded={filterOpen} aria-label="Filter" onClick={() => setFilterOpen((value) => !value)} className={iconButton}><FilterIcon /></button>
            <button type="button" disabled={!isLoaded} aria-pressed={selectMode} onClick={() => { setSelectMode((value) => !value); setSelectedIds([]); }} className={toolbarButton}>{selectMode ? "Cancel select" : "Select"}</button>
            {selectMode && <button type="button" disabled={selectedIds.length === 0} onClick={deleteSelected} className={iconButton} aria-label="Hapus materi terpilih"><TrashIcon /></button>}
          </div>
        </header>

        <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <label className="relative block max-w-md">
            <SearchIcon />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search E-Learning Bangland" className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100" />
          </label>
        </div>

        {filterOpen && (
          <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
            <label className={fieldLabel}>Tanggal Terbit<input type="search" value={publishedFilter} onChange={(event) => setPublishedFilter(event.target.value)} placeholder="Cari tanggal terbit" className="mt-1 block w-full max-w-xs rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800" /></label>
          </div>
        )}
        {(storageError || !isLoaded) && <p role="status" className={statusMessage}>{storageError ?? "Memuat materi tersimpan..."}</p>}

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {!isLoaded ? (
            <div className="flex min-h-48 items-center justify-center rounded-md bg-white text-sm text-slate-500">Memuat materi tersimpan...</div>
          ) : visibleMaterials.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-md bg-white px-6 text-center text-sm text-slate-500">
              {items.length === 0 ? "Belum ada materi. Pilih Add untuk menambahkan materi." : "Tidak ada materi yang cocok."}
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {visibleMaterials.map((material) => (
                <MaterialCard
                  key={material.key}
                  material={material}
                  selectable={selectMode}
                  selected={selectedIds.includes(material.data.id)}
                  onSelect={(checked) => setSelectedIds((current) => checked ? [...current, material.data.id] : current.filter((id) => id !== material.data.id))}
                  onOpen={() => openDetail(material.key)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedMaterial && (
        <LearningDetail
          material={selectedMaterial}
          expanded={detailExpanded}
          canPrevious={detailIndex > 0}
          canNext={detailIndex >= 0 && detailIndex < visibleMaterials.length - 1}
          onClose={() => setDetailKey(null)}
          onEdit={() => openEditForm(selectedMaterial.data)}
          onDelete={() => deleteItem(selectedMaterial.data.id)}
          onPrevious={() => navigateDetail(-1)}
          onNext={() => navigateDetail(1)}
          onToggleExpand={() => setDetailExpanded((value) => !value)}
        />
      )}
      {formOpen && (
        <LearningDrawer
          mode={formMode}
          form={form}
          error={formError}
          pendingUploads={pendingUploads}
          onChange={setForm}
          onTextChange={updateText}
          onUpload={(target, file) => void readAttachment(file, target)}
          onRemoveHeader={() => setForm((current) => ({ ...current, header: null }))}
          onRemoveImage={(index) => setForm((current) => {
            const images = [...current.images];
            images[index] = null;
            return { ...current, images };
          })}
          onClose={() => { setFormOpen(false); setFormError(null); }}
          onSubmit={submitForm}
        />
      )}
    </section>
  );
}

function MaterialCard({ material, selectable = false, selected = false, onSelect, onOpen }: {
  material: DisplayMaterial;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (checked: boolean) => void;
  onOpen: () => void;
}) {
  const title = material.data.title;
  const cover = material.data.header?.dataUrl;
  return (
    <article className="overflow-hidden rounded-sm border border-slate-300 bg-white">
      {selectable && onSelect && (
        <label className="flex items-center gap-2 px-3 pt-3 text-xs text-slate-600">
          <input type="checkbox" checked={selected} onChange={(event) => onSelect(event.target.checked)} />
          Pilih materi
        </label>
      )}
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <span className="relative block aspect-[1.25] w-full bg-slate-100">
          {cover ? <Image src={cover} alt={title} fill unoptimized className="object-cover" /> : <span className="flex h-full items-center justify-center text-slate-400"><CameraIcon /></span>}
        </span>
        <span className="block px-2 py-2 text-xs text-slate-700">{title || "Materi tanpa judul"}</span>
      </button>
    </article>
  );
}

function LearningDrawer({
  mode, form, error, pendingUploads, onChange, onTextChange, onUpload, onRemoveHeader, onRemoveImage, onClose, onSubmit,
}: {
  mode: "add" | "edit";
  form: LearningForm;
  error: string | null;
  pendingUploads: number;
  onChange: (value: LearningForm) => void;
  onTextChange: (index: number, value: string) => void;
  onUpload: (target: "header" | number, file: File) => void;
  onRemoveHeader: () => void;
  onRemoveImage: (index: number) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B E-LEARNING Form</h1>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" form="e-learning-bangland-form" disabled={pendingUploads > 0} className={saveButton}>Save</button>
        </div>
        <form id="e-learning-bangland-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          {error && <p role="alert" className={errorMessage}>{error}</p>}
          <label className={fieldLabel}>Tanggal Terbit*<input required type="text" value={form.publishedAt} onChange={(event) => onChange({ ...form, publishedAt: event.target.value })} placeholder="Published on" className={inputStyle} /></label>
          <label className={fieldLabel}>Judul<input type="text" value={form.title} onChange={(event) => onChange({ ...form, title: event.target.value })} className={inputStyle} /></label>
          <AttachmentInput label="Header" attachment={form.header} onUpload={(file) => onUpload("header", file)} onRemove={onRemoveHeader} />
          {form.texts.map((text, index) => (
            <label key={`text-${index}`} className={fieldLabel}>
              {`Text_${index + 1}`}
              <textarea rows={3} value={text} onChange={(event) => onTextChange(index, event.target.value)} className={inputStyle} />
            </label>
          ))}
          {form.images.map((image, index) => (
            <AttachmentInput key={`image-${index}`} label={`Images_${index + 1}`} attachment={image} onUpload={(file) => onUpload(index, file)} onRemove={() => onRemoveImage(index)} />
          ))}
          {pendingUploads > 0 && <p role="status" className="text-xs text-slate-500">Membaca {pendingUploads} gambar...</p>}
          <span className="sr-only">{mode === "edit" ? "Edit mode" : "Add mode"}</span>
        </form>
      </aside>
    </div>
  );
}

function AttachmentInput({ label, attachment, onUpload, onRemove }: {
  label: string;
  attachment: Attachment | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <label className="mt-1 flex min-h-12 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-slate-300 p-3 text-slate-500 hover:bg-slate-50">
        {attachment ? <Image src={attachment.dataUrl} alt={attachment.name} width={480} height={320} unoptimized className="max-h-56 w-auto object-contain" /> : <CameraIcon />}
        <span className="text-xs">{attachment ? attachment.name : "Pilih gambar"}</span>
        <input type="file" accept="image/*" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (file) onUpload(file); }} className="sr-only" />
      </label>
      {attachment && <button type="button" onClick={onRemove} className="mt-2 text-xs text-red-600">Hapus gambar</button>}
    </div>
  );
}

function LearningDetail({ material, expanded, canPrevious, canNext, onClose, onEdit, onDelete, onPrevious, onNext, onToggleExpand }: {
  material: DisplayMaterial;
  expanded: boolean;
  canPrevious: boolean;
  canNext: boolean;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleExpand: () => void;
}) {
  const title = material.data.title;
  const header = material.data.header?.dataUrl;
  const texts = material.data.texts;
  const images = material.data.images;
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-slate-900/45 p-0 sm:p-6">
      <section className={`mx-auto flex min-h-full flex-col bg-white shadow-2xl ${expanded ? "max-w-none" : "max-w-5xl"}`}>
        <header className="sticky top-0 z-10 flex justify-end gap-2 border-b border-slate-200 bg-white p-3">
          <button type="button" aria-label="Kembali ke daftar" onClick={onClose} className={iconButton}><CloseIcon /></button>
          {onDelete && <button type="button" aria-label="Hapus materi" onClick={onDelete} className={iconButton}><TrashIcon /></button>}
          {onEdit && <button type="button" onClick={onEdit} className={saveButton}>Edit</button>}
          <button type="button" disabled={!canPrevious} aria-label="Materi sebelumnya" onClick={onPrevious} className={iconButton}><ChevronLeftIcon /></button>
          <button type="button" disabled={!canNext} aria-label="Materi berikutnya" onClick={onNext} className={iconButton}><ChevronRightIcon /></button>
          <button type="button" aria-label={expanded ? "Perkecil detail" : "Perbesar detail"} onClick={onToggleExpand} className={iconButton}><ExpandIcon /></button>
        </header>
        <div className="space-y-5 p-5 sm:p-8">
          <DetailValue label="Tanggal Terbit" value={material.data.publishedAt} />
          <DetailValue label="Judul" value={title} />
          <div>
            <p className={fieldLabel}>Header</p>
            {header ? <Image src={header} alt={title} width={800} height={600} unoptimized className="mt-2 max-h-[32rem] w-auto max-w-full object-contain" /> : <p className="mt-1 text-sm text-slate-500">—</p>}
          </div>
          {texts.map((text, index) => text && <DetailValue key={`text-${index}`} label={`Text_${index + 1}`} value={text} />)}
          {images.map((image, index) => image && (
            <div key={`image-${index}`}>
              <p className={fieldLabel}>{`Images_${index + 1}`}</p>
              <Image src={image.dataUrl} alt={image.name} width={800} height={600} unoptimized className="mt-2 max-h-[32rem] w-auto max-w-full object-contain" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return <div><p className={fieldLabel}>{label}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">{value || "—"}</p></div>;
}

function createEmptyForm(): LearningForm {
  return {
    publishedAt: "",
    title: "",
    header: null,
    texts: Array.from({ length: 10 }, () => ""),
    images: Array.from({ length: 5 }, () => null),
  };
}

function isLearningRecord(value: unknown): value is LearningRecord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.publishedAt === "string" &&
    typeof item.title === "string" && (item.header === null || isAttachment(item.header)) &&
    Array.isArray(item.texts) && item.texts.length === 10 && item.texts.every((text) => typeof text === "string") &&
    Array.isArray(item.images) && item.images.length === 5 && item.images.every((image) => image === null || isAttachment(image));
}

function isAttachment(value: unknown): value is Attachment {
  if (typeof value !== "object" || value === null) return false;
  const attachment = value as Record<string, unknown>;
  return typeof attachment.name === "string" && typeof attachment.type === "string" &&
    typeof attachment.dataUrl === "string" && attachment.dataUrl.startsWith("data:image/");
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Invalid image result"));
    reader.onerror = () => reject(reader.error ?? new Error("Image read failed"));
    reader.readAsDataURL(file);
  });
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const iconButton = "rounded p-1.5 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";
const toolbarButton = "rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50";
const statusMessage = "border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900";
const errorMessage = "rounded-md bg-red-50 p-3 text-sm text-red-700";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}
function SearchIcon() { return <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Icon></span>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CloseIcon() { return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function ChevronLeftIcon() { return <Icon><path d="m15 18-6-6 6-6" /></Icon>; }
function ChevronRightIcon() { return <Icon><path d="m9 18 6-6-6-6" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /></Icon>; }
