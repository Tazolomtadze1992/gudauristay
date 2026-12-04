import { Suspense } from "react";
import { requireOwner } from "@/lib/admin/auth";
import { AdminHeader } from "../admin-header";
import { t } from "../strings";
import { EmailForm, PasswordForm } from "./account-forms";

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-8 w-48 animate-pulse rounded-lg bg-line" />}>
      <Account />
    </Suspense>
  );
}

async function Account() {
  const owner = await requireOwner();
  return (
    <>
      <AdminHeader back />
      <main className="mx-auto max-w-xl space-y-4 px-4 pb-24 pt-6 sm:pt-8">
        <div>
          <h1 className="text-2xl font-bold">{t.account.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{t.account.intro}</p>
          <p className="mt-3 text-sm">
            {t.account.signedInAs} <span className="font-semibold">{owner.email}</span>
          </p>
        </div>
        <PasswordForm email={owner.email} />
        <EmailForm />
      </main>
    </>
  );
}
