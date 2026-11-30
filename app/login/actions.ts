"use server";

import {
  ProfileAccessError,
  requireActiveProfile,
} from "@/lib/supabase/profile-access";

export type LoginProfileVerification =
  | { status: "allowed" }
  | {
      status: "rejected";
      reason: "unauthenticated" | "profile_unavailable" | "verification_failed";
    };

export async function verifyLoginProfile(): Promise<LoginProfileVerification> {
  try {
    await requireActiveProfile();
    return { status: "allowed" };
  } catch (error) {
    if (error instanceof ProfileAccessError) {
      return { status: "rejected", reason: error.code };
    }

    throw error;
  }
}
