/** Admin panel text. The owner reads Georgian, so the panel is Georgian only. */
export const t = {
  panel: "მართვის პანელი",
  signOut: "გასვლა",
  back: "ყველა ბინა",
  notConfigured: "მონაცემთა ბაზა ჯერ არ არის დაკავშირებული.",

  login: {
    title: "შესვლა",
    email: "ელფოსტა",
    password: "პაროლი",
    signIn: "შესვლა",
    wrong: "ელფოსტა ან პაროლი არასწორია.",
    notAllowed: "ამ ელფოსტით შესვლა არ შეიძლება.",
    forgot: "პაროლი დაგავიწყდათ? მოითხოვეთ ახალი ბმული საიტის ადმინისტრატორისგან.",
  },

  setPassword: {
    title: "შექმენით პაროლი",
    intro: "ეს პაროლი დაგჭირდებათ მართვის პანელში შესასვლელად.",
    password: "ახალი პაროლი",
    repeat: "გაიმეორეთ პაროლი",
    rule: "მინიმუმ 8 სიმბოლო.",
    save: "შენახვა და შესვლა",
    tooShort: "პაროლი უნდა იყოს მინიმუმ 8 სიმბოლო.",
    mismatch: "პაროლები არ ემთხვევა.",
    failed: "პაროლი ვერ შეინახა. სცადეთ თავიდან.",
    expired: "ეს ბმული აღარ მოქმედებს. მოითხოვეთ ახალი ბმული საიტის ადმინისტრატორისგან.",
  },

  home: {
    title: "ბინები",
    perNight: "ღამე",
    calendar: "კალენდარი",
    nextStays: "მომავალი დაკავებული ღამეები: {n}",
    synced: "სინქრონიზებულია",
    syncProblem: "სინქრონიზაციის შეცდომა",
    notSynced: "Airbnb / Booking.com არ არის დაკავშირებული",
  },

  calendar: {
    weekdays: ["ორშ", "სამ", "ოთხ", "ხუთ", "პარ", "შაბ", "კვი"],
    prev: "წინა თვე",
    next: "შემდეგი თვე",
    hint: "დააჭირეთ პირველ და ბოლო ღამეს, რომ რამდენიმე დღე ერთად აირჩიოთ.",
    legend: { free: "თავისუფალი", blocked: "დაბლოკილი", special: "სხვა ფასი" },
    selected: "არჩეულია {n} ღამე",
    selectedOne: "არჩეულია 1 ღამე",
    block: "დაბლოკვა",
    unblock: "გახსნა",
    price: "ფასი ღამეში ($)",
    savePrice: "ფასის შენახვა",
    resetPrice: "ჩვეულებრივი ფასი",
    cancel: "გაუქმება",
    bookedElsewhere: "{site}-ზე დაჯავშნილ ღამეებს იქვე ცვლით.",
    saved: "შენახულია",
    failed: "ვერ შეინახა. სცადეთ თავიდან.",
  },

  sync: {
    title: "Airbnb და Booking.com",
    intro:
      "დააკავშირეთ კალენდრები ორივე მხრიდან და ერთი და იგივე ღამე ორჯერ ვეღარ დაიჯავშნება. ჯავშნები ავტომატურად განახლდება ყოველ რამდენიმე წუთში.",
    importStep: "1. {site}-ის კალენდრის ბმული",
    importHelp: {
      airbnb: "Airbnb → ბინა → Availability → Connect calendars → Export calendar. დააკოპირეთ ბმული და ჩასვით აქ.",
      booking: "Booking.com Extranet → Rates & Availability → Sync calendars → Export. დააკოპირეთ ბმული და ჩასვით აქ.",
    },
    placeholder: "https://…",
    save: "შენახვა",
    remove: "წაშლა",
    exportStep: "2. ეს ბმული ჩასვით {site}-ში",
    exportHelp: {
      airbnb: "Airbnb → Connect calendars → Import calendar → ჩასვით ბმული, სახელად დაარქვით „Gudauri Stays“.",
      booking: "Booking.com → Sync calendars → Import → ჩასვით ბმული.",
    },
    copy: "კოპირება",
    copied: "დაკოპირდა",
    lastSync: "ბოლოს განახლდა {time}",
    stays: "მომავალი ჯავშნები: {n}",
    error: "ბმული ვერ წავიკითხეთ ({error}). შეამოწმეთ, სწორად არის თუ არა ჩასმული.",
    badUrl: "ეს არ ჰგავს კალენდრის ბმულს. უნდა იწყებოდეს https://-ით.",
    syncNow: "ახლავე განახლება",
  },
} as const;

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

export const siteNames = { airbnb: "Airbnb", booking: "Booking.com" } as const;
