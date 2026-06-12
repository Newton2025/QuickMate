import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Camera, Edit, MapPin, Phone, Star, Zap, User } from "lucide-react";
import { Card } from "@/layouts/PartnerLayout";
import { useAuth } from "@/context/AuthContext";
import { updatePartnerProfile, getServiceCategories, ApiError } from "@/lib/api";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "", city: "", email: "" });
  const [categoryName, setCategoryName] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        bio: user.bio || "",
        city: user.city || "",
        email: user.email || "",
      });
      if (user.service_category) {
        getServiceCategories()
          .then((cats) => setCategoryName(cats.find((c) => c.id === user.service_category)?.name || ""))
          .catch(() => {});
      }
    }
  }, [user]);

  const handleSave = async () => {
    try {
      const saved = await updatePartnerProfile(form);
      updateUser({ ...saved, role: "partner" });
      setEditing(false);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Failed to save");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold">My Profile</h1><p className="text-sm text-muted-foreground">Manage your professional profile.</p></div>

      <Card>
        <div className="flex items-start gap-4">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center">
              <User className="w-10 h-10 text-muted-foreground/50" />
            </div>
            <button onClick={() => toast.message("Upload photo coming soon")} className="absolute bottom-0 right-0 w-6 h-6 bg-card border border-border rounded-full flex items-center justify-center">
              <Camera className="w-3 h-3" />
            </button>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">{user?.name || "Partner"}</h2>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Zap className="w-4 h-4 text-primary" /> {categoryName || "Set your profession"}
                </p>
              </div>
              <button onClick={() => setEditing(!editing)} className="flex items-center gap-1.5 text-xs px-3 py-2 border border-border rounded-lg">
                <Edit className="w-3.5 h-3.5" /> {editing ? "Cancel" : "Edit"}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-400" /> {user?.rating?.toFixed(1) || "—"} ({user?.total_reviews || 0} reviews)</span>
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-primary" /> {user?.city || "Set location"}</span>
              <span className="flex items-center gap-1"><Phone className="w-4 h-4 text-primary" /> {user?.phone || "—"}</span>
            </div>
          </div>
        </div>
      </Card>

      {editing && (
        <Card>
          <h3 className="font-semibold mb-3">Edit Profile</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {([["Full Name", "name"], ["Email", "email"], ["City", "city"]] as const).map(([label, key]) => (
              <div key={key}>
                <label className="text-xs text-muted-foreground">{label}</label>
                <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" />
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="text-xs text-muted-foreground">Bio</label>
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" rows={3} />
            </div>
          </div>
          <button onClick={handleSave} className="mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">Save</button>
        </Card>
      )}

      <Card>
        <h3 className="font-semibold mb-3">Registration Details</h3>
        <div className="grid md:grid-cols-2 gap-3 text-sm">
          {[
            ["Gender", user?.gender],
            ["Date of Birth", user?.date_of_birth],
            ["Address", user?.address],
            ["Service Radius", user?.service_radius],
            ["Service Charges", user?.service_charges ? `₹${user.service_charges}` : null],
            ["Languages", user?.languages?.join(", ")],
            ["Profession", user?.skills?.[0]],
          ].map(([label, value]) => (
            <div key={String(label)}>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="font-medium mt-0.5">{value || "—"}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {[
          { label: "Total Jobs", value: String(user?.total_jobs || 0) },
          { label: "Experience", value: user?.experience_years ? `${user.experience_years} yrs` : "—" },
          { label: "Rating", value: user?.rating?.toFixed(1) || "—" },
          { label: "Pincode", value: user?.pincode || "—" },
        ].map((s) => (
          <Card key={s.label}>
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-xl font-bold mt-1">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h3 className="font-semibold mb-3">About</h3>
        <p className="text-sm text-muted-foreground">{user?.bio || "Complete your profile to help customers learn about your skills and experience."}</p>
      </Card>
    </div>
  );
}
