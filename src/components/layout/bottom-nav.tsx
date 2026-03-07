"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  ClipboardList,
  Users,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BOTTOM_NAV_ITEMS = [
  { id: "home", label: "Home", icon: LayoutDashboard, href: "/" },
  { id: "client", label: "Client", icon: User, href: "/client" },
  { id: "log", label: "Log", icon: ClipboardList, href: "/log" },
  { id: "team", label: "Team", icon: Users, href: "/team" },
  { id: "settings", label: "More", icon: Settings, href: "/settings" },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const activeIndex = useMemo(() => {
    const idx = BOTTOM_NAV_ITEMS.findIndex((item) => isActive(item.href));
    return idx >= 0 ? idx : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white shadow-[0_-2px_12px_rgba(0,0,0,0.06)] lg:hidden">
      <div className="relative flex items-center justify-around px-1" style={{ height: 70 }}>
        {/* Sliding pill indicator */}
        <div
          className="absolute top-2 h-[calc(100%-16px)] rounded-2xl bg-[#0F766E]/10 transition-all duration-300 ease-out"
          style={{
            width: `${100 / BOTTOM_NAV_ITEMS.length}%`,
            left: `${(activeIndex * 100) / BOTTOM_NAV_ITEMS.length}%`,
          }}
        />

        {BOTTOM_NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "press-scale relative z-10 flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] transition-all duration-200",
                active
                  ? "font-bold text-[#0F766E]"
                  : "font-medium text-muted-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "h-6 w-6 transition-colors duration-200",
                  active ? "text-[#0F766E]" : "text-muted-foreground"
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
      {/* Safe area padding for iPhone notch */}
      <div className="pb-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
