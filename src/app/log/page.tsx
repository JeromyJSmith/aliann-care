"use client";

import { useState } from "react";
import { Heart, AlertTriangle, FileText, Plus } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { BPLog } from "@/components/log/bp-log";
import { IncidentsLog } from "@/components/log/incidents-log";
import { ShiftNotes } from "@/components/log/shift-notes";

type LogTab = "bp" | "incidents" | "notes";

export default function LogPage() {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<LogTab>("bp");
  const [bpDialogOpen, setBpDialogOpen] = useState(false);
  const [incidentDialogOpen, setIncidentDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);

  function handleFabClick() {
    switch (activeTab) {
      case "bp":
        setBpDialogOpen(true);
        break;
      case "incidents":
        setIncidentDialogOpen(true);
        break;
      case "notes":
        setNoteDialogOpen(true);
        break;
    }
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        {/* Page header */}
        <div>
          <h1 className="text-xl font-semibold text-foreground">Health Log</h1>
          <p className="text-sm text-muted-foreground">
            Track vitals, incidents, and shift notes
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card size="sm">
            <CardContent className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {state.bpReadings.length}
                </div>
                <div className="text-xs text-muted-foreground">BP Readings</div>
              </div>
            </CardContent>
          </Card>
          <Card size="sm">
            <CardContent className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {state.incidents.length}
                </div>
                <div className="text-xs text-muted-foreground">Incidents</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as LogTab)}
        >
          <TabsList className="w-full">
            <TabsTrigger value="bp" className="flex-1 gap-1.5">
              <Heart className="h-3.5 w-3.5" />
              BP Log
            </TabsTrigger>
            <TabsTrigger value="incidents" className="flex-1 gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />
              Incidents
            </TabsTrigger>
            <TabsTrigger value="notes" className="flex-1 gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              Shift Notes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bp">
            <BPLog
              dialogOpen={bpDialogOpen}
              onDialogOpenChange={setBpDialogOpen}
            />
          </TabsContent>

          <TabsContent value="incidents">
            <IncidentsLog
              dialogOpen={incidentDialogOpen}
              onDialogOpenChange={setIncidentDialogOpen}
            />
          </TabsContent>

          <TabsContent value="notes">
            <ShiftNotes
              dialogOpen={noteDialogOpen}
              onDialogOpenChange={setNoteDialogOpen}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* FAB */}
      <Button
        onClick={handleFabClick}
        className="fixed bottom-[calc(var(--nav-height)+1rem)] right-4 z-40 h-14 w-14 rounded-full shadow-lg lg:bottom-6 lg:right-6"
        size="icon-lg"
      >
        <Plus className="h-6 w-6" />
      </Button>
    </AppShell>
  );
}
