#!/usr/bin/env node
// Create the `mountains` collection (header menu › Mountains). Approved 2026-12-19:
// Atlas Mountains & Three Valleys + the two Ourika Valley day trips. Does not publish.
import {readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {TARGET_STORE, gql} from './lib/cli.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const state = JSON.parse(readFileSync(join(ROOT, 'import-state.json'), 'utf8'));
const HANDLES = ['atlas-mountains-and-three-valleys-day-trip', 'ourika-valley-day-trip-from-marrakech', 'shared-day-trip-to-ourika-valley-from-marrakech'];
const byHandle = Object.fromEntries(Object.values(state.products).map((p) => [p.handle, p.id]));
const products = HANDLES.map((h) => byHandle[h] ?? (() => { throw new Error(`no product ${h} in import-state.json`); })());

const FIND = `query FindCollection($handle: String!) { collectionByIdentifier(identifier: {handle: $handle}) { id handle } }`;
const CREATE = `mutation CollectionCreate($input: CollectionInput!) { collectionCreate(input: $input) { collection { id handle productsCount { count } } userErrors { field message } } }`;

if (gql(TARGET_STORE, FIND, {handle: "mountains"}).collectionByIdentifier) throw new Error('mountains already exists — stopping');
const res = gql(TARGET_STORE, CREATE, {input: {title: 'Mountains', handle: 'mountains', products}}, {mutation: true}).collectionCreate;
if (res.collection) writeFileSync(join(ROOT, 'mountains-result.json'), JSON.stringify(res.collection, null, 2));
if (res.userErrors.length) throw new Error(JSON.stringify(res.userErrors));
console.log('✓', res.collection.handle, res.collection.id, `${res.collection.productsCount.count} products`);
