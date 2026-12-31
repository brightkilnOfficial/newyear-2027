import Image from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type BrightKilnCreditProps = {
  className?: string;
  style?: CSSProperties;
};

export default function BrightKilnCredit({
  className,
  style,
}: BrightKilnCreditProps) {
  return (
    <p className={cn("text-xs tracking-[0.04em] text-muted/80", className)} style={style}>
      A little creation by{" "}
      <a
        href="https://brightkiln.in"
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-1.5 rounded-sm font-medium text-muted underline decoration-gold/40 underline-offset-4 transition-colors duration-200 hover:text-gold-light hover:decoration-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
      >
        <Image
          src="/brand/brightkiln-mark-violet.png"
          alt=""
          aria-hidden="true"
          width={18}
          height={18}
          className="size-[18px] rounded-[5px] bg-[#f6f4ff] p-[2px] object-contain transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span>BrightKiln</span>
      </a>
    </p>
  );
}
