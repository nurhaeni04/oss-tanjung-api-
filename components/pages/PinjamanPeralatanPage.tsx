"use client";

import { FormEvent, useState } from "react";
import type { ReactNode } from "react";

type EquipmentLoanForm = {
  no: string;
  id: string;
  date: string;
  name: string;
  unit: string;
  equipment: string;
};

const initialForm: EquipmentLoanForm = {
  no: "",
  id: "7560ccbe",
  date: "10 November 2026",
  name: "",
  unit: "",
  equipment: "",
};

const referenceCard = {
  no: "1",
  id: "c24b41de",
};

export default function PinjamanPeralatanPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [form, setForm] = useState<EquipmentLoanForm>(initialForm);
  const [savedForm, setSavedForm] = useState<EquipmentLoanForm | null>(null);

  function openAddForm() {
    setMode("add");
    setForm(savedForm ? { ...savedForm } : { ...initialForm });
    setIsOpen(true);
  }

  function openEditForm() {
    setMode("edit");
    setForm(savedForm ? { ...savedForm } : { ...initialForm, no: referenceCard.no, id: referenceCard.id });
    setIsOpen(true);
  }

  function updateField(field: keyof EquipmentLoanForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedForm({ ...form });
    setIsOpen(false);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <span>BANGLAND AAB</span>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">Peminjaman Peralatan</span>
          </div>
          <button type="button" onClick={openAddForm} className={addButton}>+ Add</button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <article className="flex min-h-64 max-w-sm flex-col rounded-sm border border-slate-300 bg-white p-4">
            <p className="text-xl text-slate-800">{savedForm?.no || referenceCard.no}</p>
            <p className="mt-1 text-xs text-slate-500">{savedForm?.id || referenceCard.id}</p>
            <div className="mt-auto flex items-center gap-4 text-xs font-medium text-red-500">
              <button type="button" onClick={openAddForm}>ADD</button>
              <button type="button" onClick={openEditForm}>EDIT</button>
            </div>
          </article>
        </div>
      </div>

      {isOpen && (
        <EquipmentLoanDrawer
          mode={mode}
          form={form}
          onChange={updateField}
          onClose={() => setIsOpen(false)}
          onSubmit={saveForm}
        />
      )}
    </section>
  );
}

function EquipmentLoanDrawer({
  mode,
  form,
  onChange,
  onClose,
  onSubmit,
}: {
  mode: "add" | "edit";
  form: EquipmentLoanForm;
  onChange: (field: keyof EquipmentLoanForm, value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45">
      <aside className="ml-auto flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3">
          <button type="button" aria-label="Tutup form" onClick={onClose} className={iconButton}><CloseIcon /></button>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-slate-800">B FORM PEMINJAMAN PERALATAN Form</h1>
          <button type="button" onClick={onClose} className={cancelButton}>Cancel</button>
          <button type="submit" form="equipment-loan-form" className={saveButton}>Save</button>
        </div>

        <form id="equipment-loan-form" onSubmit={onSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5 sm:px-10">
          <label className={fieldLabel}>
            No*
            <input required type="text" value={form.no} onChange={(event) => onChange("no", event.target.value)} className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Id
            <input type="text" value={form.id} onChange={(event) => onChange("id", event.target.value)} placeholder="7560ccbe" className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Hari Tanggal
            <input type="text" value={form.date} onChange={(event) => onChange("date", event.target.value)} placeholder="10 November 2026" className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Nama
            <input type="text" value={form.name} onChange={(event) => onChange("name", event.target.value)} className={inputStyle} />
          </label>
          <label className={fieldLabel}>
            Unit
            <select value={form.unit} onChange={(event) => onChange("unit", event.target.value)} className={inputStyle}>
              <option value="" />
            </select>
          </label>
          <label className={fieldLabel}>
            Peralatan
            <input type="text" value={form.equipment} onChange={(event) => onChange("equipment", event.target.value)} className={inputStyle} />
          </label>
          <div>
            <p className={fieldLabel}>Dokumentasi</p>
            <div className="mt-1 flex h-14 items-center justify-center rounded-md border border-slate-300 text-slate-500"><CameraIcon /></div>
          </div>
          <span className="sr-only">{mode === "edit" ? "Edit mode" : "Add mode"}</span>
        </form>
      </aside>
    </div>
  );
}

const inputStyle = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";
const fieldLabel = "block text-xs font-medium text-slate-600";
const addButton = "rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600";
const iconButton = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";
const cancelButton = "rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50";
const saveButton = "rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600";

function Icon({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">{children}</svg>;
}

function CloseIcon() {
  return <Icon><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></Icon>;
}

function CameraIcon() {
  return <Icon><path d="M5 8h3l1.5-2h5L16 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="14" r="3" /></Icon>;
}
