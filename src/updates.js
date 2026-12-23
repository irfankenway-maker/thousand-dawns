// Is there a newer version, and how to move to it. On the web a small file, version.json, names the newest one.
// On the Deck the program downloads it (desktop/update.cjs) and tells the page with an 'update' event.
import { app } from './input.js';
export const VERSION = __VERSION__; export const up = { v: null, ready: false, busy: false }; let tell = () => {};
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const set = (v, ready, part = 0) => { if (!v || !newer(v, VERSION) || (up.ready && !newer(v, up.v))) return; Object.assign(up, { v, ready, part }); tell(up); };
let last = -1e9; async function look() { if (document.hidden || performance.now() - last < 60000) return; last = performance.now(); try { const r = await fetch('/version.json?' + Date.now(), { cache: 'no-store' }); if (r.ok) set((await r.json()).version, true); } catch {} }
export function watch(f) { tell = f; if (app) { addEventListener('update', (e) => set(e.detail.v, e.detail.ready, e.detail.part)); return; } if (!import.meta.env.PROD) return; look(); setInterval(look, 600000); document.addEventListener('visibilitychange', look); addEventListener('online', look); }
export async function apply() { if (!up.ready || up.busy) return; up.busy = true; tell(up); if (app) { const r = await fetch('/restart', { method: 'POST' }).catch(() => null); if (!r?.ok) { up.busy = false; tell(up); } return; } location.reload(); }
