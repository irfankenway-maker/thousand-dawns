// Keeps the game up to date. After opening, it looks at the game's public GitHub releases; a newer file is
// downloaded in the background, checked, and put in place of this one, so the Steam shortcut and saves stay as they are.
// The new version starts when the player presses Update, or the next time the game is opened. With no internet, or a folder it cannot write to, nothing happens.
const { app, net, powerMonitor } = require('electron');
const fsp = require('node:fs/promises'), path = require('node:path'), { createHash } = require('node:crypto');
const NAME = 'ThousandDawns-SteamDeck.AppImage', LATEST = process.env.DAWNS_UPDATES || 'https://api.github.com/repos/irfankenway-maker/thousand-dawns/releases/latest';
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
let have = null, busy = false; const EVERY = +(process.env.DAWNS_EVERY || 900000);
// now, every quarter of an hour, and when the Deck wakes up
exports.watch = (tell) => { const go = () => look(tell); setTimeout(go, 4000); setInterval(go, EVERY); powerMonitor.on('resume', () => setTimeout(go, 8000)); };
// close and open again as the new file
exports.restart = () => { if (!have) return false; setTimeout(() => { app.relaunch({ execPath: process.env.APPIMAGE, args: process.argv.slice(1).filter((a) => a.startsWith('--')) }); app.exit(0); }, 250); return true; };
const look = async (tell) => {
  const me = process.env.APPIMAGE; if (!me || busy) return; busy = true; const part = path.join(path.dirname(me), `.${path.basename(me)}.part`);
  try {
    await fsp.rm(part, { force: true });
    const r = await net.fetch(LATEST, { headers: { accept: 'application/vnd.github+json' }, cache: 'no-store' }); if (!r.ok) return;
    const rel = await r.json(), v = String(rel.tag_name ?? '').replace(/^v/, ''); if (!/^\d+\.\d+\.\d+$/.test(v) || !newer(v, have ?? app.getVersion())) return;
    const file = rel.assets?.find((a) => a.name === NAME && a.state === 'uploaded'), want = /^sha256:([0-9a-f]{64})$/.exec(file?.digest ?? '')?.[1]; if (!want) return;
    const d = await net.fetch(file.browser_download_url, { cache: 'no-store' }); if (!d.ok || !d.body) return; tell({ v, ready: false, part: 0 });
    const out = await fsp.open(part, 'w', 0o755), sum = createHash('sha256'); let size = 0, said = 0;
    try { for await (const c of d.body) { sum.update(c); size += c.length; await out.write(c); if (size - said > file.size / 20) { said = size; tell({ v, ready: false, part: size / file.size }); } } await out.sync(); } finally { await out.close(); }
    if (size !== file.size || sum.digest('hex') !== want) throw new Error('the download does not match');
    await fsp.chmod(part, 0o755); await fsp.rename(part, me); have = v; tell({ v, ready: true }); // swapping the name is safe while the old file is running
  } catch (e) { console.error('update:', e.message); await fsp.rm(part, { force: true }).catch(() => {}); } finally { busy = false; }
};
