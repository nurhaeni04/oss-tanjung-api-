"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import SignaturePad from "@/components/pages/avsec/SignaturePad";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

type BarangItem = {
  id: number;
  date: string;
  dateLabel: string;
  itemName: string;
  ownerName: string;
  received: number;
  unit: number;
  receiver: string;
  signature: string | null;
  documentation: string | null;
  status: string;
};

type BarangForm = Omit<BarangItem, "id" | "dateLabel">;

const demoDocumentation =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 420'%3E%3Crect width='640' height='420' fill='%23e2e8f0'/%3E%3Crect y='270' width='640' height='150' fill='%2394a3b8'/%3E%3Cpath d='M0 300 190 190l130 52 120-102 200 112v168H0Z' fill='%23cbd5e1'/%3E%3Crect x='40' y='60' width='170' height='110' fill='%23f8fafc'/%3E%3C/svg%3E";

const demoItems: BarangItem[] = [
  {
    id: 1,
    date: "2026-08-20",
    dateLabel: "20/8/2026",
    itemName: "paket",
    ownerName: "ismi",
    received: 1,
    unit: 0,
    receiver: "Fahrul Muslaini",
    signature: null,
    documentation: demoDocumentation,
    status: "Belum Diambil",
  },
  {
    id: 2,
    date: "2026-08-19",
    dateLabel: "19/8/2026",
    itemName: "Dokumen",
    ownerName: "Pemilik Demo",
    received: 2,
    unit: 1,
    receiver: "—",
    signature: null,
    documentation: demoDocumentation,
    status: "Belum Diambil",
  },
];

const emptyForm: BarangForm = {
  date: "",
  itemName: "",
  ownerName: "",
  received: 0,
  unit: 0,
  receiver: "",
  signature: null,
  documentation: null,
  status: "",
};

export default function BarangPosDepanPage() {
  const [items, setItems] = useState<BarangItem[]>(demoItems);
  const selection = useSelectionMode<number>();
  const [selectedId, setSelectedId] = useState<number | null>(demoItems[0]?.id ?? null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<BarangForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;
  const selectedIndex = selectedId === null ? -1 : items.findIndex((item) => item.id === selectedId);

  function openAddForm() {
    setForm({ ...emptyForm });
    setFormError(null);
    setActionMessage(null);
    setFormMode("add");
  }

  function openEditForm() {
    if (!selectedItem) return;
    setForm(toForm(selectedItem));
    setFormError(null);
    setFormMode("edit");
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !form.date ||
      !form.itemName ||
      !form.ownerName ||
      !form.receiver ||
      !form.status ||
      (formMode === "add" && !form.signature)
    ) {
      setFormError("Lengkapi field yang memiliki tanda wajib dan tersedia pada form.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) =>
        current.map((item) => (item.id === selectedId ? { ...item, ...form } : item)),
      );
    } else {
      const newItem: BarangItem = {
        id: Date.now(),
        dateLabel: formatDate(form.date),
        ...form,
      };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }
    closeForm();
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus data Barang Pos Depan yang dipilih?")) return;
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => (current === id ? remaining[0]?.id ?? null : current));
  }

  function updateField<K extends keyof BarangForm>(field: K, value: BarangForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) updateField("documentation", URL.createObjectURL(file));
  }

  function updateSignature(value: string | null) {
    updateField("signature", value);
  }

  function showWhatsAppUnavailable(itemId: number) {
    setSelectedId(itemId);
    setActionMessage("Nomor WhatsApp pemilik barang tidak tersedia. Pesan belum dibuka atau dikirim.");
  }

  function updateCounter(field: "received" | "unit", delta: number) {
    updateField(field, Math.max(0, form[field] + delta));
  }

  function closeForm() {
    setFormMode(null);
    setFormError(null);
  }

  function selectPrevious() {
    if (selectedIndex > 0) {
      setSelectedId(items[selectedIndex - 1].id);
      setActionMessage(null);
    }
  }

  function selectNext() {
    if (selectedIndex >= 0 && selectedIndex < items.length - 1) {
      setSelectedId(items[selectedIndex + 1].id);
      setActionMessage(null);
    }
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link><span aria-hidden="true">›</span><span className="truncate font-medium text-slate-700">Barang Pos Depan</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter" disabled className={`${iconButton} cursor-not-allowed opacity-60`}><FilterIcon /></button>
            <SelectionModeButton active={selection.selectionMode} onClick={selection.toggleSelectionMode} className={iconButton}><CheckSquareIcon /></SelectionModeButton>
            <button type="button" aria-label="Expand" disabled className={`${iconButton} cursor-not-allowed opacity-60`}><ExpandIcon /></button>
            <button type="button" onClick={openAddForm} className="rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600"><span aria-hidden="true">+</span> Add</button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            {items.length === 0 ? (
              <div className="flex min-h-72 items-center justify-center px-6 text-center text-sm text-slate-500">Belum ada data Barang Pos Depan.</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {items.map((item) => (
                  <BarangRow
                    key={item.id}
                    item={item}
                    isSelected={item.id === selectedId}
                    selectionMode={selection.selectionMode}
                    checked={selection.selectedIds.has(item.id)}
                    onSelect={() => { setSelectedId(item.id); setActionMessage(null); }}
                    onToggle={() => selection.toggleSelected(item.id)}
                    onWhatsApp={() => showWhatsAppUnavailable(item.id)}
                    onEdit={() => {
                      setSelectedId(item.id);
                      setForm(toForm(item));
                      setFormError(null);
                      setFormMode("edit");
                    }}
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? (
              <BarangDetail
                item={selectedItem}
                actionMessage={actionMessage}
                onWhatsApp={() => showWhatsAppUnavailable(selectedItem.id)}
                onEdit={openEditForm}
                onDelete={() => deleteItem(selectedItem.id)}
                onClose={() => setSelectedId(null)}
                onPrevious={selectPrevious}
                onNext={selectNext}
                hasPrevious={selectedIndex > 0}
                hasNext={selectedIndex >= 0 && selectedIndex < items.length - 1}
              />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">Pilih barang untuk melihat detail.</div>
            )}
          </section>
        </div>
      </div>

      {formMode && (
        <BarangDrawer
          form={form}
          formError={formError}
          onChange={updateField}
          onCounterChange={updateCounter}
          onDocumentationChange={updateDocumentation}
          onSignatureChange={updateSignature}
          onCancel={closeForm}
          onSubmit={saveItem}
        />
      )}
    </section>
  );
}

function BarangRow({
  item,
  isSelected,
  selectionMode,
  checked,
  onSelect,
  onToggle,
  onWhatsApp,
  onEdit,
  onDelete,
}: {
  item: BarangItem;
  isSelected: boolean;
  selectionMode: boolean;
  checked: boolean;
  onSelect: () => void;
  onToggle: () => void;
  onWhatsApp: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className={`flex gap-3 p-3 ${isSelected ? "bg-red-100" : "bg-white"}`}>
      {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 gap-3 text-left">
        <img src={item.documentation ?? demoDocumentation} alt="" className="h-14 w-16 shrink-0 rounded object-cover" />
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-slate-900">{item.dateLabel}</span>
          <span className="mt-1 block truncate text-xs text-slate-600">{item.itemName}</span>
        </span>
      </button>
      <div className="flex items-end gap-3 pb-1 text-slate-500">
        <button type="button" aria-label="Hapus barang" onClick={onDelete} className="hover:text-red-500"><TrashIcon /></button>
        <button type="button" aria-label="Edit barang" onClick={onEdit} className="hover:text-blue-600"><EditIcon /></button>
        <button type="button" aria-label="Email belum tersedia" disabled className="cursor-not-allowed opacity-70"><MailIcon /></button>
        <button type="button" aria-label="Aksi lingkaran belum tersedia" disabled className="cursor-not-allowed opacity-70"><CircleArrowIcon /></button>
        <button type="button" aria-label="Teruskan ke WhatsApp" onClick={onWhatsApp} className="hover:text-red-600"><PaperPlaneIcon /></button>
      </div>
    </div>
  );
}

function BarangDetail({
  item,
  actionMessage,
  onWhatsApp,
  onEdit,
  onDelete,
  onClose,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
}: {
  item: BarangItem;
  actionMessage: string | null;
  onWhatsApp: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
}) {
  return (
    <article className="min-h-full">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h1 className="text-base font-medium text-slate-800">{item.dateLabel}</h1>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Hapus barang" onClick={onDelete} className={`${iconButton} text-red-500`}><TrashIcon /></button>
          <button type="button" onClick={onEdit} className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600"><EditIcon /><span className="ml-1">Edit</span></button>
          <button type="button" aria-label="Data sebelumnya" disabled={!hasPrevious} onClick={onPrevious} className={`${iconButton} ${hasPrevious ? "" : "cursor-not-allowed opacity-50"}`}><ChevronLeftIcon /></button>
          <button type="button" aria-label="Data berikutnya" disabled={!hasNext} onClick={onNext} className={`${iconButton} ${hasNext ? "" : "cursor-not-allowed opacity-50"}`}><ChevronRightIcon /></button>
          <button type="button" aria-label="Expand belum tersedia" disabled className={`${iconButton} cursor-not-allowed opacity-60`}><ExpandIcon /></button>
          <button type="button" aria-label="Tutup detail" onClick={onClose} className={iconButton}>×</button>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-8">
        {item.documentation ? <img src={item.documentation} alt="Dokumentasi barang" className="max-h-80 w-full object-contain" /> : <p className="text-sm text-slate-500">—</p>}
        <button type="button" onClick={onWhatsApp} aria-label="Teruskan ke WhatsApp" className="flex flex-col items-center gap-1 text-xs text-red-500">
          <PaperPlaneIcon />
          <span>Teruskan Ke Whatsapp</span>
        </button>
        {actionMessage && <p role="status" className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">{actionMessage}</p>}
        <DetailField label="Tanggal" value={item.dateLabel} />
        <DetailField label="Nama Barang" value={item.itemName} />
        <DetailField label="Nama Pemilik Barang" value={item.ownerName} />
        <DetailField label="Jumlah Diterima" value={String(item.received)} />
        <DetailField label="Petugas Penerima" value={item.receiver} withAction />
        <div>
          <dt className="text-xs text-slate-500">Tanda Tangan Petugas</dt>
        {item.signature ? <img src={item.signature} alt="Tanda tangan petugas" className="mt-2 h-32 w-full rounded-md border border-slate-300 object-contain" /> : <dd className="mt-2 text-sm text-slate-500">Belum tersedia</dd>}
        </div>
        <DetailField label="Status Barang" value={item.status} />
      </div>
    </article>
  );
}

function BarangDrawer({
  form,
  formError,
  onChange,
  onCounterChange,
  onDocumentationChange,
  onSignatureChange,
  onCancel,
  onSubmit,
}: {
  form: BarangForm;
  formError: string | null;
  onChange: <K extends keyof BarangForm>(field: K, value: BarangForm[K]) => void;
  onCounterChange: (field: "received" | "unit", delta: number) => void;
  onDocumentationChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSignatureChange: (value: string | null) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
      <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Tutup form" onClick={onCancel} className="text-2xl leading-none text-slate-500 hover:text-slate-800">×</button>
            <h2 className="text-base font-semibold text-slate-900">A Barang Pos Depan Form</h2>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50">Cancel</button>
            <button type="submit" form="barang-form" className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">Save</button>
          </div>
        </div>
        <form id="barang-form" onSubmit={onSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
          <InputField label="Tanggal" required type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} />
          <InputField label="Nama Barang" required value={form.itemName} onChange={(event) => onChange("itemName", event.target.value)} />
          <InputField label="Nama Pemilik Barang" required value={form.ownerName} onChange={(event) => onChange("ownerName", event.target.value)} />
          <CounterField label="Jumlah Diterima" value={form.received} onChange={(delta) => onCounterChange("received", delta)} />
          <CounterField label="Satuan" value={form.unit} onChange={(delta) => onCounterChange("unit", delta)} />
          <label className="block text-sm text-slate-600">
            Petugas Penerima<span className="ml-1 text-red-500">*</span>
            <select required value={form.receiver} onChange={(event) => onChange("receiver", event.target.value)} className={fieldClassName}>
              <option value="">Pilih petugas</option>
              {Array.from(new Set(demoItems.map((item) => item.receiver).filter((receiver) => receiver !== "—"))).map((receiver) => (
                <option key={receiver} value={receiver}>{receiver}</option>
              ))}
            </select>
          </label>
          <SignaturePad label="Tanda Tangan Petugas" value={form.signature} onChange={onSignatureChange} />
          <UploadField onChange={onDocumentationChange} />
          <div>
            <span className="text-sm text-slate-600">Status Barang<span className="ml-1 text-red-500">*</span></span>
            <select required value={form.status} onChange={(event) => onChange("status", event.target.value)} className={fieldClassName}>
              <option value="">Pilih status</option>
              {Array.from(new Set([...demoItems.map((item) => item.status), "Sudah Diambil"])).map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
        </form>
      </section>
    </div>
  );
}

function InputField({ label, required = false, type = "text", value, onChange }: { label: string; required?: boolean; type?: string; value: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="block text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}<input required={required} type={type} value={value} onChange={onChange} className={fieldClassName} /></label>;
}

function CounterField({ label, value, onChange }: { label: string; value: number; onChange: (delta: number) => void }) {
  return <label className="block text-sm text-slate-600">{label}<span className="ml-1 text-red-500">*</span><span className="mt-2 flex items-center justify-between rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-700"><span>{value}</span><span className="flex gap-3 text-xl font-semibold"><button type="button" aria-label={`Kurangi ${label}`} onClick={() => onChange(-1)} className="leading-none">−</button><button type="button" aria-label={`Tambah ${label}`} onClick={() => onChange(1)} className="leading-none">+</button></span></span></label>;
}

function UploadField({ onChange }: { onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="block text-sm text-slate-600">Dokumentasi<span className="ml-1 text-red-500">*</span><span className="mt-2 flex h-12 cursor-pointer items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50"><input required type="file" accept="image/*" onChange={onChange} className="sr-only" /><CameraIcon /></span></label>;
}

function DetailField({ label, value, withAction = false }: { label: string; value: string; withAction?: boolean }) {
  return <div><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 flex items-center justify-between text-sm text-slate-800">{value || "—"}{withAction && <CircleArrowIcon />}</dd></div>;
}

function toForm(item: BarangItem): BarangForm {
  return { date: item.date, itemName: item.itemName, ownerName: item.ownerName, received: item.received, unit: item.unit, receiver: item.receiver, signature: item.signature, documentation: item.documentation, status: item.status };
}

function formatDate(value: string) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

const fieldClassName = "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";
const iconButton = "rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800";

function TrashIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function EditIcon() { return <svg aria-hidden="true" className="inline-block h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m14 5 5 5M5 19l3.5-.8L18 8.7a2.1 2.1 0 0 0-3-3L5.5 15.2 5 19Z" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function MailIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3.5" y="5" width="17" height="14" rx="1.5" /><path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function PaperPlaneIcon() { return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m4 4 16 7-16 7 3-7-3-7Z" strokeLinejoin="round" /><path d="M7 11h7" strokeLinecap="round" /></svg>; }
function CircleArrowIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="8.5" /><path d="m10 8 4 4-4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function CameraIcon() { return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M9 5.5 10.2 4h3.6L15 5.5h2.5A2.5 2.5 0 0 1 20 8v8.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5V8a2.5 2.5 0 0 1 2.5-2.5H9Zm3 3A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5Z" /></svg>; }
function ChevronLeftIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function ChevronRightIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function ExpandIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M8 4H4v4m12-4h4v4M8 20H4v-4m16 0v4h-4" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
function FilterIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 6h16M7 12h10m-7 6h4" strokeLinecap="round" /></svg>; }
function CheckSquareIcon() { return <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
