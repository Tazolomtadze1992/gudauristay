import type { ReactNode } from "react";
import { LogoMark } from "@/components/logo-marks";
import { t } from "./strings";

/** The small centred card the sign-in and set-password screens sit in. */
export function AuthCard({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-transparent bg-surface p-6 shadow-float sm:p-8">
        <LogoMark variant="2" className="h-9 w-auto" />
        <h1 className="mt-5 text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted">
          {intro ?? `${t.panel} · Gudauri Stays`}
        </p>
        {children}
      </div>
    </main>
  );
}
