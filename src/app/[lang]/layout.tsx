import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter, Manrope, Noto_Sans_Georgian } from "next/font/google";
import { CurrencyProvider } from "@/components/currency";
import { Footer } from "@/components/footer";
import { ContactsProvider } from "@/components/contacts";
import { Header } from "@/components/header";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getRates } from "@/lib/rates";
import { contactLinks, siteUrl } from "@/lib/site";
import { getContacts } from "@/lib/site-content";
import "../globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
});
/** The "Gudauri Stay" wordmark in the logo. */
const logoFont = Inter({ subsets: ["latin"], variable: "--font-logo" });
const georgian = Noto_Sans_Georgian({
  subsets: ["georgian"],
  variable: "--font-georgian",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    // Makes every relative link in page metadata (canonical, language versions, previews) a full address.
    metadataBase: new URL(siteUrl),
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, rates, contacts] = await Promise.all([
    getDictionary(lang),
    getRates(),
    getContacts(),
  ]);

  return (
    <html
      lang={lang}
      className={`${manrope.variable} ${logoFont.variable} ${georgian.variable}`}
    >
      <body className="min-h-dvh">
        <ContactsProvider value={contactLinks(contacts)}>
          <CurrencyProvider
            rates={rates}
            defaultCurrency={lang === "ka" ? "GEL" : "USD"}
          >
            <Header lang={lang} nav={dict.nav} t={dict.header} />
            <main>{children}</main>
            <Footer lang={lang} dict={dict} />
          </CurrencyProvider>
        </ContactsProvider>
      </body>
    </html>
  );
}
