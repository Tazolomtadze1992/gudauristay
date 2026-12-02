import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** `hideTitle` keeps the heading for screen readers only, where the section speaks for itself. */
export function SectionHeading({
  title,
  link,
  hideTitle = false,
}: {
  title: string;
  link?: { href: string; label: string };
  hideTitle?: boolean;
}) {
  return (
    <div className={`mb-7 flex items-end gap-4 ${hideTitle ? "justify-end" : "justify-between"}`}>
      <h2 className={hideTitle ? "sr-only" : "text-[28px] font-semibold tracking-tight text-ink sm:text-[34px]"}>{title}</h2>
      {link && (
        <Link
          href={link.href}
          className="group flex shrink-0 items-center gap-1.5 pb-1.5 text-sm font-medium text-ink/80 hover:text-ink"
        >
          {link.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
