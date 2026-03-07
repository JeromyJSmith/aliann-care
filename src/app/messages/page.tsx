"use client";

import { AppShell } from "@/components/layout/app-shell";
import { MessageList } from "@/components/messages/message-list";
import { MessageInput } from "@/components/messages/message-input";

export default function MessagesPage() {
  return (
    <AppShell>
      <div className="-mx-4 -my-4 lg:-mx-6 lg:-my-6 flex flex-col" style={{ height: "calc(100dvh - var(--header-height, 56px) - var(--nav-height, 64px))" }}>
        <div className="border-b px-4 py-3">
          <h1 className="text-lg font-semibold">Team Chat</h1>
          <p className="text-xs text-muted-foreground">
            Coordinate with your care team
          </p>
        </div>
        <MessageList />
        <MessageInput />
      </div>
    </AppShell>
  );
}
