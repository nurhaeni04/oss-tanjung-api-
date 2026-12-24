import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import DashboardShell from "@/components/layout/DashboardShell";
import UserProfilePage from "@/components/pages/UserProfilePage";
import type { Database } from "@/lib/supabase/database.types";
import { requireActiveProfile } from "@/lib/supabase/profile-access";
import { createClient } from "@/lib/supabase/server";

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

export default function ProfileRoute() {
  return (
    <DashboardShell>
      <Suspense fallback={<ProfileLoading />}>
        <ProfileContent />
      </Suspense>
    </DashboardShell>
  );
}

async function ProfileContent() {
  await connection();
  const { userId } = await requireActiveProfile();
  const supabase = await createClient();
  const { data: profileWithAvatar, error } = await supabase
    .from("profiles")
    .select(
      "id,full_name,email,nik,birth_place,birth_date,gender,phone,avatar_path",
    )
    .eq("id", userId)
    .maybeSingle();

  let profile: Profile;
  let avatarStorageAvailable = true;
  if (
    error &&
    (error.code === "42703" || error.code === "PGRST204") &&
    error.message.toLowerCase().includes("avatar_path")
  ) {
    const { data, error: profileError } = await supabase
      .from("profiles")
      .select("id,full_name,email,nik,birth_place,birth_date,gender,phone")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!data) {
      notFound();
    }

    profile = { ...data, avatar_path: null };
    avatarStorageAvailable = false;
  } else {
    if (error) {
      throw error;
    }

    if (!profileWithAvatar) {
      notFound();
    }

    profile = profileWithAvatar;
  }

  let avatarUrl: string | null = null;
  if (avatarStorageAvailable && profile.avatar_path) {
    const { data, error: avatarError } = await supabase.storage
      .from("avatars")
      .createSignedUrl(profile.avatar_path, 60 * 60);

    if (avatarError) {
      throw avatarError;
    }

    avatarUrl = data.signedUrl;
  }

  return (
    <UserProfilePage
      initialProfile={profile}
      initialAvatarUrl={avatarUrl}
      avatarStorageAvailable={avatarStorageAvailable}
    />
  );
}

function ProfileLoading() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex-1 bg-slate-50 p-4 sm:p-6 lg:p-8"
    >
      <div className="mx-auto max-w-6xl rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm">
        Memuat profil...
      </div>
    </section>
  );
}
