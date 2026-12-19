"use client";

import { ImagePlus, LoaderCircle } from "lucide-react";
import { useId, useState, type DragEvent, type ChangeEvent } from "react";
import { toast } from "sonner";
import { authenticatedFetch } from "@/lib/auth-token";

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function getResponseMessage(payload: unknown): string | null {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }
  return null;
}

export function ImageUpload({
  endpoint,
  onUploaded,
}: {
  endpoint: string;
  onUploaded: (imageUrl: string) => void;
}) {
  const inputId = useId();
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  async function uploadFile(file: File) {
    if (isUploading) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      const message = "Choose a JPEG, PNG, WebP, or GIF image.";
      setError(message);
      toast.error(message);
      return;
    }
    if (file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
      const message = "Choose an image that is 5 MB or smaller.";
      setError(message);
      toast.error(message);
      return;
    }

    setIsUploading(true);
    setError("");
    try {
      const response = await authenticatedFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
        cache: "no-store",
      });
      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        throw new Error(
          getResponseMessage(payload) ?? "The photo could not be uploaded. Please try again.",
        );
      }
      if (
        typeof payload !== "object" ||
        payload === null ||
        !("imageUrl" in payload) ||
        typeof payload.imageUrl !== "string"
      ) {
        throw new Error("The image service returned an invalid photo URL.");
      }

      onUploaded(payload.imageUrl);
      toast.success("Photo uploaded.");
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : "The photo could not be uploaded.";
      setError(message);
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) void uploadFile(file);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) void uploadFile(file);
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition ${
          isDragging
            ? "border-emerald-500 bg-emerald-50"
            : "border-stone-300 bg-stone-50 hover:border-emerald-400 hover:bg-emerald-50"
        }`}
      >
        {isUploading ? (
          <LoaderCircle aria-hidden="true" size={22} className="animate-spin text-emerald-700" />
        ) : (
          <ImagePlus aria-hidden="true" size={22} className="text-emerald-700" />
        )}
        <span className="mt-2 text-sm font-semibold text-stone-800">
          {isUploading ? "Uploading photo…" : "Drop a photo here or browse"}
        </span>
        <span className="mt-1 text-xs text-stone-500">JPEG, PNG, WebP, or GIF · up to 5 MB</span>
        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          className="sr-only"
          disabled={isUploading}
          onChange={handleFileChange}
        />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
