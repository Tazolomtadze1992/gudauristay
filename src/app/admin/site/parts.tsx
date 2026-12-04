"use client";

import { useEffect, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { t } from "../strings";

export const textField =
  "w-full rounded-xl border border-line-strong bg-surface px-4 text-[16px] outline-none transition-colors placeholder:text-muted/60 focus:border-ink";

export type Notice = { ok: boolean; text: string } | null;

/** Warns before closing the tab or reloading with unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}

export function Card({ title, help, children }: { title?: string; help?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-transparent bg-surface p-5 shadow-raise">
      {title && <h2 className="text-lg font-semibold">{title}</h2>}
      {help && <p className="mt-1 text-sm leading-relaxed text-muted">{help}</p>}
      <div className={title ? "mt-4" : ""}>{children}</div>
    </section>
  );
}

/** Save bar: fixed at the bottom on phones, floating on larger screens. */
export function SaveBar({
  dirty,
  saving,
  uploading = false,
  notice,
  onSave,
}: {
  dirty: boolean;
  saving: boolean;
  uploading?: boolean;
  notice: Notice;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface p-4 shadow-pop sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[440px] sm:-translate-x-1/2 sm:rounded-3xl sm:border-transparent">
      <div className="flex items-center gap-3">
        <p
          role="status"
          className={`min-w-0 flex-1 text-sm font-medium ${
            notice ? (notice.ok ? "text-accent-ink" : "text-danger-ink") : dirty ? "text-ink" : "text-muted"
          }`}
        >
          {notice ? notice.text : uploading ? t.edit.uploading : dirty ? t.edit.unsaved : t.edit.saved}
        </p>
        <button
          type="button"
          onClick={onSave}
          disabled={!dirty || saving || uploading}
          className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white press hover:bg-accent-strong disabled:opacity-50"
        >
          {saving && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />}
          {saving ? t.edit.saving : t.edit.save}
        </button>
      </div>
    </div>
  );
}
