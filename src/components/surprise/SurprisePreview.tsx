import { Sparkles } from "lucide-react";
import type { PhotoItem } from "./PhotoUploader";

type SurprisePreviewProps = {
  recipientName: string;
  senderName: string;
  message: string;
  photos: PhotoItem[];
};

export default function SurprisePreview({
  recipientName,
  senderName,
  message,
  photos,
}: SurprisePreviewProps) {
  const recipient = recipientName.trim();
  const sender = senderName.trim();
  const note = message.trim();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-medium text-white">Live preview</h3>
        <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.12em] text-gold-light/90">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.8} />
          PREVIEW
        </span>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-deep/70 px-5 py-10 text-center shadow-[0_24px_60px_-30px_rgb(0_0_0_/_70%)] sm:px-8 sm:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-0 size-[min(90%,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(212_175_55_/_16%)_0%,rgb(212_175_55_/_4%)_50%,transparent_72%)]"
        />
        <div className="relative z-10">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light">
            A NEW YEAR SURPRISE
          </p>
          <h4 className="mt-5 text-balance font-serif text-[clamp(1.85rem,4.5vw,2.75rem)] font-normal leading-[1.12] text-white">
            Happy New Year,{" "}
            <span className="break-words bg-linear-to-b from-gold-light to-gold bg-clip-text text-transparent">
              {recipient || "Someone special"}
            </span>
            !
          </h4>
          <p className="mt-3 font-serif text-lg tracking-[0.2em] text-gold-light/90">
            2027
          </p>
          <span aria-hidden="true" className="mx-auto mt-5 block h-px w-10 bg-gold/45" />

          {sender ? (
            <p className="mt-5 text-sm tracking-[0.04em] text-muted">
              From <span className="font-medium text-gold-light">{sender}</span>
            </p>
          ) : null}

          {note ? (
            <p className="mx-auto mt-5 max-w-sm whitespace-pre-wrap text-balance text-sm leading-relaxed text-muted sm:text-base">
              {note}
            </p>
          ) : null}

          <div className="mt-8 grid grid-cols-5 gap-1.5 sm:gap-2.5">
            {Array.from({ length: 5 }, (_, index) => {
              const photo = photos[index];
              return (
                <div
                  key={index}
                  className="aspect-[4/5] overflow-hidden rounded-xl border border-gold/25 bg-midnight/70"
                >
                  {photo ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */
                    <img
                      src={photo.url}
                      alt={`Preview photo ${index + 1}`}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-xs tabular-nums text-muted/75">
                      {index + 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted/80">
            {photos.length}/5 photos selected
          </p>
        </div>
      </div>
    </div>
  );
}
