"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { createListing, type CreateState } from "../listing-actions";
import { t } from "../strings";
import { button, field } from "../ui";

export function NewListingForm() {
  const [state, action, pending] = useActionState<CreateState, FormData>(createListing, {});

  return (
    <form action={action} className="mt-6 space-y-4 rounded-3xl border border-transparent bg-surface p-5 shadow-raise">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{t.create.name}</span>
        <input
          name="name"
          required
          maxLength={120}
          autoComplete="off"
          placeholder={t.create.placeholder}
          defaultValue={state.name}
          className={field}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger-ink">
          {state.error}
        </p>
      )}
      <button className={button} disabled={pending}>
        {t.create.submit}
        <ArrowRight className="size-4" />
      </button>
    </form>
  );
}
