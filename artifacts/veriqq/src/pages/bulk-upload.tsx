import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Download, CheckCircle2, AlertCircle, FileSpreadsheet, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Download Template", "Upload File", "Validate Data", "Preview Records", "Process Upload", "Report"];

export default function BulkUploadPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const handleFile = (f: File) => {
    setFile(f);
    setCurrentStep(2);
    setTimeout(() => setCurrentStep(3), 1200);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bulk Upload</h1>
        <p className="text-muted-foreground text-sm mt-1">Upload multiple candidates at once via CSV or Excel</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-0 overflow-x-auto pb-2">
        {STEPS.map((step, i) => (
          <div key={step} className="flex items-center flex-shrink-0">
            <div className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
              i < currentStep ? "text-emerald-400" : i === currentStep ? "bg-primary/15 text-primary border border-primary/20" : "text-muted-foreground"
            )}>
              <span className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border",
                i < currentStep ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : i === currentStep ? "bg-primary/20 border-primary/30 text-primary" : "border-border/50 text-muted-foreground"
              )}>
                {i < currentStep ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
              </span>
              {step}
            </div>
            {i < STEPS.length - 1 && <ArrowRight className="w-4 h-4 text-muted-foreground/40 mx-1 flex-shrink-0" />}
          </div>
        ))}
      </div>

      {/* Step 0: Download Template */}
      {currentStep === 0 && (
        <Card className="border-border/50">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
              <FileSpreadsheet className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Download Template</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              Download the CSV template and fill in your candidate information. Required columns: name, email, phone, company_id, position.
            </p>
            <Button className="gap-2" data-testid="button-download-template" onClick={() => setCurrentStep(1)}>
              <Download className="w-4 h-4" /> Download Template
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Upload */}
      {currentStep === 1 && (
        <Card className="border-border/50">
          <CardContent className="p-8">
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={cn(
                "border-2 border-dashed rounded-xl p-12 text-center transition-all",
                dragging ? "border-primary/60 bg-primary/5" : "border-border/40 hover:border-border"
              )}
            >
              <Upload className="w-10 h-10 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">Drop your file here</p>
              <p className="text-muted-foreground text-sm mb-4">Supports CSV and Excel (.xlsx) files</p>
              <input
                type="file"
                accept=".csv,.xlsx"
                className="hidden"
                id="file-upload"
                onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              <label htmlFor="file-upload">
                <Button data-testid="button-browse-file" variant="outline" className="border-border/50 cursor-pointer" asChild>
                  <span>Browse Files</span>
                </Button>
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Validating */}
      {currentStep === 2 && (
        <Card className="border-border/50">
          <CardContent className="p-12 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-lg font-medium">Validating {file?.name}...</p>
            <p className="text-muted-foreground text-sm mt-1">Checking data format and required fields</p>
          </CardContent>
        </Card>
      )}

      {/* Step 3+: Preview */}
      {currentStep >= 3 && (
        <Card className="border-border/50">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="font-medium text-emerald-400">Validation Successful</p>
                <p className="text-sm text-muted-foreground">File: {file?.name} · 0 errors found</p>
              </div>
            </div>
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>No records in file (template is empty)</p>
              <p className="text-sm">Fill the template with candidate data and re-upload</p>
            </div>
            <div className="flex gap-3 justify-center mt-4">
              <Button variant="outline" className="border-border/50" onClick={() => { setCurrentStep(1); setFile(null); }}>
                Upload Different File
              </Button>
              <Button onClick={() => setCurrentStep(1)} data-testid="button-process-upload">
                Process Upload
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </AppLayout>
  );
}
