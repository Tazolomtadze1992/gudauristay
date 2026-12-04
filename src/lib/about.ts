import { sampleListings } from "./listings";

/**
 * Content for the About page that has to be real before it goes live.
 *
 * Every block marked `sample: true` is shown on the dev server only (with a "Sample" badge) and is
 * hidden on the live site, so made-up numbers, people or reviews can never be published by accident.
 * Replace the contents with the real ones and set `sample: false` to show a block on the live site.
 */
export const about = {
  stats: {
    sample: true,
    apartments: sampleListings.length,
    guests: "2,400+",
    rating: "4.9",
    since: 2019,
  },

  /** `role` is a key into `aboutPage.roles`; `languages` are ISO codes, shown as names in each language. */
  team: {
    sample: true,
    people: [
      { name: "Giorgi", role: "founder", languages: ["ka", "en", "ru"] },
      { name: "Nino", role: "guestCare", languages: ["ka", "en", "ru"] },
      { name: "Levan", role: "maintenance", languages: ["ka", "ru"] },
    ],
  },

  /** Paste real reviews from Airbnb or Booking.com, in the guest's own words. */
  reviews: {
    sample: true,
    items: [
      {
        text: "The apartment was warm and spotless, and the gondola really was two minutes away. Messages answered within minutes.",
        name: "Guest name",
        from: "Country",
        when: "February 2026",
      },
      {
        text: "They picked us up at Tbilisi airport at 3am and the skis were already waiting in the flat. Easiest ski trip we've had.",
        name: "Guest name",
        from: "Country",
        when: "January 2026",
      },
      {
        text: "Came in July for hiking and loved it. Great tips on where to go, and a cosy place to come back to.",
        name: "Guest name",
        from: "Country",
        when: "July 2025",
      },
    ],
  },
} as const;

/** Sample blocks are visible while developing and hidden in production builds. */
export const showBlock = (block: { sample: boolean }) => !block.sample || process.env.NODE_ENV !== "production";
