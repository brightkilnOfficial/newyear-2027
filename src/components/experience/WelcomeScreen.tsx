"use client";

import { ChevronDown, Sparkles } from "lucide-react";
import type { CSSProperties } from "react";
import Demo from "./demo";
import PersonalizedGreeting from "./PersonalizedGreeting";
import StarField from "./StarField";

const SURPRISE_SECTION_ID = "surprise";

type RevealStyle = CSSProperties & { "--reveal-delay": string };

export default function WelcomeScreen() {
  const handleOpenSurprise = () => {
    const target = document.getElementById(SURPRISE_SECTION_ID);
    if (!target) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    target.focus({ preventScroll: true });
  };

  return (
    <div className="relative isolate">
      <StarField />

      <section
        id="top"
        aria-labelledby="hero-heading"
        className="relative z-10 flex min-h-dvh flex-col overflow-hidden"
      >
        <div className="flex flex-1 flex-col items-center justify-center px-5 pt-16 pb-10 text-center sm:px-8">
          <div
            className="reveal flex flex-col items-center"
            style={{ "--reveal-delay": "80ms" } as RevealStyle}
          >
            <span aria-hidden="true" className="mb-5 h-px w-10 bg-gold/60" />
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
              A NEW BEGINNING
            </p>
          </div>

          <h1
            id="hero-heading"
            className="mt-6 font-serif font-normal text-white"
          >
            <span
              className="reveal block text-[clamp(2.35rem,6.2vw,4.75rem)] leading-[1.08] tracking-[0.01em]"
              style={{ "--reveal-delay": "200ms" } as RevealStyle}
            >
              Happy New Year
            </span>
            <span
              className="reveal relative mt-1 block text-[clamp(6.25rem,24vw,16rem)] leading-[0.88] tracking-[-0.03em]"
              style={{ "--reveal-delay": "320ms" } as RevealStyle}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(58vw,380px)] w-[min(90vw,720px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(212_175_55_/_16%)_0%,rgb(212_175_55_/_5%)_45%,transparent_72%)]"
              />
              <span className="bg-linear-to-b from-gold-light to-gold bg-clip-text text-transparent">
                2027
              </span>
            </span>
          </h1>

          <span
            aria-hidden="true"
            className="reveal mt-7 block h-px w-12 bg-gold/40"
            style={{ "--reveal-delay": "440ms" } as RevealStyle}
          />

          <p
            className="reveal mt-7 max-w-[26rem] text-balance text-base leading-relaxed text-muted sm:text-lg"
            style={{ "--reveal-delay": "520ms" } as RevealStyle}
          >
            A little surprise is waiting for someone special.
          </p>

          <div
            className="reveal mt-9 sm:mt-10"
            style={{ "--reveal-delay": "620ms" } as RevealStyle}
          >
            <button
              type="button"
              onClick={handleOpenSurprise}
              className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-gold px-8 py-3.5 text-sm font-semibold tracking-[0.03em] text-midnight shadow-[0_8px_32px_rgb(212_175_55_/_18%)] transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-gold-light hover:shadow-[0_12px_40px_rgb(212_175_55_/_28%)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <Sparkles
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                strokeWidth={1.8}
              />
              <span>Open Your Surprise</span>
            </button>
          </div>

          <a
            href={`#${SURPRISE_SECTION_ID}`}
            className="reveal group mt-10 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs tracking-[0.14em] text-muted/85 transition-colors duration-300 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight sm:mt-12"
            style={{ "--reveal-delay": "740ms" } as RevealStyle}
          >
            <span>Scroll to discover the magic</span>
            <ChevronDown
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
              strokeWidth={1.6}
            />
          </a>
        </div>

        <footer className="relative z-10 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 text-center sm:px-8">
          <p
            className="reveal text-xs tracking-[0.04em] text-muted/80"
            style={{ "--reveal-delay": "840ms" } as RevealStyle}
          >
            A little creation by{" "}
            <a
              href="https://brightkiln.in"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-medium text-muted underline decoration-gold/40 underline-offset-4 transition-colors duration-200 hover:text-gold-light hover:decoration-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
            >
              BrightKiln
            </a>
          </p>
        </footer>
      </section>

      <Demo />
      <PersonalizedGreeting />
    </div>
  );
}
