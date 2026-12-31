"use client";

import { ArrowLeft, Check, Circle, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";
import PhotoUploader, { type PhotoItem } from "./PhotoUploader";
import SurprisePreview from "./SurprisePreview";
import SurpriseShareCard from "./SurpriseShareCard";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type CreatedSurprise = {
  id: string;
  recipientName: string;
  shareUrl: string;
};

const inputClass =
  "min-h-12 w-full rounded-2xl border border-gold/35 bg-deep/70 px-4 text-base text-white placeholder:text-muted/75 transition-colors duration-200 focus-visible:border-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none";

type UploadSignature = {
  apiKey: string;
  signature: string;
  uploadUrl: string;
  uploadParams: Record<string, string | number>;
};

type UploadedPhoto = { publicId: string; secureUrl: string };

function uploadPhoto(
  file: File,
  signature: UploadSignature,
  onProgress: (fraction: number) => void,
): Promise<UploadedPhoto> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    for (const [key, value] of Object.entries(signature.uploadParams)) {
      form.append(key, String(value));
    }
    form.append("api_key", signature.apiKey);
    form.append("signature", signature.signature);
    form.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", signature.uploadUrl);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        reject(new Error("A photo could not be uploaded. Please try again."));
        return;
      }
      const publicId = data.public_id;
      const secureUrl = data.secure_url;
      if (
        xhr.status >= 200 &&
        xhr.status < 300 &&
        typeof publicId === "string" &&
        typeof secureUrl === "string"
      ) {
        resolve({ publicId, secureUrl });
      } else {
        reject(new Error("A photo could not be uploaded. Please try again."));
      }
    };
    xhr.onerror = () =>
      reject(new Error("Network error during upload. Please try again."));
    xhr.send(form);
  });
}

export default function SurpriseCreator() {
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [message, setMessage] = useState("");
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [recipientTouched, setRecipientTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [createdSurprise, setCreatedSurprise] = useState<CreatedSurprise | null>(null);
  const submittingRef = useRef(false);

  const recipientTrimmed = recipient.trim();
  const recipientMissing = recipientTrimmed.length === 0;
  const readyPhotos = photos.filter((p) => p.status === "ready").length;
  const photosComplete = photos.length === 5 && readyPhotos === 5;
  const canGenerate = !recipientMissing && photosComplete;
  const recipientError =
    recipientTouched && recipientMissing
      ? "Please enter your friend's name."
      : "";

  const clearFeedback = useCallback(() => {
    setErrorMessage("");
  }, []);

  const handlePhotosChange = useCallback(
    (next: PhotoItem[]) => {
      setPhotos(next);
      clearFeedback();
    },
    [clearFeedback],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRecipientTouched(true);
    if (submittingRef.current || createdSurprise || !canGenerate) return;

    submittingRef.current = true;
    setSubmitting(true);
    setProgress(0);
    clearFeedback();

    const uploaded: UploadedPhoto[] = [];

    try {
      const signatureResponse = await fetch("/api/cloudinary/signature", {
        cache: "no-store",
      });
      const signatureData = await signatureResponse.json();
      if (!signatureResponse.ok) {
        throw new Error(
          signatureData.error || "Image upload is not configured yet.",
        );
      }
      const signature = signatureData as UploadSignature;

      for (let i = 0; i < photos.length; i++) {
        const item = await uploadPhoto(photos[i].file, signature, (fraction) => {
          setProgress(Math.round(((i + fraction) / (photos.length + 1)) * 100));
        });
        uploaded.push(item);
        setProgress(Math.round(((i + 1) / (photos.length + 1)) * 100));
      }

      const saveResponse = await fetch("/api/surprises", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: recipientTrimmed,
          senderName: sender.trim() || null,
          message: message.trim() || null,
          photos: uploaded,
        }),
      });
      const saveData = await saveResponse.json();
      if (!saveResponse.ok) {
        throw new Error(saveData.error || "Could not save your surprise.");
      }

      const id = typeof saveData.id === "string" ? saveData.id.trim() : "";
      if (!UUID_RE.test(id)) {
        throw new Error(
          "Your surprise was saved, but a valid sharing link could not be created. Please try again.",
        );
      }
      setCreatedSurprise({
        id,
        recipientName: recipientTrimmed,
        shareUrl: `${window.location.origin}/s/${id}`,
      });
      setProgress(100);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="reveal">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-xs tracking-[0.12em] text-muted/85 transition-colors duration-200 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>Back to the celebration</span>
        </Link>
      </div>

      <header className="reveal mt-10 max-w-2xl" style={{ animationDelay: "100ms" }}>
        <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
          FOR SOMEONE SPECIAL
        </p>
        <h1 className="mt-5 font-serif text-[clamp(2.6rem,6vw,4.75rem)] font-normal leading-[1.06] text-white">
          Create a Surprise
        </h1>
        <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-muted sm:text-lg">
          Choose five photos, add a note, and preview the New Year 2027 surprise
          you&apos;ll share with a friend.
        </p>
      </header>

      {createdSurprise ? (
        <div className="mt-10">
          <SurpriseShareCard
            recipientName={createdSurprise.recipientName}
            shareUrl={createdSurprise.shareUrl}
          />
        </div>
      ) : null}

      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
        <form onSubmit={handleSubmit} noValidate className="space-y-9">
          <div className="space-y-6">
            <div>
              <label
                htmlFor="recipient-name"
                className="block text-xs font-medium tracking-[0.12em] text-gold-light/90"
              >
                Friend&apos;s name <span aria-hidden="true">*</span>
              </label>
              <input
                id="recipient-name"
                name="recipient"
                type="text"
                required
                autoComplete="off"
                maxLength={40}
                value={recipient}
                onBlur={() => setRecipientTouched(true)}
                onChange={(event) => {
                  setRecipient(event.target.value);
                  clearFeedback();
                }}
                placeholder="e.g. Manjesh"
                aria-invalid={recipientError ? true : undefined}
                aria-describedby={recipientError ? "recipient-error" : undefined}
                className={cn(
                  inputClass,
                  "mt-3",
                  recipientError && "border-gold-light",
                )}
              />
              {recipientError ? (
                <p
                  id="recipient-error"
                  role="alert"
                  className="mt-2 text-sm text-gold-light"
                >
                  {recipientError}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="sender-name"
                className="block text-xs font-medium tracking-[0.12em] text-muted"
              >
                Your name <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <input
                id="sender-name"
                name="sender"
                type="text"
                autoComplete="name"
                maxLength={40}
                value={sender}
                onChange={(event) => {
                  setSender(event.target.value);
                  clearFeedback();
                }}
                placeholder="e.g. Vivek"
                className={cn(inputClass, "mt-3")}
              />
            </div>

            <div>
              <label
                htmlFor="personal-message"
                className="block text-xs font-medium tracking-[0.12em] text-muted"
              >
                Personal message{" "}
                <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <textarea
                id="personal-message"
                name="message"
                rows={4}
                maxLength={300}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  clearFeedback();
                }}
                placeholder="A few words to make this New Year theirs…"
                className={cn(inputClass, "mt-3 resize-y py-3.5")}
              />
              <p className="mt-2 text-right text-xs tabular-nums text-muted/80">
                {message.length}/300
              </p>
            </div>
          </div>

          <div className="h-px w-full bg-gold/20" aria-hidden="true" />

          <PhotoUploader onChange={handlePhotosChange} />

          <div className="space-y-4 pt-2">
            <button
              type="submit"
              disabled={!canGenerate || submitting || createdSurprise !== null}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-8 py-3.5 text-sm font-semibold tracking-[0.03em] text-midnight shadow-[0_8px_32px_rgb(212_175_55_/_18%)] transition-[transform,background-color,box-shadow,opacity] duration-300 hover:-translate-y-0.5 hover:bg-gold-light hover:shadow-[0_12px_40px_rgb(212_175_55_/_28%)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight disabled:cursor-not-allowed disabled:translate-y-0 disabled:bg-gold/30 disabled:text-midnight/70 disabled:shadow-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:w-auto"
            >
              <Sparkles aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
              <span>
                {submitting
                  ? "Creating your surprise…"
                  : createdSurprise
                    ? "Surprise Created"
                    : "Generate Surprise"}
              </span>
            </button>

            {submitting ? (
              <div className="space-y-2" role="status" aria-live="polite">
                <div className="h-1 overflow-hidden rounded-full bg-gold/20">
                  <div
                    className="h-full rounded-full bg-gold transition-[width] duration-200 motion-reduce:transition-none"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs tabular-nums text-gold-light">
                  {progress < 95
                    ? `Uploading photos… ${progress}%`
                    : "Saving your surprise…"}
                </p>
              </div>
            ) : null}

            <ul className="space-y-1.5 text-sm text-muted/85">
              <li className="flex items-center gap-2">
                {recipientMissing ? (
                  <Circle aria-hidden="true" className="h-4 w-4 text-muted/60" strokeWidth={2} />
                ) : (
                  <Check aria-hidden="true" className="h-4 w-4 text-gold-light" strokeWidth={2} />
                )}
                <span className="sr-only">
                  {recipientMissing ? "Pending" : "Complete"}:
                </span>
                Friend&apos;s name
              </li>
              <li className="flex items-center gap-2">
                {photosComplete ? (
                  <Check aria-hidden="true" className="h-4 w-4 text-gold-light" strokeWidth={2} />
                ) : (
                  <Circle aria-hidden="true" className="h-4 w-4 text-muted/60" strokeWidth={2} />
                )}
                <span className="sr-only">
                  {photosComplete ? "Complete" : "Pending"}:
                </span>
                Five valid photos ({photos.length}/5 selected)
              </li>
            </ul>

            {errorMessage ? (
              <p
                role="alert"
                className="rounded-2xl border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-[#ffd7d7]"
              >
                {errorMessage}
              </p>
            ) : null}
          </div>
        </form>

        <div className="lg:sticky lg:top-10">
          <SurprisePreview
            recipientName={recipientTrimmed}
            senderName={sender}
            message={message}
            photos={photos}
          />
        </div>
      </div>
    </div>
  );
}
