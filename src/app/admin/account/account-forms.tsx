"use client";

import { useActionState, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { changeEmail, changePassword, type AccountState } from "../actions";
import { t } from "../strings";
import { button, field } from "../ui";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-surface p-5 shadow-raise">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, help, ...input }: { label: string; help?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input {...input} className={field} />
      {help && <span className="mt-1.5 block text-xs text-muted">{help}</span>}
    </label>
  );
}

function Result({ state, ok }: { state: AccountState; ok: string }) {
  if (state.error)
    return (
      <p role="alert" className="text-sm text-danger-ink">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-accent-ink">
        <CircleCheck className="size-4 shrink-0" />
        {ok}
      </p>
    );
  return null;
}

export function PasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(changePassword, {});
  return (
    <Card title={t.account.passwordTitle}>
      {/* A fresh form after each success, so the old passwords don't stay in the boxes. */}
      <form key={state.ok ? "done" : "open"} action={action} className="mt-4 space-y-4">
        {/* Lets password managers save the new password under the right email. */}
        <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
        <Field label={t.account.current} name="current" type="password" required autoComplete="current-password" />
        <Field label={t.account.newPassword} name="password" type="password" required minLength={8} autoComplete="new-password" help={t.setPassword.rule} />
        <Field label={t.account.repeat} name="repeat" type="password" required minLength={8} autoComplete="new-password" />
        <Result state={state} ok={t.account.passwordSaved} />
        <button className={button} disabled={pending}>
          {pending ? t.account.saving : t.account.savePassword}
        </button>
      </form>
    </Card>
  );
}

export function EmailForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(changeEmail, {});
  return (
    <Card title={t.account.emailTitle}>
      <form key={state.ok ? `done-${state.email}` : "open"} action={action} className="mt-4 space-y-4">
        <Field
          label={t.account.newEmail}
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.ok ? "" : state.email}
        />
        <Field label={t.account.current} name="current" type="password" required autoComplete="current-password" help={t.account.currentHelp} />
        <Result state={state} ok={t.account.emailSaved} />
        <button className={button} disabled={pending}>
          {pending ? t.account.saving : t.account.saveEmail}
        </button>
      </form>
    </Card>
  );
}
