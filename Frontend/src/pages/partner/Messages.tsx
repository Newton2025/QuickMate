import { MessageSquare, Send, ArrowLeft, Loader2 } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { getBookings, getMessages, sendChatMessage, type ApiBooking, type ChatMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/lib/useSocket";

type ChatThread = {
  bookingId: string;
  customerName: string;
  service: string;
  status: string;
  lastMessage?: string;
  lastTime?: string;
};

export default function PartnerMessages() {
  const { user } = useAuth();
  const { on, joinBooking, leaveBooking } = useSocket();
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const thread = threads.find((t) => t.bookingId === selected);

  // Load active booking threads (partner sees bookings assigned to them)
  useEffect(() => {
    const load = async () => {
      try {
        const bookings = await getBookings();
        const activeBookings = bookings.filter(
          (b) => ["accepted", "in_progress"].includes(b.status) && b.customer_id
        );
        setThreads(
          activeBookings.map((b) => ({
            bookingId: b.id,
            customerName: b.customer?.name || "Customer",
            service: b.category?.name || "Service",
            status: b.status,
            lastMessage: b.notes || "Tap to start chatting",
            lastTime: new Date(b.updated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }))
        );
      } catch {
        setThreads([]);
      } finally {
        setLoadingThreads(false);
      }
    };
    load();
  }, []);

  // Load messages when a thread is selected
  useEffect(() => {
    if (!selected) return;

    const loadMessages = async () => {
      setLoadingMessages(true);
      try {
        const msgs = await getMessages(selected);
        setMessages(msgs);
      } catch {
        setMessages([]);
      } finally {
        setLoadingMessages(false);
      }
    };

    loadMessages();
    joinBooking(selected);

    return () => {
      leaveBooking(selected);
    };
  }, [selected, joinBooking, leaveBooking]);

  // Listen for new messages via Socket.IO
  useEffect(() => {
    const cleanup = on("chat:message", (data: unknown) => {
      const msg = data as ChatMessage;
      if (msg.booking_id === selected) {
        setMessages((prev) => {
          // Prevent duplicates
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    });
    return () => cleanup?.();
  }, [on, selected]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!selected || !message.trim() || sending) return;
    setSending(true);
    try {
      await sendChatMessage(selected, message.trim());
      setMessage("");
    } catch {
      // Message send failed
    } finally {
      setSending(false);
    }
  }, [selected, message, sending]);

  const isActive = thread && ["accepted", "in_progress"].includes(thread.status);

  return (
    <div className="-m-4 md:-m-6 h-[calc(100vh-64px)] flex bg-background overflow-hidden">
      {/* Left Sidebar - Chat List */}
      <div
        className={`${
          selected !== null ? "hidden md:flex" : "flex"
        } flex-col w-full md:w-[320px] lg:w-[380px] h-full border-r border-border bg-card shrink-0`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-border shrink-0">
          <h1 className="text-xl font-bold">Messages</h1>
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center cursor-pointer hover:bg-accent/80 transition">
            <MessageSquare className="w-4 h-4 text-foreground" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loadingThreads && (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          )}
          {!loadingThreads && threads.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
              <MessageSquare className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm font-medium">No conversations yet</p>
              <p className="text-xs mt-1">Accept a job request to start chatting with customers</p>
            </div>
          )}
          {threads.map((t) => (
            <button
              key={t.bookingId}
              onClick={() => setSelected(t.bookingId)}
              className={`w-full p-3 md:p-4 flex items-center gap-3 border-b border-border last:border-0 transition text-left ${
                selected === t.bookingId ? "bg-accent" : "hover:bg-accent/40"
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center font-bold text-white text-lg shrink-0 shadow-sm">
                {t.customerName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-sm font-bold truncate pr-2">{t.customerName}</span>
                  <span className="text-[11px] whitespace-nowrap text-muted-foreground">
                    {t.lastTime}
                  </span>
                </div>
                <div className="text-[13px] text-muted-foreground truncate flex items-center justify-between gap-2">
                  <span className="truncate">{t.service} • {t.status === "in_progress" ? "In Progress" : "Accepted"}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Area - Chat Window */}
      <div
        className={`${
          selected !== null ? "flex" : "hidden md:flex"
        } flex-1 flex-col h-full relative bg-[#F0F2F5]`}
      >
        {thread ? (
          <>
            {/* Chat Header */}
            <div className="h-16 px-4 flex items-center gap-3 bg-white border-b border-border shrink-0 shadow-sm z-10">
              <button
                className="md:hidden p-2 -ml-2 rounded-full hover:bg-accent text-muted-foreground"
                onClick={() => setSelected(null)}
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center font-bold text-white shrink-0">
                {thread.customerName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-[15px] truncate">{thread.customerName}</div>
                <div className="text-xs text-muted-foreground truncate">{thread.service}</div>
              </div>
              {!isActive && (
                <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">
                  Chat Ended
                </span>
              )}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {loadingMessages && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              )}
              {!loadingMessages && messages.length === 0 && (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  No messages yet. Say hello! 👋
                </div>
              )}
              {messages.map((msg) => {
                const isMe = msg.sender_id === user?.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-[15px] max-w-[85%] md:max-w-md shadow-sm ${
                        isMe
                          ? "bg-primary text-white rounded-br-sm"
                          : "bg-white rounded-tl-sm border border-border/50 text-foreground"
                      }`}
                    >
                      {msg.body}
                      <div className={`text-[10px] text-right mt-1 w-full ${isMe ? "text-white/70" : "text-muted-foreground"}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            {isActive ? (
              <div className="p-3 bg-white border-t border-border shrink-0">
                <div className="flex items-center gap-2 max-w-4xl mx-auto">
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 rounded-full bg-accent/40 border border-transparent text-[15px] outline-none focus:border-primary focus:bg-white transition shadow-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && message.trim()) {
                        handleSend();
                      }
                    }}
                  />
                  <button
                    onClick={handleSend}
                    disabled={!message.trim() || sending}
                    className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center hover:opacity-90 disabled:opacity-50 transition shadow-sm shrink-0"
                  >
                    <Send className="w-5 h-5 ml-1" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-muted/50 border-t border-border text-center text-sm text-muted-foreground">
                This conversation has ended.
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-white/50">
            <div className="w-24 h-24 rounded-full bg-accent flex items-center justify-center mb-4">
              <MessageSquare className="w-10 h-10 text-muted-foreground opacity-50" />
            </div>
            <p className="text-lg font-medium text-foreground">QuickMate Messages</p>
            <p className="text-sm mt-1">Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}
