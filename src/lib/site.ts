/** The live address, used in links the site hands out (e.g. calendar links for Airbnb). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.gudauristay.com").replace(/\/$/, "");

export const site = {
  name: "Gudauri Stays",
};

/**
 * Contact details as the owner types them in /admin/site. These defaults are placeholders, used
 * until he saves his own (see `getContacts` in site-content.ts).
 */
export type Contacts = {
  /** Shown as typed, e.g. "+995 555 12 34 56". */
  phone: string;
  email: string;
  /** WhatsApp number, digits only with country code, e.g. "995555123456". */
  whatsapp: string;
  /** Usernames without the @. Empty hides that channel. */
  telegram: string;
  instagram: string;
  facebook: string;
  /** Airport transfer prices in USD (Tbilisi airport ⇄ Gudauri, per car). */
  transferOneWay: number;
  transferRoundTrip: number;
};

export const defaultContacts: Contacts = {
  phone: "+995 555 00 00 00",
  email: "hello@example.com",
  whatsapp: "995555000000",
  telegram: "gudauristays",
  instagram: "gudauristays",
  facebook: "gudauristays",
  transferOneWay: 70,
  transferRoundTrip: 130,
};

/** Ready-made links for the contact details. Safe to use in client components. */
export function contactLinks(c: Contacts) {
  const digits = (s: string) => s.replace(/\D/g, "");
  return {
    phone: c.phone,
    phoneHref: `tel:+${digits(c.phone)}`,
    email: c.email,
    whatsappNumber: digits(c.whatsapp),
    whatsapp: c.whatsapp ? `https://wa.me/${digits(c.whatsapp)}` : "",
    telegramHandle: c.telegram,
    telegram: c.telegram ? `https://t.me/${c.telegram}` : "",
    instagramHandle: c.instagram,
    instagram: c.instagram ? `https://instagram.com/${c.instagram}` : "",
    /** Opens a direct-message chat with the Instagram account. */
    instagramDm: c.instagram ? `https://ig.me/m/${c.instagram}` : "",
    facebookHandle: c.facebook,
    facebook: c.facebook ? `https://facebook.com/${c.facebook}` : "",
    /** Opens a Messenger chat with the Facebook page. */
    messenger: c.facebook ? `https://m.me/${c.facebook}` : "",
    transferUsd: { oneWay: c.transferOneWay, roundTrip: c.transferRoundTrip },
  };
}

export type ContactLinks = ReturnType<typeof contactLinks>;
