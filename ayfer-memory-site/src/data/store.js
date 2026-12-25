// Content layer: all memories live here (IndexedDB), never in UI components.
const DB = 'ayfer-little-corner', S = 'archive';
const open = () => new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(S); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const get = (db, k) => new Promise((res, rej) => { const r = db.transaction(S).objectStore(S).get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

export const TYPES = { milestone: 'Milestone', photo: 'Photograph', message: 'Message', joke: 'Little thing', wish: 'Wish', appreciation: 'Appreciation' };
export const CHAPTERS = [
  { key: 'beginning', nav: 'Beginning', title: 'The beginning', blurb: 'Every story has a first page. This one has a date.' },
  { key: 'moments', nav: 'Moments', title: 'Little moments', blurb: 'Photographs, kept the way memories are kept.' },
  { key: 'said', nav: 'Said', title: 'Things we said', blurb: 'Small lines from long conversations.' },
  { key: 'little', nav: 'Details', title: 'The little things', blurb: 'Tap anything. Some details are hidden.' },
  { key: 'sky', nav: 'Sky', title: 'A sky for you', blurb: 'Wake the dishes, then look up.' },
  { key: 'appreciate', nav: 'Appreciate', title: 'Things I appreciate', blurb: 'Said plainly, because it is true.' },
];
const SEED = [
  { id: 'first-day', type: 'milestone', date: '2026-05-17', title: 'Where it began', body: 'The beginning of a friendship worth keeping. Some dates deserve a place of their own.' },
  { id: 'six-months', type: 'milestone', date: '2026-11-17', title: 'Six months of little moments', body: 'Half a year of conversations, stories, laughter and memories. And still more to come.' },
];
export const emptyArchive = () => ({ v: 2, name: 'Ayfer', secret: '', start: '2026-05-17', birthday: '', chapters: {}, finalLetter: '', items: SEED.map(x => ({ ...x })) });

// Accepts v1 (plain array, old 'conversation' type) or v2 objects, so old data and backups keep working.
export function normalize(raw) {
  const base = emptyArchive();
  if (!raw) return base;
  const a = Array.isArray(raw) ? { items: raw } : raw;
  const items = (a.items || []).map(i => ({ ...i, type: i.type === 'conversation' ? 'message' : i.type === 'letter' ? 'wish' : i.type }));
  return { ...base, ...a, v: 2, chapters: a.chapters || {}, items };
}
// URL: site/ = main story, site/#sara = Sara's (people/sara.json). Add "admin" (#admin or #sara/admin) to edit.
export const slug = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const parts = decodeURIComponent(location.hash.slice(1)).split('/').map(slug);
export const PERSON = parts[0] === 'admin' ? '' : parts[0] || '';
export const ADMIN = parts.includes('admin');
export const FILE = PERSON ? `${PERSON}.json` : 'content.json';
const KEY = PERSON ? `archive:${PERSON}` : 'archive';
const fresh = () => PERSON ? { ...emptyArchive(), name: PERSON.replace(/(^|-)\w/g, c => c.toUpperCase()).replace(/-/g, ' '), start: new Date().toISOString().slice(0, 10), items: [] } : emptyArchive();
const fix = raw => ({ ...normalize(raw), name: raw?.name || fresh().name });
// Visitors always see the published file. The editor prefers this browser's working copy.
export const PUBLISHED = PERSON ? `people/${PERSON}.json` : 'content.json';
export async function loadPublished() {
  try { const r = await fetch(PUBLISHED, { cache: 'no-store' }); if (r.ok) return fix(await r.json()); } catch {}
  return null;
}
export async function load() {
  if (!ADMIN) { const p = await loadPublished(); if (p) return p; }
  try { const db = await open(); const local = await get(db, KEY); if (local) return fix(local); } catch {}
  return (await loadPublished()) || fresh();
}
export async function save(data) {
  const db = await open();
  return new Promise((res, rej) => { const tx = db.transaction(S, 'readwrite'); tx.objectStore(S).put(data, KEY); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
}
export const fmt = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', o) : '';
export const daysSince = d => Math.max(0, Math.floor((Date.now() - new Date(`${d}T00:00:00`)) / 864e5));
export function shrink(file, max = 1600) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .82)); };
    img.onerror = () => rej(new Error('bad image')); img.src = url;
  });
}
