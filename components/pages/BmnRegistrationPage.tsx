"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  bmnRegistrationsStorageKey,
  type BmnCondition,
} from "@/components/pages/bmnRegistrationStorage";

type RegistrationForm = {
  recordDate: string;
  bmnId: string;
  photo: string;
  itemName: string;
  brand: string;
  quantity: number;
  condition: BmnCondition | "";
  acquisitionYear: string;
  description: string;
  includedInLbp: "Ya" | "Tidak";
};

const initialForm: RegistrationForm = {
  recordDate: "9 November 2026",
  bmnId: "",
  photo: "",
  itemName: "",
  brand: "",
  quantity: 0,
  condition: "",
  acquisitionYear: "0",
  description: "",
  includedInLbp: "Tidak",
};

export default function BmnRegistrationPage() {
  const router = useRouter();
  const [form, setForm] = useState<RegistrationForm>(initialForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function updateField<K extends keyof RegistrationForm>(
    field: K,
    value: RegistrationForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setNotice("");
  }

  function updatePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Foto harus berupa file gambar.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("photo", reader.result);
      }
    };
    reader.onerror = () => setError("Foto tidak dapat dibaca.");
    reader.readAsDataURL(file);
  }

  function updateQuantity(delta: number) {
    updateField("quantity", Math.max(0, form.quantity + delta));
  }

  function saveRegistration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.bmnId.trim() || !form.itemName.trim() || !form.condition) {
      setError("Lengkapi Id BMN, Nama Barang, dan Kondisi.");
      return;
    }

    if (form.quantity < 0) {
      setError("Jumlah tidak boleh kurang dari 0.");
      return;
    }

    try {
      const saved = window.localStorage.getItem(bmnRegistrationsStorageKey);
      const registrations = saved ? JSON.parse(saved) : [];
      const previous = Array.isArray(registrations) ? registrations : [];

      window.localStorage.setItem(
        bmnRegistrationsStorageKey,
        JSON.stringify([
          ...previous,
          { ...form, id: Date.now(), savedAt: new Date().toISOString() },
        ]),
      );
      setNotice("Registrasi barang berhasil disimpan secara lokal.");
      window.setTimeout(() => router.push("/menu-bmn"), 500);
    } catch {
      setError("Registrasi valid, tetapi penyimpanan lokal tidak tersedia.");
    }
  }

  return (
    <section className="relative flex-1 overflow-hidden bg-slate-50">
      <div className="absolute inset-0">
        <div className="mx-auto max-w-6xl p-4 opacity-40 sm:p-6 lg:p-8">
          <div className="h-8 w-40 rounded bg-slate-200" />
          <div className="mt-5 grid grid-cols-3 gap-4">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="h-64 rounded-xl border border-slate-200 bg-white" />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute inset-0 z-10 overflow-y-auto bg-white shadow-2xl sm:left-4 sm:max-w-2xl">
        <form onSubmit={saveRegistration} className="min-h-full">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
            <button
              type="button"
              onClick={() => router.push("/menu-bmn")}
              aria-label="Tutup Registrasi Barang Baru"
              className="rounded-md p-1 text-2xl leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              ×
            </button>
            <nav aria-label="Breadcrumb" className="mr-auto flex items-center gap-2 px-3 text-sm text-slate-500">
              <Link href="/menu-bmn" className="transition-colors hover:text-blue-600">Menu BMN</Link>
              <span aria-hidden="true">›</span>
              <h1 className="text-base font-medium text-slate-800">Registrasi Barang Baru</h1>
            </nav>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => router.push("/menu-bmn")}
                className="rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
              >
                Save
              </button>
            </div>
          </header>

          <div className="space-y-4 px-6 py-8 sm:px-16">
            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {notice}
              </p>
            )}

            <FormRow label="Tanggal Rekam">
              <input
                value={form.recordDate}
                readOnly
                aria-label="Tanggal Rekam"
                className={inputClass}
              />
            </FormRow>
            <FormRow label="Id BMN" required>
              <input
                value={form.bmnId}
                onChange={(event) => updateField("bmnId", event.target.value)}
                aria-label="Id BMN"
                className={inputClass}
              />
            </FormRow>
            <FormRow label="Foto">
              <label className="relative flex h-16 cursor-pointer items-center justify-center overflow-hidden rounded border border-slate-300 bg-white hover:bg-slate-50">
                {form.photo ? (
                  <img src={form.photo} alt="Pratinjau foto barang" className="h-full w-full object-contain" />
                ) : (
                  <CameraIcon />
                )}
                <input type="file" accept="image/*" onChange={updatePhoto} className="sr-only" />
              </label>
            </FormRow>
            <FormRow label="Nama Barang" required>
              <input
                value={form.itemName}
                onChange={(event) => updateField("itemName", event.target.value)}
                aria-label="Nama Barang"
                className={inputClass}
              />
            </FormRow>
            <FormRow label="Merk">
              <input
                value={form.brand}
                onChange={(event) => updateField("brand", event.target.value)}
                aria-label="Merk"
                className={inputClass}
              />
            </FormRow>
            <FormRow label="Jumlah" required>
              <div className="flex h-9 items-center rounded border border-slate-300">
                <input
                  type="number"
                  min={0}
                  value={form.quantity}
                  onChange={(event) =>
                    updateField("quantity", Math.max(0, Number(event.target.value) || 0))
                  }
                  aria-label="Jumlah"
                  className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
                />
                <button type="button" onClick={() => updateQuantity(-1)} aria-label="Kurangi jumlah" className={counterButton}>
                  −
                </button>
                <button type="button" onClick={() => updateQuantity(1)} aria-label="Tambah jumlah" className={counterButton}>
                  +
                </button>
              </div>
            </FormRow>
            <FormRow label="Kondisi" required>
              <div className="grid grid-cols-3 gap-1">
                {(["Baik", "Rusak Ringan", "Rusak Berat"] as BmnCondition[]).map((condition) => (
                  <button
                    key={condition}
                    type="button"
                    onClick={() => updateField("condition", condition)}
                    aria-pressed={form.condition === condition}
                    className={`min-h-9 border px-2 text-xs ${
                      form.condition === condition
                        ? "border-red-500 bg-red-500 font-semibold text-white"
                        : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {condition}
                  </button>
                ))}
              </div>
            </FormRow>
            <FormRow label="Tahun Perolehan">
              <input
                value={form.acquisitionYear}
                onChange={(event) => updateField("acquisitionYear", event.target.value)}
                aria-label="Tahun Perolehan"
                className={inputClass}
              />
            </FormRow>
            <FormRow label="Keterangan">
              <input
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                aria-label="Keterangan"
                className={inputClass}
              />
            </FormRow>
            <FormRow label="Termasuk di LBP?">
              <div className="grid grid-cols-2 gap-1">
                {(["Ya", "Tidak"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => updateField("includedInLbp", value)}
                    aria-pressed={form.includedInLbp === value}
                    className={`h-9 border text-xs ${
                      form.includedInLbp === value
                        ? "border-red-500 bg-red-500 font-semibold text-white"
                        : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </FormRow>
          </div>
        </form>
      </div>
    </section>
  );
}

const inputClass =
  "h-9 w-full rounded border border-slate-300 bg-white px-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500";
const counterButton =
  "flex h-full w-9 items-center justify-center text-xl leading-none text-slate-600 hover:bg-slate-100";

function FormRow({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-4">
      <label className="text-xs text-slate-600">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <div>{children}</div>
    </div>
  );
}

function CameraIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 8h3l1.5-2h5L16 8h3v10H5z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}
