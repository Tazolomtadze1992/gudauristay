/**
 * Just enough iCalendar (RFC 5545) to sync availability with Airbnb and Booking.com: both publish
 * each booking or blocked period as a VEVENT with all-day DTSTART / DTEND, where DTEND is the
 * check-out day (exclusive).
 */

export type Stay = { start: string; end: string };

/** "20261210" or "20261210T140000Z" → "2026-12-10". */
function toIsoDay(value: string): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})/.exec(value.trim());
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** Reads the bookings out of an .ics file. Unknown or broken events are skipped. */
export function parseIcs(text: string): Stay[] {
  // Long lines are folded: a line starting with a space or tab continues the previous one.
  const lines = text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const stays: Stay[] = [];
  let current: Partial<Stay> | null = null;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") current = {};
    else if (line === "END:VEVENT") {
      if (current?.start) {
        // An event without an end blocks just its first night.
        const end = current.end && current.end > current.start ? current.end : nextDay(current.start);
        stays.push({ start: current.start, end });
      }
      current = null;
    } else if (current) {
      const colon = line.indexOf(":");
      if (colon < 0) continue;
      const name = line.slice(0, colon).split(";")[0].toUpperCase();
      const day = toIsoDay(line.slice(colon + 1));
      if (!day) continue;
      if (name === "DTSTART") current.start = day;
      else if (name === "DTEND") current.end = day;
    }
  }
  return stays;
}

export function nextDay(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Every night (by its date) covered by the stays. */
export function nightsOf(stays: Stay[]): string[] {
  const nights = new Set<string>();
  for (const { start, end } of stays) {
    // Guard against a malformed feed running for years.
    for (let d = start, i = 0; d < end && i < 400; d = nextDay(d), i++) nights.add(d);
  }
  return [...nights].sort();
}

/** Joins consecutive nights back into stays ({ start, end = day after the last night }). */
export function staysOf(nights: string[]): Stay[] {
  const sorted = [...new Set(nights)].sort();
  const stays: Stay[] = [];
  for (const night of sorted) {
    const last = stays.at(-1);
    if (last && last.end === night) last.end = nextDay(night);
    else stays.push({ start: night, end: nextDay(night) });
  }
  return stays;
}

const compact = (iso: string) => iso.replaceAll("-", "");

/** An .ics calendar that Airbnb / Booking.com can import: one "Not available" event per stay. */
export function buildIcs(calendarName: string, idPrefix: string, stays: Stay[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gudauri Stays//Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${calendarName}`,
    ...stays.flatMap((s) => [
      "BEGIN:VEVENT",
      `UID:${idPrefix}-${s.start}@gudauristay.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(s.start)}`,
      `DTEND;VALUE=DATE:${compact(s.end)}`,
      "SUMMARY:Not available",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
