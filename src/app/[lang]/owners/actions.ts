"use server";

export type LeadState = { status: "idle" | "sent" | "invalid" | "error" };

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);

/**
 * "Talk to us about your apartment" form. Delivers each enquiry to Telegram when
 * TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are set (see .env.example). Without them it only
 * logs in development, and reports an error in production so the owner is told to call instead.
 */
export async function sendOwnerLead(
  _prev: LeadState,
  formData: FormData,
): Promise<LeadState> {
  // Hidden field that people never see; bots tend to fill it in.
  if (clean(formData.get("company"), 200)) return { status: "sent" };

  const name = clean(formData.get("name"), 120);
  const email = clean(formData.get("email"), 200);
  const code = clean(formData.get("code"), 8);
  const phone = clean(formData.get("phone"), 40);
  const message = clean(formData.get("message"), 3000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { status: "invalid" };

  const text = [
    "New owner enquiry",
    `Name: ${name}`,
    `Email: ${email}`,
    phone && `Phone: ${code} ${phone}`,
    message && `\n${message}`,
  ]
    .filter(Boolean)
    .join("\n");

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "Owner enquiry not delivered: TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID are not set.",
      );
      return { status: "error" };
    }
    console.log(`[dev] ${text}`);
    return { status: "sent" };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
      },
    );
    return { status: res.ok ? "sent" : "error" };
  } catch {
    return { status: "error" };
  }
}
