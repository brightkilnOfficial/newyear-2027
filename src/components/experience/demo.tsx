"use client";

import type { ReactNode } from "react";

import { CardPack, type Pack } from "@/components/ui/card-pack";

const IMAGE = "https://images.unsplash.com/";

type NewYearPhoto = {
  id: string;
  alt: string;
};

const photos = {
  sparkler: {
    id: "photo-1467810563316-b5476525c0f9",
    alt: "A hand holding a glowing sparkler against the night",
  },
  skyline: {
    id: "photo-1485871981521-5b1fd3805eee",
    alt: "City skyline glowing at golden hour",
  },
  champagne: {
    id: "photo-1516594915697-87eb3b1c14ea",
    alt: "Champagne bottles lined up in warm light",
  },
  gift: {
    id: "photo-1549465220-1a8b9238cd48",
    alt: "A pink gift box tied with a gold ribbon",
  },
  goldenLights: {
    id: "photo-1470229722913-7c0e2dbbafd3",
    alt: "Golden stage lights above raised hands",
  },
  balloons: {
    id: "photo-1530103862676-de8c9debad1d",
    alt: "Colourful party balloons",
  },
  cocktail: {
    id: "photo-1536935338788-846bb9981813",
    alt: "Festive red cocktail garnished with orange",
  },
  confettiCrowd: {
    id: "photo-1505236858219-8359eb29e329",
    alt: "Confetti falling over a cheering crowd",
  },
  stageLights: {
    id: "photo-1514525253161-7a46d19cd819",
    alt: "A crowd under colourful stage lights",
  },
  blueConfetti: {
    id: "photo-1492684223066-81342ee5ff30",
    alt: "A burst of blue confetti and lights",
  },
} satisfies Record<string, NewYearPhoto>;

const card = (
  photo: NewYearPhoto,
  name: string,
  no: string,
  tone: string,
  rare = false,
) => ({
  src: `${IMAGE}${photo.id}?auto=format&fit=crop&w=600&q=80`,
  alt: photo.alt,
  name,
  no,
  tone,
  rare,
});

// Kept outside the component so the packs are not rebuilt on every render.
const PACKS: Pack[] = [
  {
    name: "Eve",
    color: "linear-gradient(160deg, #1e2c52, #101a38 55%, #080e20)",
    cards: [
      card(photos.sparkler, "First Spark", "No. 001", "#f4efe4"),
      card(photos.skyline, "Golden Hour", "No. 002", "#f7ecd8"),
      card(photos.champagne, "The Toast", "No. 003", "#f3f0e6"),
      card(photos.gift, "A Little Gift", "No. 004", "#ffe9f1"),
      card(photos.goldenLights, "Golden Night", "No. 2027", "#fff2cf", true),
    ],
  },
  {
    name: "Gala",
    color: "linear-gradient(160deg, #a97824, #8c6118 55%, #634310)",
    cards: [
      card(photos.balloons, "Balloons", "No. 011", "#fff0e6"),
      card(photos.cocktail, "Cocktail Hour", "No. 012", "#ffe9e9"),
      card(photos.confettiCrowd, "Confetti Fall", "No. 013", "#e9f0ff"),
      card(photos.stageLights, "After Dark", "No. 014", "#e8f5ff"),
      card(photos.blueConfetti, "Blue Spark", "No. 2027", "#e8eeff", true),
    ],
  },
];

/** A gentle entrance: rises and fades in, a beat after `delay` seconds. */
function Rise({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        animation: `rh-rise 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s both`,
      }}
    >
      <style>{`@keyframes rh-rise { from { opacity: 0; transform: translateY(28px); } } @media (prefers-reduced-motion: reduce) { @keyframes rh-rise { from { opacity: 0; } } }`}</style>
      {children}
    </div>
  );
}

/** The New Year 2027 foil card pack experience. */
export default function Demo() {
  return (
    <section
      id="surprise"
      aria-labelledby="surprise-heading"
      tabIndex={-1}
      className="relative z-10 grid h-svh min-h-[40rem] grid-rows-[auto_1fr_auto] overflow-hidden outline-none"
    >
      <div className="flex items-start justify-between gap-6 px-[5vw] pt-[max(2rem,6vh)]">
        <Rise>
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
            A LITTLE SURPRISE
          </p>
          <h2
            id="surprise-heading"
            className="mt-4 max-w-[14ch] text-balance font-serif text-[clamp(2.1rem,5vw,3.75rem)] font-normal leading-[1.05] text-white"
          >
            Your New Year pack
          </h2>
        </Rise>
        <Rise delay={0.1}>
          <p className="hidden max-w-[16rem] text-right text-sm leading-relaxed text-muted sm:block">
            One rare foil card in every pack. Drag along the top to tear it, or
            just click.
          </p>
        </Rise>
      </div>

      <div className="relative min-h-0">
        <CardPack
          packs={PACKS}
          className="[--again:#2a2418] [--card:min(11.5rem,40vw)] [--pack-y:44%] [--pack:min(15rem,52vw)]"
        />
      </div>

      <div className="relative z-30 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
        <a
          href="#greeting"
          className="inline-flex min-h-11 items-center rounded-full bg-gold/15 px-6 text-xs font-medium tracking-[0.12em] text-gold-light transition-colors duration-300 hover:bg-gold/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
        >
          Continue to your greeting
        </a>
        <a
          href="#top"
          className="inline-flex min-h-11 items-center rounded-full px-5 text-xs tracking-[0.14em] text-muted/80 transition-colors duration-300 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
        >
          Back to the beginning
        </a>
      </div>
    </section>
  );
}
