import { Suspense } from "react";
import { requireOwner } from "@/lib/admin/auth";
import { getContactsFresh } from "@/lib/site-content";
import { AdminHeader } from "../../admin-header";
import { t } from "../../strings";
import { ContactsForm } from "./contacts-form";

export default function ContactsPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-8 w-48 animate-pulse rounded-lg bg-line" />}>
      <ContactsSettings />
    </Suspense>
  );
}

async function ContactsSettings() {
  await requireOwner();
  const contacts = await getContactsFresh();
  return (
    <>
      <AdminHeader back="site" />
      <main className="mx-auto max-w-3xl px-4 pb-40 pt-6 sm:pt-8">
        <h1 className="text-2xl font-bold">{t.contacts.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.contacts.intro}</p>
        <ContactsForm contacts={contacts} />
      </main>
    </>
  );
}
