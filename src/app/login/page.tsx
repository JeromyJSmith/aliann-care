"use client";

import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { toast } from "sonner";
import { APP_NAME } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function LoginPage() {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    toast.info("Demo mode - auth coming soon");
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F0FDFA] px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F766E]">
            <Stethoscope className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-xl">{APP_NAME}</CardTitle>
          <CardDescription>
            Care coordination for independent caregivers
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="caregiver@example.com"
                className="h-11"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                className="h-11"
              />
            </div>

            <Button type="submit" className="h-11 w-full text-sm font-semibold">
              Sign In
            </Button>

            <div className="text-center">
              <Link
                href="/"
                className="text-sm font-medium text-[#0F766E] underline-offset-4 hover:underline"
              >
                Go to dashboard
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
