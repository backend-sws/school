import React, { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STAFF_DOCUMENT_TYPE_OPTIONS } from "@/constants/page/admin/staffDirectory";
import R2Api, { validateFileForUpload } from "@/lib/api/r2Api";
import { toast } from "sonner";
import {
  FileText,
  Upload,
  Trash2,
  ExternalLink,
  Download,
  Loader2,
  Plus,
} from "lucide-react";

export interface StaffDocumentItem {
  id?: number;
  doc_type: string;
  doc_title?: string | null;
  file_url: string;
  remarks?: string | null;
}

interface StaffDocumentsSectionProps {
  documents: StaffDocumentItem[];
  onChange: (docs: StaffDocumentItem[]) => void;
}

const DOC_LABELS: Record<string, string> = Object.fromEntries(
  STAFF_DOCUMENT_TYPE_OPTIONS.map((d) => [d.value, d.label])
);

export const StaffDocumentsSection: React.FC<StaffDocumentsSectionProps> = ({
  documents,
  onChange,
}) => {
  const [docType, setDocType] = useState<string>("aadhaar_card");
  const [docTitle, setDocTitle] = useState<string>("");
  const [remarks, setRemarks] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateFileForUpload(file);
    if (validationError) {
      toast.error(validationError.message);
      e.target.value = "";
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const uploadedPath = await R2Api.uploadFile(file, (pct) => setProgress(pct));
      const newDoc: StaffDocumentItem = {
        doc_type: docType,
        doc_title: docTitle.trim() || DOC_LABELS[docType] || file.name,
        file_url: uploadedPath,
        remarks: remarks.trim() || null,
      };
      onChange([...documents, newDoc]);
      setDocTitle("");
      setRemarks("");
      toast.success("Document uploaded successfully");
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload document.");
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = (index: number) => {
    const next = [...documents];
    next.splice(index, 1);
    onChange(next);
  };

  return (
    <Card className="rounded-2xl border shadow-xs">
      <CardHeader className="pb-4 border-b bg-muted/20">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <FileText className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Staff Documents & Certificates</CardTitle>
              <CardDescription className="text-xs">
                Upload Aadhaar, PAN, Degree Certificates, Resume, Joining Letter, etc. (Images or PDF, max 10 MB)
              </CardDescription>
            </div>
          </div>
          {documents.length > 0 && (
            <Badge variant="secondary" className="text-xs font-bold">
              {documents.length} Uploaded
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        {/* Upload Bar */}
        <div className="p-4 rounded-xl border border-dashed bg-muted/20 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4 space-y-1.5">
            <Label className="text-xs font-semibold">Document Type</Label>
            <Select value={docType} onValueChange={setDocType} disabled={uploading}>
              <SelectTrigger className="h-9 rounded-lg text-xs bg-background">
                <SelectValue placeholder="Select document type" />
              </SelectTrigger>
              <SelectContent>
                {STAFF_DOCUMENT_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="sm:col-span-3 space-y-1.5">
            <Label className="text-xs font-semibold">Custom Label (Optional)</Label>
            <Input
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. M.Sc Marksheet"
              disabled={uploading}
              className="h-9 rounded-lg text-xs bg-background"
            />
          </div>

          <div className="sm:col-span-3 space-y-1.5">
            <Label className="text-xs font-semibold">Remarks (Optional)</Label>
            <Input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Verified copy"
              disabled={uploading}
              className="h-9 rounded-lg text-xs bg-background"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
              className="hidden"
              onChange={handleFileSelect}
            />
            <Button
              type="button"
              variant="default"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-9 rounded-lg text-xs font-bold gap-1.5"
            >
              {uploading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  {progress > 0 ? `${progress}%` : "Uploading..."}
                </>
              ) : (
                <>
                  <Upload className="size-3.5" />
                  Upload File
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Uploaded Documents Grid */}
        {documents.length === 0 ? (
          <div className="py-8 text-center rounded-xl border border-dashed text-muted-foreground text-xs">
            No documents attached yet. Choose a document type above and click Upload File.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc, idx) => {
              const resolvedUrl = R2Api.imageSrc(doc.file_url);
              const isPdf = doc.file_url.toLowerCase().endsWith(".pdf");
              const title = doc.doc_title || DOC_LABELS[doc.doc_type] || doc.doc_type.replace(/_/g, " ");
              const typeBadge = DOC_LABELS[doc.doc_type] || doc.doc_type.replace(/_/g, " ");

              return (
                <div
                  key={`${doc.doc_type}-${idx}`}
                  className="rounded-xl border bg-card overflow-hidden shadow-xs flex flex-col group"
                >
                  <div className="aspect-[16/10] bg-muted/40 relative flex items-center justify-center overflow-hidden border-b">
                    {isPdf ? (
                      <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                        <FileText className="size-9 text-rose-500/80" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">PDF Document</span>
                      </div>
                    ) : (
                      <img
                        src={resolvedUrl}
                        alt={title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {resolvedUrl && (
                        <>
                          <a
                            href={resolvedUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="size-8 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center"
                            title="View"
                          >
                            <ExternalLink className="size-4" />
                          </a>
                          <a
                            href={resolvedUrl}
                            download
                            className="size-8 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center"
                            title="Download"
                          >
                            <Download className="size-4" />
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        className="size-8 rounded-full bg-rose-600/80 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-foreground truncate" title={title}>
                        {title}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {typeBadge}
                      </p>
                    </div>
                    {doc.remarks && (
                      <p className="text-[11px] text-muted-foreground italic truncate">
                        &quot;{doc.remarks}&quot;
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
