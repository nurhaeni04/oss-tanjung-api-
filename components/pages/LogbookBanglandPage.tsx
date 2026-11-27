"use client";

import { ChangeEvent, FormEvent, useState } from "react";

type LogbookItem = {
  id: number;
  no: string;
  day: string;
  date: string;
  activity: string;
  time: string;
  personnel: string;
  documentation: string | null;
  officer: string;
  nip: string;
  recordId: string;
};

type LogbookForm = Omit<LogbookItem, "id">;

const demoItems: LogbookItem[] = [
  {
    id: 1,
    no: "12445",
    day: "RABU",
    date: "",
    activity: ".",
    time: "",
    personnel: "",
    documentation: null,
    officer: "",
    nip: "",
    recordId: "dua",
  },
];

const emptyForm: LogbookForm = {
  no: "",
  day: "",
  date: "",
  activity: "",
  time: "",
  personnel: "",
  documentation: null,
  officer: "",
  nip: "",
  recordId: "",
};

export default function LogbookBanglandPage() {
  const [items, setItems] = useState<LogbookItem[]>(demoItems);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<LogbookForm>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);

  function openAddForm() {
    setForm({ ...emptyForm });
    setFormError(null);
    setFormMode("add");
  }

  function openEditForm(item: LogbookItem) {
    setSelectedId(item.id);
    setForm(toForm(item));
    setFormError(null);
    setFormMode("edit");
  }

  function updateField<K extends keyof LogbookForm>(field: K, value: LogbookForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) updateField("documentation", URL.createObjectURL(file));
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.no.trim()) {
      setFormError("NO wajib diisi.");
      return;
    }

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) => current.map((item) => item.id === selectedId ? { ...item, ...form } : item));
    } else {
      setItems((current) => [...current, { id: Date.now(), ...form }]);
    }
    closeForm();
  }

  function deleteItem(id: number) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  function closeForm() {
    setFormMode(null);
    setSelectedId(null);
    setFormError(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span><span aria-hidden="true">›</span><span className="font-medium text-slate-700">Logbook BANGLAND</span>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 lg:p-8">
          {items.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm text-slate-500">Belum ada data Logbook BANGLAND.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article key={item.id} className="min-h-80 rounded-md border border-slate-300 bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <WarningIcon />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{item.no}</p>
                      <p className="text-xs text-slate-600">{item.recordId}</p>
                    </div>
                  </div>
                  <div className="mt-24">
                    <p className="text-base font-medium text-slate-800">{item.day}</p>
                    <p className="mt-3 text-sm text-slate-600">{item.activity}</p>
                  </div>
                  <div className="mt-12 flex items-center justify-between">
                    <button type="button" onClick={openAddForm} className={cardAction}>ADD</button>
                    <button type="button" onClick={() => openEditForm(item)} aria-label="Edit" className={cardIcon}><EditIcon /></button>
                    <button type="button" onClick={() => deleteItem(item.id)} aria-label="Hapus" className={cardIcon}><TrashIcon /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {formMode && <LogbookDrawer form={form} formError={formError} onChange={updateField} onDocumentationChange={updateDocumentation} onCancel={closeForm} onSubmit={saveItem} />}
    </section>
  );
}

function LogbookDrawer({ form, formError, onChange, onDocumentationChange, onCancel, onSubmit }: { form: LogbookForm; formError: string | null; onChange: <K extends keyof LogbookForm>(field: K, value: LogbookForm[K]) => void; onDocumentationChange: (event: ChangeEvent<HTMLInputElement>) => void; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40">
      <aside className="ml-auto flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-end gap-3 border-b border-slate-200 px-5 py-4"><button type="button" onClick={onCancel} className={cancelButton}>Cancel</button><button type="submit" form="logbook-form" className={saveButton}>Save</button></div>
        <form id="logbook-form" onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <h2 className="text-base font-semibold text-slate-800">B LOGBOOK HARIAN Form</h2>
            <label className={fieldLabel}>NO*<input type="text" value={form.no} onChange={(event) => onChange("no", event.target.value)} className={inputStyle} /></label>
            <SelectField label="HARI" value={form.day} />
            <label className={fieldLabel}>TANGGAL<input type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} placeholder="mm/dd/yyyy" className={inputStyle} /></label>
            <label className={fieldLabel}>KEGIATAN 1<input type="text" value={form.activity} onChange={(event) => onChange("activity", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>WAKTU<input type="time" value={form.time} onChange={(event) => onChange("time", event.target.value)} className={inputStyle} /></label>
            <label className={fieldLabel}>PERSONIL<span className="mt-1 flex items-center rounded-md border border-slate-300 px-3 py-2"><input type="text" value={form.personnel} onChange={(event) => onChange("personnel", event.target.value)} className="min-w-0 flex-1 text-sm text-slate-800 outline-none" /><button type="button" aria-label="Tambah personil" disabled className="cursor-not-allowed text-xl text-slate-400">+</button></span></label>
            <label className={fieldLabel}>DOKUMENTASI<span className="mt-1 flex cursor-pointer items-center justify-center rounded-md border border-slate-300 px-3 py-5 text-sm text-slate-500 hover:bg-slate-50"><CameraIcon /><input type="file" accept="image/*" onChange={onDocumentationChange} className="sr-only" /></span>{form.documentation && <img src={form.documentation} alt="" className="mt-2 h-24 w-full rounded object-cover" />}</label>
            <SelectField label="PETUGAS PIKET" value={form.officer} />
            <SelectField label="NIP" value={form.nip} />
            <label className={fieldLabel}>ID<input type="text" value={form.recordId} onChange={(event) => onChange("recordId", event.target.value)} className={inputStyle} /></label>
            {formError && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          </div>
        </form>
      </aside>
    </div>
  );
}

function SelectField({ label, value }: { label: string; value: string }) {
  return <label className={fieldLabel}>{label}<select value={value} disabled onChange={() => undefined} className={`${inputStyle} cursor-not-allowed text-slate-400`}><option value="">{value || "Opsi belum tersedia"}</option></select></label>;
}

function toForm(item: LogbookItem): LogbookForm {
  return { no: item.no, day: item.day, date: item.date, activity: item.activity, time: item.time, personnel: item.personnel, documentation: item.documentation, officer: item.officer, nip: item.nip, recordId: item.recordId };
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-sm font-medium text-slate-700";
const saveButton = "rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600";
const cancelButton = "rounded-md border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50";
const cardAction = "text-xs font-medium text-red-500 hover:text-red-700";
const cardIcon = "rounded p-1 text-slate-600 hover:bg-slate-100";

function Icon({ children }: { children: React.ReactNode }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>; }
function WarningIcon() { return <span className="flex h-7 w-7 items-center justify-center text-slate-300"><Icon><path d="m12 4 9 16H3L12 4Z" fill="currentColor" stroke="none" /><path d="M12 9v5M12 17h.01" stroke="white" strokeWidth="1.8" strokeLinecap="round" /></Icon></span>; }
function EditIcon() { return <Icon><path d="m4 16-.8 4.8L8 20l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" /><path d="m14 8 3 3" /></Icon>; }
function TrashIcon() { return <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Icon>; }
function CameraIcon() { return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>; }
