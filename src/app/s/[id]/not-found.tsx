import Link from "next/link";

export default function SurpriseNotFound() {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[min(58vw,380px)] w-[min(90vw,720px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(212_175_55_/_12%)_0%,transparent_72%)]"
      />
      <span aria-hidden="true" className="h-px w-10 bg-gold/60" />
      <p className="mt-5 text-[0.6875rem] font-medium uppercase tracking-[0.34em] text-gold-light sm:text-xs">
        NEW YEAR 2027
      </p>
      <h1 className="mt-5 font-serif text-[clamp(2.2rem,6vw,4rem)] font-normal leading-[1.08] text-white">
        This surprise isn&apos;t available
      </h1>
      <p className="mt-5 max-w-md text-balance text-base leading-relaxed text-muted sm:text-lg">
        The link may be incomplete, expired, or no longer active.
      </p>
      <Link
        href="/"
        className="mt-10 inline-flex min-h-12 items-center rounded-full bg-gold px-8 py-3.5 text-sm font-semibold text-midnight transition-colors duration-300 hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight motion-reduce:transition-none"
      >
        Back to the celebration
      </Link>
    </main>
  );
}
