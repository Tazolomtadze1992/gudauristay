import Link from "next/link";
import { site } from "@/lib/site";
import { LogoMark } from "./logo-marks";

/*
 * The --logo-* variables are only set by the development font panel (components/dev/logo-font-dial);
 * on the live site each one falls back to the value after the comma.
 */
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
      className="flex min-w-0 items-center gap-(--logo-gap,4px)"
      aria-label={site.name}
    >
      <LogoMark
        variant="2"
        light={light}
        className="h-(--logo-mark,22px) w-auto shrink-0 sm:h-(--logo-mark,24px)"
      />
      <span
        className={`truncate text-(length:--logo-size,17px) tracking-(--logo-tracking,-0.025em) [font-family:var(--logo-font,var(--font-logo),var(--font-sans))] [font-style:var(--logo-style,normal)] [font-weight:var(--logo-weight,550)] [text-transform:var(--logo-case,none)] [translate:0_var(--logo-nudge,0px)] [word-spacing:var(--logo-word,normal)] sm:text-(length:--logo-size,19.5px) ${light ? "text-white" : "text-(--logo-color,#035E82)"}`}
      >
        {site.name}
      </span>
    </Link>
  );
}
