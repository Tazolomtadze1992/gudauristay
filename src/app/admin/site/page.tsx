import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight, FileText, Phone } from "lucide-react";
import { requireOwner } from "@/lib/admin/auth";
import { siteSections } from "@/lib/site-fields";
import { AdminHeader } from "../admin-header";
import { t } from "../strings";

export default function SiteSettingsPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-8 w-48 animate-pulse rounded-lg bg-line" />}>
      <SiteSettings />
    </Suspense>
  );
}

async function SiteSettings() {
  await requireOwner();
  return (
    <>
      <AdminHeader back />
      <main className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
        <h1 className="text-2xl font-bold">{t.site.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.site.intro}</p>
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <li>
            <SectionLink href="/admin/site/contacts" title={t.contacts.title} text={t.contacts.cardHint} contacts />
          </li>
          {siteSections.map((s) => (
            <li key={s.id}>
              <SectionLink href={`/admin/site/${s.id}`} title={s.title} text={s.description} />
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}

function SectionLink({ href, title, text, contacts = false }: { href: string; title: string; text: string; contacts?: boolean }) {
  const Icon = contacts ? Phone : FileText;
  return (
    <Link
      href={href}
      className="group flex h-full items-center gap-4 rounded-3xl border border-transparent bg-surface p-4 shadow-raise transition-shadow hover:shadow-float"
    >
      <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${contacts ? "bg-accent text-white" : "bg-subtle text-muted"}`}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm leading-snug text-muted">{text}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
