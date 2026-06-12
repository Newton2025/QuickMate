import { useEffect, useState } from "react";
import { IndianRupee, TrendingUp, Wallet } from "lucide-react";
import { Card, StatCard } from "@/layouts/PartnerLayout";
import { getPaymentTransactions, type PaymentTransaction } from "@/lib/api";

export default function Earnings() {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPaymentTransactions()
      .then((data) => {
        if (Array.isArray(data)) {
          setTransactions(data);
          setTotal(data.reduce((s, t) => s + (t.amount || 0), 0));
        } else {
          setTransactions(data.transactions || []);
          setTotal(data.total_earnings || 0);
        }
      })
      .catch(() => {
        setTransactions([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Earnings</h1>
        <p className="text-sm text-muted-foreground">Track your income and payment history.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={IndianRupee} label="Total Earnings" value={`₹${total}`} sub="All Time" />
        <StatCard icon={Wallet} label="Transactions" value={String(transactions.length)} sub="Completed jobs" tone="blue" />
        <StatCard icon={TrendingUp} label="Pending" value="₹0" sub="No pending payments" tone="amber" />
      </div>

      <Card>
        <h3 className="font-semibold mb-4">Transaction History</h3>
        {loading && <p className="text-sm text-muted-foreground text-center py-8">Loading…</p>}
        {!loading && transactions.length === 0 && (
          <div className="text-center py-8">
            <Wallet className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No transactions yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Complete your first job to see earnings here.</p>
          </div>
        )}
        <div className="space-y-3">
          {transactions.map((t) => (
            <div key={t.booking_id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div>
                <p className="font-medium text-sm">{t.title || t.service || "Service"}</p>
                <p className="text-xs text-muted-foreground">{t.booking_id?.slice(0, 8)}… • {t.date ? new Date(t.date).toLocaleDateString() : "—"}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">₹{t.amount || 0}</p>
                <span className="text-xs text-green-600 capitalize">{t.status || "completed"}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
