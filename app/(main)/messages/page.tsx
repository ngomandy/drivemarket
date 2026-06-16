"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/authStore";
import { useLocale } from "@/lib/i18n/context";
import { relativeTime, getVehicleTitle } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils/formatters";

interface Conversation {
  id: string;
  vehicle_id: string;
  buyer_id: string;
  seller_id: string;
  created_at: string;
  vehicle: { title: string; make: string; model: string; year: number; thumbnail_url: string | null; slug: string | null } | null;
  buyer: { full_name: string | null } | null;
  seller: { full_name: string | null } | null;
  last_message?: string;
}

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  sender: { full_name: string | null } | null;
}

export default function MessagesPage() {
  const { user } = useAuthStore();
  const { t } = useLocale();
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) { router.push("/login?redirectTo=/messages"); return; }
    fetchConversations();
  }, [user]);

  useEffect(() => {
    if (selected) fetchMessages(selected.id);
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchConversations = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("conversations")
      .select(`
        *,
        vehicle:vehicles(title, make, model, year, thumbnail_url, slug),
        buyer:profiles!conversations_buyer_id_fkey(full_name),
        seller:profiles!conversations_seller_id_fkey(full_name)
      `)
      .or(`buyer_id.eq.${user!.id},seller_id.eq.${user!.id}`)
      .order("created_at", { ascending: false });
    setConversations(data ?? []);
    setLoading(false);
  };

  const fetchMessages = async (conversationId: string) => {
    const supabase = createClient();
    const { data } = await supabase
      .from("messages")
      .select(`*, sender:profiles(full_name)`)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });
    setMessages(data ?? []);
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selected || !user) return;
    setSending(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("messages")
      .insert({ conversation_id: selected.id, sender_id: user.id, body: newMessage.trim() })
      .select(`*, sender:profiles(full_name)`)
      .single();
    if (data) {
      setMessages((prev) => [...prev, data]);
      setNewMessage("");
    }
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getOtherParty = (convo: Conversation) => {
    if (!user) return null;
    return user.id === convo.buyer_id ? convo.seller : convo.buyer;
  };

  if (!user) return null;

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t.messages.title}</h1>
        <p className="text-muted-foreground text-sm mt-0.5">{t.messages.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Conversation list */}
        <div className="lg:col-span-1 bg-card rounded-xl border overflow-hidden flex flex-col">
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
              {t.messages.loadingConversations}
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
              <MessageSquare className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="font-medium mb-1">{t.messages.noConversations}</p>
              <p className="text-sm text-muted-foreground mb-4">{t.messages.noConversationsHint}</p>
              <Link href="/vehicles">
                <Button variant="outline" size="sm">{t.messages.browseVehicles}</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-y-auto flex-1 divide-y">
              {conversations.map((convo) => {
                const other = getOtherParty(convo);
                const vehicleLabel = convo.vehicle
                  ? `${convo.vehicle.year} ${convo.vehicle.make} ${convo.vehicle.model}`
                  : t.messages.vehicle;
                return (
                  <button
                    key={convo.id}
                    onClick={() => setSelected(convo)}
                    className={cn(
                      "w-full text-left p-4 hover:bg-muted/50 transition-colors flex gap-3 items-start",
                      selected?.id === convo.id && "bg-primary/5 border-l-2 border-primary"
                    )}
                  >
                    <div className="h-10 w-10 rounded-lg bg-muted shrink-0 overflow-hidden">
                      {convo.vehicle?.thumbnail_url ? (
                        <img src={convo.vehicle.thumbnail_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-lg">🚗</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{vehicleLabel}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {t.messages.about} {other?.full_name ?? "Unknown"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{relativeTime(convo.created_at)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Message thread */}
        <div className="lg:col-span-2 bg-card rounded-xl border overflow-hidden flex flex-col">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
              {t.messages.selectConversation}
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div className="border-b px-4 py-3 flex items-center gap-3">
                {selected.vehicle?.thumbnail_url && (
                  <div className="h-9 w-12 rounded bg-muted overflow-hidden shrink-0">
                    <img src={selected.vehicle.thumbnail_url} alt="" className="h-full w-full object-cover" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-sm">
                    {selected.vehicle ? `${selected.vehicle.year} ${selected.vehicle.make} ${selected.vehicle.model}` : t.messages.vehicle}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {getOtherParty(selected)?.full_name ?? "Unknown"}
                  </p>
                </div>
                {selected.vehicle?.slug && (
                  <Link
                    href={`/vehicles/${selected.vehicle.slug}`}
                    className="ml-auto text-xs text-primary hover:underline"
                  >
                    {t.messages.viewListing}
                  </Link>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-8">
                    {t.messages.noMessagesYet}
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender_id === user.id;
                    return (
                      <div key={msg.id} className={cn("flex gap-2", isMe && "flex-row-reverse")}>
                        <div
                          className={cn(
                            "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
                            isMe
                              ? "text-white rounded-tr-sm"
                              : "bg-muted text-foreground rounded-tl-sm"
                          )}
                          style={isMe ? { backgroundColor: "#0534FF" } : {}}
                        >
                          <p className="leading-relaxed">{msg.body}</p>
                          <p className={cn("text-[10px] mt-1", isMe ? "text-white/60" : "text-muted-foreground")}>
                            {relativeTime(msg.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="border-t p-3 flex gap-2 items-end">
                <Textarea
                  placeholder={t.messages.typeMessage}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  className="resize-none flex-1"
                />
                <Button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  size="icon"
                  className="shrink-0 text-white"
                  style={{ backgroundColor: "#0534FF" }}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
