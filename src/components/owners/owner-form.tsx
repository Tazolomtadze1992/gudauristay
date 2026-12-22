"use client";

import { useActionState } from "react";
import { ArrowRight, ChevronDown, CircleCheck } from "lucide-react";
import { sendOwnerLead, type LeadState } from "@/app/[lang]/owners/actions";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Most owners and guests in Gudauri come from these countries; Georgia first. */
const codes = [
  ["🇬🇪", "+995"],
  ["🇷🇺", "+7"],
  ["🇺🇦", "+380"],
  ["🇦🇲", "+374"],
  ["🇦🇿", "+994"],
  ["🇹🇷", "+90"],
  ["🇮🇱", "+972"],
  ["🇦🇪", "+971"],
  ["🇩🇪", "+49"],
  ["🇵🇱", "+48"],
  ["🇬🇧", "+44"],
  ["🇺🇸", "+1"],
] as const;

const field =
  "h-12 w-full rounded-xl border border-line-strong bg-surface px-4 text-[15px] outline-none transition-colors placeholder:text-muted/60 focus:border-ink";

export function OwnerForm({ t }: { t: Dictionary["ownersPage"]["form"] }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(sendOwnerLead, { status: "idle" });
  // React clears the form after every send; when it failed, put back what was typed.
  const typed = state.values;

  if (state.status === "sent") {
    return (
      <div className="reveal-in flex flex-col items-start gap-3 rounded-3xl bg-accent-soft p-8" role="status">
        <CircleCheck className="size-8 text-accent-ink" />
        <h3 className="text-xl font-semibold text-ink">{t.sentTitle}</h3>
        <p className="text-[15px] leading-relaxed text-muted">{t.sentText}</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <Label text={t.name}>
        <input name="name" required autoComplete="name" defaultValue={typed?.name} className={field} />
      </Label>
      <Label text={t.email}>
        <input name="email" type="email" required autoComplete="email" defaultValue={typed?.email} className={field} />
      </Label>
      <Label text={t.phone} optional={t.optional} wide>
        <div className="flex h-12 rounded-xl border border-line-strong bg-surface transition-colors focus-within:border-ink">
          <span className="relative shrink-0 border-r border-line">
            <select
              // A select only picks up a new default when it is created again.
              key={typed?.code}
              name="code"
              aria-label={t.countryCode}
              defaultValue={typed?.code ?? "+995"}
              className="h-full appearance-none bg-transparent pl-4 pr-9 text-[15px] outline-none"
            >
              {codes.map(([flag, code]) => (
                <option key={code} value={code}>
                  {flag} {code}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          </span>
          <input name="phone" type="tel" autoComplete="tel-national" defaultValue={typed?.phone} className="min-w-0 flex-1 bg-transparent px-4 text-[15px] outline-none" />
        </div>
      </Label>
      <Label text={t.message} optional={t.optional} wide>
        <textarea
          name="message"
          rows={5}
          defaultValue={typed?.message}
          placeholder={t.messagePlaceholder}
          className={`${field} h-auto resize-y py-3 leading-relaxed`}
        />
      </Label>

      {/* Honeypot: hidden from people, often filled in by bots. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="flex flex-col items-start gap-3 sm:col-span-2">
        {(state.status === "invalid" || state.status === "error") && (
          <p key={state.status} className="swap-in text-sm font-medium text-danger-ink" role="alert">
            {state.status === "invalid" ? t.invalid : t.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="group inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-[15px] font-semibold text-white press hover:bg-accent-strong disabled:opacity-70"
        >
          {pending ? t.sending : t.send}
          {!pending && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
        </button>
      </div>
    </form>
  );
}

function Label({ text, optional, wide, children }: { text: string; optional?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-ink/80">
        {text}
        {optional && <span className="font-normal text-muted">{optional}</span>}
      </span>
      {children}
    </label>
  );
}
