"use client";

import { useCallback } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useApp } from "@/lib/app-state";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Shield,
  Download,
  RotateCcw,
  Info,
  ChevronRight,
  Heart,
  Phone,
  Smile,
  Clock,
  Droplets,
  Eye,
  Users,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";

function SettingsRow({
  icon: Icon,
  iconColor,
  title,
  subtitle,
  children,
}: {
  icon: React.ElementType;
  iconColor?: string;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  const content = (
    <div className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-muted/50 transition-colors">
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          iconColor || "bg-muted"
        )}
      >
        <Icon className="size-4 text-current" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </div>
  );

  if (children) {
    return (
      <Dialog>
        <DialogTrigger render={<button type="button" className="w-full text-left" />}>
          {content}
        </DialogTrigger>
        {children}
      </Dialog>
    );
  }

  return content;
}

function EmergencyProtocolDialog() {
  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Emergency Protocol</DialogTitle>
        <DialogDescription>
          Follow these steps when BP readings are abnormal.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <div className="rounded-lg border-2 border-red-200 bg-red-50 p-3">
          <div className="flex items-center gap-2 text-red-700 font-semibold text-sm">
            <AlertTriangle className="size-4" />
            HIGH BP ALERT (Systolic &ge; 140 or Diastolic &ge; 90)
          </div>
          <ul className="mt-2 space-y-1 text-xs text-red-600">
            <li>1. Keep Connie calm and seated</li>
            <li>2. Re-check BP in 5 minutes</li>
            <li>3. If still high: Call 911 immediately</li>
            <li>4. Call family contact and Dr. Vaughn</li>
            <li>5. Document everything in incident log</li>
          </ul>
        </div>

        <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-3">
          <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm">
            <AlertTriangle className="size-4" />
            LOW BP ALERT (Systolic &lt; 90 or Diastolic &lt; 60)
          </div>
          <ul className="mt-2 space-y-1 text-xs text-amber-600">
            <li>1. Sit Connie down immediately (fall risk)</li>
            <li>2. Elevate feet, give water</li>
            <li>3. Monitor for 20 minutes</li>
            <li>4. If no improvement or fainting: Call 911</li>
            <li>5. Document in incident log</li>
          </ul>
        </div>

        <div className="rounded-lg border bg-muted/50 p-3">
          <p className="text-xs font-semibold mb-2">Key Phone Numbers</p>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>Emergency</span>
              <span className="font-mono font-medium">911</span>
            </div>
            <div className="flex justify-between">
              <span>Dr. Pope (Neurology)</span>
              <span className="font-mono font-medium">(303) 555-0191</span>
            </div>
            <div className="flex justify-between">
              <span>Dr. Vaughn (Geriatrics)</span>
              <span className="font-mono font-medium">(303) 555-0142</span>
            </div>
            <div className="flex justify-between">
              <span>Family Contact</span>
              <span className="font-mono font-medium">(303) 555-0110</span>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter showCloseButton />
    </DialogContent>
  );
}

function BPGuideDialog() {
  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Blood Pressure Reading Guide</DialogTitle>
        <DialogDescription>
          How to interpret Connie&apos;s BP readings.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="flex items-center gap-3 rounded-lg border-2 border-red-200 bg-red-50 p-3">
          <div className="h-4 w-4 rounded-full bg-red-500 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-red-700">HIGH</p>
            <p className="text-xs text-red-600">
              Systolic &ge; 140 or Diastolic &ge; 90
            </p>
            <p className="text-xs text-red-600 mt-0.5">
              Action: Follow emergency protocol. Stroke risk.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border-2 border-emerald-200 bg-emerald-50 p-3">
          <div className="h-4 w-4 rounded-full bg-emerald-500 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-700">NORMAL</p>
            <p className="text-xs text-emerald-600">
              Systolic 90-139 and Diastolic 60-89
            </p>
            <p className="text-xs text-emerald-600 mt-0.5">
              Action: Log reading. No immediate concern.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border-2 border-amber-200 bg-amber-50 p-3">
          <div className="h-4 w-4 rounded-full bg-amber-500 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-700">LOW</p>
            <p className="text-xs text-amber-600">
              Systolic &lt; 90 or Diastolic &lt; 60
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              Action: Sit down, feet up, water. Fall/syncope risk.
            </p>
          </div>
        </div>
      </div>

      <DialogFooter showCloseButton />
    </DialogContent>
  );
}

const DEMENTIA_TIPS = [
  {
    icon: Smile,
    title: "Stay Calm and Patient",
    description:
      "Speak slowly, use simple sentences. Never argue or correct harshly. Redirect instead.",
  },
  {
    icon: Clock,
    title: "Maintain Routine",
    description:
      "Consistent daily schedule reduces confusion and anxiety. Same times for meals, meds, activities.",
  },
  {
    icon: Eye,
    title: "Watch for Sundowning",
    description:
      "Increased confusion in late afternoon/evening. Reduce stimulation, close curtains, use soft lighting.",
  },
  {
    icon: Droplets,
    title: "Hydration is Critical",
    description:
      "Dehydration worsens confusion and causes BP issues. Track water intake - minimum 6 glasses daily.",
  },
  {
    icon: Shield,
    title: "Safety First",
    description:
      "Remove tripping hazards. Always use gate belt. Never leave unattended near stairs or kitchen.",
  },
  {
    icon: Heart,
    title: "Emotional Connection",
    description:
      "Even when confused, Connie responds to warmth and familiarity. Use her name, make eye contact, gentle touch.",
  },
];

function DementiaTipsDialog() {
  return (
    <DialogContent className="sm:max-w-md max-h-[80dvh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Dementia Care Tips</DialogTitle>
        <DialogDescription>
          Essential guidelines for caring for Connie.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        {DEMENTIA_TIPS.map((tip) => (
          <div key={tip.title} className="flex gap-3 rounded-lg border p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50">
              <tip.icon className="size-4 text-violet-600" />
            </div>
            <div>
              <p className="text-sm font-medium">{tip.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {tip.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      <DialogFooter showCloseButton />
    </DialogContent>
  );
}

export default function SettingsPage() {
  const { state, resetData } = useApp();
  const { isAdmin, logout } = useAuth();

  const handleExport = useCallback(() => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aliann-care-export-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Data exported successfully.");
  }, [state]);

  const handleReset = useCallback(() => {
    if (window.confirm("Reset all data to demo defaults? This cannot be undone.")) {
      resetData();
      toast.success("Data reset to defaults.");
    }
  }, [resetData]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-lg font-semibold">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Care guides, platform settings, and more
          </p>
        </div>

        {/* About Connie's Care */}
        <div className="space-y-1">
          <h2 className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            About Connie&apos;s Care
          </h2>
          <div className="rounded-xl border bg-card">
            <SettingsRow
              icon={AlertTriangle}
              iconColor="bg-red-50 text-red-600"
              title="Emergency Protocol"
              subtitle="What to do when BP is abnormal"
            >
              <EmergencyProtocolDialog />
            </SettingsRow>
            <Separator />
            <SettingsRow
              icon={BookOpen}
              iconColor="bg-emerald-50 text-emerald-600"
              title="BP Reading Guide"
              subtitle="How to interpret blood pressure"
            >
              <BPGuideDialog />
            </SettingsRow>
            <Separator />
            <SettingsRow
              icon={Brain}
              iconColor="bg-violet-50 text-violet-600"
              title="Dementia Care Tips"
              subtitle="Essential guidelines for daily care"
            >
              <DementiaTipsDialog />
            </SettingsRow>
          </div>
        </div>

        {/* Administration (admin only) */}
        {isAdmin && (
          <div className="space-y-1">
            <h2 className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Administration
            </h2>
            <div className="rounded-xl border bg-card">
              <Link href="/admin" className="block">
                <div className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-muted/50 transition-colors">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                    <Users className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">Manage Team</p>
                    <p className="text-xs text-muted-foreground">Add or remove caregiver logins</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* Platform */}
        <div className="space-y-1">
          <h2 className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Platform
          </h2>
          <div className="rounded-xl border bg-card">
            <SettingsRow
              icon={Info}
              iconColor="bg-blue-50 text-blue-600"
              title="About AliAnn Care"
              subtitle="Care coordination for independent caregivers"
            >
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>About AliAnn Care</DialogTitle>
                  <DialogDescription>Version 2.0</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>
                    AliAnn Care is a care coordination platform built for
                    independent caregivers who manage complex patient needs
                    without institutional support.
                  </p>
                  <p>
                    Track vitals, medications, incidents, and daily routines.
                    Coordinate with your care team in real-time. Keep everything
                    documented and accessible.
                  </p>
                  <p className="font-medium text-foreground">
                    Built with love for those who care.
                  </p>
                </div>
                <DialogFooter showCloseButton />
              </DialogContent>
            </SettingsRow>
            <Separator />
            <button
              type="button"
              className="w-full text-left"
              onClick={handleExport}
            >
              <div className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-muted/50 transition-colors">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Download className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Export Data</p>
                  <p className="text-xs text-muted-foreground">
                    Download all care data as JSON
                  </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </div>
            </button>
            {isAdmin && (
              <>
                <Separator />
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={handleReset}
                >
                  <div className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-muted/50 transition-colors">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                      <RotateCcw className="size-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Reset Demo Data</p>
                      <p className="text-xs text-muted-foreground">
                        Restore default sample data
                      </p>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </div>
                </button>
              </>
            )}
            <Separator />
            <button
              type="button"
              className="w-full text-left"
              onClick={logout}
            >
              <div className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-red-50 transition-colors">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <LogOut className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-red-600">Sign Out</p>
                  <p className="text-xs text-muted-foreground">End your session</p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="pb-4 text-center text-xs text-muted-foreground">
          AliAnn Care Platform &middot; v2.0 &middot; Built with love for
          independent caregivers
        </p>
      </div>
    </AppShell>
  );
}
