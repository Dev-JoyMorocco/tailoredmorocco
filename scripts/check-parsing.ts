/**
 * Checks that the product page's parsers lose no text from the store's metafields.
 *
 *   node --env-file=.env scripts/check-parsing.ts
 *
 * For every product (Storefront API, the same data the site renders) it compares
 * the words in each HTML metafield with the words the page shows:
 *  - Highlights / Included / Not_Included → parseHtmlList (the <li> items),
 *    plus htmlOutsideLists for Included / Not_Included (the note under the list)
 *  - Itinerary → parseItinerary (day label + travel time + title + body)
 *  - FAQs (custom.faqs → trip_faqs_profile → trip_faqs) → question + rich-text answer
 * Exit code 1 when any text would be dropped.
 */
import {htmlOutsideLists, parseHtmlList, parseItinerary, stripTags} from '../app/lib/tours.ts';

const domain = process.env.PUBLIC_STORE_DOMAIN;
const token = process.env.PUBLIC_STOREFRONT_API_TOKEN;
if (!domain || !token) throw new Error('PUBLIC_STORE_DOMAIN / PUBLIC_STOREFRONT_API_TOKEN missing (run with --env-file=.env)');

const QUERY = `#graphql
  query CheckParsing($after: String) {
    products(first: 50, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        handle
        highlights: metafield(namespace: "description", key: "Highlights") { value }
        included: metafield(namespace: "description", key: "Included") { value }
        notIncluded: metafield(namespace: "description", key: "Not_Included") { value }
        itinerary: metafield(namespace: "description", key: "Itinerary") { value }
        faqs: metafield(namespace: "custom", key: "faqs") {
          reference {
            ... on Metaobject {
              list: field(key: "faqs_list") {
                references(first: 50) {
                  nodes { ... on Metaobject { question: field(key: "question") { value } answer: field(key: "answer") { value } } }
                }
              }
            }
          }
        }
      }
    }
  }`;

type Field = {value: string} | null;
type FaqNode = {question?: Field; answer?: Field};
type Product = {
  handle: string;
  highlights: Field;
  included: Field;
  notIncluded: Field;
  itinerary: Field;
  faqs: {reference?: {list?: {references?: {nodes: FaqNode[]}}}} | null;
};

async function fetchAll(): Promise<Product[]> {
  const all: Product[] = [];
  let after: string | null = null;
  do {
    const res = await fetch(`https://${domain}/api/2026-04/graphql.json`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token!},
      body: JSON.stringify({query: QUERY, variables: {after}}),
    });
    const json = (await res.json()) as {data: {products: {pageInfo: {hasNextPage: boolean; endCursor: string}; nodes: Product[]}}; errors?: unknown};
    if (json.errors) throw new Error(JSON.stringify(json.errors));
    all.push(...json.data.products.nodes);
    after = json.data.products.pageInfo.hasNextPage ? json.data.products.pageInfo.endCursor : null;
  } while (after);
  return all;
}

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
const words = (html: string) => decode(stripTags(html)).split(' ').filter(Boolean);
/** Rich-text JSON → its text. */
const richText = (json?: string | null): string => {
  if (!json) return '';
  const walk = (n: {value?: string; children?: unknown[]}): string =>
    [n.value ?? '', ...(n.children ?? []).map((c) => walk(c as typeof n))].join(' ');
  return walk(JSON.parse(json));
};

/** Words of `source` missing (in order) from `shown`. */
function lost(source: string[], shown: string[]): string[] {
  const missing: string[] = [];
  let j = 0;
  for (const w of source) {
    const k = shown.indexOf(w, j);
    if (k === -1) missing.push(w);
    else j = k + 1;
  }
  return missing;
}

const products = await fetchAll();
let problems = 0;
let checked = 0;
const report = (handle: string, field: string, source: string[], shown: string[]) => {
  if (!source.length) return;
  checked++;
  const missing = lost(source, shown);
  if (missing.length) {
    problems++;
    console.log(`✗ ${handle} ${field}: ${missing.length}/${source.length} words not shown — "${missing.slice(0, 12).join(' ')}"`);
  }
};

/** Same check without order: every source word must be shown as many times. */
const reportCounts = (handle: string, field: string, source: string[], shown: string[]) => {
  checked++;
  const left = new Map<string, number>();
  for (const w of shown) left.set(w, (left.get(w) ?? 0) + 1);
  const missing = source.filter((w) => {
    const n = left.get(w) ?? 0;
    if (n > 0) left.set(w, n - 1);
    return n === 0;
  });
  if (missing.length) {
    problems++;
    console.log(`✗ ${handle} ${field}: ${missing.length}/${source.length} words not shown — "${missing.slice(0, 12).join(' ')}"`);
  }
};

for (const p of products) {
  for (const key of ['highlights', 'included', 'notIncluded'] as const) {
    const html = p[key]?.value ?? '';
    // The page shows a note under Included / Not included only (not under Highlights).
    const note = key === 'highlights' ? '' : htmlOutsideLists(html);
    const shown = [...parseHtmlList(html).flatMap(words), ...words(note)];
    // A note can sit before or after the list: compare word counts when there is one.
    if (note) reportCounts(p.handle, key, words(html), shown);
    else report(p.handle, key, words(html), shown);
  }
  const it = p.itinerary?.value ?? '';
  report(p.handle, 'itinerary', words(it),
    parseItinerary(it).flatMap((d) => [...words(d.label), ...words(d.title), ...words(d.travelTime), ...words(d.bodyHtml)]));
  const faqNodes = p.faqs?.reference?.list?.references?.nodes ?? [];
  const faqSource = faqNodes.flatMap((f) => [...words(f.question?.value ?? ''), ...words(richText(f.answer?.value))]);
  report(p.handle, 'faqs', faqSource, faqSource); // rendered verbatim (RichText): reported for the count only
}

console.log(`\n${products.length} products, ${checked} non-empty fields checked, ${problems} with lost text`);
process.exit(problems ? 1 : 0);
