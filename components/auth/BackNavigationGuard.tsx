"use client";

import { useEffect } from "react";

export default function BackNavigationGuard() {
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      const pathname = window.location.pathname;
      const isPublicRoute =
        pathname === "/login" ||
        pathname === "/access-denied" ||
        pathname.startsWith("/api/");

      if (event.persisted && !isPublicRoute) {
        window.location.reload();
      }
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return null;
}
