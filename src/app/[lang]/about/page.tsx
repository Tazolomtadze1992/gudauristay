import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, House, MessageCircle, Sparkles, Star } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { about, showBlock } from "@/lib/about";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;
// Placeholder photos — swap for real ones of Gudauri, the apartments and the team.
const photos = {
  hero: img("1517299321609-52687d1bc55a"),
  winter: img("1551698618-1dfe5d97d256"),
  summer: img("1464822759023-fed622ff2c3b"),
};

const valueIcons = [House, MessageCircle, Sparkles];

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const a = (await getDictionary(lang)).aboutPage;
  return { title: `${a.metaTitle} · Gudauri Stays`, description: a.metaDescription };
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const a = (await getDictionary(lang)).aboutPage;
  const languageName = new Intl.DisplayNames([lang], { type: "language" });
  const { stats, team, reviews } = about;

  const statItems = [
    [String(stats.apartments), a.stats.apartments],
    [stats.guests, a.stats.guests],
    [`${stats.rating} ★`, a.stats.rating],
    [String(stats.since), a.stats.since],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
      {/* Who we are */}
      <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent-ink">{a.eyebrow}</p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.1] tracking-tight sm:text-[48px]">{a.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{a.intro}</p>
        </div>
        <div className="photo-edge relative aspect-[4/3] overflow-hidden rounded-3xl bg-subtle">
          <Image src={photos.hero} alt="" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      {/* Story + numbers */}
      <section className="pt-24 sm:pt-28">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <h2 className="text-[28px] font-semibold tracking-tight sm:text-[34px]">{a.storyTitle}</h2>
          <div className="space-y-4 text-[17px] leading-relaxed text-muted">
            {a.story.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        {showBlock(stats) && (
          <div className="relative mt-14">
            <SampleBadge show={stats.sample} label={a.sample} className="absolute -top-3 right-0" />
            <dl className="grid grid-cols-2 gap-y-8 border-y border-line py-10 lg:grid-cols-4">
              {statItems.map(([value, label]) => (
                <div key={label} className="px-2 text-center">
                  <dt className="sr-only">{label}</dt>
                  <dd className="text-[36px] font-semibold tracking-tight text-accent-ink sm:text-[44px]">{value}</dd>
                  <dd className="mt-1 text-[15px] text-muted">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </section>

      {/* Gudauri, all year */}
      <section className="pt-24 sm:pt-28">
        <h2 className="text-[28px] font-semibold tracking-tight sm:text-[34px]">{a.seasonsTitle}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {(
            [
              [photos.winter, a.winterTitle, a.winterText],
              [photos.summer, a.summerTitle, a.summerText],
            ] as const
          ).map(([src, title, text]) => (
            <article key={title} className="overflow-hidden rounded-3xl border border-line bg-surface">
              <div className="relative aspect-[16/10]">
                <Image src={src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="p-6 sm:p-8">
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
              </div>
            </article>
          ))}
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
          {a.facts.map((f) => (
            <div key={f.label} className="bg-surface px-5 py-6 text-center">
              <dt className="sr-only">{f.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight text-ink">{f.value}</dd>
              <dd className="mt-1 text-sm text-muted">{f.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* How we host */}
      <section className="mt-24 rounded-4xl bg-subtle px-6 py-12 sm:mt-28 sm:px-12 sm:py-14">
        <h2 className="text-[28px] font-semibold tracking-tight sm:text-[34px]">{a.valuesTitle}</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {a.values.map((v, i) => {
            const Icon = valueIcons[i];
            return (
              <div key={v.title}>
                <span className="grid size-11 place-items-center rounded-full bg-surface text-accent-ink">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{v.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Team */}
      {showBlock(team) && (
        <section className="pt-24 sm:pt-28">
          <Heading title={a.teamTitle} sample={team.sample} sampleLabel={a.sample} />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.people.map((p) => (
              <div key={p.name} className="flex items-center gap-5 rounded-3xl border border-line bg-surface p-6">
                <span className="grid size-16 shrink-0 place-items-center rounded-full bg-accent-soft text-2xl font-semibold text-accent-ink">
                  {p.name[0]}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{p.name}</h3>
                  <p className="text-[15px] text-ink/80">{a.roles[p.role]}</p>
                  <p className="mt-1 text-sm text-muted">
                    {a.speaks} {p.languages.map((l) => languageName.of(l)).join(", ")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      {showBlock(reviews) && (
        <section className="pt-24 sm:pt-28">
          <Heading title={a.reviewsTitle} sample={reviews.sample} sampleLabel={a.sample} />
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {reviews.items.map((r) => (
              <figure key={r.text} className="flex flex-col rounded-3xl border border-line bg-surface p-6 sm:p-7">
                <div className="flex gap-0.5 text-accent-ink" aria-hidden>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink">“{r.text}”</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-semibold">{r.name}</span>
                  <span className="text-muted">
                    {" "}
                    · {r.from} · {r.when}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Call to action */}
      <section className="flex flex-col items-center pt-24 text-center sm:pt-28">
        <h2 className="max-w-2xl text-[28px] font-semibold leading-tight tracking-tight sm:text-[38px]">{a.ctaTitle}</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <CtaLink href={`/${lang}/stays`} primary>
            {a.ctaStays}
          </CtaLink>
          <CtaLink href={`/${lang}/owners`}>{a.ctaOwners}</CtaLink>
        </div>
      </section>
    </div>
  );
}

function Heading({ title, sample, sampleLabel }: { title: string; sample: boolean; sampleLabel: string }) {
  return (
    <div className="flex items-center gap-3">
      <h2 className="text-[28px] font-semibold tracking-tight sm:text-[34px]">{title}</h2>
      <SampleBadge show={sample} label={sampleLabel} />
    </div>
  );
}

/** Marks placeholder content on the dev server; sample blocks never render in production. */
function SampleBadge({ show, label, className = "" }: { show: boolean; label: string; className?: string }) {
  if (!show) return null;
  return (
    <span className={`rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning-ink ${className}`}>{label}</span>
  );
}

function CtaLink({ href, primary, children }: { href: string; primary?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold press ${
        primary ? "bg-accent text-white hover:bg-accent-strong" : "border border-line bg-surface text-ink hover:border-line-strong"
      }`}
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

