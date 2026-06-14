import { MessageSquare, Send } from "lucide-react";
import { useState } from "react";

// Will be populated from API
const chats: { id: number; name: string; service: string; last: string; time: string; unread: number }[] = [];

export default function Messages() {
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const chat = chats.find((c) => c.id === selected);

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Messages</h1>
      <p className="text-sm text-muted-foreground mb-4">Chat with your service professionals.</p>
      <div className="grid md:grid-cols-[280px_1fr] gap-4 h-[500px]">
        <div className="bg-card border border-border rounded-2xl overflow-y-auto">
          {chats.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
              <MessageSquare className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm text-center">No conversations yet.</p>
              <p className="text-xs text-center mt-1">Your chats with service professionals will appear here.</p>
            </div>
          )}
          {chats.map((c) => (
            <button key={c.id} onClick={() => setSelected(c.id)}
              className={`w-full p-4 flex items-start gap-3 border-b border-border last:border-0 hover:bg-accent/40 text-left ${selected === c.id ? "bg-accent/50" : ""}`}>
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-semibold text-primary shrink-0">
                {c.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between"><span className="text-sm font-semibold">{c.name}</span><span className="text-[10px] text-muted-foreground">{c.time}</span></div>
                <div className="text-xs text-muted-foreground">{c.service}</div>
                <div className="text-xs text-muted-foreground truncate">{c.last}</div>
              </div>
              {c.unread > 0 && <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center shrink-0">{c.unread}</span>}
            </button>
          ))}
        </div>
        <div className="bg-card border border-border rounded-2xl flex flex-col">
          {chat ? (
            <>
              <div className="p-4 border-b border-border"><div className="font-semibold">{chat.name}</div><div className="text-xs text-muted-foreground">{chat.service}</div></div>
              <div className="flex-1 p-4 space-y-3">
                <div className="flex justify-start"><div className="bg-accent rounded-2xl px-4 py-2 text-sm max-w-xs">{chat.last}</div></div>
              </div>
              <div className="p-4 border-t border-border flex gap-2">
                <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message..."
                  className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-sm outline-none focus:border-primary" />
                <button className="p-2 rounded-lg bg-primary text-primary-foreground"><Send className="w-4 h-4" /></button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
              <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
              <p className="text-sm">Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
