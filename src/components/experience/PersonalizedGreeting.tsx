"use client";

import { Sparkles } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import Fireworks from "./Fireworks";

export default function PersonalizedGreeting() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [burstKey, setBurstKey] = useState(0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your name to reveal your greeting.");
      setAnnouncement("Please enter your name to reveal your greeting.");
      return;
    }
    setError("");
    setSubmittedName(trimmed);
    setAnnouncement(
      `Happy New Year, ${trimmed}! May 2027 bring you quiet joy, bright beginnings, and moments worth keeping.`,
    );
    setBurstKey((key) => key + 1);
  };

  const handleChange = (value: string) => {
    setName(value);
    if (error) {
      setError("");
      setAnnouncement("");
    }
  };

  const handleReset = () => {
    setSubmittedName(null);
    setError("");
    setAnnouncement("");
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <section
      id="greeting"
      aria-labelledby="greeting-heading"
      tabIndex={-1}
      className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 py-20 text-center outline-none sm:px-8"
    >
      <Fireworks active={burstKey} />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(70vw,420px)] w-[min(100vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(212_175_55_/_14%)_0%,rgb(212_175_55_/_4%)_45%,transparent_72%)]"
      />

      {submittedName === null ? (
        <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
            MAKE IT YOURS
          </p>
          <h2
            id="greeting-heading"
            className="mt-6 text-balance font-serif text-[clamp(2.35rem,6vw,4.5rem)] font-normal leading-[1.08] text-white"
          >
            A greeting made for you
          </h2>
          <p className="mt-5 max-w-md text-balance text-base leading-relaxed text-muted sm:text-lg">
            Tell us your name, and let 2027 begin with a wish in your honour.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-10 w-full max-w-md">
            <label
              htmlFor="greeting-name"
              className="block text-left text-xs font-medium tracking-[0.12em] text-gold-light/90"
            >
              Your name
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                ref={inputRef}
                id="greeting-name"
                name="name"
                type="text"
                autoComplete="given-name"
                maxLength={40}
                value={name}
                onChange={(event) => handleChange(event.target.value)}
                placeholder="Enter your name"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "greeting-error" : undefined}
                className="min-h-12 w-full flex-1 rounded-full border border-gold/35 bg-deep/70 px-5 text-base text-white placeholder:text-muted/55 transition-colors duration-200 focus-visible:border-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
              />
              <button
                type="submit"
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold tracking-[0.03em] text-midnight shadow-[0_8px_32px_rgb(212_175_55_/_18%)] transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-gold-light hover:shadow-[0_12px_40px_rgb(212_175_55_/_28%)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <Sparkles aria-hidden="true" className="h-4 w-4" strokeWidth={1.8} />
                <span>Reveal Your Greeting</span>
              </button>
            </div>
            {error ? (
              <p
                id="greeting-error"
                role="alert"
                className="mt-3 text-left text-sm text-gold-light"
              >
                {error}
              </p>
            ) : null}
          </form>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col items-center">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
            A WISH FOR YOU
          </p>
          <h2
            id="greeting-heading"
            className="greeting-reveal mt-6 max-w-[18ch] text-balance font-serif text-[clamp(2.35rem,7vw,5rem)] font-normal leading-[1.08] text-white"
          >
            Happy New Year,{" "}
            <span className="break-words bg-linear-to-b from-gold-light to-gold bg-clip-text text-transparent">
              {submittedName}
            </span>
            !
          </h2>
          <p className="greeting-reveal mt-5 font-serif text-[clamp(1.5rem,4vw,2.5rem)] tracking-[0.18em] text-gold-light/90" style={{ animationDelay: "120ms" }}>
            2027
          </p>
          <span
            aria-hidden="true"
            className="mt-6 block h-px w-12 bg-gold/40"
          />
          <p
            className="greeting-reveal mt-7 max-w-md text-balance text-base leading-relaxed text-muted sm:text-lg"
            style={{ animationDelay: "200ms" }}
          >
            May this year bring you quiet joy, bright beginnings, and moments
            worth keeping.
          </p>

          <div
            className="greeting-reveal mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
            style={{ animationDelay: "300ms" }}
          >
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-11 items-center rounded-full border border-gold/40 px-6 text-xs font-medium tracking-[0.12em] text-gold-light transition-colors duration-300 hover:border-gold/75 hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
            >
              Change name
            </button>
            <a
              href="#top"
              className="inline-flex min-h-11 items-center rounded-full px-5 text-xs tracking-[0.14em] text-muted/80 transition-colors duration-300 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
            >
              Back to the beginning
            </a>
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
