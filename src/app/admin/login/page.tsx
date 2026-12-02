import { supabaseConfigured } from "@/lib/supabase/env";
import { AuthCard } from "../auth-card";
import { t } from "../strings";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <AuthCard title={t.login.title}>
      {supabaseConfigured ? (
        <LoginForm />
      ) : (
        <p className="mt-6 rounded-2xl bg-warning-soft p-4 text-sm text-warning-ink">{t.notConfigured}</p>
      )}
    </AuthCard>
  );
}
