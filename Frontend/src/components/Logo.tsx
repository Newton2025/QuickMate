import { Link } from "react-router-dom";
import logoUrl from "@/assets/QuickMate_Logo.png";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
      <span className="text-2xl font-bold">
        <span className="text-foreground">Quick</span>
        <span className="text-primary">Mate</span>
      </span>
    </div>
  );
}

export function LogoLink() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <img src={logoUrl} alt="QuickMate Logo" className="w-10 h-10 object-contain" />
      <span className="text-2xl font-bold">
        <span className="text-foreground">Quick</span>
        <span className="text-primary">Mate</span>
      </span>
    </Link>
  );
}
