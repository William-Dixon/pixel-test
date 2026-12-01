// Cloud save: keeps her progress in a private GitHub repo so she can play on any device.
//
// How it works
// - Her personal link looks like  https://<you>.github.io/sagen/#k=<token>
//   The token is a fine-grained GitHub token that can ONLY read/write the private repo "sagen-save".
//   The part after # is never sent to any server; we store it on the device and remove it from the address bar.
// - On start: download save.json from that repo and merge it with this device's progress
//   ("furthest progress wins": a day solved anywhere counts as solved).
// - After every save(): upload (debounced), each upload is a commit = full backup history.
// - Test builds, ?dag=… and ?nulstil never touch the cloud save.
import { PREVIEW } from './time.js';

const params = new URLSearchParams(location.search);
const hash = new URLSearchParams(location.hash.slice(1));
const KEY_STORE = 'sagen-cloud-key';
const FILE = 'save.json';

// owner/repo of the save repo: "#r=owner/repo" in the link, else <owner>.github.io → <owner>/sagen-save
function repoName() {
  const r = hash.get('r') || safeGet('sagen-cloud-repo');
  if (r) return r;
  const m = location.hostname.match(/^([^.]+)\.github\.io$/i);
  return m ? `${m[1]}/sagen-save` : null;
}

function safeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }

// take the key out of the link (once) and remember it on this device
let token = hash.get('k');
if (token) {
  safeSet(KEY_STORE, token);
  if (hash.get('r')) safeSet('sagen-cloud-repo', hash.get('r'));
  history.replaceState(null, '', location.pathname + location.search);
} else token = safeGet(KEY_STORE);

const REPO = repoName();
export const CLOUD_ON = !!(token && REPO && !PREVIEW && !params.has('dag') && !params.has('nulstil'));

const API = () => `https://api.github.com/repos/${REPO}/contents/${FILE}`;
const headers = () => ({
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
});

// UTF-8 safe base64 (names and text contain æøå)
const toB64 = (s) => { const b = new TextEncoder().encode(s); let x = ''; for (const c of b) x += String.fromCharCode(c); return btoa(x); };
const fromB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

let sha = null;          // version of save.json we last saw
let target = null;       // the live state object
let timer = null, busy = false, dirty = false;

// ---------- tiny status pill (only shown when something's worth saying) ----------
let pill;
function status(text, kind = 'ok', ms = 2500) {
  if (!pill) {
    pill = document.createElement('div');
    pill.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:9999;font:16px VT323,monospace;padding:3px 8px;border-radius:4px;pointer-events:none;transition:opacity .4s;opacity:0';
    document.body.append(pill);
  }
  pill.textContent = text;
  pill.style.background = kind === 'err' ? 'rgba(120,20,20,.85)' : 'rgba(10,20,30,.8)';
  pill.style.color = kind === 'err' ? '#ffd9d9' : '#cfe3ff';
  pill.style.opacity = '1';
  clearTimeout(pill._t);
  if (ms) pill._t = setTimeout(() => { pill.style.opacity = '0'; }, ms);
}

// ---------- merge: keep the furthest progress ----------
const progress = (s) => Object.values(s?.solved || {}).filter(Boolean).length * 1000 + Object.values(s?.flags || {}).filter(Boolean).length;

export function merge(a, b) {
  if (!a) return b; if (!b) return a;
  // the save with more progress decides name/looks/dog and other single values
  const [hi, lo] = progress(a) > progress(b) || (progress(a) === progress(b) && (a.updatedAt || 0) >= (b.updatedAt || 0)) ? [a, b] : [b, a];
  const out = { ...lo, ...hi };
  for (const k of ['solved', 'seenIntro']) {
    out[k] = { ...(lo[k] || {}), ...(hi[k] || {}) };
    for (const d in lo[k] || {}) if (lo[k][d]) out[k][d] = lo[k][d];
  }
  out.flags = { ...(lo.flags || {}), ...(hi.flags || {}) };
  for (const f in lo.flags || {}) if (lo.flags[f] && !hi.flags?.[f]) out.flags[f] = lo.flags[f];
  const clues = [...(hi.clues || [])];
  for (const c of lo.clues || []) if (!clues.some((x) => x.day === c.day)) clues.push(c);
  out.clues = clues.sort((x, y) => (x.day || 0) - (y.day || 0));
  out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return out;
}

async function fetchRemote() {
  const r = await fetch(API() + `?t=${Date.now()}`, { headers: headers(), cache: 'no-store' });
  if (r.status === 404) { sha = null; return null; }
  if (r.status === 401 || r.status === 403) throw new Error('auth');
  if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json();
  sha = j.sha;
  return JSON.parse(fromB64(j.content));
}

// Call once at start-up, before the game reads the state. Never throws.
export async function cloudInit(state, writeLocal) {
  target = state;
  if (!CLOUD_ON) return;
  try {
    const remote = await Promise.race([fetchRemote(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8000))]);
    if (remote) {
      const merged = merge(remote, { ...state });
      for (const k of Object.keys(state)) delete state[k];
      Object.assign(state, merged);
      writeLocal();
    }
    if (!remote || progress(state) > progress(remote) || JSON.stringify(remote) !== JSON.stringify(state)) schedule(0);
    status('☁ Forbundet – dit spil gemmes online', 'ok', 3000);
  } catch (e) {
    status(e.message === 'auth' ? '☁ Linket virker ikke – gemmer kun på denne enhed' : '☁ Offline – gemmer på denne enhed', 'err', 6000);
  }
  // when she comes back to the tab: push anything unsent
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);
  window.addEventListener('online', () => schedule(0));
}

// called from state.save()
export function cloudSave() {
  if (!CLOUD_ON || !target) return;
  target.updatedAt = Date.now();
  schedule(1500);
}

function schedule(ms) { dirty = true; clearTimeout(timer); timer = setTimeout(push, ms); }
function flush() { if (dirty) { clearTimeout(timer); push(true); } }

async function push(keepalive = false, attempt = 0) {
  if (!CLOUD_ON || busy) { if (busy) dirty = true; return; }
  busy = true; dirty = false;
  let failed = false;
  try {
    const body = { message: `gem: dag ${Object.keys(target.solved || {}).length} løst`, content: toB64(JSON.stringify(target, null, 1)) };
    if (sha) body.sha = sha;
    const r = await fetch(API(), { method: 'PUT', headers: headers(), body: JSON.stringify(body), keepalive });
    if (r.status === 409 || r.status === 422) {
      // someone (another device) saved in between: merge with theirs and try again
      const remote = await fetchRemote();
      if (remote) { const m = merge(remote, { ...target }); Object.assign(target, m); }
      busy = false;
      if (attempt < 3) return await push(keepalive, attempt + 1);
      throw new Error('conflict');
    }
    if (!r.ok) throw new Error('http ' + r.status);
    sha = (await r.json()).content.sha;
  } catch (e) {
    dirty = true; failed = true;
    status('☁ Kunne ikke gemme online – prøver igen', 'err', 4000);
    clearTimeout(timer); timer = setTimeout(push, 20000);
  } finally {
    busy = false;
    if (dirty && !failed) schedule(1500);
  }
}
