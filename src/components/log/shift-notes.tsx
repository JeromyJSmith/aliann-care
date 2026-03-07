"use client";

import { useState } from "react";
import { FileText, Trash2, Plus, Mic } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/app-state";
import { formatDateShort } from "@/lib/utils";
import { VoiceRecorder } from "@/components/shared/voice-recorder";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface ShiftNotesProps {
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
}

export function ShiftNotes({ dialogOpen, onDialogOpenChange }: ShiftNotesProps) {
  const { state, currentCaregiver, addShiftNote, deleteShiftNote } = useApp();
  const shiftNotes = state.shiftNotes;

  const [notes, setNotes] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  function resetForm() {
    setNotes("");
    setAudioBlob(null);
  }

  function handleSave() {
    if (!notes.trim() && !audioBlob) {
      toast.error("Please add notes or a voice memo.");
      return;
    }

    const audioUrl = audioBlob ? URL.createObjectURL(audioBlob) : undefined;

    addShiftNote({
      notes: notes.trim() || "Voice memo attached.",
      audio_url: audioUrl,
      caregiver_name: currentCaregiver.name,
      caregiver_id: currentCaregiver.id,
      recorded_at: new Date().toISOString(),
    });

    toast.success("Shift note saved.");
    resetForm();
    onDialogOpenChange(false);
  }

  function handleDelete(id: string) {
    deleteShiftNote(id);
    toast.success("Shift note deleted.");
  }

  return (
    <>
      {shiftNotes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">
            No shift notes yet.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDialogOpenChange(true)}
          >
            <Plus className="h-4 w-4" />
            Add First Note
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {shiftNotes.map((note) => (
            <Card key={note.id} size="sm">
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        Shift Note
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatDateShort(note.recorded_at)}</span>
                        {note.caregiver_name && (
                          <span className="font-medium text-foreground/70">
                            {note.caregiver_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(note.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {note.notes && (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {note.notes}
                  </p>
                )}

                {note.audio_url && (
                  <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                    <Mic className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      Voice memo attached
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Shift Note Dialog */}
      <Dialog open={dialogOpen} onOpenChange={onDialogOpenChange}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Shift Note</DialogTitle>
            <DialogDescription>
              Record by {currentCaregiver.name}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Voice Memo</Label>
              <VoiceRecorder onRecordingComplete={setAudioBlob} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shift-notes">Notes</Label>
              <Textarea
                id="shift-notes"
                placeholder="How was the shift? Any observations..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onDialogOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <FileText className="h-4 w-4" />
              Save Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
