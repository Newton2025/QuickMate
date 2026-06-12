import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { updatePartnerProfile, ApiError } from "@/lib/api";
import { Card } from "@/layouts/PartnerLayout";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={`w-10 h-6 rounded-full transition relative ${checked ? "bg-primary" : "bg-muted"}`}>
      <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition" style={{ left: checked ? 18 : 2 }} />
    </button>
  );
}

export default function PartnerSettings() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: "", phone: "", email: "", city: "" });
  const [notifs, setNotifs] = useState({ push: true, sms: true, email: false, offers: true });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
        city: user.city || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await updatePartnerProfile({
        name: profile.name,
        email: profile.email || undefined,
        city: profile.city,
      });
      updateUser({ ...saved, role: "partner" });
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold">Settings</h1><p className="text-sm text-muted-foreground">Manage your account and preferences.</p></div>

      <Card>
        <h2 className="font-semibold mb-4">Personal Information</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {([["Full Name", "name"], ["Phone", "phone"], ["Email", "email"], ["City", "city"]] as const).map(([label, key]) => (
            <div key={key}>
              <label className="text-xs text-muted-foreground">{label}</label>
              <input
                value={(profile as Record<string, string>)[key]}
                onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                disabled={key === "phone"}
                className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm disabled:opacity-60"
              />
            </div>
          ))}
        </div>
        <button onClick={handleSave} disabled={saving} className="mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50">
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </Card>

      <Card>
        <h2 className="font-semibold mb-4">Notifications</h2>
        {([["push", "Push notifications"], ["sms", "SMS alerts"], ["email", "Email updates"], ["offers", "Promotional offers"]] as const).map(([k, l]) => (
          <div key={k} className="flex items-center justify-between py-2">
            <span className="text-sm">{l}</span>
            <Toggle checked={(notifs as Record<string, boolean>)[k]} onChange={(v) => { setNotifs({ ...notifs, [k]: v }); toast.success(`${l} ${v ? "enabled" : "disabled"}`); }} />
          </div>
        ))}
      </Card>

      <Card className="border-destructive/30">
        <h2 className="font-semibold text-destructive">Danger Zone</h2>
        <p className="text-xs text-muted-foreground mt-1">Logging out will require you to sign in again.</p>
        <button onClick={() => { logout(); toast.success("Logged out"); navigate("/partner-login"); }}
          className="mt-3 px-4 py-2 rounded-lg border border-destructive text-destructive text-sm font-semibold">Logout</button>
      </Card>
    </div>
  );
}
