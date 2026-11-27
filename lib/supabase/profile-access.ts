import "server-only";
import { createClient } from "./server";
import type { Database } from "./database.types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export type ProfileAccessErrorCode =
  | "unauthenticated"
  | "profile_unavailable"
  | "verification_failed";

export class ProfileAccessError extends Error {
  constructor(readonly code: ProfileAccessErrorCode) {
    super(code);
    this.name = "ProfileAccessError";
  }
}

function isCompleteProfile(
  profile: Profile,
  authUserId: string,
  authEmail: string,
): boolean {
  const hasText = (value: string) => value.trim().length > 0;
  const date = new Date(`${profile.birth_date}T00:00:00.000Z`);

  return (
    profile.id === authUserId &&
    hasText(profile.full_name) &&
    hasText(profile.email) &&
    profile.email.toLowerCase() === authEmail.toLowerCase() &&
    /^[0-9]{16}$/.test(profile.nik) &&
    hasText(profile.birth_place) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === profile.birth_date &&
    (profile.gender === "Laki-laki" || profile.gender === "Perempuan") &&
    /^\+628[1-9][0-9]{7,10}$/.test(profile.phone) &&
    profile.is_active &&
    profile.disabled_at === null
  );
}

export async function requireActiveProfile(): Promise<{ userId: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (
    authError?.name === "AuthSessionMissingError" ||
    authError?.status === 401 ||
    (!authError && !user)
  ) {
    throw new ProfileAccessError("unauthenticated");
  }

  if (authError || !user) {
    throw new ProfileAccessError("verification_failed");
  }

  if (!user.email) {
    throw new ProfileAccessError("profile_unavailable");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id,full_name,email,nik,birth_place,birth_date,gender,phone,is_active,disabled_at,created_at,updated_at",
    )
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new ProfileAccessError("verification_failed");
  }

  if (!profile || !isCompleteProfile(profile, user.id, user.email)) {
    throw new ProfileAccessError("profile_unavailable");
  }

  return { userId: user.id };
}
