#!/usr/bin/env node
/**
 * Import the marruecosatumedida export into tailoredmorocco.myshopify.com, in English.
 *
 *   node shopify-config/import-target.mjs <step> [--dry]
 *   steps: check | definitions | files | metaobjects | products | collections | pages | all
 *
 * --dry never contacts any store: it builds every input locally and reports
 * what would be created and which strings have no English original.
 *
 * Text: the source store is the Spanish translation of joymorocco-prod. Each
 * Spanish string is mapped back to its English original through the
 * translation pairs in ../marruecosatumedida/shopify-config/i18n (en-NN / es-NN,
 * same keys). Handles come from the original English resources.
 *
 * Safety:
 * - Every created resource is recorded in import-state.json (source id -> target id)
 *   and skipped on re-runs.
 * - Before creating, the target is listed: if a planned handle/type already exists
 *   and is not in import-state.json, the step stops without writing.
 * - On userErrors nothing is retried blindly: the next run lists the target first.
 * - Nothing is published to any sales channel here.
 */
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {TARGET_STORE, gql, paginate} from './lib/cli.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SIBLING = join(ROOT, '..', '..', 'marruecosatumedida', 'shopify-config');
const step = process.argv[2] ?? 'all';
const dry = process.argv.includes('--dry');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const read = (f) => readJson(join(ROOT, 'export', f));

// ---------------------------------------------------------------- state
const STATE_FILE = join(ROOT, 'import-state.json');
const state = existsSync(STATE_FILE)
  ? readJson(STATE_FILE)
  : {definitions: {}, metafieldDefinitions: {}, files: {}, metaobjects: {}, products: {}, collections: {}, pages: {}};
const save = () => !dry && writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));

// ---------------------------------------------------------------- ES -> EN
const EN = new Map();
for (let i = 1; i <= 99; i++) {
  const n = String(i).padStart(2, '0');
  const enFile = join(SIBLING, 'i18n', `en-${n}.json`);
  const esFile = join(SIBLING, 'i18n', `es-${n}.json`);
  if (!existsSync(enFile) || !existsSync(esFile)) continue;
  const en = readJson(enFile);
  const es = readJson(esFile);
  for (const k of Object.keys(es)) if (en[k] !== undefined) EN.set(String(es[k]).trim(), en[k]);
}
// Spanish already in joymorocco-prod (no English original): named like the other products' options.
const MANUAL_EN = {
  'Campamento Confort': 'Comfort Camp',
  'Campamento Superior (+75€)': 'Superior Camp (+75€)',
  'Categoría del Campamento': 'Camp Category',
  'Número de personas': 'Travelers',
};
for (const [es, en] of Object.entries(MANUAL_EN)) EN.set(es, en);
const missing = new Map(); // text -> where
const fallbacks = new Map(); // text -> where → English original used
const hasWords = (t) => /\p{L}{2,}/u.test(t.replace(/<[^>]*>/g, ''));
/** English original of one Spanish string (whitespace preserved); falls back to the source text. */
// The store sells in GBP: amounts written in text ("+45€", "65€") get the £ sign, same number
// (the variant prices are copied as the same numbers too).
// Fees paid on the spot to third parties (entrance fees, local guide) stay in €.
const toGBP = (t) => (typeof t === 'string'
  ? t.replace(/(\d+(?:[.,]\d+)?)\s?€/g, '£$1').replace(/(luxury camp available \()€(\d+)/g, '$1£$2')
  : t);
function T(text, where = '', fallback) {
  return toGBP(translate(text, where, fallback));
}
function translate(text, where = '', fallback) {
  if (typeof text !== 'string' || !text.trim() || !hasWords(text)) return text;
  const t = text.trim();
  if (EN.has(t)) return text.replace(t, EN.get(t));
  // Edited in the source after the translation: use the English original field when known.
  if (typeof fallback === 'string' && fallback.trim() && fallback.trim() !== t) {
    fallbacks.set(t.slice(0, 90), `${where} → ${fallback.trim().slice(0, 60)}`);
    return fallback;
  }
  missing.set(t.slice(0, 90), where);
  return text;
}
const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

// ---------------------------------------------------------------- data
// Draft that is Spanish-only even in joymorocco-prod, with no images: not copied.
const SKIP_PRODUCTS = new Set(['excursion-al-desierto-de-agafay-aventura-de-1-noche-en-un-paraiso-arido-de-marru']);
const products = read('products.json').filter((p) => !SKIP_PRODUCTS.has(p.handle));
const collections = read('collections.json');
const pages = read('pages.json');
const metaobjects = read('metaobjects.json');
const files = read('files.json');
const moDefs = read('metaobject-definitions.json').filter((d) => !d.type.startsWith('shopify--'));
const mfDefs = read('metafield-definitions.json');

// Original English handles: sibling state maps joymorocco id -> marruecos id.
const sibState = readJson(join(SIBLING, 'import-state.json'));
const sibExport = (f) => readJson(join(SIBLING, 'export', f));
const original = (kind, list) => {
  const byId = new Map(list.map((x) => [x.id, x]));
  const out = {};
  for (const [srcId, tgt] of Object.entries(sibState[kind])) {
    const tid = typeof tgt === 'string' ? tgt : tgt.id;
    if (byId.has(srcId)) out[tid] = byId.get(srcId);
  }
  return out;
};
const origProduct = original('products', sibExport('products.json'));
const origCollection = original('collections', sibExport('collections.json'));
const origPage = original('pages', sibExport('pages.json'));

// Skipped: Shopify's default, and the two seasonal campaigns.
const SKIP_COLLECTIONS = new Set(['frontpage', 'san-valentin-en-el-desierto', 'descubre-aventuras-inolvidables-en-marruecos-esta-primavera']);
// The navigation collections (site.ts › COLLECTIONS) get the MOUKALA menu names.
const DESIGN_COLLECTIONS = {
  circuitos: {handle: 'journeys', title: 'Journeys'},
  destinos: {handle: 'destinations', title: 'Destinations'},
  experiencias: {handle: 'experiences', title: 'Experiences'},
  desierto: {handle: 'desert', title: 'Desert'},
  costa: {handle: 'coast', title: 'Coast'},
};
// The contact page is a design route (/pages/contact), not store content.
const SKIP_PAGES = new Set(['contact']);
// App / SEO-duplicate namespaces: the SEO values go through the `seo` input.
const SKIP_MF_NAMESPACES = new Set(['reviews', 'judgeme', 'spr', 'mm-google-shopping', 'global']);

function uniqueHandles(items, pick, taken) {
  const out = {};
  for (const x of items) {
    let h = pick(x);
    const base = h;
    let n = 2;
    while (taken.has(h)) h = `${base}-${n++}`;
    taken.add(h);
    out[x.handle] = h;
  }
  return out;
}
const productHandle = uniqueHandles(products,
  (p) => state.products[p.id]?.handle ?? origProduct[p.id]?.handle ?? slugify(T(p.title)), new Set());
const collectionsToCopy = collections.filter((c) => !SKIP_COLLECTIONS.has(c.handle));
const collectionHandle = uniqueHandles(collectionsToCopy,
  (c) => state.collections[c.id]?.handle ?? DESIGN_COLLECTIONS[c.handle]?.handle
    ?? (['all', 'frontpage'].includes(origCollection[c.id]?.handle) ? null : origCollection[c.id]?.handle) ?? slugify(T(c.title)),
  new Set(['all', 'frontpage']));
const pagesToCopy = pages.filter((g) => !SKIP_PAGES.has(g.handle));
const pageHandle = uniqueHandles(pagesToCopy,
  (g) => state.pages[g.id]?.handle ?? origPage[g.id]?.handle ?? slugify(T(g.title)), new Set(['contact', 'about']));

/** Links to the source store / old brand domains become paths on this store. */
function rewriteUrl(url) {
  const m = /^(?:https?:\/\/(?:www\.)?(?:[a-z0-9-]+\.myshopify\.com|marruecosatumedida\.com|saharies\.com|descubredesierto\.com))?(\/(?:products|pages|collections)\/[^?#]*)$/i.exec(url ?? '');
  if (!m) return url;
  const [, kind, handle] = m[1].split('/');
  if (kind === 'products' && productHandle[handle]) return `/products/${productHandle[handle]}`;
  if (kind === 'pages' && pageHandle[handle]) return `/pages/${pageHandle[handle]}`;
  if (kind === 'collections' && collectionHandle[handle]) return `/collections/${collectionHandle[handle]}`;
  return url;
}
const rewriteHtml = (html) => html?.replace(/href="([^"]*)"/g, (_, u) => `href="${rewriteUrl(u)}"`);
function enRich(node, where) {
  if (!node || typeof node !== 'object') return node;
  if (node.type === 'text') return {...node, value: T(node.value, where)};
  const next = {...node, ...(node.url ? {url: rewriteUrl(node.url)} : {})};
  if (node.children) next.children = node.children.map((c) => enRich(c, where));
  return next;
}
function enJson(v, where) {
  if (typeof v === 'string') return T(v, where);
  if (Array.isArray(v)) return v.map((x) => enJson(x, where));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enJson(x, where)]));
  return v;
}

/** Typed value: text to English, references to target ids. Returns null to drop. */
function mapValue(type, value, where) {
  if (value == null || value === '') return null;
  const mapRef = (id) => {
    if (id.includes('/Metaobject/')) return state.metaobjects[id] ?? (dry ? `<new ${id}>` : null);
    if (/\/(MediaImage|Video|GenericFile)\//.test(id)) return state.files[id] ?? (dry ? `<new ${id}>` : null);
    if (id.includes('/Product/')) return state.products[id]?.id ?? null;
    if (id.includes('/Collection/')) return state.collections[id]?.id ?? null;
    if (id.includes('/Page/')) return state.pages[id]?.id ?? null;
    return null;
  };
  if (type.endsWith('_reference')) {
    if (type.startsWith('list.')) {
      const ids = JSON.parse(value).map(mapRef).filter(Boolean);
      return ids.length ? JSON.stringify(ids) : null;
    }
    return mapRef(value);
  }
  if (type === 'rich_text_field') return JSON.stringify(enRich(JSON.parse(value), where));
  if (type === 'list.single_line_text_field') return JSON.stringify(JSON.parse(value).map((s) => T(s, where)));
  if (type === 'json') {
    try {
      return JSON.stringify(enJson(JSON.parse(value), where));
    } catch {
      return value;
    }
  }
  if (type === 'single_line_text_field' || type === 'multi_line_text_field') return rewriteHtml(T(value, where));
  return value;
}

function run(label, fn) {
  console.log(`\n=== ${label}${dry ? ' (dry run — no store contacted)' : ''} ===`);
  fn();
  save();
}
const errText = (errs) => errs.map((e) => `${e.field?.join?.('.') ?? ''} ${e.message}`.trim()).join('; ');

// ---------------------------------------------------------------- check (read-only)
const SHOP = `query ShopCheck { shop { name currencyCode myshopifyDomain } }`;
const LOOKUPS = {
  products: 'query ExistingProducts($after: String) { products(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id handle } } }',
  collections: 'query ExistingCollections($after: String) { collections(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id handle } } }',
  pages: 'query ExistingPages($after: String) { pages(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id handle } } }',
};
const MO_DEFS = `query ExistingMetaobjectDefinitions($after: String) { metaobjectDefinitions(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id type } } }`;
const MF_DEFS = `query ExistingMetafieldDefinitions($ownerType: MetafieldOwnerType!, $after: String) { metafieldDefinitions(ownerType: $ownerType, first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id namespace key } } }`;

const CURRENCY = 'GBP'; // the store's currency (prices are copied as the same numbers)
function assertCurrency() {
  if (dry) return;
  const {shop} = gql(TARGET_STORE, SHOP);
  if (shop.currencyCode !== CURRENCY) throw new Error(`Target currency is ${shop.currencyCode}, expected ${CURRENCY}: stopping.`);
}
/** Stop (never adopt or overwrite) if a planned handle exists but isn't ours. */
function assertNoCollisions(kind, handles) {
  if (dry) return;
  const ours = new Set(Object.values(state[kind]).map((r) => r.id));
  const planned = new Set(handles);
  const clash = paginate(TARGET_STORE, LOOKUPS[kind], kind).filter((n) => planned.has(n.handle) && !ours.has(n.id));
  if (clash.length) {
    throw new Error(`${kind}: already in the store but not in import-state.json — stopping:\n` +
      clash.map((n) => `  ${n.handle} ${n.id}`).join('\n'));
  }
}
function stepCheck() {
  if (dry) return console.log('  (skipped in dry run)');
  const {shop} = gql(TARGET_STORE, SHOP);
  console.log(`  shop: ${shop.name} (${shop.myshopifyDomain}), currency ${shop.currencyCode}${shop.currencyCode === CURRENCY ? '' : `  ✗ expected ${CURRENCY}`}`);
  const types = paginate(TARGET_STORE, MO_DEFS, 'metaobjectDefinitions').map((d) => d.type);
  const clashTypes = moDefs.filter((d) => types.includes(d.type) && !state.definitions[d.type]).map((d) => d.type);
  console.log(`  metaobject types in store: ${types.length}; planned types already there: ${clashTypes.join(', ') || 'none'}`);
  for (const ownerType of ['PRODUCT', 'COLLECTION']) {
    const have = new Set(paginate(TARGET_STORE, MF_DEFS, 'metafieldDefinitions', {ownerType}).map((d) => `${d.namespace}.${d.key}`));
    const clash = (mfDefs[ownerType] ?? []).filter((d) => have.has(`${d.namespace}.${d.key}`) && !state.metafieldDefinitions[`${ownerType}:${d.namespace}.${d.key}`]);
    console.log(`  ${ownerType} metafield definitions in store: ${have.size}; planned already there: ${clash.map((d) => `${d.namespace}.${d.key}`).join(', ') || 'none'}`);
  }
  for (const [kind, handles] of [['products', productHandle], ['collections', collectionHandle], ['pages', pageHandle]]) {
    const nodes = paginate(TARGET_STORE, LOOKUPS[kind], kind);
    const ours = new Set(Object.values(state[kind]).map((r) => r.id));
    const clash = nodes.filter((n) => Object.values(handles).includes(n.handle) && !ours.has(n.id));
    console.log(`  ${kind} in store: ${nodes.length}; planned handles already there: ${clash.map((n) => n.handle).join(', ') || 'none'}`);
  }
}

// ---------------------------------------------------------------- definitions
const MO_DEF_CREATE = `mutation CreateMetaobjectDefinition($definition: MetaobjectDefinitionCreateInput!) { metaobjectDefinitionCreate(definition: $definition) { metaobjectDefinition { id type } userErrors { field message code } } }`;
const MF_DEF_CREATE = `mutation CreateMetafieldDefinition($definition: MetafieldDefinitionInput!) { metafieldDefinitionCreate(definition: $definition) { createdDefinition { id namespace key } userErrors { field message code } } }`;
const srcTypeById = Object.fromEntries(moDefs.map((d) => [d.id, d.type]));
const defDeps = (d) => d.fieldDefinitions
  .flatMap((f) => f.validations.filter((v) => v.name === 'metaobject_definition_id').map((v) => srcTypeById[v.value]))
  .filter(Boolean);
const typeOrder = [];
{
  const visit = (d, stack = new Set()) => {
    if (typeOrder.includes(d.type)) return;
    if (stack.has(d.type)) throw new Error(`Circular metaobject reference at ${d.type}`);
    stack.add(d.type);
    defDeps(d).forEach((t) => visit(moDefs.find((x) => x.type === t), stack));
    typeOrder.push(d.type);
  };
  moDefs.forEach((d) => visit(d));
}
const remapValidation = (where) => (v) => {
  if (v.name !== 'metaobject_definition_id') return {name: v.name, value: v.value};
  const t = srcTypeById[v.value];
  const id = state.definitions[t];
  if (!id && !dry) throw new Error(`${where}: referenced type ${t} not created yet`);
  return {name: v.name, value: id ?? `<new ${t}>`};
};
function stepDefinitions() {
  if (!dry) {
    const types = paginate(TARGET_STORE, MO_DEFS, 'metaobjectDefinitions').map((d) => d.type);
    const clash = moDefs.filter((d) => types.includes(d.type) && !state.definitions[d.type]);
    if (clash.length) throw new Error(`Metaobject types already in the store but not in import-state.json — stopping: ${clash.map((d) => d.type).join(', ')}`);
  }
  for (const type of typeOrder) {
    if (state.definitions[type]) continue;
    const d = moDefs.find((x) => x.type === type);
    const definition = {
      type: d.type,
      name: d.name,
      ...(d.description ? {description: d.description} : {}),
      ...(d.displayNameKey ? {displayNameKey: d.displayNameKey} : {}),
      access: {storefront: 'PUBLIC_READ'},
      capabilities: {
        publishable: {enabled: Boolean(d.capabilities?.publishable?.enabled)},
        translatable: {enabled: Boolean(d.capabilities?.translatable?.enabled)},
      },
      fieldDefinitions: d.fieldDefinitions.map((f) => ({
        key: f.key,
        name: f.name,
        ...(f.description ? {description: f.description} : {}),
        required: f.required,
        type: f.type.name,
        validations: f.validations.map(remapValidation(`${type}.${f.key}`)),
      })),
    };
    if (dry) {
      console.log(`  + type ${type} — ${definition.fieldDefinitions.length} fields${defDeps(d).length ? ` (refs ${defDeps(d).join(', ')})` : ''}`);
      continue;
    }
    const res = gql(TARGET_STORE, MO_DEF_CREATE, {definition}, {mutation: true}).metaobjectDefinitionCreate;
    if (res.userErrors.length) throw new Error(`type ${type}: ${errText(res.userErrors)} — stopping; run "check" before retrying`);
    state.definitions[type] = res.metaobjectDefinition.id;
    save();
    console.log(`  ✓ type ${type}`);
  }

  for (const ownerType of ['PRODUCT', 'COLLECTION']) {
    const have = dry ? new Set() : new Set(paginate(TARGET_STORE, MF_DEFS, 'metafieldDefinitions', {ownerType}).map((d) => `${d.namespace}.${d.key}`));
    for (const d of mfDefs[ownerType] ?? []) {
      const id = `${ownerType}:${d.namespace}.${d.key}`;
      if (state.metafieldDefinitions[id]) continue;
      if (have.has(`${d.namespace}.${d.key}`)) throw new Error(`${id} already in the store but not in import-state.json — stopping`);
      const definition = {
        ownerType,
        namespace: d.namespace,
        key: d.key,
        name: d.name,
        ...(d.description ? {description: d.description} : {}),
        type: d.type.name,
        access: {storefront: 'PUBLIC_READ'},
        validations: (d.validations ?? []).map(remapValidation(id)),
      };
      if (dry) {
        console.log(`  + field ${id} (${d.type.name})`);
        continue;
      }
      const res = gql(TARGET_STORE, MF_DEF_CREATE, {definition}, {mutation: true}).metafieldDefinitionCreate;
      if (res.userErrors.length) throw new Error(`${id}: ${errText(res.userErrors)} — stopping; run "check" before retrying`);
      state.metafieldDefinitions[id] = res.createdDefinition.id;
      save();
      console.log(`  ✓ field ${id}`);
    }
  }
}

// ---------------------------------------------------------------- files
// Spanish SEO alts with no English original are dropped rather than kept in Spanish.
const SPANISH = /\b(desde|días|excursi[oó]n|grupal|en grupo|tour de \d)\b/i;
function fileAlt(id, f) {
  const alt = T(f.alt ?? '', `file ${id}`);
  if (alt && SPANISH.test(alt)) {
    missing.delete(alt.trim().slice(0, 90));
    fallbacks.set(alt.trim().slice(0, 90), `file ${id} alt → (empty)`);
    return '';
  }
  return alt;
}
const FILE_CREATE = `mutation FileCreate($files: [FileCreateInput!]!) { fileCreate(files: $files) { files { id fileStatus alt } userErrors { field message code } } }`;
function stepFiles() {
  const todo = Object.entries(files).filter(([id, f]) => f.url && !state.files[id]);
  console.log(`  ${todo.length} files to upload (${Object.keys(state.files).length} already done)`);
  for (const [id, f] of todo) fileAlt(id, f);
  if (dry) return;
  for (let i = 0; i < todo.length; i += 20) {
    const chunk = todo.slice(i, i + 20);
    const res = gql(TARGET_STORE, FILE_CREATE, {
      files: chunk.map(([id, f]) => ({
        originalSource: f.url,
        alt: fileAlt(id, f),
        contentType: f.kind === 'VIDEO' ? 'VIDEO' : f.kind === 'IMAGE' ? 'IMAGE' : 'FILE',
      })),
    }, {mutation: true}).fileCreate;
    // Files are created even when another file in the batch errors: record what came back.
    res.files.forEach((nf, j) => nf && (state.files[chunk[j][0]] = nf.id));
    save();
    if (res.userErrors.length) throw new Error(`files: ${errText(res.userErrors)} — stopping`);
    console.log(`  ✓ ${Math.min(i + 20, todo.length)}/${todo.length}`);
  }
}

// ---------------------------------------------------------------- metaobjects
const MO_CREATE = `mutation MetaobjectCreate($metaobject: MetaobjectCreateInput!) { metaobjectCreate(metaobject: $metaobject) { metaobject { id handle type } userErrors { field message code } } }`;
const MO_BY_TYPE = `query TargetMetaobjects($type: String!, $after: String) { metaobjects(type: $type, first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { id handle } } }`;
function stepMetaobjects() {
  for (const type of typeOrder) {
    const list = metaobjects[type] ?? [];
    if (!dry && list.some((m) => !state.metaobjects[m.id])) {
      const ours = new Set(Object.values(state.metaobjects));
      const handles = new Set(list.map((m) => m.handle));
      const clash = paginate(TARGET_STORE, MO_BY_TYPE, 'metaobjects', {type}).filter((n) => handles.has(n.handle) && !ours.has(n.id));
      if (clash.length) throw new Error(`${type}: entries already in the store but not in import-state.json — stopping: ${clash.map((n) => n.handle).join(', ')}`);
    }
    let made = 0;
    for (const m of list) {
      if (state.metaobjects[m.id]) continue;
      const fields = m.fields
        .map((f) => ({key: f.key, value: mapValue(f.type, f.value, `${type}/${m.handle}.${f.key}`)}))
        .filter((f) => f.value !== null);
      made++;
      if (dry) continue;
      const res = gql(TARGET_STORE, MO_CREATE, {
        metaobject: {type, handle: m.handle, fields, capabilities: {publishable: {status: m.capabilities?.publishable?.status ?? 'ACTIVE'}}},
      }, {mutation: true}).metaobjectCreate;
      if (res.userErrors.length) throw new Error(`${type}/${m.handle}: ${errText(res.userErrors)} — stopping; run "check" before retrying`);
      state.metaobjects[m.id] = res.metaobject.id;
      save();
    }
    console.log(`  ${dry ? '+' : '✓'} ${type}: ${made}`);
  }
}

// ---------------------------------------------------------------- products
const PRODUCT_SET = `mutation ProductSet($input: ProductSetInput!, $synchronous: Boolean!) { productSet(input: $input, synchronous: $synchronous) { product { id handle } userErrors { field message code } } }`;
function productInput(p) {
  const w = `product ${p.handle}`;
  const metafields = p.metafields.nodes
    .filter((m) => !SKIP_MF_NAMESPACES.has(m.namespace))
    .map((m) => ({namespace: m.namespace, key: m.key, type: m.type, value: mapValue(m.type, m.value, `${w} ${m.namespace}.${m.key}`)}))
    .filter((m) => m.value !== null);
  const title = T(p.title, w);
  return {
    title,
    handle: productHandle[p.handle],
    descriptionHtml: rewriteHtml(T(p.descriptionHtml, w)),
    vendor: 'MOUKALA',
    productType: T(p.productType, w),
    tags: p.tags,
    status: p.status,
    seo: {title: T(p.seo?.title ?? '', `${w} seo`, title), description: T(p.seo?.description ?? '', `${w} seo`, title)},
    productOptions: p.options.map((o) => ({
      name: T(o.name, w),
      position: o.position,
      values: o.optionValues.map((v) => ({name: T(v.name, w)})),
    })),
    variants: p.variants.nodes.map((v) => ({
      optionValues: v.selectedOptions.map((so) => ({optionName: T(so.name, w), name: T(so.value, w)})),
      price: v.price,
      ...(v.compareAtPrice ? {compareAtPrice: v.compareAtPrice} : {}),
      ...(v.sku ? {sku: v.sku} : {}),
      taxable: v.taxable,
      inventoryPolicy: v.inventoryPolicy,
      inventoryItem: {tracked: v.inventoryItem?.tracked ?? false, requiresShipping: v.inventoryItem?.requiresShipping ?? false},
    })),
    files: p.media.nodes
      .filter((md) => md.image?.url)
      // Many source alts are Spanish SEO phrases (already Spanish in joymorocco-prod): use the English title.
      .map((md) => ({originalSource: md.image.url, contentType: 'IMAGE', alt: T(md.alt || md.image.altText || '', `${w} alt`, title) || title})),
    metafields,
  };
}
function stepProducts() {
  assertCurrency();
  assertNoCollisions('products', Object.values(productHandle));
  for (const p of products) {
    if (state.products[p.id]) continue;
    const input = productInput(p);
    if (dry) {
      console.log(`  + ${input.handle} [${input.status}] — ${input.variants.length} variants, ${input.files.length} images, ${input.metafields.length} metafields`);
      continue;
    }
    const res = gql(TARGET_STORE, PRODUCT_SET, {input, synchronous: true}, {mutation: true}).productSet;
    if (res.userErrors.length) throw new Error(`${input.handle}: ${errText(res.userErrors)} — stopping; run "check" before retrying`);
    state.products[p.id] = {id: res.product.id, handle: res.product.handle};
    save();
    console.log(`  ✓ ${res.product.handle}`);
  }
}

// ---------------------------------------------------------------- collections
const COLLECTION_CREATE = `mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { collection { id handle } userErrors { field message } } }`;
// Some source collection images are dead links (404 on the source CDN too): left out.
const reachable = new Map();
function imageReachable(url) {
  if (!reachable.has(url)) {
    let code = '000';
    try {
      code = execFileSync('curl', ['-s', '-o', '/dev/null', '-w', '%{http_code}', '-I', url], {encoding: 'utf8'});
    } catch {
      // curl missing or network error: treated as unreachable below.
    }
    reachable.set(url, code === '200');
    if (code !== '200') console.log(`  ! image left out (HTTP ${code}): ${url.split('?')[0]}`);
  }
  return reachable.get(url);
}
function collectionInput(c) {
  const w = `collection ${c.handle}`;
  const design = DESIGN_COLLECTIONS[c.handle];
  const title = design?.title ?? T(c.title, w);
  return {
    title,
    handle: collectionHandle[c.handle],
    // Design collections: the Spanish Stitch copy has no English source → left empty.
    descriptionHtml: design ? '' : rewriteHtml(T(c.descriptionHtml ?? '', w)),
    sortOrder: c.sortOrder,
    ...(design ? {} : {seo: {title: T(c.seo?.title ?? '', `${w} seo`, title), description: T(c.seo?.description ?? '', `${w} seo`, title)}}),
    ...(c.image?.url && imageReachable(c.image.url) ? {image: {src: c.image.url, altText: T(c.image.altText ?? '', `${w} image alt`, title) || title}} : {}),
    ...(c.ruleSet
      ? {ruleSet: {appliedDisjunctively: c.ruleSet.appliedDisjunctively, rules: c.ruleSet.rules.map((r) => ({column: r.column, relation: r.relation, condition: T(r.condition, `${w} rule`)}))}}
      : {products: c.products.nodes.map((n) => state.products[n.id]?.id ?? (dry ? `<new ${n.id}>` : null)).filter(Boolean)}),
    metafields: c.metafields.nodes
      .filter((m) => !SKIP_MF_NAMESPACES.has(m.namespace))
      .map((m) => ({namespace: m.namespace, key: m.key, type: m.type, value: mapValue(m.type, m.value, `${w} ${m.namespace}.${m.key}`)}))
      .filter((m) => m.value),
  };
}
function stepCollections() {
  for (const c of collections.filter((x) => SKIP_COLLECTIONS.has(x.handle))) console.log(`  - skip ${c.handle}`);
  assertNoCollisions('collections', Object.values(collectionHandle));
  for (const c of collectionsToCopy) {
    if (state.collections[c.id]) continue;
    const input = collectionInput(c);
    if (dry) {
      console.log(`  + ${input.handle} "${input.title}" (${c.ruleSet ? `smart: ${input.ruleSet.rules.map((r) => `${r.column} ${r.relation} ${r.condition}`).join(c.ruleSet.appliedDisjunctively ? ' OR ' : ' AND ')}` : `${input.products.length} products`})`);
      continue;
    }
    const res = gql(TARGET_STORE, COLLECTION_CREATE, {input}, {mutation: true}).collectionCreate;
    // Shopify can create the collection and still return userErrors (e.g. on metafields).
    if (res.collection) {
      state.collections[c.id] = {id: res.collection.id, handle: res.collection.handle};
      save();
    }
    if (res.userErrors.length) throw new Error(`${input.handle}: ${errText(res.userErrors)} (created: ${Boolean(res.collection)}) — stopping`);
    console.log(`  ✓ ${res.collection.handle}`);
  }
}

// ---------------------------------------------------------------- pages
const PAGE_CREATE = `mutation PageCreate($page: PageCreateInput!) { pageCreate(page: $page) { page { id handle } userErrors { field message code } } }`;
function stepPages() {
  for (const g of pages.filter((x) => SKIP_PAGES.has(x.handle))) console.log(`  - skip ${g.handle} (design route)`);
  assertNoCollisions('pages', Object.values(pageHandle));
  for (const g of pagesToCopy) {
    if (state.pages[g.id]) continue;
    const w = `page ${g.handle}`;
    const page = {title: T(g.title, w), handle: pageHandle[g.handle], body: rewriteHtml(T(g.body, w)), isPublished: g.isPublished};
    if (dry) {
      console.log(`  + ${page.handle} "${page.title}"`);
      continue;
    }
    const res = gql(TARGET_STORE, PAGE_CREATE, {page}, {mutation: true}).pageCreate;
    if (res.page) {
      state.pages[g.id] = {id: res.page.id, handle: res.page.handle};
      save();
    }
    if (res.userErrors.length) throw new Error(`${page.handle}: ${errText(res.userErrors)} (created: ${Boolean(res.page)}) — stopping`);
    console.log(`  ✓ ${res.page.handle}`);
  }
}

// ---------------------------------------------------------------- verify (read-only)
const V_PRODUCT = `query VerifyProduct($id: ID!) { product(id: $id) { handle title status vendor descriptionHtml options { name optionValues { name } } variants(first: 100) { nodes { price compareAtPrice selectedOptions { name value } } } media(first: 50) { nodes { id } } metafields(first: 50) { nodes { namespace key value } } } }`;
const V_COLLECTION = `query VerifyCollection($id: ID!) { collection(id: $id) { handle title productsCount { count } } }`;
const V_PAGE = `query VerifyPage($id: ID!) { page(id: $id) { handle title isPublished body } }`;
const V_METAOBJECT = `query VerifyMetaobject($id: ID!) { metaobject(id: $id) { handle type fields { key value } } }`;
function stepVerify() {
  if (dry) return console.log('  (skipped in dry run)');
  let bad = 0;
  const fail = (msg) => {
    bad++;
    console.log(`  ✗ ${msg}`);
  };
  const norm = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
  const priceKey = (opts) => opts.map((o) => `${o.optionName ?? o.name}=${o.name !== undefined && o.optionName ? o.name : o.value}`).join('|');
  // Metaobjects: every entry, every field value.
  for (const type of typeOrder) {
    for (const m of metaobjects[type] ?? []) {
      const id = state.metaobjects[m.id];
      if (!id) { fail(`${type}/${m.handle}: not created`); continue; }
      const got = gql(TARGET_STORE, V_METAOBJECT, {id}).metaobject;
      const have = Object.fromEntries(got.fields.map((f) => [f.key, f.value]));
      for (const f of m.fields) {
        const want = mapValue(f.type, f.value, '');
        if (want !== null && norm(have[f.key]) !== norm(want)) fail(`${type}/${m.handle}.${f.key}: value differs`);
      }
    }
  }
  console.log(`  metaobjects checked: ${Object.keys(state.metaobjects).length}`);
  for (const p of products) {
    const ref = state.products[p.id];
    if (!ref) { fail(`product ${productHandle[p.handle]}: not created`); continue; }
    const want = productInput(p);
    const got = gql(TARGET_STORE, V_PRODUCT, {id: ref.id}).product;
    const w = want.handle;
    if (got.handle !== want.handle) fail(`${w}: handle ${got.handle}`);
    if (got.title !== want.title) fail(`${w}: title differs`);
    if (got.status !== want.status) fail(`${w}: status ${got.status}`);
    if (got.variants.nodes.length !== want.variants.length) fail(`${w}: ${got.variants.nodes.length}/${want.variants.length} variants`);
    const prices = new Map(got.variants.nodes.map((v) => [v.selectedOptions.map((o) => `${o.name}=${o.value}`).join('|'), v]));
    for (const v of want.variants) {
      const g = prices.get(v.optionValues.map((o) => `${o.optionName}=${o.name}`).join('|'));
      if (!g) fail(`${w}: variant ${priceKey(v.optionValues)} missing`);
      else if (Number(g.price) !== Number(v.price) || Number(g.compareAtPrice ?? 0) !== Number(v.compareAtPrice ?? 0)) fail(`${w}: price differs on ${priceKey(v.optionValues)}`);
    }
    if (got.media.nodes.length !== want.files.length) fail(`${w}: ${got.media.nodes.length}/${want.files.length} images`);
    const mf = new Map(got.metafields.nodes.map((m) => [`${m.namespace}.${m.key}`, m.value]));
    for (const m of want.metafields) if (norm(mf.get(`${m.namespace}.${m.key}`)) !== norm(m.value)) fail(`${w}: metafield ${m.namespace}.${m.key} differs`);
  }
  console.log(`  products checked: ${Object.keys(state.products).length}`);
  for (const c of collectionsToCopy) {
    const ref = state.collections[c.id];
    if (!ref) { fail(`collection ${collectionHandle[c.handle]}: not created`); continue; }
    const got = gql(TARGET_STORE, V_COLLECTION, {id: ref.id}).collection;
    const want = collectionInput(c);
    if (got.handle !== want.handle || got.title !== want.title) fail(`collection ${want.handle}: handle/title differs`);
    if (!c.ruleSet && got.productsCount.count !== want.products.length) fail(`collection ${want.handle}: ${got.productsCount.count}/${want.products.length} products`);
    if (c.ruleSet) console.log(`  · ${want.handle}: ${got.productsCount.count} products (smart)`);
  }
  for (const g of pagesToCopy) {
    const ref = state.pages[g.id];
    if (!ref) { fail(`page ${pageHandle[g.handle]}: not created`); continue; }
    const got = gql(TARGET_STORE, V_PAGE, {id: ref.id}).page;
    if (got.handle !== pageHandle[g.handle] || got.title !== T(g.title) || norm(got.body) !== norm(rewriteHtml(T(g.body)))) fail(`page ${pageHandle[g.handle]}: differs`);
  }
  console.log(bad ? `\n  ${bad} differences` : '\n  ✓ everything matches');
}

// Dry-run only: write every input that would be sent, for review.
function stepPreview() {
  const out = process.argv[process.argv.indexOf('--out') + 1];
  const mo = Object.fromEntries(typeOrder.map((t) => [t, (metaobjects[t] ?? []).map((m) => ({handle: m.handle, fields: m.fields.map((f) => ({key: f.key, value: mapValue(f.type, f.value, `${t}/${m.handle}.${f.key}`)}))}))]));
  writeFileSync(out, JSON.stringify({metaobjects: mo, products: products.map(productInput), collections: collectionsToCopy.map(collectionInput),
    pages: pagesToCopy.map((g) => ({title: T(g.title), handle: pageHandle[g.handle], body: rewriteHtml(T(g.body))}))}, null, 2));
  console.log(`  written to ${out}`);
}
// ---------------------------------------------------------------- main
const STEPS = {check: stepCheck, definitions: stepDefinitions, files: stepFiles, metaobjects: stepMetaobjects, products: stepProducts, collections: stepCollections, pages: stepPages};
if (step === 'verify') STEPS.verify = stepVerify;
if (step === 'preview' && dry && process.argv.includes('--out')) STEPS.preview = stepPreview;
if (step !== 'all' && !STEPS[step]) {
  console.error(`Unknown step "${step}". Steps: ${Object.keys(STEPS).join(' | ')} | all`);
  process.exit(1);
}
console.log(`Target: ${TARGET_STORE}   (${EN.size} ES→EN pairs loaded)`);
try {
  for (const [name, fn] of Object.entries(STEPS)) if (step === name || step === 'all') run(name, fn);
} finally {
  if (fallbacks.size) {
    console.log(`\nℹ ${fallbacks.size} edited strings replaced by the English original field:`);
    [...fallbacks].forEach(([t, w]) => console.log(`   - [${w}] ${t}`));
  }
  if (missing.size) {
    console.log(`\n⚠ ${missing.size} strings with no English original (kept as in the source):`);
    [...missing].forEach(([t, w]) => console.log(`   - [${w}] ${t}`));
  }
}
