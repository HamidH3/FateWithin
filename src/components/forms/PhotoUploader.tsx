"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

interface PhotoUploaderProps {
  /** Called with the Upload record id + URL after a successful upload. */
  onUploaded: (upload: { id: string; url: string }) => void;
}

/**
 * Photo uploader with client-side validation (type + 10MB limit),
 * a preview, and upload to /api/upload where the same rules are re-checked.
 */
export function PhotoUploader({ onUploaded }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File) {
    setError("");
    setDone(false);

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Only JPG, PNG or WEBP images are accepted.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("Image must be 10MB or smaller.");
      return;
    }

    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { id?: string; url?: string; error?: string };
      if (!res.ok || !data.id || !data.url) {
        throw new Error(data.error ?? "Upload failed. Please try again.");
      }
      setDone(true);
      onUploaded({ id: data.id, url: data.url });
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        className="sr-only"
        aria-label="Choose a photograph to upload"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />

      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-bronze/40 bg-beige/30 p-6 text-center sm:flex-row sm:text-left">
        <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-charcoal/10 bg-white">
          {preview ? (
            <Image src={preview} alt="Preview of your uploaded photograph" fill className="object-cover" unoptimized />
          ) : (
            <div className="flex h-full items-center justify-center text-2xl text-gold" aria-hidden="true">✦</div>
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-charcoal">
            {done ? "Photograph uploaded — thank you." : "Upload one clear, front-facing photograph"}
          </p>
          <p className="mt-1 text-xs text-muted">
            Good natural light, no heavy filters. JPG, PNG or WEBP, up to 10MB.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-3 !px-5 !py-2"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? "Uploading…" : done ? "Replace photo" : "Choose photo"}
          </Button>
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    </div>
  );
}
