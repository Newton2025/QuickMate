import { toast } from "sonner";
import { Upload, CreditCard, FileText, Camera, AlertTriangle } from "lucide-react";
import { Card } from "@/layouts/PartnerLayout";

const docs = [
  { icon: CreditCard, label: "Aadhaar Card (Front)", status: "Not Uploaded", ok: false },
  { icon: CreditCard, label: "Aadhaar Card (Back)", status: "Not Uploaded", ok: false },
  { icon: FileText, label: "PAN Card", status: "Not Uploaded", ok: false },
  { icon: Camera, label: "Live Selfie", status: "Not Uploaded", ok: false },
];

export default function Documents() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold">Documents</h1><p className="text-sm text-muted-foreground">Manage your verification documents.</p></div>

      <Card className="bg-accent/40 border-primary/30">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-500" />
          <div>
            <p className="font-semibold">0 of 4 documents uploaded</p>
            <p className="text-xs text-muted-foreground">Upload your documents to get verified and start receiving job requests.</p>
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {docs.map((d) => (
          <Card key={d.label}>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                <d.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm">{d.label}</p>
                <div className="flex items-center gap-1 mt-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-xs font-medium text-amber-600">{d.status}</span>
                </div>
              </div>
            </div>
            <button onClick={() => toast.message(`Upload ${d.label}`)}
              className="mt-3 w-full py-2 rounded-lg border border-dashed border-primary/50 text-xs text-primary font-medium flex items-center justify-center gap-1.5 hover:bg-primary/5">
              <Upload className="w-3 h-3" /> Upload Now
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
