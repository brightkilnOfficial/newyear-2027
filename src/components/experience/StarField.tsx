import type { CSSProperties } from "react";

type ParticleStyle = CSSProperties & Record<`--${string}`, string | number>;

interface StarFieldProps {
  starCount?: number;
  goldCount?: number;
  className?: string;
}

interface Star {
  id: number;
  left: number;
  top: number;
  size: number;
  peak: number;
  duration: number;
  delay: number;
  color: string;
}

interface Mote {
  id: number;
  left: number;
  top: number;
  size: number;
  peak: number;
  duration: number;
  delay: number;
}

/**
 * Integer-based hash keeps particle placement deterministic across server and
 * client renders, avoiding hydration mismatches and prerender-random errors.
 */
function hash(seed: number): number {
  let x = (seed ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function createStars(count: number): Star[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = index * 8 + 1;
    const tone = hash(seed + 6);

    return {
      id: index,
      left: 2 + hash(seed) * 96,
      top: 2 + hash(seed + 1) * 96,
      size: 1 + hash(seed + 2) * 1.4,
      peak: 0.28 + hash(seed + 3) * 0.44,
      duration: 4 + hash(seed + 4) * 6,
      delay: hash(seed + 5) * 7,
      color:
        tone > 0.86 ? "#F2D68B" : tone > 0.5 ? "#FFFFFF" : "#BFC7DB",
    };
  });
}

function createMotes(count: number): Mote[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = 1000 + index * 6;

    return {
      id: index,
      left: 6 + hash(seed) * 88,
      top: 8 + hash(seed + 1) * 84,
      size: 2.5 + hash(seed + 2) * 2,
      peak: 0.32 + hash(seed + 3) * 0.28,
      duration: 18 + hash(seed + 4) * 12,
      delay: hash(seed + 5) * 10,
    };
  });
}

export default function StarField({
  starCount = 54,
  goldCount = 6,
  className = "",
}: StarFieldProps) {
  const stars = createStars(starCount);
  const motes = createMotes(goldCount);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}
    >
      {stars.map((star) => (
        <span
          key={`star-${star.id}`}
          className="star absolute rounded-full"
          style={
            {
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              opacity: star.peak,
              "--star-peak": star.peak,
              "--twinkle-duration": `${star.duration}s`,
              "--twinkle-delay": `${star.delay}s`,
            } as ParticleStyle
          }
        />
      ))}

      {motes.map((mote) => (
        <span
          key={`mote-${mote.id}`}
          className="mote absolute rounded-full bg-gold-light"
          style={
            {
              left: `${mote.left}%`,
              top: `${mote.top}%`,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              opacity: mote.peak,
              boxShadow: "0 0 10px rgb(212 175 55 / 30%)",
              "--mote-peak": mote.peak,
              "--drift-duration": `${mote.duration}s`,
              "--drift-delay": `${mote.delay}s`,
            } as ParticleStyle
          }
        />
      ))}
    </div>
  );
}
