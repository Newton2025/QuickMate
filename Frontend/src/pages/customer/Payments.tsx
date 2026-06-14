import { useEffect, useState } from "react";
import { CreditCard, IndianRupee } from "lucide-react";
import { getPaymentTransactions, type PaymentTransaction } from "@/lib/api";

export default function Payments() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPaymentTransactions()
      .then((data) => setTransactions(Array.isArray(data) ? data : []))
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, []);

  const totalSpent = transactions.reduce((s, t) => s + (t.amount || 0), 0);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold">Payments & Invoices</h1>
      <p className="text-sm text-muted-foreground">View your transaction history and invoices.</p>

      <div className="mt-6 grid grid-cols-3 gap-4">
        {[
          { label: "Total Spent", value: `₹${totalSpent}`, icon: IndianRupee, color: "text-primary bg-accent" },
          { label: "Pending", value: "₹0", icon: CreditCard, color: "text-amber-600 bg-amber-50" },
          { label: "Refunded", value: "₹0", icon: IndianRupee, color: "text-blue-600 bg-blue-50" },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}><s.icon className="w-5 h-5" /></div>
            <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-xl font-bold">{s.value}</p></div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border font-semibold">Transaction History</div>
        {loading && <div className="p-12 text-center text-sm text-muted-foreground">Loading…</div>}
        {!loading && transactions.length === 0 && (
          <div className="p-12 text-center">
            <CreditCard className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No transactions yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Your payment history will appear here after your first booking.</p>
          </div>
        )}
        {transactions.map((t) => (
          <div key={t.booking_id} className="p-4 border-b border-border last:border-0 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1">
              <div className="font-medium text-sm">{t.service || "Service"}</div>
              <div className="text-xs text-muted-foreground">{t.booking_id?.slice(0, 8)}… • {t.updated_at ? new Date(t.updated_at).toLocaleDateString() : "—"}</div>
            </div>
            <div className="text-right">
              <div className="font-semibold">₹{t.amount || 0}</div>
              <span className="text-xs font-medium text-green-600 capitalize">{t.payment_status || "paid"}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
