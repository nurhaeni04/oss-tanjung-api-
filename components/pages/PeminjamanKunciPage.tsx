"use client";

import { ChangeEvent, FormEvent, useState } from "react";

type KeyLoanForm = {
  date: string;
  borrower: string;
  key: string;
  pickupTime: string;
  returnTime: string;
  signature: null;
  status: string;
};

const emptyForm: KeyLoanForm = {
  date: "",
  borrower: "",
  key: "",
  pickupTime: "",
  returnTime: "",
  signature: null,
  status: "",
};

export default function PeminjamanKunciPage() {
  const [isFormOpen, setIsFormOpen] = useState(true);
  const [form, setForm] = useState<KeyLoanForm>(emptyForm);
  const [savedForm, setSavedForm] = useState<KeyLoanForm | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function updateField<K extends keyof KeyLoanForm>(field: K, value: KeyLoanForm[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError(null);
  }

  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.date || !form.borrower || !form.key || !form.pickupTime || !form.signature || !form.status) {
      setFormError("Lengkapi seluruh field wajib. Signature pad masih terkunci dan belum dapat diisi.");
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
          <span className="font-medium text-slate-700">Peminjaman Kunci</span>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-slate-500">
          {savedForm ? "Data Peminjaman Kunci tersimpan sementara pada state lokal." : "Form Peminjaman Kunci tersedia melalui panel formulir."}
        </div>
      </div>

      {isFormOpen && (
        <KeyLoanDrawer
          form={form}
          formError={formError}
          onChange={updateField}
          onCancel={closeForm}
          onSubmit={saveForm}
        />
      )}
    </section>
  );
}

function KeyLoanDrawer({
  form,
  formError,
  onChange,
  onCancel,
  onSubmit,
}: {
  form: KeyLoanForm;
  formError: string | null;
  onChange: <K extends keyof KeyLoanForm>(field: K, value: KeyLoanForm[K]) => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
      <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Tutup form" onClick={onCancel} className="text-2xl leading-none text-slate-500 hover:text-slate-800">×</button>
            <h1 className="text-base font-semibold text-slate-900">A Peminjaman Kunci Form</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50">Cancel</button>
            <button type="submit" form="peminjaman-kunci-form" className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600">Save</button>
          </div>
        </div>

        <form id="peminjaman-kunci-form" onSubmit={onSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-10">
          {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}
          <InputField label="Tanggal" required type="date" value={form.date} onChange={(event) => onChange("date", event.target.value)} />
          <InputField label="Nama Peminjam" required value={form.borrower} onChange={(event) => onChange("borrower", event.target.value)} />
          <InputField label="Kunci" required value={form.key} onChange={(event) => onChange("key", event.target.value)} />
          <InputField label="Jam Ambil" required type="time" value={form.pickupTime} onChange={(event) => onChange("pickupTime", event.target.value)} />
          <InputField label="Jam Kembali" type="time" value={form.returnTime} onChange={(event) => onChange("returnTime", event.target.value)} />
          <SignatureField />
          <SegmentField label="Keterangan" required value={form.status} options={["Sudah Kembali", "Belum Kembali"]} onChange={(value) => onChange("status", value)} />
        </form>
      </section>
    </div>
  );
}

function InputField({ label, required = false, type = "text", value, onChange }: { label: string; required?: boolean; type?: string; value: string; onChange: (event: ChangeEvent<HTMLInputElement>) => void }) {
  return <label className="block text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}<input required={required} type={type} value={value} onChange={onChange} className={fieldClassName} /></label>;
}

function SignatureField() {
  return <div><span className="text-sm text-slate-600">Tanda Tangan<span className="ml-1 text-red-500">*</span></span><div className="mt-2 flex h-52 flex-col items-center justify-center rounded-md border border-slate-300 text-sm text-slate-600"><LockIcon /><span className="mt-3">Tap to unlock</span></div></div>;
}

function SegmentField({ label, required = false, value, options, onChange }: { label: string; required?: boolean; value: string; options: string[]; onChange: (value: string) => void }) {
  return <fieldset><legend className="text-sm text-slate-600">{label}{required && <span className="ml-1 text-red-500">*</span>}</legend><div className="mt-2 grid grid-cols-2 gap-1">{options.map((option) => <button type="button" key={option} onClick={() => onChange(option)} className={`border px-2 py-2.5 text-sm transition ${value === option ? "border-red-400 bg-red-50 text-red-600" : "border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>{option}</button>)}</div></fieldset>;
}

const fieldClassName = "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

function LockIcon() {
  return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" /></svg>;
}
