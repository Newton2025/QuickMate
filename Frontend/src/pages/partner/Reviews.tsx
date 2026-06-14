import { useEffect, useState } from "react";
import { Star, MessageSquare } from "lucide-react";
import { Card } from "@/layouts/PartnerLayout";
import { getPartnerReviews, type ApiReview } from "@/lib/api";

export default function Reviews() {
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [loading, setLoading] = useState(true);
  const avg = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";

  useEffect(() => {
    getPartnerReviews()
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Reviews</h1><p className="text-sm text-muted-foreground">What your customers say about you.</p></div>

      <Card>
        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="text-5xl font-bold">{avg}</p>
            <div className="flex gap-0.5 mt-1 justify-center">{[1,2,3,4,5].map(i => <Star key={i} className={`w-4 h-4 ${reviews.length > 0 && i <= Number(avg) ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />)}</div>
            <p className="text-xs text-muted-foreground mt-1">{reviews.length} reviews</p>
          </div>
          <div className="flex-1 space-y-1">
            {[5,4,3,2,1].map(s => {
              const count = reviews.filter(r => r.rating === s).length;
              const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
              return (
                <div key={s} className="flex items-center gap-2 text-xs">
                  <span className="w-3">{s}</span>
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-muted-foreground">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {loading && <Card><p className="text-center py-8 text-muted-foreground">Loading…</p></Card>}

      {!loading && reviews.length === 0 && (
        <Card>
          <div className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No reviews yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Complete jobs and your customer reviews will appear here.</p>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {reviews.map((r) => (
          <Card key={r.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-primary-foreground font-semibold text-sm">
                  {(r.customer_name || "C").charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-sm">{r.customer_name || "Customer"}</p>
                  <p className="text-xs text-muted-foreground">{r.category_name || "Service"} • {new Date(r.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex gap-0.5">{[1,2,3,4,5].map(s => <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />)}</div>
            </div>
            {r.comment && <p className="mt-3 text-sm text-muted-foreground">{r.comment}</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}
