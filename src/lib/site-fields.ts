/**
 * What the owner can edit in /admin/site, section by section. Texts are paths into the site
 * dictionaries (src/i18n/dictionaries/*.ts); photos are named slots with a default set of images.
 * Shared by the admin screens and the server, so no server-only imports here.
 */

/**
 * - text: one line
 * - textarea: a paragraph
 * - lines: a list of strings, one per line
 * - pairs: a list of { title, text } items
 */
export type FieldKind = "text" | "textarea" | "lines" | "pairs";

export type TextField = { path: string; label: string; kind: FieldKind; help?: string };

export type PhotoSlot = { key: string; label: string; max: number; help?: string };

export type SiteSection = {
  id: string;
  title: string;
  description: string;
  texts: TextField[];
  photos: PhotoSlot[];
};

export type Pair = { title: string; text: string };
export type TextValue = string | string[] | Pair[];

const service = (key: "transfer" | "rental" | "instructors", title: string): SiteSection => ({
  id: `service-${key}`,
  title,
  description: "სერვისის გვერდი და ბარათი მთავარ გვერდზე.",
  texts: [
    { path: `services.items.${key}.title`, label: "სათაური", kind: "text" },
    { path: `services.items.${key}.text`, label: "მოკლე აღწერა", kind: "textarea", help: "ჩანს ბარათზე მთავარ გვერდზე." },
    { path: `services.items.${key}.lead`, label: "შესავალი", kind: "textarea", help: "პირველი აბზაცი სერვისის გვერდზე." },
    { path: `services.items.${key}.body`, label: "დამატებითი ტექსტი", kind: "lines", help: "თითო აბზაცი ცალკე ხაზზე." },
    { path: `services.items.${key}.listTitle`, label: "სიის სათაური", kind: "text" },
    { path: `services.items.${key}.list`, label: "სია", kind: "pairs" },
  ],
  photos: [{ key: `service.${key}`, label: "ფოტოები", max: 8, help: "პირველი ფოტო ჩანს ბარათზე." }],
});

export const siteSections: SiteSection[] = [
  {
    id: "home",
    title: "მთავარი გვერდი",
    description: "დიდი ფოტო და სათაური ზემოთ, მეპატრონეების ბლოკი და საიტის ქვედა ნაწილი.",
    texts: [
      { path: "hero.title", label: "მთავარი სათაური", kind: "text" },
      { path: "meta.description", label: "აღწერა Google-ისთვის", kind: "textarea", help: "ჩანს Google-ის ძებნის შედეგებში." },
      { path: "owners.title", label: "მეპატრონეების ბლოკი: სათაური", kind: "text" },
      { path: "owners.text", label: "მეპატრონეების ბლოკი: ტექსტი", kind: "textarea" },
      { path: "owners.points", label: "მეპატრონეების ბლოკი: პუნქტები", kind: "pairs" },
      { path: "footer.about", label: "საიტის ქვედა ნაწილი: ტექსტი", kind: "textarea" },
      { path: "footer.address", label: "მისამართი", kind: "text" },
    ],
    photos: [
      { key: "hero", label: "მთავარი ფოტო", max: 1 },
      { key: "owners", label: "მეპატრონეების ბლოკის ფოტო", max: 1 },
    ],
  },
  {
    id: "stay",
    title: "ბინის გვერდი",
    description: "ტექსტები, რომლებიც ყველა ბინის გვერდზე ერთნაირია: წესები, გადახდა, გაუქმება.",
    texts: [
      { path: "stay.areaText", label: "ტერიტორია", kind: "lines", help: "{distance} და {minutes} ავტომატურად ჩაიწერება გონდოლამდე მანძილით." },
      { path: "stay.gettingHereText", label: "როგორ მოხვიდეთ", kind: "textarea" },
      { path: "stay.howWeHostText", label: "როგორ ვმასპინძლობთ", kind: "textarea" },
      { path: "stay.goodToKnowItems", label: "კარგია იცოდეთ", kind: "lines" },
      { path: "stay.houseRulesItems", label: "სახლის წესები", kind: "lines" },
      { path: "stay.cancellationText", label: "გაუქმების პირობები", kind: "textarea" },
      { path: "stay.paymentText", label: "გადახდა", kind: "textarea" },
      { path: "stay.transferHint", label: "ტრანსფერის მინიშნება", kind: "text" },
    ],
    photos: [],
  },
  service("transfer", "ტრანსფერი"),
  service("rental", "თხილამურების გაქირავება"),
  service("instructors", "ინსტრუქტორები"),
  {
    id: "services",
    title: "სერვისების გვერდი",
    description: "ბლოკი სერვისების სიის ბოლოს.",
    texts: [
      { path: "services.moreTitle", label: "სათაური", kind: "text" },
      { path: "services.moreText", label: "ტექსტი", kind: "textarea" },
    ],
    photos: [],
  },
  {
    id: "about",
    title: "ჩვენ შესახებ",
    description: "„ჩვენ შესახებ“ გვერდი.",
    texts: [
      { path: "aboutPage.title", label: "სათაური", kind: "text" },
      { path: "aboutPage.intro", label: "შესავალი", kind: "textarea" },
      { path: "aboutPage.story", label: "ისტორია", kind: "lines", help: "თითო აბზაცი ცალკე ხაზზე." },
      { path: "aboutPage.winterText", label: "ზამთარი", kind: "textarea" },
      { path: "aboutPage.summerText", label: "ზაფხული", kind: "textarea" },
      { path: "aboutPage.values", label: "როგორ ვმასპინძლობთ", kind: "pairs" },
    ],
    photos: [
      { key: "about.hero", label: "მთავარი ფოტო", max: 1 },
      { key: "about.winter", label: "ზამთრის ფოტო", max: 1 },
      { key: "about.summer", label: "ზაფხულის ფოტო", max: 1 },
    ],
  },
  {
    id: "owners",
    title: "მეპატრონეებისთვის",
    description: "„მეპატრონეებისთვის“ გვერდი.",
    texts: [
      { path: "ownersPage.title", label: "სათაური", kind: "text" },
      { path: "ownersPage.platformsTitle", label: "საიტები: სათაური", kind: "textarea" },
      { path: "ownersPage.platformsText", label: "საიტები: ტექსტი", kind: "textarea" },
      { path: "ownersPage.pricingText", label: "ფასები: ტექსტი", kind: "textarea" },
      { path: "ownersPage.cleaningText", label: "დალაგება: ტექსტი", kind: "textarea" },
      { path: "ownersPage.paidText", label: "გადახდა: ტექსტი", kind: "textarea" },
      { path: "ownersPage.guestsText", label: "სტუმრები: ტექსტი", kind: "textarea" },
      { path: "ownersPage.hours", label: "ზარების საათები", kind: "text" },
    ],
    photos: [],
  },
  {
    id: "contact",
    title: "კონტაქტის გვერდი",
    description: "ტექსტები „კონტაქტის“ გვერდზე. ნომრები და მეილი „კონტაქტებში“ იცვლება.",
    texts: [
      { path: "contactPage.title", label: "სათაური", kind: "text" },
      { path: "contactPage.intro", label: "შესავალი", kind: "textarea" },
      { path: "contactPage.hours", label: "სამუშაო საათები", kind: "text" },
    ],
    photos: [],
  },
];

export const getSiteSection = (id: string) => siteSections.find((s) => s.id === id);

/** Every photo slot, by key. */
export const photoSlots = Object.fromEntries(siteSections.flatMap((s) => s.photos).map((p) => [p.key, p]));
