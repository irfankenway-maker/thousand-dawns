// Reads the numbers from a real X server, with somebody else (here: this test) in the place of gamescope.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { spawn, spawnSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { write as put } from './pretend.mjs';
const { ask, watch } = createRequire(import.meta.url)('./screen.cjs'), have = !spawnSync('Xvfb', ['-help']).error, no = 70 + (process.pid % 900), path = `/tmp/.X11-unix/X${no}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), write = (what) => put(path, what), get = () => new Promise((r) => ask(path, r));
test('no X server: nothing, and no error', async () => { assert.equal(await new Promise((r) => ask('/tmp/there-is-nothing-here', r)), null); });
test('reads what the screen does, and hears when it changes', { skip: !have && 'no Xvfb here' }, async () => {
  const x = spawn('Xvfb', [`:${no}`, '-ac', '-noreset', '-screen', '0', '320x200x24'], { stdio: 'ignore' }); try {
    for (let i = 0; i < 50 && !fs.existsSync(path); i++) await wait(100); await wait(200); assert.equal(await get(), null, 'an ordinary desktop has no such numbers');
    await write({ GAMESCOPE_DISPLAY_REFRESH_RATE_FEEDBACK: 90 }); assert.deepEqual(await get(), [90, 0]);
    const heard = [], stop = watch((s) => heard.push(s), { path, every: 60 }); await wait(250); await write({ GAMESCOPE_DISPLAY_REFRESH_RATE_FEEDBACK: 60, GAMESCOPE_FPS_LIMIT: 60 }); await wait(300); stop(); assert.deepEqual(heard[0], { hz: 90, limit: 0 }); assert.deepEqual(heard.at(-1), { hz: 60, limit: 60 }); assert.ok(heard.length <= 3);
  } finally { x.kill(); }
});
