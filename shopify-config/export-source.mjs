#!/usr/bin/env node
// Step 4a — export everything needed from the source store into
// shopify-config/export/*.json. Read-only: only queries, no mutations.
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {SOURCE_STORE, gql, paginate} from './lib/cli.mjs';
import * as Q from './lib/queries.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'export');
mkdirSync(OUT, {recursive: true});
const save = (name, data) => {
  writeFileSync(join(OUT, name), JSON.stringify(data, null, 2));
  console.log(`✓ ${name}`);
};

// Metaobject definitions (Shopify's own `shopify--*` types are skipped).
const definitions = gql(SOURCE_STORE, Q.SOURCE_METAOBJECT_DEFINITIONS).metaobjectDefinitions.nodes;
save('metaobject-definitions.json', definitions);
const types = definitions.map((d) => d.type).filter((t) => !t.startsWith('shopify--'));

// Metaobject entries
const metaobjects = {};
for (const type of types) {
  metaobjects[type] = paginate(SOURCE_STORE, Q.SOURCE_METAOBJECTS, 'metaobjects', {type});
  console.log(`  ${type}: ${metaobjects[type].length}`);
}
save('metaobjects.json', metaobjects);

// Metafield definitions (products, collections)
const metafieldDefinitions = {};
for (const ownerType of ['PRODUCT', 'COLLECTION', 'PAGE']) {
  metafieldDefinitions[ownerType] = gql(SOURCE_STORE, Q.SOURCE_METAFIELD_DEFINITIONS, {ownerType}).metafieldDefinitions.nodes;
}
save('metafield-definitions.json', metafieldDefinitions);

const products = paginate(SOURCE_STORE, Q.SOURCE_PRODUCTS, 'products');
save('products.json', products);

const collections = paginate(SOURCE_STORE, Q.SOURCE_COLLECTIONS, 'collections');
save('collections.json', collections);

const pages = paginate(SOURCE_STORE, Q.SOURCE_PAGES, 'pages');
save('pages.json', pages);

// Resolve every file referenced by metaobject or metafield values to a URL.
const fileIds = new Set();
const collect = (type, value) => {
  if (!value || !type.includes('file_reference')) return;
  const ids = type.startsWith('list.') ? JSON.parse(value) : [value];
  ids.forEach((id) => fileIds.add(id));
};
Object.values(metaobjects).flat().forEach((m) => m.fields.forEach((f) => collect(f.type, f.value)));
products.forEach((p) => p.metafields.nodes.forEach((f) => collect(f.type, f.value)));
const files = {};
const ids = [...fileIds];
for (let i = 0; i < ids.length; i += 100) {
  for (const n of gql(SOURCE_STORE, Q.SOURCE_FILES, {ids: ids.slice(i, i + 100)}).nodes) {
    if (!n) continue;
    files[n.id] = {
      url: n.image?.url ?? n.url ?? n.sources?.[0]?.url ?? null,
      alt: n.alt ?? n.image?.altText ?? '',
      kind: n.image ? 'IMAGE' : n.sources ? 'VIDEO' : 'FILE',
    };
  }
}
save('files.json', files);
console.log(`\nExport done: ${products.length} products, ${collections.length} collections, ${pages.length} pages, ${Object.keys(files).length} referenced files.`);
