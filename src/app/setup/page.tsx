"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Stethoscope, Loader2, Check, ArrowLeft, Heart } from "lucide-react";
import { toast } from "sonner";
import { APP_NAME, DEFAULT_CAREGIVERS } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function SetupPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedId, setSelectedId] = useState<string>("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const { refresh } = useAuth();
  const router = useRouter();

  // If already set up, redirect
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) router.replace("/");
      })
      .catch(() => {});
  }, [router]);

  const selectedCaregiver = DEFAULT_CAREGIVERS.find((c) => c.id === selectedId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !password) return;

    if (password.length < 4) {
      toast.error("Password must be at least 4 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caregiver_id: selectedId, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Setup failed");
        setSubmitting(false);
        return;
      }

      setDone(true);
      await refresh();
      setTimeout(() => router.push("/"), 1000);
    } catch {
      toast.error("Something went wrong");
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-[#F0FDFA] to-white px-4">
        <div className="flex flex-col items-center rounded-2xl bg-white p-8 shadow-sm">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <Check className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="text-lg font-semibold">You&apos;re all set!</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Taking you to the dashboard...
          </p>
        </div>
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
        <h1 className="text-xl font-semibold text-foreground">
          Welcome to {APP_NAME}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Let&apos;s get you set up in 30 seconds
        </p>
      </div>

      <div className="w-full max-w-sm">
        {step === 1 && (
          <>
            <p className="mb-4 text-center text-sm font-medium text-muted-foreground">
              Which one is you?
            </p>

            <div className="flex flex-col gap-2">
              {DEFAULT_CAREGIVERS.map((cg) => (
                <button
                  key={cg.id}
                  onClick={() => {
                    setSelectedId(cg.id);
                    setStep(2);
                  }}
                  className={cn(
                    "flex items-center gap-4 rounded-2xl border-2 bg-white px-4 py-4 shadow-sm transition-all duration-200 active:scale-[0.98]",
                    selectedId === cg.id
                      ? "border-[#0F766E] shadow-md"
                      : "border-transparent hover:border-[#0F766E]/30 hover:shadow-md"
                  )}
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
                    <div className="text-sm text-muted-foreground">
                      {cg.role}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && selectedCaregiver && (
          <>
            <button
              onClick={() => setStep(1)}
              className="mb-4 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Pick a different person
            </button>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              {/* Selected caregiver */}
              <div className="mb-5 flex items-center gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white"
                  style={{ backgroundColor: selectedCaregiver.color }}
                >
                  {selectedCaregiver.initials}
                </div>
                <div>
                  <div className="text-base font-semibold text-foreground">
                    {selectedCaregiver.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Pick a password for your account
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <Input
                  type="password"
                  placeholder="Create a password"
                  className="h-12 rounded-xl text-base"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  autoFocus
                  autoComplete="new-password"
                />

                <Input
                  type="password"
                  placeholder="Confirm password"
                  className="h-12 rounded-xl text-base"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  autoComplete="new-password"
                />

                <Button
                  type="submit"
                  className="h-12 w-full rounded-xl text-base font-semibold"
                  disabled={submitting || !password || !confirmPassword}
                >
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    "Get Started"
                  )}
                </Button>
              </form>
            </div>
          </>
        )}
      </div>

      <div className="mt-8 flex items-center gap-1 text-xs text-muted-foreground/60">
        <Heart className="h-3 w-3" />
        <span>Built with love for caregivers</span>
      </div>
    </div>
  );
}
