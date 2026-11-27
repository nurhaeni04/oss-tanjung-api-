"use client";

import { ChangeEvent, FormEvent, useState } from "react";

type GuestBookForm = {
  date: string;
  name: string;
  position: string;
  visitPurpose: string;
  documentation: string | null;
  signature: null;
  note: string;
};

const emptyForm: GuestBookForm = {
  date: "",
  name: "",
  position: "",
  visitPurpose: "",
  documentation: null,
  signature: null,
  note: "",
};

export default function BukuTamuPage() {
  const [isFormOpen, setIsFormOpen] = useState(true);
  const [form, setForm] = useState<GuestBookForm>(emptyForm);
  const [savedForm, setSavedForm] = useState<GuestBookForm | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function updateField<K extends keyof GuestBookForm>(field: K, value: GuestBookForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function updateDocumentation(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) updateField("documentation", URL.createObjectURL(file));
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name || !form.visitPurpose || !form.signature) {
      setFormError("Lengkapi Nama, Tujuan Kunjungan, dan Tanda Tangan.");
      return;
    }

    setSavedForm({ ...form });
    setFormError(null);
  }

  function closeForm() {
    setIsFormOpen(false);
    setFormError(null);
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center border-b border-slate-200 bg-white px-4 py-4 text-sm text-slate-500 sm:px-6 lg:px-8">
          <span>AVSEC</span>
          <span aria-hidden="true" className="mx-2">›</span>
          <span className="font-medium text-slate-700">Buku Tamu</span>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-slate-500">
          {savedForm ? "Data Buku Tamu tersimpan sementara pada state lokal." : "Form Buku Tamu tersedia melalui panel formulir."}
        </div>
      </div>

      {isFormOpen && (
        <GuestBookDrawer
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

function GuestBookDrawer({
  form,
  formError,
  onChange,
  onDocumentationChange,
  onCancel,
  onSubmit,
}: {
  form: GuestBookForm;
  formError: string | null;
  onChange: <K extends keyof GuestBookForm>(field: K, value: GuestBookForm[K]) => void;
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
            <h1 className="text-base font-semibold text-slate-900">A Buku Tamu Form</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50">Cancel</button>
            <button type="submit" form="buku-tamu-form" className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">Save</button>
          </div>
        </div>

        <form id="buku-tamu-form" onSubmit={onSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
          <InputField label="Tanggal" type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} />
          <InputField label="Nama" required value={form.name} onChange={(event) => onChange("name", event.target.value)} />
          <InputField label="Jabatan" value={form.position} onChange={(event) => onChange("position", event.target.value)} />
          <InputField label="Tujuan Kunjungan" required value={form.visitPurpose} onChange={(event) => onChange("visitPurpose", event.target.value)} />
          <UploadField onChange={onDocumentationChange} />
          <SignatureField />
          <InputField label="Keterangan" value={form.note} onChange={(event) => onChange("note", event.target.value)} />
        </form>
      </section>
    </div>
  );
}

function InputField({ label, required = false, type = "text", value, onChange }: { label: string; required?: boolean; type?: string; value: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="block text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}<input required={required} type={type} value={value} onChange={onChange} className={fieldClassName} /></label>;
}

function UploadField({ onChange }: { onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="block text-sm text-slate-600">Dokumentasi<span className="mt-2 flex h-12 cursor-pointer items-center justify-center rounded-md border border-slate-300 text-slate-500 hover:bg-slate-50"><input type="file" accept="image/*" onChange={onChange} className="sr-only" /><CameraIcon /></span></label>;
}

function SignatureField() {
  return <div><span className="text-sm text-slate-600">Tanda Tangan<span className="ml-1 text-red-500">*</span></span><div className="mt-2 flex h-52 flex-col items-center justify-center rounded-md border border-slate-300 text-sm text-slate-600"><LockIcon /><span className="mt-3">Tap to unlock</span></div></div>;
}

const fieldClassName = "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

function CameraIcon() {
  return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M9 5.5 10.2 4h3.6L15 5.5h2.5A2.5 2.5 0 0 1 20 8v8.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5V8a2.5 2.5 0 0 1 2.5-2.5H9Zm3 3A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5Z" /></svg>;
}

function LockIcon() {
  return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" /></svg>;
}
