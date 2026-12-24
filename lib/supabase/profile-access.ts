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
  profile: Pick<
    Profile,
    | "id"
    | "full_name"
    | "email"
    | "nik"
    | "birth_place"
    | "birth_date"
    | "gender"
    | "phone"
    | "is_active"
    | "disabled_at"
  >,
  authUserId: string,
  authEmail: string,
): string[] {
  const hasText = (value: string) => value.trim().length > 0;
  const date = new Date(`${profile.birth_date}T00:00:00.000Z`);
  const failedChecks: string[] = [];

  if (profile.id !== authUserId) failedChecks.push("id_mismatch");
  if (!hasText(profile.full_name)) failedChecks.push("full_name_empty");
  if (!hasText(profile.email)) failedChecks.push("email_empty");
  if (profile.email.toLowerCase() !== authEmail.toLowerCase()) {
    failedChecks.push("email_mismatch");
  }
  if (!/^[0-9]{16}$/.test(profile.nik)) failedChecks.push("nik_format");
  if (!hasText(profile.birth_place)) failedChecks.push("birth_place_empty");
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== profile.birth_date
  ) {
    failedChecks.push("birth_date_format");
  }
  if (profile.gender !== "Laki-laki" && profile.gender !== "Perempuan") {
    failedChecks.push("gender_invalid");
  }
  if (!/^\+628[1-9][0-9]{7,10}$/.test(profile.phone)) {
    failedChecks.push("phone_format");
  }
  if (!profile.is_active) failedChecks.push("inactive");
  if (profile.disabled_at !== null) failedChecks.push("disabled");

  return failedChecks;
}

function safeErrorDetails(error: unknown) {
  const errorName =
    error instanceof Error && /^[A-Za-z][A-Za-z0-9]*Error$/.test(error.name)
      ? error.name
      : "UnknownError";
  const errorCode =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string" &&
    /^[A-Z0-9]+$/.test(error.code)
      ? error.code
      : undefined;
  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
      ? error.status
      : undefined;

  return { errorName, ...(errorCode ? { errorCode } : {}), ...(status ? { status } : {}) };
}

export async function requireActiveProfile(): Promise<{ userId: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.warn("Profile access verification failed.", {
      stage: "auth",
      ...safeErrorDetails(authError),
    });
  }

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
    console.warn("Profile access verification failed.", {
      stage: "auth_email_missing",
    });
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
    console.warn("Profile access verification failed.", {
      stage: "profile_query",
      ...safeErrorDetails(profileError),
    });
    throw new ProfileAccessError("verification_failed");
  }

  if (!profile) {
    console.warn("Profile access verification failed.", {
      stage: "profile_not_visible_or_missing",
    });
    throw new ProfileAccessError("profile_unavailable");
  }

  const failedChecks = isCompleteProfile(profile, user.id, user.email);
  if (failedChecks.length > 0) {
    console.warn("Profile access verification failed.", {
      stage: "profile_validation",
      failedChecks,
    });
    throw new ProfileAccessError("profile_unavailable");
  }

  return { userId: user.id };
}
