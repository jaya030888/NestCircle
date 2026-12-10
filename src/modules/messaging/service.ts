import { getDemoStore } from "@/lib/demo/store";
import type { ChatMessage, ConnectionRequest, Conversation } from "@/types/domain";

export class MessagingService {
  listConnections(userId: string): ConnectionRequest[] {
    return getDemoStore().connections.filter(
      (c) => c.sender_id === userId || c.receiver_id === userId
    );
  }

  sendConnectionRequest(
    senderId: string,
    receiverId: string,
    message?: string
  ): ConnectionRequest {
    if (senderId === receiverId) {
      throw new Error("Cannot connect with yourself");
    }
    const store = getDemoStore();
    const existing = store.connections.find(
      (c) =>
        (c.sender_id === senderId && c.receiver_id === receiverId) ||
        (c.sender_id === receiverId && c.receiver_id === senderId)
    );
    if (existing) return existing;

    const now = new Date().toISOString();
    const req: ConnectionRequest = {
      id: crypto.randomUUID(),
      sender_id: senderId,
      receiver_id: receiverId,
      status: "pending",
      message: message ?? "Hi! Would love to connect as potential flatmates.",
      created_at: now,
      updated_at: now,
    };
    store.connections.unshift(req);
    return req;
  }

  respondConnectionRequest(
    requestId: string,
    userId: string,
    status: "accepted" | "rejected"
  ): ConnectionRequest {
    const store = getDemoStore();
    const req = store.connections.find((c) => c.id === requestId);
    if (!req) throw new Error("NOT_FOUND");
    if (req.receiver_id !== userId) throw new Error("FORBIDDEN");

    req.status = status;
    req.updated_at = new Date().toISOString();

    if (status === "accepted") {
      this.getOrCreateConversation(req.sender_id, req.receiver_id, null);
    }
    return req;
  }

  getOrCreateConversation(
    userA: string,
    userB: string,
    propertyId: string | null
  ): Conversation {
    const store = getDemoStore();
    const existing = store.conversations.find(
      (c) =>
        c.participant_ids.includes(userA) &&
        c.participant_ids.includes(userB) &&
        (propertyId ? c.property_id === propertyId : true)
    );
    if (existing) return existing;

    const now = new Date().toISOString();
    const conv: Conversation = {
      id: crypto.randomUUID(),
      participant_ids: [userA, userB],
      property_id: propertyId,
      last_message_at: now,
      created_at: now,
    };
    store.conversations.unshift(conv);
    return conv;
  }

  listConversations(userId: string): Conversation[] {
    return getDemoStore()
      .conversations.filter((c) => c.participant_ids.includes(userId))
      .sort((a, b) => b.last_message_at.localeCompare(a.last_message_at));
  }

  listMessages(conversationId: string, userId: string): ChatMessage[] {
    const store = getDemoStore();
    const conv = store.conversations.find((c) => c.id === conversationId);
    if (!conv) throw new Error("NOT_FOUND");
    if (!conv.participant_ids.includes(userId)) throw new Error("FORBIDDEN");

    return store.messages
      .filter((m) => m.conversation_id === conversationId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }

  sendMessage(
    conversationId: string,
    senderId: string,
    content: string
  ): ChatMessage {
    const store = getDemoStore();
    const conv = store.conversations.find((c) => c.id === conversationId);
    if (!conv) throw new Error("NOT_FOUND");
    if (!conv.participant_ids.includes(senderId)) throw new Error("FORBIDDEN");

    const now = new Date().toISOString();
    const msg: ChatMessage = {
      id: crypto.randomUUID(),
      conversation_id: conversationId,
      sender_id: senderId,
      content: content.trim(),
      created_at: now,
    };
    store.messages.push(msg);
    conv.last_message_at = now;
    return msg;
  }
}
