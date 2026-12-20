#!/usr/bin/env node
// Verify the live site's public assets, routes, metadata, and cross-references.
// Run directly with Node. Transpile the content module with the project's TS version.
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8');
const contentJS = ts.transpileModule(read('src/data/siteContent.ts'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const data = await import('data:text/javascript;base64,' + Buffer.from(contentJS).toString('base64'));
const { CITY_DISTRICTS, APPLICATIONS_LIST, RESEARCH_PROGRAMMES, ROADMAP_STAGES, SEO_METADATA, MAIN_NAVIGATION, SITE_CONFIG } = data;

const app = read('src/App.tsx');
const sitemap = read('public/sitemap.xml');
const paths = new Set(['/', ...Array.from(app.matchAll(/<Route path="([^"*]+)"/g), match => '/' + match[1])]);
for (const { path, title, description } of Object.values(SEO_METADATA)) {
  assert(paths.has(path), 'Missing route ' + path);
  assert(title && description, 'Missing metadata on ' + path);
  if (path !== '/space-economy') assert(sitemap.includes('<loc>' + SITE_CONFIG.domain + path + '</loc>'), 'Missing sitemap entry for ' + path);
}
for (const { href } of MAIN_NAVIGATION) assert(paths.has(href), 'Missing navigation destination ' + href);
console.log('Checked page metadata, sitemap and primary navigation.');

function ids(items, count) {
  const keys = new Set(items.map(item => item.id));
  assert.equal(items.length, count);
  assert.equal(keys.size, count, 'Duplicate identifiers');
  return keys;
}
ids(CITY_DISTRICTS, 8);
ids(ROADMAP_STAGES, 5);
const applications = ids(APPLICATIONS_LIST, 6);
const briefs = ids(RESEARCH_PROGRAMMES, 8);
for (const item of [...CITY_DISTRICTS, ...APPLICATIONS_LIST]) {
  if (item.relatedApplicationId) assert(applications.has(item.relatedApplicationId), 'Unknown application in ' + item.id);
  for (const reference of item.relatedResearchIds) assert(briefs.has(reference), 'Unknown research link from ' + item.id + ' to ' + reference);
}
console.log('Checked district, application, research and roadmap references.');

const assets = new Set();
for (const dir of ['src', 'public']) {
  const files = dir === 'src'
    ? readdirSync(join(root, dir), { recursive: true }).filter(name => /\.(tsx?|css)$/.test(name))
    : ['sitemap.xml', 'site.webmanifest'];
  for (const file of files) {
    for (const [asset] of read(join(dir, file)).matchAll(/\/(?:images|video|fonts)\/[\w/-]+\.(?:webp|mp4|jpg|png|webm|woff2)/g)) assets.add(asset);
  }
}
for (const asset of assets) {
  const info = statSync(join(root, 'public', asset), {throwIfNoEntry: false});
  assert(info?.isFile() && info.size, 'Missing or empty public asset ' + asset);
}
console.log('Checked ' + assets.size + ' public assets.');
