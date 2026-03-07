"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/lib/app-state";
import { CaregiverAvatar } from "@/components/shared/caregiver-avatar";
import { CAREGIVER_COLORS } from "@/lib/constants";
import { formatTime, formatDate } from "@/lib/utils";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function MessageList() {
  const { state, currentCaregiver } = useApp();
  const { messages, caregivers } = state;
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50">
          <MessageCircle className="size-8 text-teal-600" />
        </div>
        <p className="text-sm text-muted-foreground">
          No messages yet. Start a conversation with your care team!
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      <div className="space-y-3">
        {messages.map((msg) => {
          const isOwn = msg.caregiver_id === currentCaregiver.id;
          const caregiver = caregivers.find((c) => c.id === msg.caregiver_id);
          const name = caregiver?.name || msg.caregiver_name || "Unknown";
          const initials = caregiver?.initials || name.slice(0, 2).toUpperCase();
          const color =
            caregiver?.color ||
            CAREGIVER_COLORS[msg.caregiver_id] ||
            "#6B7280";

          return (
            <div
              key={msg.id}
              className={cn(
                "flex gap-2 max-w-[85%]",
                isOwn ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <CaregiverAvatar
                name={name}
                initials={initials}
                color={color}
                size="sm"
              />
              <div
                className={cn(
                  "flex flex-col gap-1",
                  isOwn ? "items-end" : "items-start"
                )}
              >
                <span className="text-xs font-medium text-muted-foreground">
                  {name}
                </span>
                <div
                  className={cn(
                    "rounded-2xl px-3 py-2 text-sm",
                    isOwn
                      ? "rounded-br-sm bg-teal-700 text-white"
                      : "rounded-bl-sm bg-muted text-foreground"
                  )}
                >
                  {msg.content}
                </div>
                {msg.image_url && (
                  <img
                    src={msg.image_url}
                    alt="Shared image"
                    className="mt-1 max-h-48 rounded-lg object-cover"
                  />
                )}
                <span className="text-[10px] text-muted-foreground">
                  {formatDate(msg.created_at)} {formatTime(msg.created_at)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
