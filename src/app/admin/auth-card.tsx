import type { ReactNode } from "react";
import { MountainSnow } from "lucide-react";
import { t } from "./strings";

/** The small centred card the sign-in and set-password screens sit in. */
export function AuthCard({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-transparent bg-surface p-6 shadow-float sm:p-8">
        <span className="grid size-11 place-items-center rounded-full bg-accent text-white">
          <MountainSnow className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted">{intro ?? `${t.panel} · Gudauri Stays`}</p>
        {children}
      </div>
    </main>
  );
}
