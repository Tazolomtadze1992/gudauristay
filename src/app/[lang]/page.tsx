import { notFound } from "next/navigation";
import { Hero } from "@/components/home/hero";
import { OwnersSection } from "@/components/home/owners-section";
import { ServicesSection } from "@/components/home/services-section";
import { StaysSection } from "@/components/home/stays-section";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <Hero lang={lang} dict={dict} />
      <StaysSection lang={lang} dict={dict} />
      <ServicesSection lang={lang} dict={dict} />
      <OwnersSection lang={lang} dict={dict} />
    </>
  );
}
