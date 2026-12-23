/**
 * Journeys = Shopify products. Journey details live in product metafields and
 * every field is optional: a section is hidden when its metafield is empty.
 *
 * Provisional keys (same data model as the source store; confirm against the
 * target store's metafield definitions — DESIGN.md › Data model):
 *
 * | Metafield                  | Shape                                         | Shown as                      |
 * | -------------------------- | --------------------------------------------- | ----------------------------- |
 * | custom.subtitle            | Single-line text                              | Hero subtitle                 |
 * | details.duration           | Text: 8 Days / 7 Nights                       | Hero + At A Glance "Duration" |
 * | custom.pace                | Text: Moderate to Relaxed                     | "Pace"                        |
 * | custom.ideal_for           | Text: Couples, Explorers                      | "Ideal For"                   |
 * | details.from / details.to_ | Text: Marrakech / Marrakech                   | "Starts/Ends"                 |
 * | description.Highlights     | HTML list <ul><li>…</li></ul>                 | About This Journey            |
 * | description.Itinerary      | HTML list, one <li> per day (parseItinerary)  | The Journey                   |
 * | description.Included       | HTML list                                     | What's Included               |
 * | description.Not_Included   | HTML list                                     | Not Included                  |
 * | custom.faqs                | Reference to a `trip_faqs_profile` metaobject | Frequently Asked Questions    |
 */

type Money = {amount?: string | null; currencyCode?: string | null};

/** "$4,250" — no decimals when the amount is whole; always grouped. */
export function formatPrice(money?: Money | null) {
  if (!money?.amount || !money.currencyCode) return '';
  const value = Number(money.amount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: money.currencyCode,
    useGrouping: true,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export type JourneyDay = {
  /** "Day 1" — empty when the source has no day tag. */
  label: string;
  title: string;
  /** "Approx. 6 hours of driving" */
  travelTime: string;
  bodyHtml: string;
};

export const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Inner HTML of each top-level <li>; [] when empty. */
export function parseHtmlList(html?: string | null): string[] {
  if (!html) return [];
  return [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((match) => match[1].trim())
    .filter(Boolean);
}

/**
 * HTML around the list (e.g. a closing "<p>And most importantly, Excellent
 * Service</p>" after the <ul>), or '' when there is no text outside it.
 * Shown under the list so no text is lost.
 */
export function htmlOutsideLists(html?: string | null): string {
  if (!html) return '';
  const rest = html.replace(/<(ul|ol)\b[^>]*>[\s\S]*?<\/\1>/gi, '').trim();
  return stripTags(rest) ? rest : '';
}

/**
 * Parse `description.Itinerary`. Each day is:
 *   <li><h3><small class="daystag">Day 1</small> Title</h3>
 *   <div class="tourduration">Approx. 6 hours</div> <p>…</p></li>
 * The tag and travel time are optional; everything else stays in the body,
 * so no text is lost (checked by scripts/check-parsing.ts).
 */
export function parseItinerary(html?: string | null): JourneyDay[] {
  const heading = /<h[2-4]\b[^>]*>([\s\S]*?)<\/h[2-4]>/i;
  const dayTag = /<small\b[^>]*>([\s\S]*?)<\/small>/i;
  const travel = /<div class=["']tourduration["'][^>]*>([\s\S]*?)<\/div>/i;
  return parseHtmlList(html).map((day) => {
    const headingHtml = day.match(heading)?.[1] ?? '';
    return {
      label: stripTags(headingHtml.match(dayTag)?.[1] ?? ''),
      title: stripTags(headingHtml.replace(dayTag, '')),
      travelTime: stripTags(day.match(travel)?.[1] ?? ''),
      bodyHtml: day.replace(heading, '').replace(travel, '').trim(),
    };
  });
}

/** "Day 4" → "04"; falls back to the position in the list. */
export function dayNumber(label: string, index: number) {
  const n = Number(label.match(/\d+/)?.[0] ?? index + 1);
  return String(n).padStart(2, '0');
}

/** Starts/Ends: "Marrakech" when both ends match, else "Fez → Marrakech". */
export function startsEnds(from?: string | null, to?: string | null) {
  const a = from?.trim();
  const b = to?.trim();
  if (a && b) return a.toLowerCase() === b.toLowerCase() ? a : `${a} → ${b}`;
  return a || b || '';
}

/** Facts shown in the hero boxes and in "At A Glance" (design labels). */
export function journeyFacts(product: {
  duration?: {value?: string | null} | null;
  pace?: {value?: string | null} | null;
  idealFor?: {value?: string | null} | null;
  from?: {value?: string | null} | null;
  to?: {value?: string | null} | null;
}) {
  return [
    {label: 'Duration', value: product.duration?.value ?? ''},
    {label: 'Pace', value: product.pace?.value ?? ''},
    {label: 'Ideal For', value: product.idealFor?.value ?? ''},
    {
      label: 'Starts/Ends',
      value: startsEnds(product.from?.value, product.to?.value),
    },
  ].filter((fact) => fact.value);
}

/** Travellers option values: "2" → "2 Travelers". */
export const optionValueLabel = (option: string, value: string) =>
  /travel+ers?|guests?|group/i.test(option) && /^\d+$/.test(value)
    ? `${value} ${value === '1' ? 'Traveler' : 'Travelers'}`
    : value;

/** The next 12 months, "September 2027", for the booking form. */
export function upcomingMonths(from: Date, count = 12) {
  return Array.from({length: count}, (_, i) => {
    const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i));
    return d.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  });
}
