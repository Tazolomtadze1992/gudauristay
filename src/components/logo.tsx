import Link from "next/link";
import { site } from "@/lib/site";
import { LogoMark } from "./logo-marks";

/** The mountain mark and the "Gudauri Stay" wordmark (Inter, loaded in the [lang] layout). */
export function Logo({
  href,
  light = false,
}: {
  href: string;
  light?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex min-w-0 items-center gap-1"
      aria-label={site.name}
    >
      <LogoMark
        variant="2"
        light={light}
        className="h-[22px] w-auto shrink-0 sm:h-6"
      />
      <span
        className={`truncate [font-family:var(--font-logo),var(--font-sans)] text-[17px] font-[550] tracking-tight sm:text-[19.5px] ${light ? "text-white" : "text-[#035E82]"}`}
      >
        {site.name}
      </span>
    </Link>
  );
}
