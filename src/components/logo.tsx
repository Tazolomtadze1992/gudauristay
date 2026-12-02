import Link from "next/link";
import { MountainSnow } from "lucide-react";
import { site } from "@/lib/site";

export function Logo({ href, light = false }: { href: string; light?: boolean }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-1.5 sm:gap-2" aria-label={site.name}>
      <span
        className={`grid size-9 place-items-center rounded-full ${light ? "bg-white/10 text-white" : "bg-accent text-white"}`}
      >
        <MountainSnow className="size-[18px] [--icon-stroke:2px]" />
      </span>
      <span className={`truncate text-[15px] font-extrabold tracking-tight sm:text-[17px] ${light ? "text-white" : "text-accent-ink"}`}>
        {site.name}
      </span>
    </Link>
  );
}
