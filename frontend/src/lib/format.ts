export const TIMEZONE = "Africa/Lubumbashi";
export const WEDDING_START = "2027-02-19T10:00:00+02:00";

const time = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE });
const longDate = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TIMEZONE,
});

/** 10h00 */
export function formatTime(iso: string): string {
  return time.format(new Date(iso)).replace(":", "h");
}

/** « 10h00 – 14h00 » ou « À partir de 20h00 » */
export function formatSlot(start: string, end: string | null): string {
  return end ? `${formatTime(start)} – ${formatTime(end)}` : `À partir de ${formatTime(start)}`;
}

/** vendredi 19 février 2027 */
export function formatLongDate(iso: string): string {
  return longDate.format(new Date(iso));
}
