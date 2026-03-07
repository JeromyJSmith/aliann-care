"use client";

import { useState, useCallback } from "react";
import { useApp } from "@/lib/app-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

export function MessageInput() {
  const { currentCaregiver, addMessage } = useApp();
  const [text, setText] = useState("");

  const send = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;

    addMessage({
      caregiver_id: currentCaregiver.id,
      caregiver_name: currentCaregiver.name,
      content: trimmed,
    });
    setText("");
  }, [text, currentCaregiver, addMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    },
    [send]
  );

  return (
    <div className="border-t bg-background px-4 py-3">
      <p className="mb-1.5 text-xs text-muted-foreground">
        Sending as <span className="font-medium text-foreground">{currentCaregiver.name}</span>
      </p>
      <div className="flex items-center gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 h-10"
        />
        <Button
          onClick={send}
          disabled={!text.trim()}
          size="icon"
          className="h-10 w-10 shrink-0 bg-teal-700 hover:bg-teal-800"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}
