"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import {
  bmnInactiveItemsStorageKey,
  initialInactiveItems,
  readBmnInactiveItems,
  type BmnInactiveItem,
} from "@/components/pages/bmnRegistrationStorage";

type RemovalCriteria = "Rusak Berat" | "Hilang";
type InactiveItem = BmnInactiveItem;

export default function BmnInactiveItemsPage() {
  const [items, setItems] = useState<InactiveItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<InactiveItem | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const loadedItems = readBmnInactiveItems();
        setItems(loadedItems);
        if (loadedItems[0]) {
          setSelectedId(loadedItems[0].id);
          setDraft({ ...loadedItems[0] });
        }
      } catch {
        setItems(initialInactiveItems);
        setSelectedId(initialInactiveItems[0].id);
        setDraft({ ...initialInactiveItems[0] });
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  function selectItem(item: InactiveItem) {
    setSelectedId(item.id);
    setDraft({ ...item });
    setError("");
    setNotice("");
  }

  function closePanel() {
    setSelectedId(null);
    setDraft(null);
    setError("");
    setNotice("");
  }

  function cancelChanges() {
    const selected = items.find((item) => item.id === selectedId);
    if (selected) setDraft({ ...selected });
    closePanel();
  }

  function updateDraft<K extends keyof InactiveItem>(
    field: K,
    value: InactiveItem[K],
  ) {
    setDraft((current) => (current ? { ...current, [field]: value } : current));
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
      if (typeof reader.result === "string") updateDraft("photo", reader.result);
    };
    reader.onerror = () => setError("Foto tidak dapat dibaca.");
    reader.readAsDataURL(file);
  }

  function updateDocument(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      updateDraft("documentName", file.name);
      if (typeof reader.result === "string") updateDraft("documentData", reader.result);
    };
    reader.onerror = () => setError("Surat keterangan tidak dapat dibaca.");
    reader.readAsDataURL(file);
  }

  function saveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft?.itemId.trim()) {
      setError("Id Barang wajib diisi.");
      return;
    }

    const updatedItems = items.map((item) => (item.id === draft.id ? draft : item));
    try {
      window.localStorage.setItem(bmnInactiveItemsStorageKey, JSON.stringify(updatedItems));
      setItems(updatedItems);
      setNotice("Perubahan barang berhasil disimpan secara lokal.");
      window.setTimeout(closePanel, 500);
    } catch {
      setError("Perubahan valid, tetapi penyimpanan lokal tidak tersedia.");
    }
  }

  const selectedItem = items.find((item) => item.id === selectedId) ?? null;

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center border-b border-slate-200 bg-white px-4 py-4 text-sm text-slate-500 sm:px-6">
          <Link href="/menu-bmn" className="transition-colors hover:text-blue-600">Menu BMN</Link>
          <span className="mx-2" aria-hidden="true">›</span>
          <span className="font-medium text-slate-700">Daftar Barang Tidak Aktif</span>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(360px,42%)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            <div className="grid grid-cols-[1.4fr_1fr_0.8fr] border-b border-slate-200 px-3 py-3 text-xs font-semibold text-slate-600">
              <span>Nama Barang</span>
              <span>Merk</span>
              <span>Tahun</span>
            </div>
            {items.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => selectItem(item)}
                className={`grid w-full grid-cols-[1.4fr_1fr_0.8fr] border-b border-slate-200 px-3 py-3 text-left text-xs ${
                  item.id === selectedId
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="truncate">{item.itemName}</span>
                <span className="truncate">{item.brand || "-"}</span>
                <span className="truncate">{item.year || "-"}</span>
              </button>
            ))}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem && draft ? (
              <InactiveItemForm
                draft={draft}
                error={error}
                notice={notice}
                onChange={updateDraft}
                onPhotoChange={updatePhoto}
                onDocumentChange={updateDocument}
                onCancel={cancelChanges}
                onClose={closePanel}
                onSubmit={saveChanges}
              />
            ) : (
              <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">
                Pilih barang untuk melihat detail.
              </div>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}

function InactiveItemForm({
  draft,
  error,
  notice,
  onChange,
  onPhotoChange,
  onDocumentChange,
  onCancel,
  onClose,
  onSubmit,
}: {
  draft: InactiveItem;
  error: string;
  notice: string;
  onChange: <K extends keyof InactiveItem>(field: K, value: InactiveItem[K]) => void;
  onPhotoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onDocumentChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="min-h-full">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail barang"
          className="rounded-md p-1 text-2xl leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          ×
        </button>
        <h1 className="mr-auto px-3 text-base font-medium text-slate-800">{draft.itemName}</h1>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onCancel} className="rounded-md border border-red-400 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50">
            Cancel
          </button>
          <button type="submit" className="rounded-md bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600">
            Save
          </button>
        </div>
      </header>

      <div className="space-y-4 px-6 py-8 sm:px-16">
        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {notice && <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}

        <InactiveFormRow label="Id Barang" required>
          <input value={draft.itemId} onChange={(event) => onChange("itemId", event.target.value)} className={inputClass} />
        </InactiveFormRow>
        <InactiveFormRow label="Unit Penanggungjawab">
          <input value={draft.responsibleUnit} onChange={(event) => onChange("responsibleUnit", event.target.value)} className={inputClass} />
        </InactiveFormRow>
        <InactiveFormRow label="Nama Barang">
          <input value={draft.itemName} onChange={(event) => onChange("itemName", event.target.value)} className={inputClass} />
        </InactiveFormRow>
        <InactiveFormRow label="Foto">
          <label className="relative flex h-16 cursor-pointer items-center justify-center overflow-hidden rounded border border-slate-300 bg-white hover:bg-slate-50">
            {draft.photo ? <img src={draft.photo} alt={`Pratinjau ${draft.itemName}`} className="h-full w-full object-contain" /> : <CameraIcon />}
            <input type="file" accept="image/*" onChange={onPhotoChange} className="sr-only" />
          </label>
        </InactiveFormRow>
        <InactiveFormRow label="Merk">
          <input value={draft.brand} onChange={(event) => onChange("brand", event.target.value)} className={inputClass} />
        </InactiveFormRow>
        <InactiveFormRow label="Jumlah">
          <input type="number" min={0} value={draft.quantity} onChange={(event) => onChange("quantity", Math.max(0, Number(event.target.value) || 0))} className={inputClass} />
        </InactiveFormRow>
        <InactiveFormRow label="Tahun">
          <input value={draft.year} onChange={(event) => onChange("year", event.target.value)} className={inputClass} />
        </InactiveFormRow>
        <InactiveFormRow label="Kriteria Penghapusan">
          <div className="grid grid-cols-2 gap-1">
            {(["Rusak Berat", "Hilang"] as RemovalCriteria[]).map((criteria) => (
              <button
                type="button"
                key={criteria}
                onClick={() => onChange("removalCriteria", criteria)}
                aria-pressed={draft.removalCriteria === criteria}
                className={`h-9 border text-xs ${
                  draft.removalCriteria === criteria
                    ? "border-red-500 bg-red-500 font-semibold text-white"
                    : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {criteria}
              </button>
            ))}
          </div>
        </InactiveFormRow>
        <InactiveFormRow label="Keterangan Tambahan">
          <input value={draft.additionalDescription} onChange={(event) => onChange("additionalDescription", event.target.value)} className={inputClass} />
        </InactiveFormRow>
        <InactiveFormRow label="Surat Keterangan Penghapusan">
          <label className="flex min-h-16 cursor-pointer items-center justify-center gap-2 rounded border border-slate-300 bg-white px-3 text-xs text-slate-600 hover:bg-slate-50">
            <DocumentIcon />
            <span className="truncate">{draft.documentName || "Pilih dokumen"}</span>
            <input type="file" accept=".pdf,.doc,.docx,image/*" onChange={onDocumentChange} className="sr-only" />
          </label>
        </InactiveFormRow>
      </div>
    </form>
  );
}

function InactiveFormRow({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] items-center gap-4">
      <label className="text-xs text-slate-600">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <div>{children}</div>
    </div>
  );
}

const inputClass =
  "h-9 w-full rounded border border-slate-300 bg-white px-2 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

function CameraIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 8h3l1.5-2h5L16 8h3v10H5z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7 3h7l4 4v14H7z" />
      <path d="M14 3v5h4M9.5 15.5h5M9.5 18h5" strokeLinecap="round" />
    </svg>
  );
}
