import Link from "next/link";
import { site } from "@/lib/site";
import { LogoMark } from "./logo-marks";

export function Logo({ href, light = false }: { href: string; light?: boolean }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-2 sm:gap-2.5" aria-label={site.name}>
      <LogoMark variant="2" light={light} className="h-[22px] w-auto shrink-0 sm:h-6" />
      <span className={`truncate text-[15px] font-extrabold tracking-tight sm:text-[17px] ${light ? "text-white" : "text-accent-ink"}`}>
        {site.name}
      </span>
    </Link>
  );
}
