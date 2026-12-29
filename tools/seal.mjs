/* Locks the story: node tools/seal.mjs <folder with story.js, films/ and code.txt>
   The readable story never goes into this repository. This writes what the game opens with the code instead: world/sealed/book.bin (every word) and one .bin for each film, under names that say nothing.
   Change the words or the films in that folder, run this, commit world/sealed. A new code goes in code.txt and has to be typed in again on every device. */
import { createHash, webcrypto as C } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { TURNS, plain } from '../engine/lock.js';
const from = resolve(process.argv[2] || ''), out = new URL('../world/sealed/', import.meta.url), book = await import(pathToFileURL(from + '/story.js')), code = plain(readFileSync(from + '/code.txt', 'utf8'));
if (code.length < 16) throw Error('That code is too short to keep anybody out');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
/* the salt belongs to the code, so a new version of the story opens on the devices that have it already */
const salt = createHash('sha256').update('fightklub story salt ' + createHash('sha512').update(code).digest('hex')).digest().subarray(0, 16);
const base = await C.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']), key = await C.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: TURNS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const seal = async (name, data, head = []) => { const iv = C.getRandomValues(new Uint8Array(12)), body = await C.subtle.encrypt({ name: 'AES-GCM', iv }, key, data); writeFileSync(new URL(name + '.bin', out), Buffer.concat([...head, iv, Buffer.from(body)])); };
const films = {}; for (const f of readdirSync(from + '/films').filter(f => f.endsWith('.mp4')).sort()) { const d = readFileSync(`${from}/films/${f}`), n = Buffer.from(C.getRandomValues(new Uint8Array(6))).toString('hex'); films[f.slice(0, -4)] = n; await seal(n, d); }
const used = JSON.stringify(book.CHAPTERS).matchAll(/"film":"([^"]+)"/g); for (const [, f] of used) if (!films[f]) throw Error('No film called ' + f);
await seal('book', new TextEncoder().encode(JSON.stringify({ ...book, films })), [salt]);
console.log(`Sealed: ${book.CHAPTERS.length} chapters, ${Object.keys(films).length} films`);
