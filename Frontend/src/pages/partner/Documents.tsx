import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, CreditCard, FileText, Camera, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { Card } from "@/layouts/PartnerLayout";
import { getPartnerDocuments, uploadPartnerDocument, type PartnerDocument } from "@/lib/api";

const docTypes = [
  { id: "aadhaar_front", icon: CreditCard, label: "Aadhaar Card (Front)" },
  { id: "aadhaar_back", icon: CreditCard, label: "Aadhaar Card (Back)" },
  { id: "pan_card", icon: FileText, label: "PAN Card" },
  { id: "selfie", icon: Camera, label: "Live Selfie" },
];

export default function Documents() {
  const [documents, setDocuments] = useState<PartnerDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedDocType, setSelectedDocType] = useState<string | null>(null);

  const fetchDocs = async () => {
    try {
      const docs = await getPartnerDocuments();
      setDocuments(docs);
    } catch (err: any) {
      toast.error(err.message || "Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleUploadClick = (docId: string) => {
    setSelectedDocType(docId);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDocType) return;

    // Validate size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return toast.error("File size must be less than 5MB");
    }

    setUploadingId(selectedDocType);
    try {
      await uploadPartnerDocument(selectedDocType, file);
      toast.success("Document uploaded successfully!");
      fetchDocs();
    } catch (err: any) {
      toast.error(err.message || "Failed to upload document");
    } finally {
      setUploadingId(null);
      setSelectedDocType(null);
    }
  };

  const getDocStatus = (docId: string) => {
    const doc = documents.find(d => d.document_type === docId);
    if (!doc) return { text: "Not Uploaded", color: "text-amber-600", bg: "bg-amber-100", icon: AlertTriangle };
    
    if (doc.verification_status === "verified") {
      return { text: "Verified", color: "text-emerald-600", bg: "bg-emerald-100", icon: CheckCircle };
    }
    if (doc.verification_status === "rejected") {
      return { text: "Rejected", color: "text-rose-600", bg: "bg-rose-100", icon: AlertTriangle };
    }
    
    return { text: "Pending Verification", color: "text-blue-600", bg: "bg-blue-100", icon: Loader2 };
  };

  const uploadedCount = documents.length;

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Documents</h1>
        <p className="text-sm text-muted-foreground">Manage your verification documents.</p>
      </div>

      <Card className="bg-accent/40 border-primary/30">
        <div className="flex items-center gap-3">
          {uploadedCount === docTypes.length ? (
             <CheckCircle className="w-6 h-6 text-emerald-500" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-amber-500" />
          )}
          <div>
            <p className="font-semibold">{uploadedCount} of {docTypes.length} documents uploaded</p>
            <p className="text-xs text-muted-foreground">Upload your documents to get verified and start receiving job requests.</p>
          </div>
        </div>
      </Card>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange}
        className="hidden" 
        accept="image/jpeg,image/png,image/webp,application/pdf"
      />

      <div className="grid md:grid-cols-2 gap-4">
        {docTypes.map((d) => {
          const status = getDocStatus(d.id);
          const isUploading = uploadingId === d.id;
          const isUploaded = status.text !== "Not Uploaded";
          const StatusIcon = status.icon;
          
          return (
            <Card key={d.id}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                  <d.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{d.label}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${status.bg} ${status.color}`}>
                      <StatusIcon className={`w-3 h-3 ${status.text === 'Pending Verification' ? 'animate-spin' : ''}`} />
                      {status.text}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => handleUploadClick(d.id)}
                disabled={isUploading}
                className={`mt-4 w-full py-2 rounded-lg border border-dashed font-medium flex items-center justify-center gap-1.5 text-xs transition-colors ${
                  isUploaded 
                    ? "border-slate-300 text-slate-600 hover:bg-slate-50" 
                    : "border-primary/50 text-primary hover:bg-primary/5"
                } disabled:opacity-50`}
              >
                {isUploading ? (
                  <><Loader2 className="w-3 h-3 animate-spin" /> Uploading...</>
                ) : (
                  <><Upload className="w-3 h-3" /> {isUploaded ? "Replace Document" : "Upload Now"}</>
                )}
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
