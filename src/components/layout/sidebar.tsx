"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  ClipboardList,
  Users,
  MessageCircle,
  CheckSquare,
  FileText,
  Settings,
  Stethoscope,
  ChevronDown,
  LogOut,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/app-state";
import { useAuth } from "@/lib/auth-context";
import { NAV_ITEMS, APP_NAME } from "@/lib/constants";
import { CaregiverSwitch } from "@/components/shared/caregiver-switch";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  User,
  ClipboardList,
  Users,
  MessageCircle,
  CheckSquare,
  FileText,
  Settings,
  Shield,
};

const MAIN_IDS = ["home", "client", "log"];

export function Sidebar() {
  const pathname = usePathname();
  const { currentCaregiver, state } = useApp();
  const { isAdmin, logout } = useAuth();
  const [switchOpen, setSwitchOpen] = useState(false);

  const mainItems = NAV_ITEMS.filter((item) => MAIN_IDS.includes(item.id));
  const opsItems = NAV_ITEMS.filter((item) => !MAIN_IDS.includes(item.id));

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  // Count BP readings from the last 7 days
  const bpCountThisWeek = useMemo(() => {
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return state.bpReadings.filter((r) => {
      const d = new Date(r.recorded_at);
      return d >= weekAgo && d <= now;
    }).length;
  }, [state.bpReadings]);

  // Count messages
  const messageCount = state.messages.length;

  function getBadgeCount(itemId: string): number {
    if (itemId === "log") return bpCountThisWeek;
    if (itemId === "messages") return messageCount;
    return 0;
  }

  function renderNavItem(item: (typeof NAV_ITEMS)[number]) {
    const Icon = ICON_MAP[item.icon];
    const active = isActive(item.href);
    const badgeCount = getBadgeCount(item.id);

    return (
      <li key={item.id}>
        <Link
          href={item.href}
          className={cn(
            "touch-target flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200",
            active
              ? "border-l-[3px] border-l-[#0F766E] bg-[#F0FDFA] pl-[9px] text-[#0F766E]"
              : "border-l-[3px] border-l-transparent pl-[9px] text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          )}
        >
          {Icon && (
            <Icon
              className={cn(
                "h-5 w-5 transition-colors duration-200",
                active ? "text-[#0F766E]" : "text-muted-foreground"
              )}
            />
          )}
          <span className="flex-1">{item.label}</span>
          {badgeCount > 0 && (
            <span
              className={cn(
                "flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-semibold",
                active
                  ? "bg-[#0F766E] text-white"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {badgeCount}
            </span>
          )}
        </Link>
      </li>
    );
  }

  return (
    <>
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-border lg:bg-white">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F766E] shadow-[0_2px_8px_rgba(15,118,110,0.3)]">
            <Stethoscope className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-base font-semibold text-foreground">
              {APP_NAME}
            </div>
            <div className="text-[11px] italic text-[#0F766E]/70">
              Caring for Connie
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {/* Main section */}
          <div className="mb-3 flex items-center gap-2 px-3">
            <span className="text-xs font-medium text-muted-foreground">
              Main
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>
          <ul className="space-y-0.5">
            {mainItems.map(renderNavItem)}
          </ul>

          {/* Divider */}
          <div className="my-5" />

          {/* Operations section */}
          <div className="mb-3 flex items-center gap-2 px-3">
            <span className="text-xs font-medium text-muted-foreground">
              Operations
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>
          <ul className="space-y-0.5">
            {opsItems.map(renderNavItem)}
          </ul>

          {isAdmin && (
            <>
              <div className="my-5" />
              <div className="mb-3 flex items-center gap-2 px-3">
                <span className="text-xs font-medium text-muted-foreground">Admin</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <ul className="space-y-0.5">
                <li>
                  <Link
                    href="/admin"
                    className={cn(
                      "touch-target flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200",
                      pathname === "/admin"
                        ? "border-l-[3px] border-l-violet-500 bg-violet-50 pl-[9px] text-violet-700"
                        : "border-l-[3px] border-l-transparent pl-[9px] text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <Shield className={cn(
                      "h-5 w-5 transition-colors duration-200",
                      pathname === "/admin" ? "text-violet-500" : "text-muted-foreground"
                    )} />
                    <span className="flex-1">Admin Panel</span>
                  </Link>
                </li>
              </ul>
            </>
          )}
        </nav>

        {/* Footer: caregiver badge */}
        <div className="border-t border-border p-3">
          {isAdmin ? (
            <button
              onClick={() => setSwitchOpen(true)}
              className="touch-target flex w-full items-center gap-3 rounded-lg px-3 py-3 transition-all duration-200 hover:bg-muted/60"
            >
              <div className="relative">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: currentCaregiver.color }}
                >
                  {currentCaregiver.initials}
                </div>
                {state.shiftActive && (
                  <span className="status-pulse absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                )}
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-foreground">
                  {currentCaregiver.name}
                </div>
                <div className={cn(
                  "truncate text-xs",
                  state.shiftActive
                    ? "font-medium text-emerald-600"
                    : "text-muted-foreground"
                )}>
                  {state.shiftActive ? "On Duty" : currentCaregiver.role}
                </div>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          ) : (
            <div className="flex w-full items-center gap-3 rounded-lg px-3 py-3">
              <div className="relative">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: currentCaregiver.color }}
                >
                  {currentCaregiver.initials}
                </div>
                {state.shiftActive && (
                  <span className="status-pulse absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                )}
              </div>
              <div className="flex-1 text-left">
                <div className="text-sm font-medium text-foreground">
                  {currentCaregiver.name}
                </div>
                <div className={cn(
                  "truncate text-xs",
                  state.shiftActive
                    ? "font-medium text-emerald-600"
                    : "text-muted-foreground"
                )}>
                  {state.shiftActive ? "On Duty" : currentCaregiver.role}
                </div>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className="touch-target flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <CaregiverSwitch open={switchOpen} onOpenChange={setSwitchOpen} />
    </>
  );
}
