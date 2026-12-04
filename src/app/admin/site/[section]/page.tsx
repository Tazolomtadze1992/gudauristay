import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/admin/auth";
import { getSectionValues } from "@/lib/site-content";
import { getSiteSection } from "@/lib/site-fields";
import { supabasePublicKey, supabaseUrl } from "@/lib/supabase/env";
import { AdminHeader } from "../../admin-header";
import { SectionEditor } from "./section-editor";

export default function SiteSectionPage({ params }: PageProps<"/admin/site/[section]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-8 w-48 animate-pulse rounded-lg bg-line" />}>
      <SiteSection params={params} />
    </Suspense>
  );
}

async function SiteSection({ params }: { params: PageProps<"/admin/site/[section]">["params"] }) {
  await requireOwner();
  const { section: id } = await params;
  const section = getSiteSection(id);
  const values = section && (await getSectionValues(section.id));
  if (!section || !values) notFound();

  return (
    <>
      <AdminHeader back="site" />
      <main className="mx-auto max-w-3xl px-4 pb-40 pt-6 sm:pt-8">
        <h1 className="text-2xl font-bold">{section.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{section.description}</p>
        <SectionEditor
          // A fresh editor per section, so switching sections never carries unsaved edits over.
          key={section.id}
          section={section}
          values={values}
          storageUrl={supabaseUrl}
          storageKey={supabasePublicKey}
        />
      </main>
    </>
  );
}
