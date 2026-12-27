"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";

type MediaValue = {
  name: string;
  url: string;
  kind: "image" | "video";
};

type ELearningItem = {
  id: number;
  publishedAt: string;
  title: string;
  header: MediaValue | null;
  texts: string[];
  images: Array<MediaValue | null>;
  video: MediaValue | null;
};

type ELearningForm = Omit<ELearningItem, "id">;

const emptyForm: ELearningForm = {
  publishedAt: "",
  title: "",
  header: null,
  texts: Array.from({ length: 10 }, () => ""),
  images: Array.from({ length: 5 }, () => null),
  video: null,
};

export default function ELearningPage() {
  const [items, setItems] = useState<ELearningItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [form, setForm] = useState<ELearningForm>(emptyForm);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  function openAddForm() {
    setForm({ ...emptyForm, texts: [...emptyForm.texts], images: [...emptyForm.images] });
    setFormMode("add");
  }

  function openEditForm() {
    if (!selectedItem) return;
    setForm({
      publishedAt: selectedItem.publishedAt,
      title: selectedItem.title,
      header: selectedItem.header,
      texts: [...selectedItem.texts],
      images: [...selectedItem.images],
      video: selectedItem.video,
    });
    setFormMode("edit");
  }

  function closeForm() {
    setFormMode(null);
  }

  function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (formMode === "edit" && selectedId !== null) {
      setItems((current) =>
        current.map((item) => (item.id === selectedId ? { ...item, ...form } : item)),
      );
    } else {
      const newItem = { id: Date.now(), ...form };
      setItems((current) => [...current, newItem]);
      setSelectedId(newItem.id);
    }

    closeForm();
  }

  function deleteSelectedItem() {
    if (!selectedItem) return;
    if (!window.confirm(`Hapus materi "${selectedItem.title || "E-Learning"}"?`)) return;
    setItems((current) => current.filter((item) => item.id !== selectedItem.id));
    setSelectedId(null);
  }

  function updateText(index: number, value: string) {
    setForm((current) => {
      const texts = [...current.texts];
      texts[index] = value;
      return { ...current, texts };
    });
  }

  function updateMedia(
    event: ChangeEvent<HTMLInputElement>,
    field: "header" | "video",
    kind: "image" | "video",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setForm((current) => ({
      ...current,
      [field]: { name: file.name, url: URL.createObjectURL(file), kind },
    }));
  }

  function updateImage(event: ChangeEvent<HTMLInputElement>, index: number) {
    const file = event.target.files?.[0];
    if (!file) return;
    setForm((current) => {
      const images = [...current.images];
      images[index] = { name: file.name, url: URL.createObjectURL(file), kind: "image" };
      return { ...current, images };
    });
  }

  return (
    <section className="flex-1 overflow-hidden bg-slate-50">
      <div className="flex min-h-[calc(100vh-5rem)] flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link href="/avsec" className="transition-colors hover:text-blue-600">AVSEC</Link>
            <span aria-hidden="true">›</span>
            <span className="truncate font-medium text-slate-700">E-Learning</span>
          </div>
          <button
            type="button"
            onClick={openAddForm}
            className="rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-600"
          >
            <span aria-hidden="true">+</span> Add
          </button>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
          <section className="min-h-72 overflow-y-auto border-b border-slate-200 bg-white lg:border-b-0 lg:border-r">
            {items.length === 0 ? (
              <EmptyList />
            ) : (
              <div className="divide-y divide-slate-200">
                {items.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`flex w-full gap-3 p-4 text-left transition hover:bg-slate-50 ${
                      selectedId === item.id ? "bg-red-50 ring-1 ring-inset ring-red-400" : ""
                    }`}
                  >
                    <MediaPreview media={item.header} className="h-20 w-24 shrink-0 rounded-md" />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-800">
                        {formatDate(item.publishedAt)}
                      </span>
                      <span className="mt-1 block truncate text-sm text-slate-500">{item.title}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="min-h-0 overflow-y-auto bg-white">
            {selectedItem ? (
              <DetailPanel
                item={selectedItem}
                onEdit={openEditForm}
                onDelete={deleteSelectedItem}
              />
            ) : (
              <EmptyDetail />
            )}
          </section>
        </div>
      </div>

      {formMode && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45">
          <section className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Tutup form"
                  onClick={closeForm}
                  className="text-2xl leading-none text-slate-500 hover:text-slate-800"
                >
                  ×
                </button>
                <h2 className="text-base font-semibold text-slate-900">
                  {formMode === "add" ? "A E-Learning Form" : "Edit E-Learning Form"}
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-md border border-red-400 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="e-learning-form"
                  className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-600"
                >
                  Save
                </button>
              </div>
            </div>

            <form
              id="e-learning-form"
              onSubmit={saveItem}
              className="flex-1 space-y-4 overflow-y-auto px-6 py-6 sm:px-10"
            >
              <FormField label="Tanggal Terbit" required>
                <input
                  required
                  type="date"
                  value={form.publishedAt}
                  onChange={(event) => setForm((current) => ({ ...current, publishedAt: event.target.value }))}
                  className={fieldClassName}
                />
              </FormField>
              <FormField label="Judul">
                <input
                  type="text"
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  className={fieldClassName}
                />
              </FormField>
              <MediaField label="Header" media={form.header} accept="image/*" onChange={(event) => updateMedia(event, "header", "image")} />
              {form.texts.map((text, index) => (
                <FormField key={`text-${index}`} label={`Text_${index + 1}`}>
                  <textarea
                    rows={3}
                    value={text}
                    onChange={(event) => updateText(index, event.target.value)}
                    className={fieldClassName}
                  />
                </FormField>
              ))}
              {form.images.map((image, index) => (
                <MediaField
                  key={`image-${index}`}
                  label={`Images_${index + 1}`}
                  media={image}
                  accept="image/*"
                  onChange={(event) => updateImage(event, index)}
                />
              ))}
              <MediaField
                label="Video"
                media={form.video}
                accept="video/*"
                onChange={(event) => updateMedia(event, "video", "video")}
              />
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

const fieldClassName =
  "mt-2 block w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

function FormField({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-600">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
      {children}
    </label>
  );
}

function MediaField({
  label,
  media,
  accept,
  onChange,
}: {
  label: string;
  media: MediaValue | null;
  accept: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <FormField label={label}>
      <label className="mt-2 flex min-h-24 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white text-slate-500 transition hover:border-red-300 hover:bg-red-50">
        <input type="file" accept={accept} onChange={onChange} className="sr-only" />
        {media ? (
          <span className="px-4 text-center text-xs text-slate-600">{media.name}</span>
        ) : (
          <CameraIcon />
        )}
      </label>
    </FormField>
  );
}

function DetailPanel({
  item,
  onEdit,
  onDelete,
}: {
  item: ELearningItem;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="mx-auto max-w-4xl p-5 sm:p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{item.title || "Tanpa judul"}</h1>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label="Hapus materi"
            onClick={onDelete}
            className="rounded-md border border-red-400 p-2 text-red-500 hover:bg-red-50"
          >
            <TrashIcon />
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="rounded-md bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-600"
          >
            <span aria-hidden="true">↗</span> Edit
          </button>
        </div>
      </div>

      <dl className="mb-6 space-y-4 text-sm">
        <div>
          <dt className="text-slate-400">Judul</dt>
          <dd className="mt-1 text-slate-700">{item.title || "—"}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Tanggal Terbit</dt>
          <dd className="mt-1 text-slate-700">{formatDate(item.publishedAt)}</dd>
        </div>
      </dl>

      {item.header && (
        <DetailMedia label="Header" media={item.header} />
      )}
      {item.texts.map((text, index) =>
        text.trim() ? (
          <div key={`detail-text-${index}`} className="mt-6">
            <p className="text-sm text-slate-400">Text_{index + 1}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{text}</p>
          </div>
        ) : null,
      )}
      {item.images.map((image, index) =>
        image ? <DetailMedia key={`detail-image-${index}`} label={`Images_${index + 1}`} media={image} /> : null,
      )}
      {item.video && <DetailMedia label="Video" media={item.video} />}
    </article>
  );
}

function DetailMedia({ label, media }: { label: string; media: MediaValue }) {
  return (
    <div className="mt-6">
      <p className="mb-2 text-sm text-slate-400">{label}</p>
      {media.kind === "video" ? (
        <video controls className="max-h-[520px] w-full rounded-md bg-slate-900" src={media.url}>
          Video tidak dapat diputar di browser ini.
        </video>
      ) : (
        <div
          role="img"
          aria-label={media.name}
          className="aspect-video w-full rounded-md bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: `url("${media.url}")` }}
        />
      )}
    </div>
  );
}

function MediaPreview({
  media,
  className,
}: {
  media: MediaValue | null;
  className: string;
}) {
  return media ? (
    <div
      role="img"
      aria-label={media.name}
      className={`bg-cover bg-center bg-no-repeat ${className}`}
      style={{ backgroundImage: `url("${media.url}")` }}
    />
  ) : (
    <div className={`flex items-center justify-center bg-slate-100 text-slate-400 ${className}`}>
      <ImageIcon />
    </div>
  );
}

function EmptyList() {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <ImageIcon />
      </div>
      <h2 className="mt-4 text-sm font-semibold text-slate-700">Belum ada materi E-learning</h2>
      <p className="mt-1 max-w-xs text-sm leading-6 text-slate-500">
        Materi yang disimpan akan tampil di panel ini.
      </p>
    </div>
  );
}

function EmptyDetail() {
  return (
    <div className="flex min-h-[420px] items-center justify-center px-6 py-12 text-center">
      <div>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <DocumentIcon />
        </div>
        <h2 className="mt-4 text-sm font-semibold text-slate-700">Pilih materi E-learning</h2>
        <p className="mt-1 max-w-xs text-sm leading-6 text-slate-500">
          Detail materi akan tampil setelah tersedia dan dipilih.
        </p>
      </div>
    </div>
  );
}

function formatDate(value: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function CameraIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M9 4.5 10.2 3h3.6L15 4.5h3A2.5 2.5 0 0 1 20.5 7v9A2.5 2.5 0 0 1 18 18.5H6A2.5 2.5 0 0 1 3.5 16V7A2.5 2.5 0 0 1 6 4.5h3ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0 1.8a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9" r="1.5" />
      <path d="m5 17 4.5-4 3 2.5 2.5-2 4 3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V3.5Z" />
      <path d="M14 3.5V8h4M10 12h4M10 15h4" strokeLinecap="round" />
    </svg>
  );
}
