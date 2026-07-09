import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { updateCustomerProfile, ApiError } from "@/lib/api";
import LiveMap from "@/components/LiveMap";
import LocationPickerModal from "@/components/LocationPickerModal";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={`w-10 h-6 rounded-full transition relative ${checked ? "bg-primary" : "bg-muted"}`}>
      <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition" style={{ left: checked ? 18 : 2 }} />
    </button>
  );
}

export default function Settings() {
  const navigate = useNavigate();
  const { user, location, logout, updateUser } = useAuth();
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    city: "",
    language: "English",
    mobile: "",
  });
  const [prefs, setPrefs] = useState({ email: true, sms: true, push: true, offers: false });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || "",
        email: user.email || "",
        city: user.city || "",
        language: "English",
        mobile: user.phone?.replace("+91", "") || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await updateCustomerProfile({
        name: profile.name,
        email: profile.email || undefined,
        city: profile.city,
      });
      updateUser({ ...saved, role: "customer" });
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold">Settings</h1><p className="text-sm text-muted-foreground">Manage your profile and preferences.</p></div>

      <section className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-semibold mb-4">Profile</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {([["Full Name", "name"], ["Email", "email"], ["City", "city"], ["Mobile", "mobile"]] as const).map(([label, key]) => (
            <div key={key}>
              <label className="text-xs text-muted-foreground">{label}</label>
              <input
                value={(profile as Record<string, string>)[key]}
                onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                disabled={key === "mobile"}
                className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm disabled:opacity-60"
              />
            </div>
          ))}
          <div>
            <label className="text-xs text-muted-foreground">Preferred Language</label>
            <select value={profile.language} onChange={(e) => setProfile({ ...profile, language: e.target.value })}
              className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm">
              <option>English</option><option>Hindi</option><option>Bengali</option><option>Tamil</option><option>Telugu</option>
            </select>
          </div>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50">
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </section>

      {/* Location Section */}
      <section className="bg-card border border-border rounded-2xl p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-semibold">Your Location</h2>
            <p className="text-sm text-muted-foreground mt-0.5 truncate max-w-[250px] md:max-w-none">
              {location?.address || "Select a location"}
            </p>
          </div>
          <button 
            onClick={() => setLocationModalOpen(true)}
            className="text-primary text-[13px] font-bold hover:bg-primary/10 px-4 py-1.5 rounded-full transition-colors"
          >
            Change
          </button>
        </div>
        
        <div className="relative w-full h-[240px] bg-[#f8fafc] rounded-xl overflow-hidden border border-border/60">
           <LiveMap 
             userLatLng={location ? [location.lat, location.lng] : null} 
             partnerLatLng={null} 
             showRecenter={false} 
             zoomControl={false}
             className="w-full h-full border-0" 
           />
        </div>
      </section>

      <section className="bg-card border border-border rounded-2xl p-5">
        <h2 className="font-semibold mb-4">Notifications</h2>
        {([["email", "Email notifications"], ["sms", "SMS notifications"], ["push", "Push notifications"], ["offers", "Promotional offers"]] as const).map(([k, l]) => (
          <div key={k} className="flex items-center justify-between py-2">
            <span className="text-sm">{l}</span>
            <Toggle checked={(prefs as Record<string, boolean>)[k]} onChange={(v) => { setPrefs({ ...prefs, [k]: v }); toast.success(`${l} ${v ? "enabled" : "disabled"}`); }} />
          </div>
        ))}
      </section>

      <section className="bg-card border border-destructive/30 rounded-2xl p-5">
        <h2 className="font-semibold text-destructive">Danger Zone</h2>
        <p className="text-xs text-muted-foreground mt-1">Logging out will require you to sign in again.</p>
        <button onClick={() => { logout(); toast.success("Logged out"); navigate("/"); }}
          className="mt-3 px-4 py-2 rounded-lg border border-destructive text-destructive text-sm font-semibold">Logout</button>
      </section>
      
      <LocationPickerModal open={locationModalOpen} onOpenChange={setLocationModalOpen} />
    </div>
  );
}
