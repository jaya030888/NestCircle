"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, MessageSquare, Send, X } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import type { ChatMessage, ConnectionRequest, Conversation } from "@/types/domain";

interface ParticipantSummary {
  id: string;
  full_name: string;
  occupation: string | null;
  role: string;
}

export default function MessagesPage() {
  const [connections, setConnections] = useState<ConnectionRequest[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [participants, setParticipants] = useState<Record<string, ParticipantSummary>>({});
  const [myId, setMyId] = useState<string>("");
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");

  const loadInbox = useCallback(async () => {
    const [profRes, msgRes] = await Promise.all([
      fetch("/api/profile").then((r) => r.json()),
      fetch("/api/messaging").then((r) => r.json()),
    ]);
    const uid = profRes.data?.profile?.id ?? "";
    setMyId(uid);
    const convs: Conversation[] = msgRes.data?.conversations ?? [];
    setConnections(msgRes.data?.connections ?? []);
    setConversations(convs);
    setParticipants(msgRes.data?.participantMap ?? {});
    if (convs.length > 0 && !activeConvId) {
      setActiveConvId(convs[0].id);
    }
  }, [activeConvId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/profile").then((r) => r.json()),
      fetch("/api/messaging").then((r) => r.json()),
    ]).then(([profRes, msgRes]) => {
      if (!active) return;
      const uid = profRes.data?.profile?.id ?? "";
      setMyId(uid);
      const convs: Conversation[] = msgRes.data?.conversations ?? [];
      setConnections(msgRes.data?.connections ?? []);
      setConversations(convs);
      setParticipants(msgRes.data?.participantMap ?? {});
      if (convs.length > 0) {
        setActiveConvId((prev) => prev ?? convs[0].id);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeConvId) return;
    fetch(`/api/messaging/messages?conversationId=${activeConvId}`)
      .then((r) => r.json())
      .then((j) => setMessages(j.data ?? []));
  }, [activeConvId]);

  async function respondConnection(requestId: string, status: "accepted" | "rejected") {
    const res = await fetch("/api/messaging/connect", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId, status }),
    });
    if (res.ok) {
      await loadInbox();
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConvId || !draft.trim()) return;
    const res = await fetch("/api/messaging/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: activeConvId, content: draft }),
    });
    if (res.ok) {
      const j = await res.json();
      setMessages((prev) => [...prev, j.data]);
      setDraft("");
    }
  }

  const incomingPending = connections.filter(
    (c) => c.receiver_id === myId && c.status === "pending"
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[#226192]" />
          <h1 className="text-2xl font-semibold tracking-tight">
            Connections &amp; Messages
          </h1>
        </div>
        <p className="text-sm text-[#5a6672] mt-1">
          Accept flatmate requests and coordinate property visits securely.
        </p>
      </div>

      {/* Pending Requests */}
      {incomingPending.length > 0 && (
        <Card className="p-4 space-y-3">
          <h2 className="text-sm font-semibold">Pending Connection Requests</h2>
          <div className="space-y-2">
            {incomingPending.map((req) => {
              const sender = participants[req.sender_id];
              return (
                <div
                  key={req.id}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg border border-[#dcd6ca] bg-[#faf8f4] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-sm">
                      {sender?.full_name ?? "NestCircle User"}
                    </p>
                    <p className="text-[#5a6672]">{req.message}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => respondConnection(req.id, "accepted")}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => respondConnection(req.id, "rejected")}
                    >
                      <X className="h-3.5 w-3.5" />
                      Decline
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Conversations & Thread */}
      <div className="grid gap-4 lg:grid-cols-12 min-h-[420px]">
        <Card className="lg:col-span-4 p-3 space-y-2">
          <p className="px-2 text-xs font-semibold text-[#5a6672]">Conversations</p>
          {conversations.length === 0 ? (
            <p className="px-2 text-xs text-[#5a6672]">
              No conversations yet. Connect with a flatmate or contact a property owner.
            </p>
          ) : (
            conversations.map((conv) => {
              const otherId =
                conv.participant_ids.find((id) => id !== myId) ?? conv.participant_ids[0];
              const other = participants[otherId];
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full rounded-lg p-3 text-left text-xs transition-colors cursor-pointer ${
                    activeConvId === conv.id
                      ? "bg-[#226192] text-white"
                      : "bg-[#faf8f4] hover:bg-[#efe9dc] text-[#16222f]"
                  }`}
                >
                  <p className="font-semibold">{other?.full_name ?? "Conversation"}</p>
                  <p
                    className={`text-[11px] ${
                      activeConvId === conv.id ? "text-white/80" : "text-[#5a6672]"
                    }`}
                  >
                    {other?.occupation ?? other?.role ?? "Member"}
                  </p>
                </button>
              );
            })
          )}
        </Card>

        <Card className="lg:col-span-8 p-4 flex flex-col justify-between">
          {activeConvId ? (
            <>
              <div className="space-y-3 overflow-y-auto max-h-80 pr-1">
                {messages.map((m) => {
                  const isMine = m.sender_id === myId;
                  return (
                    <div
                      key={m.id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-xl px-3.5 py-2 text-xs ${
                          isMine
                            ? "bg-[#226192] text-white"
                            : "bg-[#f2ede3] text-[#16222f]"
                        }`}
                      >
                        <p>{m.content}</p>
                        <Badge
                          variant="neutral"
                          className="mt-1 text-[10px] opacity-75 border-0 bg-transparent px-0"
                        >
                          {isMine
                            ? "You"
                            : participants[m.sender_id]?.full_name.split(" ")[0] ??
                              "Member"}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 border-t border-[#dcd6ca] pt-3 mt-4">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message..."
                />
                <Button type="submit">
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </form>
            </>
          ) : (
            <p className="text-xs text-[#5a6672] m-auto">
              Select a conversation to view messages.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
