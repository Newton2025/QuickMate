import { toast } from "sonner";
import { Phone, MessageSquare, ChevronRight, LifeBuoy } from "lucide-react";

const faqs = [
  { q: "How do I cancel a booking?", a: "Go to My Bookings, select the booking and tap Cancel. Cancellations are free if done 2 hours before the scheduled time." },
  { q: "What if the professional doesn't show up?", a: "You can report the issue via the app. We'll arrange another professional or issue a full refund." },
  { q: "How are professionals verified?", a: "All professionals undergo background checks, identity verification, and skill assessments before joining." },
  { q: "How do I get a refund?", a: "Refunds are processed within 5-7 business days to the original payment method." },
];

export default function Support() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Help & Support</h1>
        <p className="text-sm text-muted-foreground">We're here to help you.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[
          { 
            icon: Phone, 
            label: "Call Us", 
            sub: "+91 9616812604", 
            action: () => {
              navigator.clipboard.writeText("+919616812604");
              toast.success("Phone number copied to clipboard!");
            }
          },
          { 
            icon: MessageSquare, 
            label: "Email Support", 
            sub: "support@quickmate.com", 
            action: () => {
              window.location.href = "mailto:support@quickmate.com";
            }
          },
        ].map((c) => (
          <button key={c.label} onClick={c.action} className="p-5 rounded-2xl border border-border bg-card hover:border-primary transition flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
              <c.icon className="w-5 h-5 text-primary" />
            </div>
            <div className="text-left">
              <div className="font-semibold">{c.label}</div>
              <div className="text-xs text-muted-foreground">{c.sub}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-bold mb-4">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <details key={i} className="group border border-border rounded-xl">
              <summary className="flex items-center justify-between p-4 cursor-pointer font-medium text-sm list-none">
                {f.q}
                <ChevronRight className="w-4 h-4 text-muted-foreground group-open:rotate-90 transition-transform" />
              </summary>
              <div className="px-4 pb-4 text-sm text-muted-foreground">{f.a}</div>
            </details>
          ))}
        </div>
      </div>

      <div className="bg-accent rounded-2xl p-5 flex items-center gap-4">
        <LifeBuoy className="w-10 h-10 text-primary shrink-0" />
        <div>
          <div className="font-semibold">Still need help?</div>
          <div className="text-xs text-muted-foreground">Our support team is available 24/7 to assist you.</div>
        </div>
        <button onClick={() => window.location.href = "mailto:support@quickmate.com?subject=Support Ticket"} className="ml-auto px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold whitespace-nowrap">
          Raise Ticket
        </button>
      </div>
    </div>
  );
}
