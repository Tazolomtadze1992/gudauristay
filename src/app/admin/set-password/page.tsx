import { Suspense } from "react";
import { getOwner } from "@/lib/admin/auth";
import { AuthCard } from "../auth-card";
import { t } from "../strings";
import { SetPasswordForm } from "./set-password-form";

export default function SetPasswordPage({ searchParams }: PageProps<"/admin/set-password">) {
  return (
    <AuthCard title={t.setPassword.title} intro={t.setPassword.intro}>
      <Suspense fallback={<div className="mt-6 h-52" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/admin/set-password">["searchParams"] }) {
  const [{ expired }, owner] = await Promise.all([searchParams, getOwner()]);
  if (expired || !owner) {
    return <p className="mt-6 rounded-2xl bg-warning-soft p-4 text-sm text-warning-ink">{t.setPassword.expired}</p>;
  }
  return <SetPasswordForm email={owner.email} />;
}
