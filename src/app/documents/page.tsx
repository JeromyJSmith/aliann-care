"use client";

import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { DocumentGrid } from "@/components/documents/document-grid";
import { UploadButton } from "@/components/documents/upload-button";
import { FileText } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "medical", label: "Medical" },
  { value: "insurance", label: "Insurance" },
  { value: "photos", label: "Photos" },
  { value: "other", label: "Other" },
] as const;

export default function DocumentsPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-teal-700" />
            <h1 className="text-lg font-semibold">Documents</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Medical records, insurance, and photos
          </p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                activeFilter === filter.value
                  ? "bg-teal-700 text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <DocumentGrid category={activeFilter} />
        <UploadButton />
      </div>
    </AppShell>
  );
}
