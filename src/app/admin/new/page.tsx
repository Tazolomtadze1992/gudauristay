import { Suspense } from "react";
import { requireOwner } from "@/lib/admin/auth";
import { AdminHeader } from "../admin-header";
import { t } from "../strings";
import { NewListingForm } from "./new-listing-form";

export default function NewListingPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-8 w-48 animate-pulse rounded-lg bg-line" />}>
      <NewListing />
    </Suspense>
  );
}

async function NewListing() {
  await requireOwner();
  return (
    <>
      <AdminHeader back />
      <main className="mx-auto max-w-xl px-4 py-6 sm:py-8">
        <h1 className="text-2xl font-bold">{t.create.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.create.intro}</p>
        <NewListingForm />
      </main>
    </>
  );
}
