"use client";

import { useApp } from "@/lib/app-state";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Image, Trash2 } from "lucide-react";
import { formatDateShort, cn } from "@/lib/utils";

const CATEGORY_BADGE: Record<string, string> = {
  medical: "bg-red-100 text-red-700",
  insurance: "bg-blue-100 text-blue-700",
  photos: "bg-amber-100 text-amber-700",
  other: "bg-gray-100 text-gray-700",
};

interface DocumentGridProps {
  category?: string;
}

export function DocumentGrid({ category }: DocumentGridProps) {
  const { state, deleteDocument } = useApp();
  const filtered =
    category && category !== "all"
      ? state.documents.filter((d) => d.category === category)
      : state.documents;

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <FileText className="size-8 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">
          No documents yet. Upload your first document!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {filtered.map((doc) => {
        const isImage =
          doc.file_type.startsWith("image") || doc.category === "photos";
        const Icon = isImage ? Image : FileText;

        return (
          <Card key={doc.id} size="sm">
            <CardContent className="flex flex-col gap-2">
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                    isImage ? "bg-amber-50" : "bg-blue-50"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-5",
                      isImage ? "text-amber-600" : "text-blue-600"
                    )}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => deleteDocument(doc.id)}
                  className="text-muted-foreground hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>

              <p className="line-clamp-2 text-xs font-medium leading-snug">
                {doc.name}
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <span
                  className={cn(
                    "inline-flex h-4 items-center rounded-full px-1.5 text-[9px] font-medium uppercase tracking-wide",
                    CATEGORY_BADGE[doc.category] || CATEGORY_BADGE.other
                  )}
                >
                  {doc.category}
                </span>
              </div>

              <p className="text-[10px] text-muted-foreground">
                {formatDateShort(doc.uploaded_at)}
                {doc.caregiver_name && ` - ${doc.caregiver_name}`}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
