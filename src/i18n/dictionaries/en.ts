import type { Amenity } from "@/lib/listings";
/** Plural forms per language: English uses one/other, Russian one/few/many, Georgian only other. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string;
};

const en = {
  meta: {
    title: "Gudauri Stay — apartments for rent in Gudauri",
    description:
      "Cozy apartments in Gudauri, a few steps from the slopes. Book your stay and an optional airport transfer.",
  },
  nav: {
    stays: "Stays",
    services: "Services",
    owners: "For owners",
    contact: "Contact",
    menu: "Menu",
    close: "Close",
  },
  header: {
    currency: "Currency",
    language: "Language",
  },
  hero: {
    title: "Your home in the mountains",
  },
  search: {
    dates: "Dates",
    addDates: "Add dates",
    guests: "Guests",
    addGuests: "Add guests",
    search: "Search",
    checkIn: "Check-in",
    checkOut: "Check-out",
    adults: "Adults",
    adultsHint: "Ages 13 or above",
    children: "Children",
    childrenHint: "Ages 2–12",
    clear: "Clear",
    done: "Done",
    nights: { one: "night", other: "nights" } as PluralForms,
    selectCheckIn: "Pick your check-in date",
    addDate: "Add date",
    selectCheckOut: "Now pick your check-out date",
    decrease: "Decrease",
    increase: "Increase",
    close: "Close",
  },
  stays: {
    metaDescription:
      "Apartments for rent in Gudauri, Georgia, a short walk from the gondola and ski slopes. See photos, prices and free dates, and book directly with the host.",
    title: "Stays in Gudauri",
    all: "All stays",
    perNight: "a night",
    book: "Book",
    bedrooms: { one: "bedroom", other: "bedrooms" } as PluralForms,
    /** Shown instead of "0 bedrooms". */
    studio: "Studio",
    comingSoon: "New apartments are on their way. Check back soon.",
    beds: { one: "bed", other: "beds" } as PluralForms,
    guests: { one: "guest", other: "guests" } as PluralForms,
    toGondola: "to the gondola",
    prevPhoto: "Previous photo",
    nextPhoto: "Next photo",
  },
  filters: {
    filters: "Filters",
    sort: "Sort",
    sortOptions: {
      recommended: "Recommended",
      priceAsc: "Price: low to high",
      priceDesc: "Price: high to low",
      gondola: "Closest to the gondola",
    },
    price: "Price per night",
    minimum: "Lowest",
    maximum: "Highest",
    amenities: "Amenities",
    showLess: "Show less",
    bedrooms: "Bedrooms",
    any: "Any",
    gondola: "Distance to the gondola",
    gondolaWithin: "Up to {distance}",
    clearAll: "Clear all",
    show: "Show {n} {stays}",
    count: "{n} {stays}",
    stayForms: { one: "stay", other: "stays" } as PluralForms,
    noResults: "No stays match these filters. Try removing one.",
    clearFilters: "Clear filters",
    remove: "Remove",
    close: "Close",
  },
  services: {
    title: "Additional services",
    pageTitle: "Services",
    metaDescription:
      "Airport transfers, ski and snowboard rental and ski lessons for your stay in Gudauri.",
    all: "All services",
    askOther: "Ask about something else",
    moreTitle: "Something not on this list?",
    moreText:
      "A late checkout, a baby cot, groceries in the fridge before you arrive, a table for dinner. Ask. The answer is usually yes.",
    askUs: "Ask us",
    askTitle: "Ask us anything",
    askIntro: "Choose how to reach us and we'll get back to you soon.",
    askMessage: "Hi! I have a question about {service}.",
    askGeneral: "Hi! I have a question.",
    askSubject: "Question: {service}",
    oneWay: "One way",
    roundTrip: "Round trip",
    perCar: "per car",
    prev: "Previous photo",
    next: "Next photo",
    items: {
      transfer: {
        title: "Airport transfers",
        text: "From Tbilisi or Kutaisi airport straight to your door, and back. Add it to your stay or book it on its own.",
        lead: "A driver meets you at Tbilisi or Kutaisi airport and takes you straight to the apartment, at a price fixed when you book.",
        body: [
          "Send us your flight number and we'll keep an eye on it. If you land late, the driver waits, and the price stays the same.",
          "The drive from Tbilisi takes about two and a half hours up the Georgian Military Road. Ask and we'll stop at Ananuri fortress on the way.",
        ],
        listTitle: "What's included",
        list: [
          {
            title: "Met at arrivals",
            text: "Your driver waits inside the terminal with your name on a sign.",
          },
          {
            title: "A fixed price",
            text: "Per car, not per person, agreed when you book. Nothing extra for delays.",
          },
          {
            title: "Room for skis",
            text: "Tell us about skis and boards and we'll send a car they fit in.",
          },
          {
            title: "The way back",
            text: "Book both legs at once and the car is outside on the morning you leave.",
          },
        ],
      },
      rental: {
        title: "Ski & snowboard rental",
        text: "Skis, boards, boots and helmets, fitted and brought to your apartment.",
        lead: "Skis, snowboards, boots and helmets fitted for you and waiting at the apartment, so your first morning isn't spent in a rental queue.",
        body: [
          "Send us your height, weight, shoe size and level when you book. Everything is ready on the day you arrive and collected when you leave.",
          "Rent for the whole stay or just a few days. If something doesn't fit, we swap it.",
        ],
        listTitle: "What you can rent",
        list: [
          {
            title: "Skis & boots",
            text: "From easy-turning beginner skis to stiffer ones for the red runs.",
          },
          {
            title: "Snowboards",
            text: "Boards, bindings and boots, set up for regular or goofy.",
          },
          {
            title: "Helmets & goggles",
            text: "Helmets for everyone, goggles for flat-light days.",
          },
          {
            title: "Kids' sizes",
            text: "Small skis, boots and helmets for children from about four.",
          },
        ],
      },
      instructors: {
        title: "Ski instructors",
        text: "Patient instructors for first-timers and confident riders alike.",
        lead: "Private lessons with patient instructors who speak English, Russian or Georgian.",
        body: [
          "Book an hour, a morning or a full day. Your instructor meets you at the gondola, a short walk from the apartment.",
          "In January and February, it's best to ask a few days ahead.",
        ],
        listTitle: "Lessons",
        list: [
          {
            title: "First time on skis",
            text: "From putting the skis on to your first green run, without the fear.",
          },
          {
            title: "Children",
            text: "Short, playful lessons with instructors who are good with kids.",
          },
          {
            title: "Snowboarding",
            text: "Falling leaf to linked turns, usually in two or three mornings.",
          },
          {
            title: "Off-piste",
            text: "Gudauri's freeride is famous. Go with someone who knows where it's safe.",
          },
        ],
      },
    },
  },
  owners: {
    eyebrow: "For owners",
    title: "Own an apartment in Gudauri?",
    text: "We look after it like it's our own and send you the income every month.",
    cta: "See how it works",
    points: [
      {
        title: "Listed everywhere",
        text: "On Airbnb, Booking.com and our own site, priced for each season.",
      },
      {
        title: "Guests handled",
        text: "Check-ins, questions and late-night messages. We answer, not you.",
      },
      {
        title: "Cleaned and cared for",
        text: "Fresh linen after every stay and quick repairs when needed.",
      },
      {
        title: "Paid monthly",
        text: "One transfer a month with a clear statement.",
      },
    ],
  },
  ownersPage: {
    metaTitle: "For owners",
    metaDescription:
      "Full management for your apartment in Gudauri: listings, pricing, guests, cleaning and a monthly payout.",
    title: "Full management for your apartment in Gudauri",
    getInTouch: "Get in touch",
    platformsTitle:
      "Professional photos, a great listing and a place on every major booking site.",
    platformsText:
      "One shared calendar for all of them. A booking on one site blocks the same dates everywhere else, so there are no double bookings.",
    pricingTitle: "Price optimisation",
    pricingText:
      "Prices set for every week of the season: higher for New Year and the February holidays, lower on quiet weeks, so the apartment stays booked.",
    cleaningTitle: "Cleaning and maintenance",
    cleaningChecks: [
      "Fresh linen after every guest",
      "Cleaning and restocking",
      "Repairs and maintenance handled by us",
    ],
    cleaningText:
      "Cleaning after every stay, with repairs and maintenance taken care of for you.",
    paidTitle: "Paid once a month",
    nights: { one: "{n} night", other: "{n} nights" } as PluralForms,
    received: "Received",
    yourAccount: "Your account",
    paidText:
      "We collect payments from every booking site and send your earnings once a month, in GEL, with one clear statement.",
    guestsTitle: "We look after the guests",
    guestsText:
      "Questions before arrival, check-in, a heater that won't turn on at midnight. Guests message us, not you.",
    chatToday: "Today 14:02",
    chatQuestion: "What time can we check in?",
    chatRead: "Read 14:02",
    chatAnswer:
      "From 3pm. Your door code and directions arrive the day before.",
    talkTitle: "Talk to us about your apartment",
    callUs: "Or call us",
    hours: "10:00 to 18:00, every day",
    form: {
      name: "Your name",
      email: "Email",
      phone: "Phone",
      countryCode: "Country code",
      optional: "optional",
      message: "Message",
      messagePlaceholder:
        "Where is the apartment, how many bedrooms, is it rented out already?",
      send: "Send",
      sending: "Sending…",
      sentTitle: "Thank you!",
      sentText: "We've got your message and will get back to you soon.",
      invalid: "Please add your name and a valid email.",
      error:
        "Something went wrong. Please call us or message us on WhatsApp instead.",
    },
  },
  contactPage: {
    metaTitle: "Contact",
    metaDescription:
      "WhatsApp, Telegram, phone, email, Instagram or Facebook: reach Gudauri Stay however suits you.",
    title: "Get in touch",
    intro:
      "Questions about a stay, a transfer or your apartment? Message us wherever suits you. A real person answers.",
    call: "Call us",
    email: "Email",
    fastest: "Fastest reply",
    hours: "Calls 10:00 to 18:00 every day, messages any time.",
    whereTitle: "Where we are",
    openMap: "Open in Google Maps",
    ownersText: "Own an apartment in Gudauri?",
    ownersLink: "Tell us about it",
  },
  stay: {
    breadcrumb: "Stays",
    place: "Gudauri",
    entireApartment: "Entire apartment",
    bathrooms: { one: "bathroom", other: "bathrooms" } as PluralForms,
    share: "Share",
    copied: "Link copied",
    showAllPhotos: "Show all photos",
    close: "Close",
    whatsHere: "What's here",
    showAllAmenities: "Show all amenities",
    apartment: "The apartment",
    area: "The area",
    areaText: [
      "The nearest gondola station is {distance} away, roughly {minutes} min on foot.",
      "Shops, cafés, ski rental and the ski school are all a short walk away.",
    ],
    gettingHere: "Getting here",
    gettingHereText:
      "Most guests fly into Tbilisi (about 2.5 hours by car) or Kutaisi (about 4 hours). We can pick you up at the airport and drive you to the door; just choose a transfer when you book. In heavy snow the road over the pass can close for a few hours, and we'll keep you posted.",
    howWeHost: "How we host",
    howWeHostText:
      "We're on WhatsApp from 9:00 until midnight and usually reply within minutes. Check-in is self check-in with a key box, so late arrivals are no problem.",
    goodToKnow: "Good to know",
    goodToKnowItems: [
      "Towels, bed linen and a starter set of toiletries are provided.",
      "There's a ski room or ski storage in every building.",
      "Mountain weather changes fast. We'll share road and lift updates during your stay.",
      "Short power or water cuts occasionally happen across the resort. If they do, we'll help.",
    ],
    houseRules: "House rules",
    houseRulesItems: [
      "Check-in from 15:00, check-out by 11:00.",
      "No smoking inside the apartment.",
      "No parties. Quiet hours after 22:00.",
      "Pets only by prior agreement.",
      "Please leave ski boots at the entrance.",
    ],
    policies: "Policies",
    cancellation: "Cancellation",
    cancellationText:
      "Free cancellation up to 7 days before arrival. After that, the first night is charged and the rest is refunded.",
    payment: "Payment",
    paymentText:
      "We confirm your dates on WhatsApp first. A 30% deposit then secures the booking, and the rest is paid on arrival.",
    approxLocation: "Approximate location",
    openMap: "Open in Google Maps",
    addDatesForPrices: "Add dates for prices",
    from: "from",
    checkAvailability: "Check availability",
    requestToBook: "Request to book",
    transfer: "Airport transfer",
    transferHint: "Tbilisi airport ⇄ your door, per car",
    transferNone: "No, thanks",
    transferOneWay: "One way",
    transferRound: "Round trip",
    total: "Total",
    noCharge:
      "Sending a request is free. We'll confirm availability in the chat you choose, usually within the hour.",
    maxGuests: "This apartment fits up to {n} guests.",
    requestMessage:
      'Hi! I\'d like to book "{title}".\nDates: {checkIn} – {checkOut} ({nights})\nGuests: {guests}\nAirport transfer: {transfer}\nEstimated total: {total}\n{url}',
    request: {
      title: "How would you like to book?",
      intro:
        "Choose how to reach us. Your dates, guests and total go with the message.",
      whatsapp: "Message ready to send",
      email: "Email ready to send",
      paste: "We copy your details, you paste them in the chat",
      call: "Call us",
      copy: "Copy booking details",
      copied: "Copied",
      emailLabel: "Email",
      emailSubject: "Booking request: {title}",
    },
    photo: "Photo",
  },
  amenities: {
    wifi: "Wi-Fi",
    kitchen: "Kitchen",
    heating: "Heating",
    washer: "Washer",
    tv: "TV",
    elevator: "Elevator",
    fridge: "Refrigerator",
    hotWater: "Hot water",
    linens: "Bed linen",
    toiletries: "Toiletries",
    parking: "Free parking",
    skiStorage: "Ski storage",
    balcony: "Balcony",
    mountainView: "Mountain view",
    fireplace: "Fireplace",
    dishwasher: "Dishwasher",
    coffee: "Coffee maker",
    hairdryer: "Hair dryer",
    iron: "Iron",
    workspace: "Workspace",
    crib: "Baby crib",
    smokeAlarm: "Smoke alarm",
    firstAid: "First aid kit",
    selfCheckIn: "Self check-in",
    microwave: "Microwave",
    bathtub: "Bathtub",
  } satisfies Record<Amenity, string>,
  footer: {
    about:
      "Cozy apartments in Gudauri, close to the slopes in winter and the trails in summer.",
    explore: "Explore",
    contact: "Contact",
    follow: "Follow us",
    address: "Gudauri, Kazbegi district, Georgia",
    rights: "All rights reserved.",
  },
};

export default en;
export type Dictionary = typeof en;
