"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, CheckCircle2, Flag, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function FlatmateProfileActions({ targetUserId }: { targetUserId: string }) {
  const router = useRouter();
  const [connected, setConnected] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function handleConnect() {
    const res = await fetch("/api/messaging/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: targetUserId }),
    });
    if (res.ok) setConnected(true);
  }

  async function handleReport() {
    const res = await fetch("/api/trust/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_type: "user",
        target_id: targetUserId,
        reason: "User reported from profile view",
      }),
    });
    if (res.ok) setStatusMsg("User report submitted for safety review.");
  }

  async function handleBlock() {
    const res = await fetch("/api/trust/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blockedId: targetUserId }),
    });
    if (res.ok) {
      router.push("/flatmates");
      router.refresh();
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={handleConnect} disabled={connected}>
          {connected ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Connected
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Connect
            </>
          )}
        </Button>
        <Button size="sm" variant="outline" onClick={handleReport}>
          <Flag className="h-4 w-4" />
          Report
        </Button>
        <Button size="sm" variant="ghost" onClick={handleBlock}>
          <Ban className="h-4 w-4" />
          Block
        </Button>
      </div>
      {statusMsg && <p className="text-xs text-[#2c3b00]">{statusMsg}</p>}
    </div>
  );
}
