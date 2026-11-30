import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import {
  ProfileAccessError,
  requireActiveProfile,
} from "./profile-access";

export const requireInternalAccess = cache(async () => {
  try {
    return await requireActiveProfile();
  } catch (error) {
    if (error instanceof ProfileAccessError) {
      if (error.code === "unauthenticated") {
        redirect("/login");
      }

      redirect("/access-denied");
    }

    throw error;
  }
});
