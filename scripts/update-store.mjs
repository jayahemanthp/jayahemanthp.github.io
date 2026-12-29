import gplay from 'google-play-scraper';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

async function unique(urls) {
  const seen = new Map();
  for (const url of new Set(urls)) {
    const res = await fetch(url.split('=')[0] + '=w526');
    if (!res.ok) throw new Error('image download failed');
    const hash = createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex');
    if (!seen.has(hash)) seen.set(hash, url);
  }
  return [...seen.values()];
}

const APPS = ['com.Termento.WillsAdventure', 'com.Termento.BlockRace'];
const FILE = 'assets/store.json';
const data = JSON.parse(await readFile(FILE, 'utf8'));
let failed = false;

for (const appId of APPS) {
  try {
    const app = await gplay.app({ appId, lang: 'en', country: 'in' });
    // Never replace good data with an empty result
    if (!app.screenshots?.length || !app.icon) throw new Error('no images returned');
    const good = u => u.startsWith('https://play-lh.googleusercontent.com/');
    if (![app.icon, ...app.screenshots].every(good)) throw new Error('unexpected image address');
    data[appId] = { icon: app.icon, screenshots: await unique(app.screenshots) };
  } catch (err) {
    console.error(appId, err.message);
    failed = true;
  }
}

await writeFile(FILE, JSON.stringify(data, null, 1));
if (failed) process.exitCode = 1;
