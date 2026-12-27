"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import {
  RecordSelectionCheckbox,
  SelectionModeButton,
  useSelectionMode,
} from "@/components/pages/avsec/SelectionControls";

type VisitorItem = {
  id: number;
  recordId: string;
  date: string;
  day: string;
  name: string;
  nik: string;
  companion: string;
  ktp: string | null;
  status: string;
  approvedBy: string;
};

type VisitorForm = Omit<VisitorItem, "id">;

const ktpPlaceholder =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 190'%3E%3Crect width='320' height='190' fill='%23e2e8f0'/%3E%3Crect x='38' y='38' width='244' height='114' rx='8' fill='%23cbd5e1' stroke='%2394a3b8' stroke-width='4'/%3E%3Ccircle cx='86' cy='94' r='24' fill='%2394a3b8'/%3E%3Cpath d='M128 72h112M128 94h86M128 116h105' stroke='%2364758b' stroke-width='9' stroke-linecap='round'/%3E%3Ctext x='160' y='145' fill='%2364758b' font-size='13' text-anchor='middle'%3EKTP placeholder%3C/text%3E%3C/svg%3E";

const demoRows = [
  ["19 Juni 2026", "Thoyib idam abdillah"],
  ["19 Juni 2026", "Kamdoro"],
  ["19 Juni 2026", "Moh.Aswar"],
  ["5 Juni 2026", "Kafa Asywa fuady"],
  ["8 Juni 2026", "Ac. Hotib Holili"],
  ["12 Juni 2026", "Moh.Rifai Hi.Abd. Latif"],
  ["12 Juni 2026", "Widya Lestari"],
  ["25 Juni 2026", "Thoyib Idam Abdillah"],
  ["26 Juni 2026", "Rahmatia"],
];

const demoItems: VisitorItem[] = demoRows.map(([date, name], index) => ({
  id: index + 1,
  recordId: index === 0 ? "f5ec7c73" : `pas-${index + 1}`,
  date,
  day: index === 0 ? "Jumat" : "",
  name,
  nik: index === 0 ? "1.302.111.910.010.001" : "0",
  companion: index === 0 ? "Enggar Safira Julistia" : "",
  ktp: ktpPlaceholder,
  status: "KEMBALI",
  approvedBy: index === 0 ? "Enggar Safira Julistia" : "",
}));

const emptyForm: VisitorForm = {
  recordId: "",
  date: "",
  day: "",
  name: "",
  nik: "0",
  companion: "",
  ktp: null,
  status: "Menunggu Persetujuan",
  approvedBy: "",
};

export default function PerizinanPasVisitorPage() {
  const [items, setItems] = useState<VisitorItem[]>(demoItems);
  const selection = useSelectionMode<number>();
  const [selectedId, setSelectedId] = useState<number | null>(demoItems[0]?.id ?? null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<VisitorForm>(emptyForm);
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

  function openEditForm(item = selectedItem) {
    if (!item) return;
    setForm(toForm(item));
    setFormError(null);
    setActionMessage(null);
    setFormMode("edit");
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.recordId.trim()) {
      setFormError("Id wajib diisi.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) => current.map((item) => item.id === selectedId ? { ...item, ...form } : item));
    } else {
      const newItem: VisitorItem = { id: Date.now(), ...form };
      setItems((current) => [newItem, ...current]);
      setSelectedId(newItem.id);
    }
    closeForm();
  }

  function deleteItem(id: number) {
    if (!window.confirm("Hapus permohonan PAS Visitor yang dipilih?")) return;
    setActionMessage(null);
    const remaining = items.filter((item) => item.id !== id);
    setItems(remaining);
    setSelectedId((current) => current === id ? remaining[0]?.id ?? null : current);
  }

  function rejectItem(id: number) {
    if (!window.confirm("Tolak berkas permohonan PAS Visitor ini?")) return;
    setItems((current) => current.map((item) => item.id === id ? { ...item, status: "Berkas Ditolak" } : item));
    setActionMessage("Berkas ditandai ditolak.");
  }

  function markReturned(id: number) {
    if (!window.confirm("Tandai permohonan PAS Visitor ini sebagai KEMBALI?")) return;
    setItems((current) => current.map((item) => item.id === id ? { ...item, status: "KEMBALI" } : item));
    setActionMessage("Status permohonan diperbarui menjadi KEMBALI.");
  }

  function sendWhatsApp() {
    setActionMessage("Nomor WhatsApp pemohon tidak tersedia pada data ini. Pesan belum dibuka atau dikirim.");
  }

  function updateField<K extends keyof VisitorForm>(field: K, value: VisitorForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateKtp(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) updateField("ktp", URL.createObjectURL(file));
  }

  function changeNik(amount: number) {
    const current = Number.parseInt(form.nik, 10) || 0;
    updateField("nik", String(Math.max(0, current + amount)));
  }

  function closeForm() {
    setFormMode(null);
    setFormError(null);
  }

  function selectPrevious() {
    if (selectedIndex > 0) setSelectedId(items[selectedIndex - 1].id);
  }

  function selectNext() {
    if (selectedIndex >= 0 && selectedIndex < items.length - 1) setSelectedId(items[selectedIndex + 1].id);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link><span aria-hidden="true">›</span><span className="truncate font-medium text-slate-700">Perizinan PAS Visitor</span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Filter" disabled className={disabledIconButton}><FilterIcon /></button>
            <SelectionModeButton active={selection.selectionMode} onClick={selection.toggleSelectionMode} className={smallIconButton}><CheckSquareIcon /></SelectionModeButton>
            <button type="button" aria-label="Expand" disabled className={disabledIconButton}><ExpandIcon /></button>
            <button type="button" onClick={openAddForm} className={addButton}>+ Add</button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(350px,390px)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            {items.length === 0 ? (
              <div className="flex min-h-72 items-center justify-center px-6 text-center text-sm text-slate-500">Belum ada data PAS Visitor.</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {items.map((item) => (
                  <VisitorRow
                    key={item.id}
                    item={item}
                    isSelected={item.id === selectedId}
                    selectionMode={selection.selectionMode}
                    checked={selection.selectedIds.has(item.id)}
                    onSelect={() => { setSelectedId(item.id); setActionMessage(null); }}
                    onToggle={() => selection.toggleSelected(item.id)}
                    onEdit={() => { setSelectedId(item.id); openEditForm(item); }}
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? (
              <VisitorDetail
                item={selectedItem}
                actionMessage={actionMessage}
                onEdit={() => openEditForm()}
                onDelete={() => deleteItem(selectedItem.id)}
                onReject={() => rejectItem(selectedItem.id)}
                onSendWhatsApp={sendWhatsApp}
                onReturn={() => markReturned(selectedItem.id)}
                onClose={() => setSelectedId(null)}
                onPrevious={() => { selectPrevious(); setActionMessage(null); }}
                onNext={() => { selectNext(); setActionMessage(null); }}
                hasPrevious={selectedIndex > 0}
                hasNext={selectedIndex >= 0 && selectedIndex < items.length - 1}
              />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">Pilih data PAS Visitor untuk melihat detail.</div>
            )}
          </section>
        </div>
      </div>

      {formMode && <VisitorDrawer form={form} formError={formError} onChange={updateField} onKtpChange={updateKtp} onNikChange={changeNik} onCancel={closeForm} onSubmit={saveItem} />}
    </section>
  );
}

function VisitorRow({ item, isSelected, selectionMode, checked, onSelect, onToggle, onEdit, onDelete }: { item: VisitorItem; isSelected: boolean; selectionMode: boolean; checked: boolean; onSelect: () => void; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className={`group flex gap-2 px-3 py-2 ${isSelected ? "bg-rose-100" : "hover:bg-slate-50"}`}>
      {selectionMode && <RecordSelectionCheckbox id={item.id} checked={checked} onChange={onToggle} />}
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 gap-2 text-left">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100"><img src={item.ktp ?? ktpPlaceholder} alt="" className="h-full w-full object-cover" /></div>
        <span className="min-w-0">
          <span className="block text-xs font-semibold text-slate-800">{item.date}</span>
          <span className="mt-1 block truncate text-xs text-slate-700">{item.name}</span>
          <span className="mt-1 flex items-center gap-1 text-[10px] font-medium text-green-600"><span className="h-2 w-2 rounded-full bg-green-500" />{item.status}</span>
        </span>
      </button>
      <div className="flex shrink-0 items-start gap-0.5">
        <button type="button" onClick={onDelete} aria-label="Hapus" className={smallIconButton}><TrashIcon /></button>
        <button type="button" onClick={onEdit} aria-label="Edit" className={smallIconButton}><EditIcon /></button>
        <button type="button" aria-label="Aksi lainnya" disabled className={disabledIconButton}><CircleArrowIcon /></button>
        <button type="button" aria-label="Kirim" disabled className={disabledIconButton}><PaperPlaneIcon /></button>
        <button type="button" aria-label="Aksi status" disabled className={disabledIconButton}><DoorIcon /></button>
      </div>
    </div>
  );
}

function VisitorDetail({ item, actionMessage, onEdit, onDelete, onReject, onSendWhatsApp, onReturn, onClose, onPrevious, onNext, hasPrevious, hasNext }: { item: VisitorItem; actionMessage: string | null; onEdit: () => void; onDelete: () => void; onReject: () => void; onSendWhatsApp: () => void; onReturn: () => void; onClose: () => void; onPrevious: () => void; onNext: () => void; hasPrevious: boolean; hasNext: boolean }) {
  return (
    <div>
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 sm:px-8">
        <h2 className="text-sm font-semibold text-slate-700">{item.recordId}</h2>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Hapus" onClick={onDelete} className={smallIconButton}><TrashIcon /></button>
          <button type="button" aria-label="Edit" onClick={onEdit} className={editButton}>Edit</button>
          <button type="button" aria-label="Previous" onClick={onPrevious} disabled={!hasPrevious} className={smallIconButton}><ChevronLeftIcon /></button>
          <button type="button" aria-label="Next" onClick={onNext} disabled={!hasNext} className={smallIconButton}><ChevronRightIcon /></button>
          <button type="button" aria-label="Expand" disabled className={disabledIconButton}><ExpandIcon /></button>
          <button type="button" aria-label="Tutup detail" onClick={onClose} className={smallIconButton}><CloseIcon /></button>
        </div>
      </div>
      <div className="flex gap-8 border-b border-slate-200 px-5 py-5 sm:px-8">
        <ActionButton label="TOLAK BERKAS" onClick={onReject}><RejectIcon /></ActionButton>
        <ActionButton label="SEND TO WHATSAPP" onClick={onSendWhatsApp}><PaperPlaneIcon /></ActionButton>
        <ActionButton label="KEMBALI" onClick={onReturn}><DoorIcon /></ActionButton>
      </div>
      {actionMessage && <p role="status" className="mx-5 mt-4 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700 sm:mx-8">{actionMessage}</p>}
      <div className="space-y-5 px-5 py-6 sm:px-8">
        <DetailField label="Id" value={item.recordId} />
        <DetailField label="Tanggal" value={item.date} />
        <DetailField label="Hari" value={item.day} />
        <DetailField label="Nama" value={item.name} />
        <DetailField label="NIK" value={item.nik} />
        <DetailField label="Petugas Pendamping" value={item.companion} action />
        <div><p className="text-xs font-semibold text-slate-500">KTP</p><img src={item.ktp ?? ktpPlaceholder} alt="KTP placeholder" className="mt-2 max-h-40 w-48 rounded border border-slate-200 object-cover" /></div>
        <div><p className="text-xs font-semibold text-slate-500">Keterangan</p><p className={`mt-1 flex items-center gap-2 text-sm font-medium ${item.status === "Berkas Ditolak" ? "text-red-600" : "text-green-600"}`}><span className={`h-3 w-3 rounded-full ${item.status === "Berkas Ditolak" ? "bg-red-500" : "bg-green-500"}`} />{item.status}</p></div>
        <DetailField label="Nama yang Menyetujui" value={item.approvedBy} />
      </div>
    </div>
  );
}

function ActionButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className="flex flex-col items-center gap-1 text-[10px] font-medium text-slate-700">{<span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white">{children}</span>}{label}</button>;
}

function DetailField({ label, value, action = false }: { label: string; value: string; action?: boolean }) {
  return <div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-1 flex items-center justify-between text-sm text-slate-800">{value || "Belum tersedia"}{action && <CircleArrowIcon />}</p></div>;
}

function VisitorDrawer({ form, formError, onChange, onKtpChange, onNikChange, onCancel, onSubmit }: { form: VisitorForm; formError: string | null; onChange: <K extends keyof VisitorForm>(field: K, value: VisitorForm[K]) => void; onKtpChange: (event: ChangeEvent<HTMLInputElement>) => void; onNikChange: (amount: number) => void; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="text-base font-semibold text-slate-800">A Pas Visitor Form</h2><button type="button" aria-label="Tutup form" onClick={onCancel} className={smallIconButton}><CloseIcon /></button></div>
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <label className={fieldLabel}>Id*<input type="text" value={form.recordId} onChange={(event) => onChange("recordId", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Tanggal<input type="text" value={form.date} onChange={(event) => onChange("date", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Hari<select value={form.day} disabled onChange={(event) => onChange("day", event.target.value)} className={`${inputStyle} cursor-not-allowed text-slate-400`}><option value="">Opsi belum tersedia</option>{form.day && <option value={form.day}>{form.day}</option>}</select></label>
            <label className={fieldLabel}>Nama<input type="text" value={form.name} onChange={(event) => onChange("name", event.target.value)} className={inputStyle} /></label>
            <div><p className={fieldTitle}>NIK</p><div className="mt-1 flex items-center rounded-md border border-slate-300 px-3 py-2"><span className="flex-1 text-sm text-slate-800">{form.nik}</span><button type="button" aria-label="Kurangi NIK" onClick={() => onNikChange(-1)} className={stepperButton}>−</button><button type="button" aria-label="Tambah NIK" onClick={() => onNikChange(1)} className={stepperButton}>+</button></div></div>
            <label className={fieldLabel}>Petugas Pendamping<select value={form.companion} disabled onChange={(event) => onChange("companion", event.target.value)} className={`${inputStyle} cursor-not-allowed text-slate-400`}><option value="">Opsi belum tersedia</option>{form.companion && <option value={form.companion}>{form.companion}</option>}</select></label>
            <label className={fieldLabel}>KTP<span className="mt-1 flex cursor-pointer items-center justify-center rounded-md border border-slate-300 px-3 py-5 text-sm text-slate-500 hover:bg-slate-50"><CameraIcon /><input type="file" accept="image/*" onChange={onKtpChange} className="sr-only" /></span>{form.ktp && <img src={form.ktp} alt="" className="mt-2 h-24 w-full rounded object-cover" />}</label>
            <label className={fieldLabel}>Keterangan<input type="text" value={form.status} onChange={(event) => onChange("status", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>Nama yang Menyetujui<input type="text" value={form.approvedBy} onChange={(event) => onChange("approvedBy", event.target.value)} className={inputStyle} /></label>
            {formError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4"><button type="button" onClick={onCancel} className={cancelButton}>Cancel</button><button type="submit" className={saveButton}>Save</button></div>
        </form>
      </aside>
    </div>
  );
}

function toForm(item: VisitorItem): VisitorForm {
  return { recordId: item.recordId, date: item.date, day: item.day, name: item.name, nik: item.nik, companion: item.companion, ktp: item.ktp, status: item.status, approvedBy: item.approvedBy };
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const fieldTitle = "text-sm font-medium text-slate-700";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const editButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const smallIconButton = "rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40";
const disabledIconButton = "rounded-md p-2 text-slate-500 opacity-50";
const stepperButton = "px-2 text-xl leading-none text-slate-600 hover:text-red-600";

function Icon({ children }: { children: React.ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function FilterIcon() { return <Icon><path d="M4 5h16M7 12h10M10 19h4" strokeLinecap="round" /></Icon>; }
function CheckSquareIcon() { return <Icon><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></Icon>; }
function ExpandIcon() { return <Icon><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M21 16v5h-5" /></Icon>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function CloseIcon() { return <Icon><path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /></Icon>; }
function ChevronLeftIcon() { return <Icon><path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function ChevronRightIcon() { return <Icon><path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></Icon>; }
function CircleArrowIcon() { return <Icon><circle cx="12" cy="12" r="7" /><path d="m10 9 3 3-3 3" /></Icon>; }
function PaperPlaneIcon() { return <Icon><path d="m4 5 16 7-16 7 3-7-3-7Z" /><path d="M7 12h13" /></Icon>; }
function DoorIcon() { return <Icon><path d="M6 20h12M8 20V5l8-2v17M11 12h.01" /></Icon>; }
function RejectIcon() { return <Icon><path d="M5 5l14 14M19 5 5 19" strokeLinecap="round" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
