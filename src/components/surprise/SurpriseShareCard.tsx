"use client";

import { Check, Copy, Share2, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type SurpriseShareCardProps = {
  recipientName: string;
  shareUrl: string;
};

export default function SurpriseShareCard({
  recipientName,
  shareUrl,
}: SurpriseShareCardProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [shareError, setShareError] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydration-safe capability check for the Web Share API.
  const canShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    [],
  );

  const handleCopy = async () => {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
      setCopyError("Couldn't copy automatically. Select the link above to copy it.");
    }
  };

  const handleShare = async () => {
    setShareError("");
    try {
      await navigator.share({
        title: `Happy New Year 2027, ${recipientName}!`,
        text: `A little New Year 2027 surprise is waiting for you, ${recipientName}.`,
        url: shareUrl,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareError("Sharing isn't available right now. You can still copy the link.");
    }
  };

  return (
    <section
      aria-labelledby="share-heading"
      className="greeting-reveal relative overflow-hidden rounded-3xl border border-gold/40 bg-deep/80 px-5 py-9 text-center shadow-[0_24px_60px_-30px_rgb(0_0_0_/_70%)] sm:px-9 sm:py-11"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-0 size-[min(110%,32rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(212_175_55_/_16%)_0%,rgb(212_175_55_/_4%)_50%,transparent_72%)]"
      />
      <div className="relative z-10 flex flex-col items-center">
        <span
          aria-hidden="true"
          className="inline-flex size-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-light"
        >
          <Sparkles className="h-5 w-5" strokeWidth={1.7} />
        </span>
        <p className="mt-6 text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
          READY TO SHARE
        </p>
        <h2
          id="share-heading"
          className="mt-4 font-serif text-[clamp(2.1rem,5.5vw,3.5rem)] font-normal leading-[1.08] text-white"
        >
          Your Surprise Is Ready!
        </h2>
        <p className="mt-4 max-w-md text-balance text-base leading-relaxed text-muted sm:text-lg">
          Your personalized surprise is ready to share.
        </p>
        <p className="mt-3 text-sm text-muted/90">
          Made for{" "}
          <span className="font-medium text-gold-light">{recipientName}</span>
        </p>

        <div className="mt-8 w-full max-w-xl space-y-3 text-left">
          <label
            htmlFor="surprise-share-url"
            className="block text-xs font-medium tracking-[0.12em] text-gold-light/90"
          >
            Unique sharing link
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <p
              id="surprise-share-url"
              tabIndex={0}
              aria-label="Unique sharing link"
              className="flex min-h-12 w-full flex-1 select-all items-center break-all rounded-2xl border border-gold/35 bg-midnight/80 px-4 py-3 text-sm text-white focus-visible:border-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-deep"
            >
              {shareUrl}
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy sharing link"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gold px-6 text-sm font-semibold text-midnight shadow-[0_8px_28px_rgb(212_175_55_/_18%)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-gold-light active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-deep motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                {copied ? (
                  <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                ) : (
                  <Copy aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                )}
                <span>{copied ? "Link copied!" : "Copy Link"}</span>
              </button>
              {canShare ? (
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share surprise link"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-gold/45 px-6 text-sm font-medium text-gold-light transition-colors duration-300 hover:border-gold/80 hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-deep motion-reduce:transition-none"
                >
                  <Share2 aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                  <span>Share</span>
                </button>
              ) : null}
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted/90">
            Send this link to {recipientName} to share their New Year surprise.
          </p>
          <p className="sr-only" role="status" aria-live="polite">
            {copied ? "Link copied!" : ""}
          </p>
          {copyError ? (
            <p role="alert" className="text-sm text-gold-light">
              {copyError}
            </p>
          ) : null}
          {shareError ? (
            <p role="alert" className="text-sm text-gold-light">
              {shareError}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
