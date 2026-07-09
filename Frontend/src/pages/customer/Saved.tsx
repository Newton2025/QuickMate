import { Link } from "react-router-dom";
import { Heart, Sparkles } from "lucide-react";

export default function Saved() {
  return (
    <div className="max-w-7xl w-full mx-auto">
      <h1 className="text-2xl font-bold">Saved Services</h1>
      <p className="text-sm text-muted-foreground mt-1">Your favorite services for quick booking.</p>

      <div className="mt-8 bg-card border border-border rounded-2xl p-10 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-accent flex items-center justify-center mb-3">
          <Heart className="w-7 h-7 text-muted-foreground" />
        </div>
        <p className="font-semibold">No saved services yet</p>
        <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
          Save your favorite services for quick access. Browse services to get started.
        </p>
        <Link
          to="/customer"
          className="mt-4 inline-block px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold"
        >
          Browse Services
        </Link>
      </div>
    </div>
  );
}
