"use server";

import { adminEmails } from "@/lib/admin/auth";

type LeadValues = {
  name: string;
  email: string;
  code: string;
  phone: string;
  message: string;
};

export type LeadState = {
  status: "idle" | "sent" | "invalid" | "error";
  /** What the person typed, so the form can keep it when sending didn't work. */
  values?: LeadValues;
};

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);

/**
 * "Talk to us about your apartment" form. Emails each enquiry to the owner through Resend (see
 * .env.example); replying to that email answers the person who wrote. Without RESEND_API_KEY it
 * only logs in development, and reports an error in production so people are told to call instead.
 */
export async function sendOwnerLead(
  _prev: LeadState,
  formData: FormData,
): Promise<LeadState> {
  // Hidden field that people never see; bots tend to fill it in.
  if (clean(formData.get("company"), 200)) return { status: "sent" };

  const values: LeadValues = {
    name: clean(formData.get("name"), 120),
    email: clean(formData.get("email"), 200),
    code: clean(formData.get("code"), 8),
    phone: clean(formData.get("phone"), 40),
    message: clean(formData.get("message"), 3000),
  };
  const { name, email, code, phone, message } = values;
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { status: "invalid", values };

  // In Georgian, like the admin panel: only the owner reads this.
  const subject = `ახალი შეტყობინება ბინის მფლობელისგან: ${name.replace(/\s+/g, " ")}`;
  const text = [
    `სახელი: ${name}`,
    `ელფოსტა: ${email}`,
    phone && `ტელეფონი: ${code} ${phone}`,
    message && `\n${message}`,
  ]
    .filter(Boolean)
    .join("\n");

  const key = process.env.RESEND_API_KEY;
  // The owner's own login address, unless enquiries should go somewhere else.
  const to = process.env.LEADS_EMAIL
    ? [process.env.LEADS_EMAIL.trim()]
    : adminEmails;
  if (!key || !to.length) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "Owner enquiry not delivered: RESEND_API_KEY or the recipient (LEADS_EMAIL / ADMIN_EMAILS) is not set.",
      );
      return { status: "error", values };
    }
    console.log(`[dev] ${subject}\n${text}`);
    return { status: "sent" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.LEADS_FROM || "Gudauri Stay <onboarding@resend.dev>",
        to,
        reply_to: email,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { status: "sent" };
    console.error(
      `Owner enquiry not delivered: Resend answered ${res.status}`,
      await res.text(),
    );
  } catch (error) {
    console.error("Owner enquiry not delivered:", error);
  }
  return { status: "error", values };
}
