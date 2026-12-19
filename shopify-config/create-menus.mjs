#!/usr/bin/env node
/**
 * Replace the store's default `main-menu` and `footer` menus with the design's links.
 *
 *   node shopify-config/create-menus.mjs           preview only (never contacts the store)
 *   node shopify-config/create-menus.mjs --apply   back up the current menus, then update them
 *
 * - Updates the two existing menus in place (same handles, which root.tsx queries).
 * - Before writing, the current items are saved to menus-backup.json so they can be restored.
 * - Items point at resources (collection / page / blog / policy ids), so links follow handle changes.
 */
import {writeFileSync, existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {TARGET_STORE, gql} from './lib/cli.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const apply = process.argv.includes('--apply');

// Ids read from the store (Storefront API, 2026-12-19) and import-state.json.
const ID = {
  journeys: 'gid://shopify/Collection/715617403211',
  destinations: 'gid://shopify/Collection/715617435979',
  experiences: 'gid://shopify/Collection/715617501515',
  desert: 'gid://shopify/Collection/715617534283',
  coast: 'gid://shopify/Collection/715617567051',
  mountains: 'gid://shopify/Collection/715641225547', // create-mountains.mjs
  contactPage: 'gid://shopify/Page/725225931083',
  newsBlog: 'gid://shopify/Blog/134111691083',
  privacyPolicy: 'gid://shopify/ShopPolicy/69986320715',
};
const collection = (title, key) => ({title, type: 'COLLECTION', resourceId: ID[key]});

const MENUS = {
  'main-menu': {
    title: 'Main menu',
    // Design: Journeys · Destinations · Experiences · Desert · Coast · Mountains.
    items: [
      collection('Journeys', 'journeys'),
      collection('Destinations', 'destinations'),
      collection('Experiences', 'experiences'),
      collection('Desert', 'desert'),
      collection('Coast', 'coast'),
      collection('Mountains', 'mountains'),
    ],
  },
  footer: {
    title: 'Footer menu',
    // Nested: column → links (Footer.tsx). Connect (Instagram/Facebook) left out until
    // the profile URLs exist; Terms left out: the store has no Terms of Service policy.
    items: [
      {
        title: 'Discover',
        type: 'HTTP',
        url: '#',
        items: [
          collection('Journeys', 'journeys'),
          collection('Destinations', 'destinations'),
          {title: 'Journal', type: 'BLOG', resourceId: ID.newsBlog}, // the store's blog is `news`
        ],
      },
      {
        title: 'Support',
        type: 'HTTP',
        url: '#',
        items: [
          {title: 'Contact', type: 'PAGE', resourceId: ID.contactPage},
          {title: 'Privacy', type: 'SHOP_POLICY', resourceId: ID.privacyPolicy},
        ],
      },
    ],
  },
};

const CURRENT = `query CurrentMenus { menus(first: 20) { nodes { id handle title items { title type url resourceId tags items { title type url resourceId tags } } } } }`;
const UPDATE = `mutation UpdateMenu($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { menu { id handle items { title url items { title url } } } userErrors { field message code } } }`;

const show = (items, pad = '  ') => items.forEach((i) => {
  console.log(`${pad}- ${i.title} (${i.type}${i.resourceId ? ` ${i.resourceId.split('/').slice(-2).join('/')}` : ''}${i.url ? ` ${i.url}` : ''})`);
  if (i.items?.length) show(i.items, `${pad}    `);
});

if (!apply) {
  console.log(`PREVIEW → ${TARGET_STORE} (nothing sent)`);
  for (const [handle, m] of Object.entries(MENUS)) {
    console.log(`\n${handle} "${m.title}"`);
    show(m.items);
  }
  process.exit(0);
}

const menus = gql(TARGET_STORE, CURRENT).menus.nodes;
const BACKUP = join(ROOT, 'menus-backup.json');
if (!existsSync(BACKUP)) writeFileSync(BACKUP, JSON.stringify({store: TARGET_STORE, at: new Date().toISOString(), menus}, null, 2));
console.log(`Current menus backed up to ${BACKUP}`);

for (const [handle, m] of Object.entries(MENUS)) {
  const existing = menus.find((x) => x.handle === handle);
  if (!existing) throw new Error(`Menu "${handle}" not found — stopping (this script only updates existing menus).`);
  const res = gql(TARGET_STORE, UPDATE, {id: existing.id, title: m.title, handle, items: m.items}, {mutation: true}).menuUpdate;
  if (res.userErrors.length) throw new Error(`${handle}: ${res.userErrors.map((e) => `${e.field?.join('.') ?? ''} ${e.message}`).join('; ')}`);
  console.log(`\n✓ ${handle}`);
  res.menu.items.forEach((i) => {
    console.log(`  - ${i.title} ${i.url ?? ''}`);
    i.items?.forEach((c) => console.log(`      - ${c.title} ${c.url ?? ''}`));
  });
}
