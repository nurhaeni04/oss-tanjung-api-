"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";

type LogDKTForm = {
  date: string;
  name: string;
  unit: string;
  purpose: string;
  checkIn: string;
  checkOut: string;
  note: string;
  documentation: string | null;
};

const unitOptions = [
  "UNIT ADMINISTRASI",
  "UNIT BANGLAND AAB",
  "UNIT PKP-PK",
  "UNIT LISTRIK",
  "UNIT HYGIENE SANITASI",
];

const emptyForm: LogDKTForm = {
  date: "",
  name: "",
  unit: "",
  purpose: "",
  checkIn: "",
  checkOut: "",
  note: "",
  documentation: null,
};

export default function LogDKTPage() {
  const [isFormOpen, setIsFormOpen] = useState(true);
  const [form, setForm] = useState<LogDKTForm>(emptyForm);
  const [savedForm, setSavedForm] = useState<LogDKTForm | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function updateField<K extends keyof LogDKTForm>(field: K, value: LogDKTForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) updateField("documentation", URL.createObjectURL(file));
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date || !form.name || !form.unit || !form.purpose || !form.checkIn || !form.checkOut) {
      setFormError("Lengkapi seluruh field yang ditandai wajib.");
      return;
    }

    setSavedForm({ ...form });
    setFormError(null);
    setIsFormOpen(false);
  }

  function closeForm() {
    setIsFormOpen(false);
    setFormError(null);
  }

  function openForm() {
    setForm({ ...emptyForm });
    setFormError(null);
    setIsFormOpen(true);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center border-b border-slate-200 bg-white px-4 py-4 text-sm text-slate-500 sm:px-6 lg:px-8">
          <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link>
          <span aria-hidden="true" className="mx-2">›</span>
          <span className="font-medium text-slate-700">Log DKT</span>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-8 text-sm text-slate-500">
          {savedForm ? (
            <article className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
              <h1 className="text-base font-semibold text-slate-800">Data Log DKT</h1>
              <DetailField label="Tanggal" value={savedForm.date} />
              <DetailField label="Nama" value={savedForm.name} />
              <DetailField label="Nama Unit" value={savedForm.unit} />
              <DetailField label="Tujuan" value={savedForm.purpose} />
              <DetailField label="Jam Masuk" value={savedForm.checkIn} />
              <DetailField label="Jam Keluar" value={savedForm.checkOut} />
              <DetailField label="Keterangan" value={savedForm.note} />
              <button type="button" onClick={openForm} className="mt-5 rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600">
                Tambah Data
              </button>
            </article>
          ) : (
            <button type="button" onClick={openForm} className="rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600">
              Tambah Log DKT
            </button>
          )}
        </div>
      </div>

      {isFormOpen && (
        <LogDKTDrawer
          form={form}
          formError={formError}
          onChange={updateField}
          onDocumentationChange={updateDocumentation}
          onCancel={closeForm}
          onSubmit={saveForm}
        />
      )}
    </section>
  );
}

function LogDKTDrawer({
  form,
  formError,
  onChange,
  onDocumentationChange,
  onCancel,
  onSubmit,
}: {
  form: LogDKTForm;
  formError: string | null;
  onChange: <K extends keyof LogDKTForm>(field: K, value: LogDKTForm[K]) => void;
  onDocumentationChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
      <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Tutup form" onClick={onCancel} className="text-2xl leading-none text-slate-500 hover:text-slate-800">×</button>
            <h1 className="text-base font-semibold text-slate-900">A Log DKT Form</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50">Cancel</button>
            <button type="submit" form="log-dkt-form" className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">Save</button>
          </div>
        </div>

        <form id="log-dkt-form" onSubmit={onSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
          <InputField label="Tanggal" required type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} />

          <h2 className="pt-1 text-base font-medium text-slate-900">UNIT 1</h2>

          <InputField label="Nama" required value={form.name} onChange={(event) => onChange("name", event.target.value)} />
          <SegmentField label="Nama Unit" required value={form.unit} options={unitOptions} onChange={(value) => onChange("unit", value)} />
          <InputField label="Tujuan" required value={form.purpose} onChange={(event) => onChange("purpose", event.target.value)} />
          <InputField label="Jam Masuk" required type="time" value={form.checkIn} onChange={(event) => onChange("checkIn", event.target.value)} />
          <InputField label="Jam Keluar" required type="time" value={form.checkOut} onChange={(event) => onChange("checkOut", event.target.value)} />
          <InputField label="Keterangan" value={form.note} onChange={(event) => onChange("note", event.target.value)} />
          <UploadField onChange={onDocumentationChange} />
        </form>
      </section>
    </div>
  );
}

function InputField({
  label,
  required = false,
  type = "text",
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  type?: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="block text-sm text-slate-600">
      {label}{required && <span className="ml-1 text-red-500">*</span>}
      <input required={required} type={type} value={value} onChange={onChange} className={fieldClassName} />
    </label>
  );
}

function SegmentField({
  label,
  required = false,
  value,
  options,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm text-slate-600">
        {label}{required && <span className="ml-1 text-red-500">*</span>}
      </legend>
      <div className="mt-2 grid grid-cols-2 gap-1">
        {options.map((option) => (
          <button
            type="button"
            key={option}
            onClick={() => onChange(option)}
            className={`border px-2 py-2.5 text-sm transition ${value === option ? "border-red-400 bg-red-50 text-red-600" : "border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function UploadField({ onChange }: { onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <label className="block text-sm text-slate-600">
      Dokumentasi
      <span className="mt-2 flex h-12 cursor-pointer items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50">
        <input type="file" accept="image/*" onChange={onChange} className="sr-only" />
        <CameraIcon />
      </span>
    </label>
  );
}

const fieldClassName = "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

function CameraIcon() {
  return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M9 5.5 10.2 4h3.6L15 5.5h2.5A2.5 2.5 0 0 1 20 8v8.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5V8a2.5 2.5 0 0 1 2.5-2.5H9Zm3 3A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5Z" /></svg>;
}

function DetailField({ label, value }: { label: string; value: string }) {
  return <p className="mt-4"><span className="block text-xs text-slate-500">{label}</span><span className="mt-1 block text-sm text-slate-800">{value || "—"}</span></p>;
}
