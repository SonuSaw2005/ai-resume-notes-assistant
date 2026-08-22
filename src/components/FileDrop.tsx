import { useRef, useState } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FileDrop({
  accept,
  hint,
  label,
  onFile,
}: {
  accept: string;
  hint: string;
  label: string;
  onFile: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);

  const pick = (f: File | null) => {
    setFile(f);
    onFile(f);
  };

  if (file) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-primary/40 bg-primary/5 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <FileText className="size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {(file.size / 1024).toFixed(0)} KB · ready
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => pick(null)} aria-label="Remove file">
          <X className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        pick(e.dataTransfer.files?.[0] ?? null);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      className={
        "cursor-pointer rounded-xl border border-dashed px-6 py-10 text-center transition-colors " +
        (over ? "border-primary bg-primary/10" : "border-border hover:border-primary/50")
      }
    >
      <UploadCloud className="mx-auto size-7 text-primary" />
      <p className="mt-3 font-display text-sm font-semibold">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => pick(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}
