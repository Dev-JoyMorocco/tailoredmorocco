#!/usr/bin/env node
/**
 * Create the homepage destination collections and publish the new collections
 * to the Hydrogen storefront "tailoredmorocco" ONLY (never to all publications).
 * Approved 2026-12-20.
 *
 *   node shopify-config/create-destinations.mjs           preview (reads the store, writes nothing)
 *   node shopify-config/create-destinations.mjs --apply   create + publish
 *
 * - Stops if a planned handle already exists and isn't recorded in destinations-result.json.
 * - Collections created before a failure are recorded, so a re-run skips them.
 */
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {TARGET_STORE, gql} from './lib/cli.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const apply = process.argv.includes('--apply');
const HYDROGEN_STOREFRONT = 'tailoredmorocco';
const RESULT = join(ROOT, 'destinations-result.json');
const result = existsSync(RESULT) ? JSON.parse(readFileSync(RESULT, 'utf8')) : {collections: {}, published: {}};
const save = () => writeFileSync(RESULT, JSON.stringify(result, null, 2));

const state = JSON.parse(readFileSync(join(ROOT, 'import-state.json'), 'utf8'));
const productId = Object.fromEntries(Object.values(state.products).map((p) => [p.handle, p.id]));

const NEW = [
  {title: 'Marrakech', handle: 'marrakech', products: [
    'marrakech-private-tour-with-a-local-guide',
    'camel-ride-through-the-marrakech-palm-grove',
    'quad-bike-tour-in-marrakech-palmeraie',
  ]},
  {title: 'Fez', handle: 'fez', products: [
    '3-day-desert-tour-from-marrakech-to-fes',
    'fes-to-marrakech-3-day-desert-tour-via-merzouga',
    'shared-3-days-fez-to-marrakech-desert-tour',
    'shared-3-days-marrakech-to-fes-desert-tour',
    'chefchaouen-private-6-days-tour-from-marrakech-via-merzouga-and-fes',
  ]},
  {title: 'Chefchaouen', handle: 'chefchaouen', products: [
    'chefchaouen-private-6-days-tour-from-marrakech-via-merzouga-and-fes',
  ]},
];
// Created earlier by create-mountains.mjs, never published.
const ALSO_PUBLISH = {mountains: 'gid://shopify/Collection/715641225547'};

const FIND = `query FindCollection($handle: String!) { collectionByIdentifier(identifier: {handle: $handle}) { id handle } }`;
const CREATE = `mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { collection { id handle } userErrors { field message } } }`;
const PUBLICATIONS = `query Publications { publications(first: 50) { nodes { id name catalog { title } } } }`;
const PUBLISH = `mutation PublishToOne($id: ID!, $input: [PublicationInput!]!) { publishablePublish(id: $id, input: $input) { userErrors { field message } } }`;
const PUBLISHED_ON = `query PublishedOn($id: ID!) { collection(id: $id) { handle resourcePublications(first: 20) { nodes { isPublished publication { name catalog { title } } } } } }`;

// Products must exist.
for (const c of NEW) for (const h of c.products) if (!productId[h]) throw new Error(`${c.handle}: product ${h} not in import-state.json`);

// The one Hydrogen publication.
const pubs = gql(TARGET_STORE, PUBLICATIONS).publications.nodes;
const pubName = (p) => p.catalog?.title ?? p.name;
console.log('Channels:', pubs.map(pubName).join(' | '));
const hydrogen = pubs.filter((p) => pubName(p) === HYDROGEN_STOREFRONT || p.name === HYDROGEN_STOREFRONT);
if (hydrogen.length !== 1) throw new Error(`Expected exactly one publication named "${HYDROGEN_STOREFRONT}", found ${hydrogen.length} — stopping`);
const target = hydrogen[0];
console.log(`Publishing to: ${pubName(target)} (${target.id})`);

for (const c of NEW) {
  if (result.collections[c.handle]) continue;
  const existing = gql(TARGET_STORE, FIND, {handle: c.handle}).collectionByIdentifier;
  if (existing) throw new Error(`${c.handle} already exists (${existing.id}) and isn't ours — stopping`);
  if (!apply) {
    console.log(`+ ${c.handle} "${c.title}": ${c.products.join(', ')}`);
    continue;
  }
  const res = gql(TARGET_STORE, CREATE, {input: {title: c.title, handle: c.handle, products: c.products.map((h) => productId[h])}}, {mutation: true}).collectionCreate;
  if (res.collection) {
    result.collections[c.handle] = res.collection.id;
    save();
  }
  if (res.userErrors.length) throw new Error(`${c.handle}: ${JSON.stringify(res.userErrors)} (created: ${Boolean(res.collection)})`);
  console.log(`✓ created ${c.handle}`);
}

const toPublish = {...ALSO_PUBLISH, ...result.collections};
for (const [handle, id] of Object.entries(toPublish)) {
  if (result.published[handle]) continue;
  if (!apply) {
    console.log(`~ publish ${handle} → ${pubName(target)} only`);
    continue;
  }
  const res = gql(TARGET_STORE, PUBLISH, {id, input: [{publicationId: target.id}]}, {mutation: true}).publishablePublish;
  if (res.userErrors.length) throw new Error(`publish ${handle}: ${JSON.stringify(res.userErrors)}`);
  result.published[handle] = target.id;
  save();
  const on = gql(TARGET_STORE, PUBLISHED_ON, {id}).collection.resourcePublications.nodes
    .filter((n) => n.isPublished).map((n) => pubName(n.publication));
  console.log(`✓ ${handle} published on: ${on.join(', ')}`);
}
