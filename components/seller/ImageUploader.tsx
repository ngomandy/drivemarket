"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/formatters";
import { useLocale } from "@/lib/i18n/context";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

export function ImageUploader({ images, onChange, maxImages = 20 }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const { t } = useLocale();
  const iu = t.imageUploader;

  const uploadFile = async (file: File): Promise<string | null> => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const ext = file.name.split(".").pop();
    const path = `vehicles/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("vehicle-images")
      .upload(path, file, { cacheControl: "3600", upsert: false });

    if (error) {
      toast.error(`Failed to upload ${file.name}`);
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("vehicle-images")
      .getPublicUrl(path);

    return publicUrl;
  };

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;

      const remaining = maxImages - images.length;
      if (remaining <= 0) {
        toast.error(iu.maxPhotosError);
        return;
      }

      const validFiles = Array.from(files)
        .slice(0, remaining)
        .filter((f) => f.type.startsWith("image/"));

      if (validFiles.length === 0) {
        toast.error(iu.imageFilesOnly);
        return;
      }

      setUploading(true);
      const urls: string[] = [];
      for (const file of validFiles) {
        const url = await uploadFile(file);
        if (url) urls.push(url);
      }
      onChange([...images, ...urls]);
      setUploading(false);
      if (urls.length > 0) toast.success(`${urls.length} photo${urls.length > 1 ? "s" : ""} uploaded`);
    },
    [images, maxImages, onChange, iu]
  );

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const moveImage = (from: number, to: number) => {
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <label
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 cursor-pointer transition-colors",
          dragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30"
        )}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading || images.length >= maxImages}
        />
        {uploading ? (
          <>
            <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-sm text-muted-foreground">{iu.uploading}</p>
          </>
        ) : (
          <>
            <Upload className="h-10 w-10 text-muted-foreground" />
            <div className="text-center">
              <p className="font-medium text-sm">{iu.dropTitle}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {iu.dropFormats} · {iu.max} {maxImages} {iu.photosLabel} · {images.length}/{maxImages} {iu.uploaded}
              </p>
            </div>
          </>
        )}
      </label>

      {/* Preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {images.map((url, i) => (
            <div key={url} className="relative group aspect-square rounded-lg overflow-hidden bg-muted border">
              <Image
                src={url}
                alt={`Upload ${i + 1}`}
                fill
                className="object-cover"
                sizes="150px"
              />
              {i === 0 && (
                <div className="absolute top-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white font-medium">
                  {iu.cover}
                </div>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove photo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => moveImage(i, i - 1)}
                  className="absolute bottom-1 left-1 h-6 px-1.5 rounded bg-black/70 text-white text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                  title={iu.makeCover}
                >
                  {iu.makeCover}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
