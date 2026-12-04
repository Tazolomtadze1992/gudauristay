import Image from "next/image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getSitePhotos } from "@/lib/site-content";
import { SearchBar } from "../search-bar";

export async function Hero({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const photos = await getSitePhotos();
  return (
    <section className="px-4 pt-4 sm:px-6">
      <div className="relative mx-auto max-w-7xl">
        <div className="relative h-[440px] overflow-hidden rounded-4xl sm:h-[500px]">
          <Image src={photos.hero[0]} alt="" fill priority sizes="(min-width: 1280px) 1280px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-inverse/60 via-inverse/40 to-inverse/50" />
          {/* A soft shade right behind the title, so it stays readable over bright snow while the
              edges of the photo keep their light. Together with the layer above: about 67% dark. */}
          <div className="absolute inset-0 bg-radial-[ellipse_85%_60%_at_50%_55%] from-inverse/45 from-50% to-transparent" />
          <div className="relative flex h-full flex-col items-center justify-center px-6 pb-16 text-center text-white">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">{dict.hero.title}</h1>
          </div>
        </div>
        <div className="relative z-20 -mt-12 px-2 sm:-mt-11 sm:px-8">
          <SearchBar lang={lang} t={dict.search} guestForms={dict.stays.guests} />
        </div>
      </div>
    </section>
  );
}
