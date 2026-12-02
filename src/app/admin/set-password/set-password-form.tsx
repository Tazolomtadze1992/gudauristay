"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { setPassword, type FormState } from "../actions";
import { t } from "../strings";
import { button, field } from "../ui";

export function SetPasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setPassword, {});

  return (
    <form action={action} className="mt-6 space-y-4">
      {/* Lets password managers save the new password under the right email. */}
      <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{t.setPassword.password}</span>
        <input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
        <span className="mt-1.5 block text-xs text-muted">{t.setPassword.rule}</span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{t.setPassword.repeat}</span>
        <input name="repeat" type="password" required minLength={8} autoComplete="new-password" className={field} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger-ink">
          {state.error}
        </p>
      )}
      <button className={button} disabled={pending}>
        {t.setPassword.save}
        <ArrowRight className="size-4" />
      </button>
    </form>
  );
}
