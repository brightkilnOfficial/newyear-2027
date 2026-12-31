"use client";

import { ChevronDown, Sparkles } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import BrightKilnCredit from "@/components/experience/BrightKilnCredit";
import Fireworks from "@/components/experience/Fireworks";
import { CardPack, type Pack } from "@/components/ui/card-pack";
import type { ViewerSurprise } from "@/lib/supabase/viewer";

type RevealStyle = CSSProperties & { "--reveal-delay": string };

const CARD_TONES = ["#f4f1ec", "#f7ecd8", "#eef2f7", "#fff0e6", "#fff2cf"];

function buildPacks(surprise: ViewerSurprise): Pack[] {
  return [
    {
      name: "Yours",
      color: "linear-gradient(160deg, #1e2c52, #101a38 55%, #080e20)",
      cards: surprise.photos.map((src, index) => ({
        src,
        alt: `Photo ${index + 1} in ${surprise.recipientName}'s New Year surprise`,
        name: `Moment ${index + 1}`,
        no: `No. 00${index + 1}`,
        tone: CARD_TONES[index],
        rare: index === 4,
      })),
    },
  ];
}

export default function SurpriseViewer({
  surprise,
}: {
  surprise: ViewerSurprise;
}) {
  const packs = buildPacks(surprise);

  return (
    <div className="relative z-10">
      <section
        id="top"
        aria-labelledby="viewer-heading"
        className="relative flex min-h-dvh flex-col overflow-hidden"
      >
        <Fireworks active={1} />

        <div className="flex flex-1 flex-col items-center justify-center px-5 pt-16 pb-10 text-center sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(62vw,400px)] w-[min(94vw,740px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(212_175_55_/_14%)_0%,rgb(212_175_55_/_4%)_45%,transparent_72%)]"
          />

          <div
            className="reveal flex flex-col items-center"
            style={{ "--reveal-delay": "80ms" } as RevealStyle}
          >
            <span aria-hidden="true" className="mb-5 h-px w-10 bg-gold/60" />
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
              A NEW YEAR SURPRISE
            </p>
          </div>

          <h1
            id="viewer-heading"
            className="mt-6 max-w-full font-serif font-normal text-white"
          >
            <span
              className="reveal block text-[clamp(2.35rem,6.2vw,4.75rem)] leading-[1.08] tracking-[0.01em]"
              style={{ "--reveal-delay": "200ms" } as RevealStyle}
            >
              Happy New Year,
            </span>
            <span
              className="reveal mt-1 block break-words bg-linear-to-b from-gold-light to-gold bg-clip-text text-[clamp(2.8rem,9vw,6.25rem)] leading-[1.04] tracking-[-0.02em] text-transparent"
              style={{ "--reveal-delay": "320ms" } as RevealStyle}
            >
              {surprise.recipientName}!
            </span>
          </h1>

          <p
            className="reveal mt-5 font-serif text-[clamp(1.4rem,3.5vw,2.25rem)] tracking-[0.2em] text-gold-light/90"
            style={{ "--reveal-delay": "420ms" } as RevealStyle}
          >
            2027
          </p>

          {surprise.senderName ? (
            <p
              className="reveal mt-7 text-sm tracking-[0.06em] text-muted sm:text-base"
              style={{ "--reveal-delay": "500ms" } as RevealStyle}
            >
              From <span className="font-medium text-gold-light">{surprise.senderName}</span>
            </p>
          ) : null}

          {surprise.message ? (
            <p
              className="reveal mt-5 max-w-lg whitespace-pre-wrap text-balance text-base leading-relaxed text-muted sm:text-lg"
              style={{ "--reveal-delay": "580ms" } as RevealStyle}
            >
              {surprise.message}
            </p>
          ) : null}

          <a
            href="#surprise"
            className="reveal group mt-10 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs tracking-[0.14em] text-muted/85 transition-colors duration-300 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight sm:mt-12"
            style={{ "--reveal-delay": "680ms" } as RevealStyle}
          >
            <span>Scroll to discover the magic</span>
            <ChevronDown
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
              strokeWidth={1.6}
            />
          </a>
        </div>

        <div className="relative z-10 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 text-center sm:px-8">
          <BrightKilnCredit
            className="reveal"
            style={{ "--reveal-delay": "760ms" } as RevealStyle}
          />
        </div>
      </section>

      <section
        id="surprise"
        aria-labelledby="viewer-pack-heading"
        className="relative z-10 grid h-svh min-h-[40rem] grid-rows-[auto_1fr_auto] overflow-hidden outline-none"
      >
        <div className="flex items-start justify-between gap-6 px-[5vw] pt-[max(2rem,6vh)]">
          <div>
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
              FOR {surprise.recipientName.toUpperCase()}
            </p>
            <h2
              id="viewer-pack-heading"
              className="mt-4 max-w-[14ch] text-balance font-serif text-[clamp(2.1rem,5vw,3.75rem)] font-normal leading-[1.05] text-white"
            >
              Your five memories
            </h2>
          </div>
          <p className="hidden max-w-[16rem] text-right text-sm leading-relaxed text-muted sm:block">
            One rare foil card waits inside. Drag along the top to tear it, or
            just click.
          </p>
        </div>

        <div className="relative min-h-0">
          <CardPack
            packs={packs}
            className="[--again:#2a2418] [--card:min(11.5rem,40vw)] [--pack-y:44%] [--pack:min(15rem,52vw)]"
          />
        </div>

        <div className="relative z-30 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-xs tracking-[0.14em] text-muted/80 transition-colors duration-300 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
          >
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Back to the beginning</span>
          </a>
        </div>
      </section>

      <section
        id="chain"
        aria-labelledby="chain-heading"
        className="relative z-10 flex min-h-[78svh] flex-col items-center justify-center overflow-hidden border-t border-gold/25 px-5 py-20 text-center sm:px-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(60vw,380px)] w-[min(94vw,720px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(212_175_55_/_16%)_0%,rgb(212_175_55_/_4%)_50%,transparent_72%)]"
        />
        <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
          <span
            aria-hidden="true"
            className="reveal mb-6 h-px w-12 bg-gold/60"
            style={{ "--reveal-delay": "40ms" } as RevealStyle}
          />
          <p
            className="reveal text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs"
            style={{ "--reveal-delay": "80ms" } as RevealStyle}
          >
            PASS IT ON
          </p>
          <h2
            id="chain-heading"
            className="reveal mt-6 font-serif text-[clamp(2.4rem,6vw,4.5rem)] font-normal leading-[1.08] text-white"
            style={{ "--reveal-delay": "160ms" } as RevealStyle}
          >
            Now It&apos;s Your Turn!
          </h2>
          <p
            className="reveal mt-6 text-balance text-base font-medium text-white/90 sm:text-lg"
            style={{ "--reveal-delay": "240ms" } as RevealStyle}
          >
            Loved your surprise? Now make someone else&apos;s day special!
          </p>
          <p
            className="reveal mt-3 max-w-lg text-balance text-base leading-relaxed text-muted sm:text-lg"
            style={{ "--reveal-delay": "300ms" } as RevealStyle}
          >
            You&apos;ve received a special surprise. Make someone else&apos;s New
            Year unforgettable by creating one for them.
          </p>
          <div
            className="reveal mt-10"
            style={{ "--reveal-delay": "380ms" } as RevealStyle}
          >
            <Link
              href="/create"
              className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-gold px-8 py-3.5 text-sm font-semibold tracking-[0.03em] text-midnight shadow-[0_8px_32px_rgb(212_175_55_/_18%)] transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-gold-light hover:shadow-[0_12px_40px_rgb(212_175_55_/_28%)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <Sparkles
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                strokeWidth={1.8}
              />
              <span>Create a Surprise for Someone Else</span>
            </Link>
          </div>
          <p
            className="reveal mt-6 text-sm text-muted/85"
            style={{ "--reveal-delay": "460ms" } as RevealStyle}
          >
            No account needed. Just their name and five special photos.
          </p>
          <span
            aria-hidden="true"
            className="mt-10 block h-px w-10 bg-gold/40"
          />
          <BrightKilnCredit className="mt-6" />
        </div>
      </section>
    </div>
  );
}
