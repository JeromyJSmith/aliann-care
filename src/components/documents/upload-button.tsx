"use client";

import { useState, useRef, useCallback } from "react";
import { useApp } from "@/lib/app-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { PhotoCapture } from "@/components/shared/photo-capture";
import { Plus, Upload } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  { value: "medical", label: "Medical" },
  { value: "insurance", label: "Insurance" },
  { value: "photos", label: "Photos" },
  { value: "other", label: "Other" },
] as const;

export function UploadButton() {
  const { currentCaregiver, addDocument } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("medical");
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setName("");
    setCategory("medical");
    setFileName(null);
    if (fileRef.current) fileRef.current.value = "";
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        setFileName(file.name);
        if (!name) setName(file.name.replace(/\.[^/.]+$/, ""));
      }
    },
    [name]
  );

  const handleCapture = useCallback(
    (blob: Blob) => {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const capturedName = `photo-${timestamp}`;
      setFileName(`${capturedName}.jpg`);
      if (!name) setName(capturedName);
    },
    [name]
  );

  const handleUpload = useCallback(() => {
    const docName = name.trim();
    if (!docName) {
      toast.error("Please enter a document name.");
      return;
    }

    addDocument({
      name: docName,
      category: category as "medical" | "insurance" | "photos" | "other",
      file_url: `local://${fileName || docName}`,
      file_type: category === "photos" ? "image/jpeg" : "application/pdf",
      caregiver_id: currentCaregiver.id,
      caregiver_name: currentCaregiver.name,
      uploaded_at: new Date().toISOString(),
    });

    toast.success("Document uploaded successfully.");
    reset();
    setOpen(false);
  }, [name, category, fileName, currentCaregiver, addDocument, reset]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full bg-teal-700 shadow-lg hover:bg-teal-800 lg:bottom-6" />
        }
      >
        <Plus className="size-6" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Upload Document</DialogTitle>
          <DialogDescription>
            Add a medical record, insurance document, or photo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="doc-name">Document Name</Label>
            <Input
              id="doc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Insurance Card Front"
            />
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => { if (v) setCategory(v); }}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>File</Label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-muted/80"
            />
            {fileName && (
              <p className="text-xs text-muted-foreground">
                Selected: {fileName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Or Capture Photo</Label>
            <PhotoCapture onCapture={handleCapture} />
          </div>

          <Button
            onClick={handleUpload}
            className="w-full gap-2 bg-teal-700 hover:bg-teal-800"
          >
            <Upload className="size-4" />
            Upload Document
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
