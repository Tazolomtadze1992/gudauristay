import { Suspense } from "react";
import { notFound } from "next/navigation";
import ka from "@/i18n/dictionaries/ka";
import { requireOwner } from "@/lib/admin/auth";
import { getAdminListing, getStoredTexts } from "@/lib/listing-store";
import { supabasePublicKey, supabaseUrl } from "@/lib/supabase/env";
import { canTranslate } from "@/lib/translate";
import { AdminHeader } from "../../admin-header";
import { ListingTabs } from "../listing-tabs";
import { ListingEditor } from "./listing-editor";

export default function EditListingPage({ params }: PageProps<"/admin/[id]/edit">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-8 w-48 animate-pulse rounded-lg bg-line" />}>
      <EditListing params={params} />
    </Suspense>
  );
}

async function EditListing({ params }: { params: PageProps<"/admin/[id]/edit">["params"] }) {
  await requireOwner();
  const { id } = await params;
  const [listing, texts] = await Promise.all([getAdminListing(id), getStoredTexts(id)]);
  if (!listing || !texts) notFound();

  return (
    <>
      <AdminHeader back />
      <main className="mx-auto max-w-3xl px-4 pb-40 pt-6 sm:pt-8">
        <ListingTabs listing={listing} active="details" />
        <ListingEditor
          // A fresh editor per apartment, so switching apartments never carries unsaved edits over.
          key={listing.id}
          listing={listing}
          originalTexts={texts}
          amenityLabels={ka.amenities}
          canTranslate={canTranslate}
          mapsKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
          storageUrl={supabaseUrl}
          storageKey={supabasePublicKey}
        />
      </main>
    </>
  );
}
