"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Trash2,
  Plus,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/app-state";
import { formatDateShort } from "@/lib/utils";
import { INCIDENT_TYPES } from "@/lib/constants";
import { VoiceRecorder } from "@/components/shared/voice-recorder";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface IncidentsLogProps {
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
}

export function IncidentsLog({ dialogOpen, onDialogOpenChange }: IncidentsLogProps) {
  const { state, currentCaregiver, addIncident, deleteIncident } = useApp();
  const incidents = state.incidents;

  const [incidentType, setIncidentType] = useState("");
  const [notes, setNotes] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  function resetForm() {
    setIncidentType("");
    setNotes("");
    setAudioBlob(null);
  }

  function handleSave() {
    if (!incidentType) {
      toast.error("Please select an incident type.");
      return;
    }
    if (!notes.trim() && !audioBlob) {
      toast.error("Please add notes or a voice memo.");
      return;
    }

    const audioUrl = audioBlob ? URL.createObjectURL(audioBlob) : undefined;

    addIncident({
      incident_type: incidentType,
      notes: notes.trim() || "Voice memo attached.",
      audio_url: audioUrl,
      caregiver_name: currentCaregiver.name,
      caregiver_id: currentCaregiver.id,
      recorded_at: new Date().toISOString(),
    });

    toast.success("Incident logged.");
    resetForm();
    onDialogOpenChange(false);
  }

  function handleDelete(id: string) {
    deleteIncident(id);
    toast.success("Incident deleted.");
  }

  function getIncidentIcon(type: string) {
    if (type.includes("911") || type.includes("ER")) return "text-red-600 bg-red-50";
    if (type.includes("BP Drop")) return "text-amber-600 bg-amber-50";
    if (type.includes("Fall")) return "text-orange-600 bg-orange-50";
    if (type.includes("Medication")) return "text-purple-600 bg-purple-50";
    if (type.includes("Confusion")) return "text-blue-600 bg-blue-50";
    if (type.includes("Injury")) return "text-red-600 bg-red-50";
    return "text-gray-600 bg-gray-50";
  }

  return (
    <>
      {incidents.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <ShieldCheck className="h-6 w-6 text-emerald-600" />
          </div>
          <p className="text-sm font-medium text-emerald-700">
            No incidents logged - Great news!
          </p>
          <p className="text-xs text-muted-foreground">
            Incidents will appear here when logged.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {incidents.map((incident) => (
            <Card key={incident.id} size="sm">
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${getIncidentIcon(incident.incident_type)}`}
                    >
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {incident.incident_type}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatDateShort(incident.recorded_at)}</span>
                        {incident.caregiver_name && (
                          <span className="font-medium text-foreground/70">
                            {incident.caregiver_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(incident.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {incident.notes && (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {incident.notes}
                  </p>
                )}

                {incident.audio_url && (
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

      {/* Add Incident Dialog */}
      <Dialog open={dialogOpen} onOpenChange={onDialogOpenChange}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Log Incident</DialogTitle>
            <DialogDescription>
              Record by {currentCaregiver.name}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Incident Type</Label>
              <Select value={incidentType} onValueChange={(val) => val && setIncidentType(val)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  {INCIDENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Voice Memo</Label>
              <VoiceRecorder onRecordingComplete={setAudioBlob} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="incident-notes">Notes</Label>
              <Textarea
                id="incident-notes"
                placeholder="Describe what happened..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onDialogOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <AlertTriangle className="h-4 w-4" />
              Log Incident
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
