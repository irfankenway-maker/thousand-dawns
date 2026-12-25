// A window around the built web game. Everything is inside the file, so it runs with no internet.
const { app, BrowserWindow, protocol, session, screen, powerMonitor } = require('electron');
const { watch, restart } = require('./update.cjs'), { dress } = require('./art.cjs'), deck = require('./screen.cjs');
const path = require('node:path'), fs = require('node:fs/promises');
const ROOT = path.join(__dirname, 'game'), START = `app://thousand-dawns/?v=${app.getVersion()}${process.env.DAWNS_DEBUG ? '&debug=live' : ''}`;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ogg': 'audio/ogg', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
app.setName('A Thousand Dawns');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
let win = null;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { win?.show(); win?.focus(); });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => {
  protocol.handle('app', async (req) => {
    const u = new URL(req.url); if (u.pathname === '/restart' && req.method === 'POST') return new Response('', { status: restart() ? 200 : 409 });
    const f = path.normalize(path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)));
    if (!f.startsWith(ROOT + path.sep)) return new Response('', { status: 403 });
    try { return new Response(await fs.readFile(f), { headers: { 'content-type': TYPE[path.extname(f)] ?? 'application/octet-stream' } }); } catch { return new Response('', { status: 404 }); }
  });
  session.defaultSession.setPermissionRequestHandler((_, name, ok) => ok(name === 'fullscreen' || name === 'pointerLock'));
  const { width, height } = screen.getPrimaryDisplay().size;
  win = new BrowserWindow({ width, height, fullscreen: true, backgroundColor: '#0d1118', autoHideMenuBar: true, title: 'A Thousand Dawns', icon: path.join(ROOT, 'icon-512.png'), webPreferences: { backgroundThrottling: false, spellcheck: false } });
  win.removeMenu();
  win.webContents.on('before-input-event', (e, k) => { if (k.type !== 'keyDown') return; if (k.key === 'F11' || (k.alt && k.key === 'Enter')) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.webContents.on('will-navigate', (e) => e.preventDefault()); win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('render-process-gone', () => win.reload());
  const tell = (n) => win && !win.isDestroyed() && win.webContents.executeJavaScript(`dispatchEvent(new Event('${n}'))`).catch(() => {});
  powerMonitor.on('suspend', () => tell('slept')); powerMonitor.on('resume', () => tell('woke'));   // sound is built again after sleep
  let scr = null; const show = () => scr && win && !win.isDestroyed() && win.webContents.executeJavaScript(`window.deckScreen = ${JSON.stringify(scr)}; dispatchEvent(new Event('deckscreen'))`).catch(() => {});
  win.webContents.on('did-finish-load', show); deck.watch((v) => { scr = v; show(); }, process.env.DAWNS_X ? { path: process.env.DAWNS_X } : {});   // how fast the screen really runs
  win.loadURL(START); win.focus();
  dress({ pictures: path.join(__dirname, 'art'), word: 'thousanddawns', data: app.getPath('userData') });   // its own pictures in the Steam library
  watch((d) => win && !win.isDestroyed() && win.webContents.executeJavaScript(`dispatchEvent(new CustomEvent('update', { detail: ${JSON.stringify(d)} }))`).catch(() => {}));
});
