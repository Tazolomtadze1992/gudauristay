// Placeholder business details — replace with the real ones.
export const handles = {
  /** WhatsApp number, digits only with country code. */
  whatsapp: "995555000000",
  /** Usernames without the @. */
  telegram: "gudauristays",
  instagram: "gudauristays",
  facebook: "gudauristays",
};

/** The live address, used in links the site hands out (e.g. calendar links for Airbnb). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.gudauristay.com").replace(/\/$/, "");

export const site = {
  name: "Gudauri Stays",
  phone: "+995 555 00 00 00",
  phoneHref: "tel:+995555000000",
  email: "hello@example.com",
  whatsapp: `https://wa.me/${handles.whatsapp}`,
  telegram: `https://t.me/${handles.telegram}`,
  instagram: `https://instagram.com/${handles.instagram}`,
  /** Opens a direct-message chat with the Instagram account. */
  instagramDm: `https://ig.me/m/${handles.instagram}`,
  facebook: `https://facebook.com/${handles.facebook}`,
  /** Opens a Messenger chat with the Facebook page. */
  messenger: `https://m.me/${handles.facebook}`,
  /** Airport transfer prices in USD (Tbilisi airport ⇄ Gudauri, per car). Placeholder numbers. */
  transferUsd: { oneWay: 70, roundTrip: 130 },
};
