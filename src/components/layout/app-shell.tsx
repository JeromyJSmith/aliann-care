"use client";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile/tablet header */}
        <Header />

        {/* Scrollable main content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden pb-[var(--nav-height)] lg:pb-0">
          <div className="page-enter mx-auto w-full max-w-4xl px-4 py-4 lg:px-6 lg:py-6">
            {children}
          </div>
        </main>

        {/* Mobile/tablet bottom nav */}
        <BottomNav />
      </div>
    </div>
  );
}
