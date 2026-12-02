"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { signIn, type FormState } from "../actions";
import { t } from "../strings";
import { button, field } from "../ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});

  return (
    <form action={action} className="mt-6 space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{t.login.email}</span>
        <input name="email" type="email" required autoComplete="username" defaultValue={state.email} className={field} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">{t.login.password}</span>
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger-ink">
          {state.error}
        </p>
      )}
      <button className={button} disabled={pending}>
        {t.login.signIn}
        <ArrowRight className="size-4" />
      </button>
      <p className="text-center text-xs leading-relaxed text-muted">{t.login.forgot}</p>
    </form>
  );
}
