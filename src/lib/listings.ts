import type { Locale } from "@/i18n/config";

/** Every amenity an apartment can have, in the order the admin panel lists them. */
export const amenityKeys = [
  "wifi", "kitchen", "heating", "hotWater", "fridge", "tv", "washer", "dishwasher", "microwave",
  "coffee", "elevator", "parking", "skiStorage", "balcony", "mountainView", "fireplace", "bathtub",
  "linens", "toiletries", "hairdryer", "iron", "workspace", "crib", "smokeAlarm", "firstAid",
  "selfCheckIn",
] as const;

export type Amenity = (typeof amenityKeys)[number];

export type Text = Record<Locale, string>;

export type Listing = {
  id: string;
  title: Text;
  /** Two or three sentences shown under the photos. */
  description: Text;
  /** Short bullet points for "The apartment" section. */
  highlights: Record<Locale, string[]>;
  /** Nightly price in USD — the only price the owner sets. */
  priceUsd: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  guests: number;
  /** Walking distance to the nearest gondola station, in metres. */
  gondolaMeters: number;
  /** Approximate position, shown as a circle on the map (not the exact door). */
  location: { lat: number; lng: number };
  amenities: Amenity[];
  images: string[];
};

const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

const photos = {
  a: u("1502672260266-1c1ef2d93688"),
  b: u("1522708323590-d24dbb6b0267"),
  c: u("1560448204-e02f11c3d0e2"),
  d: u("1493809842364-78817add7ffb"),
  e: u("1484154218962-a197022b5858"),
  f: u("1505691938895-1758d7feb511"),
  g: u("1600607687939-ce8a6c25118c"),
  h: u("1586023492125-27b2c045efd7"),
  i: u("1502005229762-cf1b2da7c5d6"),
  j: u("1531835551805-16d864c8d311"),
  k: u("1554995207-c18c203602cb"),
  l: u("1513694203232-719a280e022f"),
  m: u("1600210492486-724fe5c67fb0"),
};


const base: Amenity[] = [
  "wifi", "kitchen", "heating", "hotWater", "fridge", "tv", "linens", "toiletries",
  "skiStorage", "hairdryer", "smokeAlarm", "selfCheckIn",
];

/**
 * The sample apartments the site started with (placeholder photos and text). The real ones live in
 * the database and are edited in /admin (see listing-store.ts); these are only used to fill an empty
 * database the first time, and on a dev machine with no database connected.
 */
export const sampleListings: Listing[] = [
  {
    id: "slope-view-studio",
    title: {
      en: "Slope-View Studio with Balcony",
      ka: "სტუდიო აივნით, ფერდობის ხედით",
      ru: "Студия с балконом и видом на склон",
    },
    description: {
      en: "A bright studio in New Gudauri with a balcony facing the slopes. Wake up, check the snow from bed, and be at the gondola in two minutes.",
      ka: "ნათელი სტუდიო ახალ გუდაურში, აივნით ფერდობის მხარეს. გაიღვიძე, საწოლიდანვე ნახე თოვლი და ორ წუთში გონდოლასთან იქნები.",
      ru: "Светлая студия в Новом Гудаури с балконом на склоны. Проснулись, посмотрели на снег прямо из кровати — и через две минуты вы у гондолы.",
    },
    highlights: {
      en: ["Sleeps up to 3: a double bed and a sofa bed.", "Balcony with a view of the slopes.", "Kitchenette with everything for breakfast."],
      ka: ["3 სტუმრამდე: ორადგილიანი საწოლი და გასაშლელი დივანი.", "აივანი ფერდობის ხედით.", "პატარა სამზარეულო საუზმისთვის საჭირო ყველაფრით."],
      ru: ["До 3 гостей: двуспальная кровать и диван-кровать.", "Балкон с видом на склоны.", "Мини-кухня со всем необходимым для завтрака."],
    },
    priceUsd: 65,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    guests: 3,
    gondolaMeters: 150,
    location: { lat: 42.4633, lng: 44.4716 },
    amenities: [...base, "balcony", "mountainView", "elevator", "coffee", "microwave"],
    images: [photos.a, photos.j, photos.e, photos.h, photos.f, photos.l],
  },
  {
    id: "two-bedroom-new-gudauri",
    title: {
      en: "Bright 2 Bedroom in New Gudauri",
      ka: "ნათელი ორსაძინებლიანი ბინა ახალ გუდაურში",
      ru: "Светлые апартаменты с 2 спальнями в Новом Гудаури",
    },
    description: {
      en: "Big windows, two quiet bedrooms and a living room made for long evenings after skiing. The gondola station is right across the street.",
      ka: "დიდი ფანჯრები, ორი მშვიდი საძინებელი და მისაღები ოთახი სრიალის შემდეგ გრძელი საღამოებისთვის. გონდოლის სადგური ქუჩის მეორე მხარესაა.",
      ru: "Большие окна, две тихие спальни и гостиная для долгих вечеров после катания. Станция гондолы — через дорогу.",
    },
    highlights: {
      en: ["Sleeps up to 5: two bedrooms plus a sofa bed.", "Fully equipped kitchen with dishwasher.", "Washer, so you can pack light."],
      ka: ["5 სტუმრამდე: ორი საძინებელი და გასაშლელი დივანი.", "სრულად აღჭურვილი სამზარეულო ჭურჭლის სარეცხი მანქანით.", "სარეცხი მანქანა — შეგიძლია მსუბუქად ჩაალაგო."],
      ru: ["До 5 гостей: две спальни и диван-кровать.", "Полностью оборудованная кухня с посудомойкой.", "Стиральная машина — можно взять меньше вещей."],
    },
    priceUsd: 120,
    bedrooms: 2,
    beds: 3,
    bathrooms: 1,
    guests: 5,
    gondolaMeters: 80,
    location: { lat: 42.4621, lng: 44.4742 },
    amenities: [...base, "washer", "dishwasher", "elevator", "mountainView", "coffee", "crib", "iron", "microwave"],
    images: [photos.c, photos.f, photos.e, photos.d, photos.j, photos.b, photos.l],
  },
  {
    id: "cozy-loft-fireplace",
    title: { en: "Cozy Loft with Fireplace", ka: "მყუდრო ლოფტი ბუხრით", ru: "Уютный лофт с камином" },
    description: {
      en: "A two-level loft with a real fireplace and wooden stairs up to the bedroom. Quiet street, five minutes' walk to the lift.",
      ka: "ორსართულიანი ლოფტი ნამდვილი ბუხრით და ხის კიბით საძინებლამდე. მშვიდი ქუჩა, საბაგირომდე ხუთი წუთის სავალი.",
      ru: "Двухуровневый лофт с настоящим камином и деревянной лестницей в спальню. Тихая улица, пять минут пешком до подъёмника.",
    },
    highlights: {
      en: ["Sleeps up to 4: a double bed upstairs and a sofa bed below.", "Wood-burning fireplace, firewood included.", "Desk by the window if you need to work."],
      ka: ["4 სტუმრამდე: ორადგილიანი საწოლი ზემოთ და გასაშლელი დივანი ქვემოთ.", "შეშის ბუხარი, შეშა ფასში შედის.", "სამუშაო მაგიდა ფანჯარასთან."],
      ru: ["До 4 гостей: двуспальная кровать наверху и диван-кровать внизу.", "Дровяной камин, дрова включены.", "Рабочий стол у окна."],
    },
    priceUsd: 95,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    guests: 4,
    gondolaMeters: 400,
    location: { lat: 42.4781, lng: 44.4793 },
    amenities: [...base, "fireplace", "workspace", "washer", "coffee", "parking", "mountainView"],
    images: [photos.i, photos.g, photos.j, photos.e, photos.k, photos.h],
  },
  {
    id: "family-apartment-panorama",
    title: {
      en: "Family Apartment with Mountain Panorama",
      ka: "საოჯახო ბინა მთის პანორამით",
      ru: "Семейные апартаменты с панорамой гор",
    },
    description: {
      en: "Three bedrooms, two bathrooms and a long balcony looking over the Caucasus. Room for the whole family and their skis.",
      ka: "სამი საძინებელი, ორი სააბაზანო და გრძელი აივანი კავკასიონის ხედით. ადგილი მთელი ოჯახისთვის და მათი თხილამურებისთვის.",
      ru: "Три спальни, две ванные и длинный балкон с видом на Кавказ. Место для всей семьи и их лыж.",
    },
    highlights: {
      en: ["Sleeps up to 7 in three bedrooms.", "Two bathrooms, one with a bathtub.", "Baby crib and high chair on request."],
      ka: ["7 სტუმრამდე სამ საძინებელში.", "ორი სააბაზანო, ერთი აბაზანით.", "ბავშვის საწოლი და სკამი მოთხოვნით."],
      ru: ["До 7 гостей в трёх спальнях.", "Две ванные комнаты, в одной — ванна.", "Детская кроватка и стульчик по запросу."],
    },
    priceUsd: 160,
    bedrooms: 3,
    beds: 4,
    bathrooms: 2,
    guests: 7,
    gondolaMeters: 250,
    location: { lat: 42.4764, lng: 44.4824 },
    amenities: [...base, "washer", "dishwasher", "balcony", "mountainView", "crib", "bathtub", "elevator", "parking", "firstAid", "iron"],
    images: [photos.k, photos.f, photos.b, photos.e, photos.j, photos.c, photos.l],
  },
  {
    id: "ski-in-studio",
    title: { en: "Ski-In Studio Next to the Lift", ka: "სტუდიო საბაგიროს გვერდით", ru: "Студия у самого подъёмника" },
    description: {
      en: "Click into your skis at the door. A compact, warm studio for two, forty metres from the lift.",
      ka: "თხილამურები კართანვე ჩაიცვი. კომპაქტური, თბილი სტუდიო ორისთვის, საბაგიროდან ორმოცი მეტრში.",
      ru: "Надевайте лыжи прямо у двери. Компактная тёплая студия для двоих в сорока метрах от подъёмника.",
    },
    highlights: {
      en: ["Sleeps 2 in a queen bed.", "Heated boot rack by the entrance.", "Espresso machine for early starts."],
      ka: ["2 სტუმარი, დიდი ორადგილიანი საწოლი.", "ფეხსაცმლის გამათბობელი შესასვლელთან.", "ესპრესოს აპარატი ადრეული დილისთვის."],
      ru: ["2 гостя, большая двуспальная кровать.", "Сушилка для ботинок у входа.", "Кофемашина для ранних подъёмов."],
    },
    priceUsd: 70,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    guests: 2,
    gondolaMeters: 40,
    location: { lat: 42.4642, lng: 44.4734 },
    amenities: [...base, "coffee", "elevator", "mountainView", "microwave"],
    images: [photos.h, photos.j, photos.a, photos.e, photos.l],
  },
  {
    id: "quiet-one-bedroom",
    title: {
      en: "Quiet 1 Bedroom with Kitchen",
      ka: "მშვიდი ერთსაძინებლიანი ბინა სამზარეულოთი",
      ru: "Тихая квартира с 1 спальней и кухней",
    },
    description: {
      en: "Away from the busy lift area, with a proper kitchen and a separate bedroom. Good for longer stays and for people who like to sleep in.",
      ka: "ხალხმრავალი საბაგიროს მიდამოებიდან მოშორებით, ნამდვილი სამზარეულოთი და ცალკე საძინებლით. კარგია ხანგრძლივი დასვენებისთვის.",
      ru: "В стороне от шумной зоны подъёмников, с полноценной кухней и отдельной спальней. Хорошо для долгого отдыха.",
    },
    highlights: {
      en: ["Sleeps up to 3.", "Full kitchen with oven and dishwasher.", "Free parking in front of the building."],
      ka: ["3 სტუმრამდე.", "სრული სამზარეულო ღუმელით და ჭურჭლის სარეცხი მანქანით.", "უფასო პარკინგი შენობის წინ."],
      ru: ["До 3 гостей.", "Полная кухня с духовкой и посудомойкой.", "Бесплатная парковка у дома."],
    },
    priceUsd: 80,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    guests: 3,
    gondolaMeters: 600,
    location: { lat: 42.479, lng: 44.4832 },
    amenities: [...base, "dishwasher", "washer", "parking", "workspace", "iron"],
    images: [photos.d, photos.e, photos.f, photos.l, photos.j],
  },
  {
    id: "duplex-for-groups",
    title: { en: "Spacious Duplex for Groups", ka: "ფართო დუპლექსი ჯგუფებისთვის", ru: "Просторный дуплекс для компаний" },
    description: {
      en: "Two floors, three bedrooms and a long dining table for eight. Made for groups of friends who ski together and cook together.",
      ka: "ორი სართული, სამი საძინებელი და გრძელი სასადილო მაგიდა რვა ადამიანისთვის. შექმნილია მეგობრებისთვის, ვინც ერთად სრიალებს და ერთად ამზადებს.",
      ru: "Два этажа, три спальни и длинный обеденный стол на восемь человек. Для компаний, которые вместе катаются и вместе готовят.",
    },
    highlights: {
      en: ["Sleeps up to 8 in three bedrooms.", "Two bathrooms and a washer.", "Large ski room on the ground floor."],
      ka: ["8 სტუმრამდე სამ საძინებელში.", "ორი სააბაზანო და სარეცხი მანქანა.", "დიდი სათხილამურო ოთახი პირველ სართულზე."],
      ru: ["До 8 гостей в трёх спальнях.", "Две ванные и стиральная машина.", "Большая лыжная комната на первом этаже."],
    },
    priceUsd: 210,
    bedrooms: 3,
    beds: 5,
    bathrooms: 2,
    guests: 8,
    gondolaMeters: 300,
    location: { lat: 42.4758, lng: 44.4789 },
    amenities: [...base, "washer", "dishwasher", "fireplace", "parking", "mountainView", "balcony", "firstAid", "coffee", "iron"],
    images: [photos.g, photos.i, photos.m, photos.j, photos.e, photos.k, photos.f],
  },
  {
    id: "modern-two-bedroom",
    title: {
      en: "Modern 2 Bedroom near the Gondola",
      ka: "თანამედროვე ორსაძინებლიანი ბინა გონდოლასთან",
      ru: "Современные апартаменты с 2 спальнями у гондолы",
    },
    description: {
      en: "Freshly renovated, with soft light, warm floors and a view of the slopes from the living room. Two minutes to the gondola.",
      ka: "ახლად გარემონტებული, რბილი განათებით, თბილი იატაკით და ფერდობის ხედით მისაღებიდან. გონდოლამდე ორი წუთი.",
      ru: "Свежий ремонт, мягкий свет, тёплые полы и вид на склоны из гостиной. Две минуты до гондолы.",
    },
    highlights: {
      en: ["Sleeps up to 6: two bedrooms plus a sofa bed.", "Heated floors throughout.", "Fast Wi-Fi and a workspace."],
      ka: ["6 სტუმრამდე: ორი საძინებელი და გასაშლელი დივანი.", "იატაკის გათბობა მთელ ბინაში.", "სწრაფი Wi-Fi და სამუშაო ადგილი."],
      ru: ["До 6 гостей: две спальни и диван-кровать.", "Тёплые полы во всей квартире.", "Быстрый Wi-Fi и рабочее место."],
    },
    priceUsd: 135,
    bedrooms: 2,
    beds: 3,
    bathrooms: 1,
    guests: 6,
    gondolaMeters: 120,
    location: { lat: 42.4613, lng: 44.4723 },
    amenities: [...base, "washer", "dishwasher", "workspace", "elevator", "mountainView", "coffee", "iron", "microwave"],
    images: [photos.m, photos.b, photos.f, photos.e, photos.j, photos.c],
  },
];
