"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import { navigationEntries } from "@/components/layout/navigation";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeItem, setActiveItem] = useState("Dashboard");
  const pathname = usePathname();
  const currentEntry = navigationEntries.find((entry) => entry.href === pathname);
  const pageTitle = currentEntry?.label ?? activeItem;

  return (
    <main className="flex min-h-screen bg-slate-100">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelect={setActiveItem}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          activeItem={pageTitle}
          onOpenMenu={() => setIsSidebarOpen(true)}
        />
        {children}
      </div>
    </main>
  );
}
