// Writes dist/_headers after a build: one rule for each hashed file in dist/assets, so browsers keep it for good.
// Not a rule for /assets/*: Cloudflare matches the address, not the answer, so a missing file's 404 would be kept too.
import { readdirSync, writeFileSync } from 'node:fs';

const LIMIT = 100; // Cloudflare's, per _headers file
const dist = new URL('../dist/', import.meta.url);
const files = readdirSync(new URL('assets/', dist), { recursive: true, withFileTypes: true });

const fail = (why) => { console.error(`headers.mjs: ${why}`); process.exit(1); };
const odd = files.filter((f) => !f.isFile() || !/^[\w.-]+-[\w-]{8}\.\w+$/.test(f.name));
if (odd.length) fail(`not a hashed file in dist/assets: ${odd.map((f) => f.name).join(', ')}`);
if (!files.length) fail('dist/assets is empty');
if (files.length > LIMIT) fail(`${files.length} files in dist/assets, and Cloudflare allows ${LIMIT} rules. Cache only the largest, or split less.`);

writeFileSync(new URL('_headers', dist), files.map((f) => `/assets/${f.name}\n  Cache-Control: public, max-age=31536000, immutable\n`).sort().join(''));
console.log(`dist/_headers: ${files.length} of ${LIMIT} rules`);
