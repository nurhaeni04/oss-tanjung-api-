"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";

type Profile = Pick<
  Database["public"]["Tables"]["profiles"]["Row"],
  | "id"
  | "full_name"
  | "email"
  | "nik"
  | "birth_place"
  | "birth_date"
  | "gender"
  | "phone"
  | "avatar_path"
>;

type EditableProfile = Pick<
  Profile,
  "full_name" | "birth_place" | "birth_date" | "gender" | "phone"
>;

const allowedPhotoTypes = ["image/jpeg", "image/png", "image/webp"];
const maxPhotoSize = 5 * 1024 * 1024;
const phonePattern = /^\+628[1-9][0-9]{7,10}$/;

export default function UserProfilePage({
  initialProfile,
  initialAvatarUrl,
  avatarStorageAvailable,
}: {
  initialProfile: Profile;
  initialAvatarUrl: string | null;
  avatarStorageAvailable: boolean;
}) {
  const [profile, setProfile] = useState(initialProfile);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [form, setForm] = useState<EditableProfile>(() =>
    editableFields(initialProfile),
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [avatarRefreshError, setAvatarRefreshError] = useState("");
  const previewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const avatarPath = profile.avatar_path;
    if (!avatarStorageAvailable || typeof avatarPath !== "string") return;

    let disposed = false;
    let refreshTimer: ReturnType<typeof setTimeout>;

    async function refreshSignedUrl(path: string) {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.storage
          .from("avatars")
          .createSignedUrl(path, 60 * 60);

        if (error) throw error;
        if (disposed) return;

        setAvatarUrl(data.signedUrl);
        setAvatarLoadFailed(false);
        setAvatarRefreshError("");
        refreshTimer = setTimeout(
          () => refreshSignedUrl(path),
          45 * 60 * 1000,
        );
      } catch (error) {
        if (disposed) return;
        const details =
          error instanceof Error ? error.message : "Unknown error";
        setAvatarRefreshError(
          `Tautan foto profil gagal diperbarui: ${details}`,
        );
        refreshTimer = setTimeout(() => refreshSignedUrl(path), 60 * 1000);
      }
    }

    refreshTimer = setTimeout(
      () => refreshSignedUrl(avatarPath),
      45 * 60 * 1000,
    );
    return () => {
      disposed = true;
      clearTimeout(refreshTimer);
    };
  }, [avatarStorageAvailable, profile.avatar_path]);

  function clearPhotoPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPhotoPreview(null);
    setSelectedPhoto(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  }

  function cancelEdit() {
    setForm(editableFields(profile));
    clearPhotoPreview();
    setPhotoRemoved(false);
    setIsEditing(false);
    setMessage("");
    setErrorMessage("");
  }

  function choosePhoto(file: File | undefined) {
    if (!file) return;

    if (!allowedPhotoTypes.includes(file.type)) {
      setErrorMessage("Gunakan foto berformat JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > maxPhotoSize) {
      setErrorMessage("Ukuran foto maksimal 5 MB.");
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;
    setSelectedPhoto(file);
    setPhotoPreview(previewUrl);
    setPhotoRemoved(false);
    setAvatarLoadFailed(false);
    setErrorMessage("");
    setMessage("Foto siap diunggah saat Anda menekan Save.");
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");

    if (
      !avatarStorageAvailable &&
      (selectedPhoto || (photoRemoved && profile.avatar_path))
    ) {
      setErrorMessage(
        "Foto profil belum dapat diubah karena kolom profiles.avatar_path belum tersedia. Jalankan migrasi foto profil terlebih dahulu.",
      );
      return;
    }

    const fullName = form.full_name.trim();
    const birthPlace = form.birth_place.trim();
    if (!fullName) {
      setErrorMessage("Nama lengkap tidak boleh kosong.");
      return;
    }
    if (!birthPlace) {
      setErrorMessage("Tempat lahir tidak boleh kosong.");
      return;
    }
    if (!isValidDate(form.birth_date)) {
      setErrorMessage("Tanggal lahir tidak valid.");
      return;
    }
    if (form.gender !== "Laki-laki" && form.gender !== "Perempuan") {
      setErrorMessage("Pilih jenis kelamin yang valid.");
      return;
    }
    if (!phonePattern.test(form.phone.trim())) {
      setErrorMessage(
        "Nomor HP/WA harus mengikuti format +62 yang berlaku, misalnya +6281234567890.",
      );
      return;
    }
    if (!/^[0-9]{16}$/.test(profile.nik)) {
      setErrorMessage("NIK harus terdiri dari 16 digit.");
      return;
    }

    setIsSaving(true);
    let uploadedPath: string | null = null;
    let profileWasSaved = false;
    try {
      const supabase = createClient();
      let nextAvatarPath = profile.avatar_path;
      let nextAvatarUrl = avatarUrl;

      if (selectedPhoto) {
        const extension = photoExtension(selectedPhoto.type);
        if (!extension) {
          setErrorMessage("Gunakan foto berformat JPG, PNG, atau WebP.");
          return;
        }
        if (typeof globalThis.crypto?.randomUUID !== "function") {
          setErrorMessage(
            "Browser ini tidak mendukung penyimpanan foto profil yang aman.",
          );
          return;
        }

        nextAvatarPath = `${profile.id}/${globalThis.crypto.randomUUID()}/avatar.${extension}`;
        setIsUploading(true);
        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(nextAvatarPath, selectedPhoto, {
            cacheControl: "0",
            contentType: selectedPhoto.type,
            upsert: false,
          });
        setIsUploading(false);

        if (uploadError) {
          setErrorMessage(`Upload foto gagal: ${uploadError.message}`);
          return;
        }
        uploadedPath = nextAvatarPath;
      } else if (photoRemoved) {
        nextAvatarPath = null;
        nextAvatarUrl = null;
      }

      const profileUpdate = supabase
        .from("profiles")
        .update({
          full_name: fullName,
          birth_place: birthPlace,
          birth_date: form.birth_date,
          gender: form.gender,
          phone: form.phone.trim(),
          ...(avatarStorageAvailable &&
          (selectedPhoto || (photoRemoved && profile.avatar_path))
            ? { avatar_path: nextAvatarPath }
            : {}),
        })
        .eq("id", profile.id);
      let updatedProfile: Profile | null = null;
      let updateErrorMessage: string | null = null;
      if (avatarStorageAvailable) {
        const result = await profileUpdate
          .select(
            "id,full_name,email,nik,birth_place,birth_date,gender,phone,avatar_path",
          )
          .single();
        if (result.error) {
          updateErrorMessage = result.error.message;
        } else {
          updatedProfile = result.data;
        }
      } else {
        const result = await profileUpdate
          .select(
            "id,full_name,email,nik,birth_place,birth_date,gender,phone",
          )
          .single();
        if (result.error) {
          updateErrorMessage = result.error.message;
        } else {
          updatedProfile = { ...result.data, avatar_path: null };
        }
      }

      if (updateErrorMessage) {
        if (uploadedPath && uploadedPath !== profile.avatar_path) {
          setIsDeleting(true);
          const { error: cleanupError } = await supabase.storage
            .from("avatars")
            .remove([uploadedPath]);
          setIsDeleting(false);
          setErrorMessage(
            cleanupError
              ? `Perubahan profil gagal disimpan: ${updateErrorMessage}. Foto baru juga gagal dibersihkan: ${cleanupError.message}`
              : `Perubahan profil gagal disimpan: ${updateErrorMessage}`,
          );
        } else {
          setErrorMessage(
            `Perubahan profil gagal disimpan: ${updateErrorMessage}`,
          );
        }
        return;
      }

      if (!updatedProfile) {
        throw new Error("Supabase tidak mengembalikan profil setelah disimpan.");
      }
      const data = updatedProfile;

      profileWasSaved = true;
      setProfile(data);
      setForm(editableFields(data));
      setIsEditing(false);
      setPhotoRemoved(false);
      clearPhotoPreview();

      let photoMessage = "";
      if (selectedPhoto && data.avatar_path) {
        setIsUploading(true);
        const { data: signedData, error: signedUrlError } =
          await supabase.storage
            .from("avatars")
            .createSignedUrl(data.avatar_path, 60 * 60);
        setIsUploading(false);
        if (signedUrlError) {
          nextAvatarUrl = null;
          photoMessage = ` Foto tersimpan, tetapi tautan pratinjau gagal dibuat: ${signedUrlError.message}`;
        } else {
          nextAvatarUrl = signedData.signedUrl;
        }
      }

      setAvatarUrl(nextAvatarUrl);
      setAvatarLoadFailed(false);
      setAvatarRefreshError("");

      let cleanupMessage = "";
      if (profile.avatar_path && profile.avatar_path !== data.avatar_path) {
        setIsDeleting(true);
        const { error: removeError } = await supabase.storage
          .from("avatars")
          .remove([profile.avatar_path]);
        setIsDeleting(false);
        if (removeError) {
          cleanupMessage = ` Foto profil tersimpan, tetapi file foto lama gagal dihapus: ${removeError.message}`;
        }
      }

      setMessage(
        selectedPhoto
          ? `Profil dan foto berhasil disimpan.${photoMessage}${cleanupMessage}`
          : photoRemoved
            ? `Foto profil berhasil dihapus.${cleanupMessage}`
            : "Profil berhasil disimpan.",
      );
      if (photoMessage || cleanupMessage) {
        setErrorMessage(photoMessage || cleanupMessage);
      }
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }
      setErrorMessage(
        profileWasSaved
          ? `Profil tersimpan, tetapi proses foto belum selesai: ${error.message}`
          : `Perubahan profil gagal disimpan: ${error.message}`,
      );
    } finally {
      setIsSaving(false);
      setIsUploading(false);
      setIsDeleting(false);
    }
  }

  const initials = profile.full_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const displayedAvatar =
    photoPreview ?? (photoRemoved || avatarLoadFailed ? null : avatarUrl);

  return (
    <section className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <header className="flex flex-col gap-4 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p className="text-sm text-slate-500">Profil Pengguna</p>
              <h1 className="mt-1 text-xl font-semibold text-slate-800 sm:text-2xl">
                {profile.full_name}
              </h1>
            </div>
            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  setForm(editableFields(profile));
                  setIsEditing(true);
                  setMessage("");
                  setErrorMessage("");
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200"
              >
                Edit Profil
              </button>
            ) : null}
          </header>

          {!avatarStorageAvailable ? (
            <div
              role="status"
              className="border-b border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-6 text-amber-900 sm:px-7"
            >
              Penyimpanan foto profil belum aktif karena kolom{" "}
              <code>profiles.avatar_path</code> belum tersedia. Jalankan
              migrasi{" "}
              <code>20261207000000_add_profile_avatars.sql</code> melalui
              Supabase SQL Editor. Informasi profil tetap dapat digunakan;
              fitur foto dinonaktifkan sampai migrasi diterapkan.
            </div>
          ) : null}

          <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
            <aside className="flex flex-col items-center border-b border-slate-200 pb-7 lg:border-b-0 lg:border-r lg:pr-8">
              <div className="relative flex h-44 w-44 items-center justify-center overflow-hidden rounded-full border-4 border-slate-100 bg-slate-200 text-4xl font-semibold text-slate-600 shadow-sm">
                {displayedAvatar ? (
                  <Image
                    src={displayedAvatar}
                    alt={photoPreview ? "Pratinjau foto profil" : "Foto profil"}
                    fill
                    unoptimized
                    sizes="176px"
                    className="object-cover"
                    onError={() => setAvatarLoadFailed(true)}
                  />
                ) : (
                  initials || "P"
                )}
              </div>
              <p className="mt-4 text-center text-sm font-medium text-slate-700">
                Foto Profil
              </p>
              {avatarRefreshError ? (
                <p
                  role="alert"
                  className="mt-3 max-w-xs text-center text-xs text-red-700"
                >
                  {avatarRefreshError}
                </p>
              ) : null}
              {isEditing ? (
                <>
                  <div className="mt-4 flex w-full flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      disabled={!avatarStorageAvailable}
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Pilih Foto
                    </button>
                    <button
                      type="button"
                      disabled={!avatarStorageAvailable}
                      onClick={() => cameraInputRef.current?.click()}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Ambil Foto
                    </button>
                    <button
                      type="button"
                      disabled={!avatarStorageAvailable}
                      onClick={() => {
                        clearPhotoPreview();
                        setPhotoRemoved(true);
                        setMessage("Foto akan dihapus setelah Anda menekan Save.");
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Hapus Foto
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={!avatarStorageAvailable}
                    className="sr-only"
                    onChange={(event) =>
                      choosePhoto(event.currentTarget.files?.[0])
                    }
                    aria-label="Pilih foto profil"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="user"
                    disabled={!avatarStorageAvailable}
                    className="sr-only"
                    onChange={(event) =>
                      choosePhoto(event.currentTarget.files?.[0])
                    }
                    aria-label="Ambil foto profil"
                  />
                  <p className="mt-3 max-w-xs text-center text-xs leading-5 text-amber-700">
                    {avatarStorageAvailable
                      ? "Foto JPG/PNG/WebP, maks. 5 MB. Perubahan foto tersimpan setelah Anda menekan Save."
                      : "Kontrol foto aktif setelah migrasi database dan Storage diterapkan."}
                  </p>
                </>
              ) : null}
            </aside>

            <div className="min-w-0">
              {isEditing ? (
                <form onSubmit={saveProfile} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Nama Lengkap" htmlFor="full_name">
                      <input
                        id="full_name"
                        autoComplete="name"
                        required
                        value={form.full_name}
                        onChange={(event) =>
                          setForm({ ...form, full_name: event.target.value })
                        }
                        className={inputClassName}
                      />
                    </FormField>
                    <FormField label="Email" htmlFor="email">
                      <input
                        id="email"
                        type="email"
                        value={profile.email}
                        readOnly
                        className={`${inputClassName} cursor-not-allowed bg-slate-100 text-slate-500`}
                      />
                    </FormField>
                    <FormField label="NIK" htmlFor="nik">
                      <input
                        id="nik"
                        value={profile.nik}
                        readOnly
                        className={`${inputClassName} cursor-not-allowed bg-slate-100 text-slate-500`}
                      />
                    </FormField>
                    <FormField label="Tempat Lahir" htmlFor="birth_place">
                      <input
                        id="birth_place"
                        required
                        value={form.birth_place}
                        onChange={(event) =>
                          setForm({ ...form, birth_place: event.target.value })
                        }
                        className={inputClassName}
                      />
                    </FormField>
                    <FormField label="Tanggal Lahir" htmlFor="birth_date">
                      <input
                        id="birth_date"
                        type="date"
                        required
                        value={form.birth_date}
                        onChange={(event) =>
                          setForm({ ...form, birth_date: event.target.value })
                        }
                        className={inputClassName}
                      />
                    </FormField>
                    <FormField label="Jenis Kelamin" htmlFor="gender">
                      <select
                        id="gender"
                        value={form.gender}
                        onChange={(event) => {
                          const value = event.target.value;
                          if (
                            value === "Laki-laki" ||
                            value === "Perempuan"
                          ) {
                            setForm({ ...form, gender: value });
                          }
                        }}
                        className={inputClassName}
                      >
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </FormField>
                    <FormField label="No HP/WA" htmlFor="phone">
                      <input
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        value={form.phone}
                        onChange={(event) =>
                          setForm({ ...form, phone: event.target.value })
                        }
                        placeholder="+6281234567890"
                        className={inputClassName}
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Gunakan format +62, contoh +6281234567890.
                      </p>
                    </FormField>
                  </div>

                  {errorMessage ? (
                    <p role="alert" className="text-sm font-medium text-red-700">
                      {errorMessage}
                    </p>
                  ) : null}
                  {message ? (
                    <p role="status" className="text-sm text-amber-700">
                      {message}
                    </p>
                  ) : null}

                  <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={cancelEdit}
                      disabled={isSaving}
                      className="min-h-11 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="min-h-11 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
                    >
                      {isUploading
                        ? "Mengunggah foto..."
                        : isDeleting
                          ? "Menghapus foto..."
                          : isSaving
                            ? "Menyimpan..."
                            : "Save"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <dl className="grid gap-x-8 sm:grid-cols-2">
                    <ProfileField label="Nama Lengkap" value={profile.full_name} />
                    <ProfileField label="Email" value={profile.email} />
                    <ProfileField label="NIK" value={profile.nik} />
                    <ProfileField label="Tempat Lahir" value={profile.birth_place} />
                    <ProfileField
                      label="Tanggal Lahir"
                      value={formatBirthDate(profile.birth_date)}
                    />
                    <ProfileField label="Jenis Kelamin" value={profile.gender} />
                    <ProfileField label="No HP/WA" value={profile.phone} />
                  </dl>
                  {errorMessage ? (
                    <p role="alert" className="mt-5 text-sm font-medium text-red-700">
                      {errorMessage}
                    </p>
                  ) : null}
                  {message ? (
                    <p role="status" className="mt-5 text-sm text-green-700">
                      {message}
                    </p>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const inputClassName =
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function editableFields(profile: Profile): EditableProfile {
  return {
    full_name: profile.full_name,
    birth_place: profile.birth_place,
    birth_date: profile.birth_date,
    gender: profile.gender,
    phone: profile.phone,
  };
}

function photoExtension(mimeType: string) {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return null;
  }
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function formatBirthDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

function FormField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-slate-200 py-4">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value}
      </dd>
    </div>
  );
}
