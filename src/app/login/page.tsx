"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Stethoscope, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { APP_NAME } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CaregiverInfo {
  id: string;
  name: string;
  initials: string;
  color: string;
  role: string;
  hasAccount: boolean;
}

export default function LoginPage() {
  const [caregivers, setCaregivers] = useState<CaregiverInfo[]>([]);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingCaregivers, setLoadingCaregivers] = useState(true);
  const { loginByCaregiver } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/caregivers")
      .then((res) => res.json())
      .then((data) => {
        if (data.needsSetup) {
          setNeedsSetup(true);
        }
        setCaregivers(data.caregivers || []);
        setLoadingCaregivers(false);
      })
      .catch(() => setLoadingCaregivers(false));
  }, []);

  // Auto-redirect to setup if no accounts exist
  useEffect(() => {
    if (needsSetup && !loadingCaregivers) {
      router.replace("/setup");
    }
  }, [needsSetup, loadingCaregivers, router]);

  const selectedCaregiver = caregivers.find((c) => c.id === selectedId);
  const caregiversWithAccounts = caregivers.filter((c) => c.hasAccount);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !password) return;

    setSubmitting(true);
    const result = await loginByCaregiver(selectedId, password);
    setSubmitting(false);

    if (result.success) {
      toast.success(`Welcome back, ${selectedCaregiver?.name.split(" ")[0]}!`);
      router.push("/");
    } else {
      toast.error(result.error || "Wrong password");
      setPassword("");
    }
  }

  if (loadingCaregivers || needsSetup) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-gradient-to-b from-[#F0FDFA] to-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#0F766E]/40" />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-[#F0FDFA] to-white px-4">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F766E] shadow-lg shadow-[#0F766E]/20">
          <Stethoscope className="h-7 w-7 text-white" />
        </div>
        <h1 className="text-xl font-semibold text-foreground">{APP_NAME}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Caring for Connie</p>
      </div>

      {/* Avatar selection or password entry */}
      {!selectedId ? (
        <div className="w-full max-w-sm">
          <p className="mb-4 text-center text-sm font-medium text-muted-foreground">
            Who&apos;s here?
          </p>

          <div className="flex flex-col gap-2">
            {caregiversWithAccounts.map((cg) => (
              <button
                key={cg.id}
                onClick={() => setSelectedId(cg.id)}
                className="flex items-center gap-4 rounded-2xl border-2 border-transparent bg-white px-4 py-4 shadow-sm transition-all duration-200 hover:border-[#0F766E]/30 hover:shadow-md active:scale-[0.98]"
              >
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white shadow-inner"
                  style={{ backgroundColor: cg.color }}
                >
                  {cg.initials}
                </div>
                <div className="text-left">
                  <div className="text-base font-semibold text-foreground">
                    {cg.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{cg.role}</div>
                </div>
              </button>
            ))}
          </div>

          {caregiversWithAccounts.length === 0 && (
            <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
              <p className="text-sm text-muted-foreground">
                No accounts set up yet.
              </p>
              <Button
                className="mt-3"
                onClick={() => router.push("/setup")}
              >
                Get Started
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full max-w-sm">
          <button
            onClick={() => {
              setSelectedId(null);
              setPassword("");
            }}
            className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Not you?
          </button>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            {/* Selected caregiver */}
            <div className="mb-5 flex items-center gap-4">
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white"
                style={{ backgroundColor: selectedCaregiver?.color }}
              >
                {selectedCaregiver?.initials}
              </div>
              <div>
                <div className="text-base font-semibold text-foreground">
                  {selectedCaregiver?.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  Enter your password
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <Input
                type="password"
                placeholder="Password"
                className="h-12 rounded-xl text-base"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                autoFocus
                autoComplete="current-password"
              />

              <Button
                type="submit"
                className={cn(
                  "h-12 w-full rounded-xl text-base font-semibold transition-all",
                  submitting && "opacity-80"
                )}
                disabled={submitting || !password}
              >
                {submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          </div>
        </div>
      )}

      <p className="mt-8 text-xs text-muted-foreground/60">
        {APP_NAME} &middot; Built with love for caregivers
      </p>
    </div>
  );
}
