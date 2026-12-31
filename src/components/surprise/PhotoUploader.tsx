"use client";

import { ImagePlus, Pencil, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

export type PhotoItem = {
  id: string;
  file: File;
  name: string;
  url: string;
  progress: number;
  status: "uploading" | "ready";
};

type PhotoUploaderProps = {
  onChange: (photos: PhotoItem[]) => void;
  maxPhotos?: number;
};

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ACCEPTED_EXT = /\.(jpe?g|png|webp)$/i;
const ACCEPT_ATTR = "image/jpeg,image/png,image/webp";

function validateFile(file: File): string | null {
  const validType =
    ACCEPTED_MIME.has(file.type) ||
    (file.type === "" && ACCEPTED_EXT.test(file.name));
  if (!validType) {
    return `${file.name}: only JPEG, PNG, and WebP images are accepted.`;
  }
  if (file.size > MAX_BYTES) {
    return `${file.name} is larger than 5 MB.`;
  }
  return null;
}

export default function PhotoUploader({
  onChange,
  maxPhotos = 5,
}: PhotoUploaderProps) {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const urls = useRef<Set<string>>(new Set());
  const timers = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
  const idRef = useRef(0);
  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const replaceIndexRef = useRef<number | null>(null);

  useEffect(() => {
    onChange(photos);
  }, [photos, onChange]);

  // Clean up simulated progress timers and object URLs on unmount.
  useEffect(
    () => () => {
      timers.current.forEach(clearInterval);
      timers.current.clear();
      urls.current.forEach((url) => URL.revokeObjectURL(url));
      urls.current.clear();
    },
    [],
  );

  // Release timers and object URLs for photos that are ready, replaced, or removed.
  useEffect(() => {
    const uploading = new Set(
      photos.filter((p) => p.status === "uploading").map((p) => p.id),
    );
    for (const [id, timer] of timers.current) {
      if (!uploading.has(id)) {
        clearInterval(timer);
        timers.current.delete(id);
      }
    }
    const activeUrls = new Set(photos.map((p) => p.url));
    for (const url of urls.current) {
      if (!activeUrls.has(url)) {
        URL.revokeObjectURL(url);
        urls.current.delete(url);
      }
    }
  }, [photos]);

  const simulateProgress = (id: string) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhotos((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, progress: 100, status: "ready" } : p,
        ),
      );
      return;
    }
    const timer = setInterval(() => {
      setPhotos((prev) =>
        prev.map((p) => {
          if (p.id !== id || p.status === "ready") return p;
          const step = 16 + Math.round(Math.random() * 14);
          const progress = Math.min(100, p.progress + step);
          return {
            ...p,
            progress,
            status: progress >= 100 ? ("ready" as const) : ("uploading" as const),
          };
        }),
      );
    }, 90);
    timers.current.set(id, timer);
  };

  const createItem = (file: File): PhotoItem => {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return {
      id: `photo-${++idRef.current}`,
      file,
      name: file.name,
      url,
      progress: 0,
      status: "uploading",
    };
  };

  const handleAdd = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    const remaining = maxPhotos - photos.length;
    if (remaining <= 0) {
      setErrors([`You already have ${maxPhotos} photos. Replace or remove one first.`]);
      return;
    }

    const nextErrors: string[] = [];
    const accepted: PhotoItem[] = [];
    for (const file of files.slice(0, remaining)) {
      const error = validateFile(file);
      if (error) nextErrors.push(error);
      else accepted.push(createItem(file));
    }
    if (files.length > remaining) {
      nextErrors.push(
        `Only ${remaining} photo${remaining === 1 ? "" : "s"} could be added (maximum ${maxPhotos}).`,
      );
    }
    setErrors(nextErrors);
    if (!accepted.length) return;

    setPhotos((prev) => [...prev, ...accepted]);
    accepted.forEach((item) => simulateProgress(item.id));
  };

  const handleReplace = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    const index = replaceIndexRef.current;
    replaceIndexRef.current = null;
    if (!file || index === null) return;

    const error = validateFile(file);
    if (error) {
      setErrors([error]);
      return;
    }
    const item = createItem(file);
    setErrors([]);
    setPhotos((prev) => prev.map((p, i) => (i === index ? item : p)));
    simulateProgress(item.id);
  };

  const handleRemove = (index: number) => {
    if (!photos[index]) return;
    setErrors([]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const openReplace = (index: number) => {
    replaceIndexRef.current = index;
    replaceInputRef.current?.click();
  };

  const readyCount = photos.filter((p) => p.status === "ready").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-medium text-white">Five photos</h3>
          <p className="mt-1 text-sm text-muted/85">
            JPEG, PNG, or WebP · up to 5 MB each
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="rounded-full border border-gold/35 bg-gold/10 px-3.5 py-1.5 text-xs font-medium tabular-nums text-gold-light"
            aria-live="polite"
          >
            {photos.length}/{maxPhotos} selected
          </span>
          <button
            type="button"
            onClick={() => addInputRef.current?.click()}
            disabled={photos.length >= maxPhotos}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/40 px-4 text-xs font-medium tracking-[0.06em] text-gold-light transition-colors duration-200 hover:border-gold/75 hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
          >
            <ImagePlus aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
            <span>{photos.length === 0 ? "Add photos" : "Add more"}</span>
          </button>
        </div>
      </div>

      <input
        ref={addInputRef}
        type="file"
        accept={ACCEPT_ATTR}
        multiple
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleAdd}
        className="sr-only"
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept={ACCEPT_ATTR}
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleReplace}
        className="sr-only"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: maxPhotos }, (_, index) => {
          const photo = photos[index];
          if (!photo) {
            return (
              <button
                key={`empty-${index}`}
                type="button"
                onClick={() => addInputRef.current?.click()}
                aria-label={`Add photo ${index + 1} of ${maxPhotos}`}
                className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-gold/35 bg-deep/40 text-muted/80 transition-colors duration-200 hover:border-gold/70 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none"
              >
                <ImagePlus aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
                <span className="text-xs tabular-nums">{index + 1}</span>
              </button>
            );
          }
          return (
            <div
              key={photo.id}
              aria-busy={photo.status === "uploading"}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold/30 bg-deep"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
              <img
                src={photo.url}
                alt={`Selected photo ${index + 1}: ${photo.name}`}
                className="size-full object-cover"
              />
              {photo.status === "uploading" ? (
                <div className="absolute inset-x-0 bottom-0 bg-midnight/80 px-2.5 py-2">
                  <div className="h-1 overflow-hidden rounded-full bg-gold/20">
                    <div
                      className="h-full rounded-full bg-gold transition-[width] duration-100 motion-reduce:transition-none"
                      style={{ width: `${photo.progress}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] tabular-nums text-gold-light">
                    Adding {photo.progress}%
                  </p>
                </div>
              ) : (
                <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => openReplace(index)}
                    aria-label={`Replace photo ${index + 1}: ${photo.name}`}
                    title="Replace photo"
                    className="inline-flex size-10 items-center justify-center rounded-xl bg-midnight/85 text-gold-light backdrop-blur-sm transition-colors duration-200 hover:bg-gold hover:text-midnight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none"
                  >
                    <Pencil aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(index)}
                    aria-label={`Remove photo ${index + 1}: ${photo.name}`}
                    title="Remove photo"
                    className="inline-flex size-10 items-center justify-center rounded-xl bg-midnight/85 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-destructive hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none"
                  >
                    <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {errors.length > 0 ? (
        <ul role="alert" className="space-y-1.5 text-sm text-gold-light">
          {errors.map((message, index) => (
            <li key={`${message}-${index}`}>{message}</li>
          ))}
        </ul>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {readyCount} of {maxPhotos} photos ready.
      </p>
    </div>
  );
}
