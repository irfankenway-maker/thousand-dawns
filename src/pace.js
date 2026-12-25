// Keeps motion even, with or without a frame limiter (the game's own, or one outside it, like the Steam Deck's).
// 1. The limit counts whole screen refreshes, so every picture stays up equally long. 60 does not fit into 90, so there it shows 45.
// 2. The time step is the recent average with a small correction. Behind an outside limiter the browser's times jump (11, 22, 11 ms) although
//    the pictures come evenly; moving by those raw times is what shakes.
//    With its limiter at 60 the OLED Deck turns the screen itself down to 60, but the browser goes on ticking at 90. Counting ticks then gives 45 pictures on a
//    60 Hz screen, and drawing every tick makes a queue of waiting pictures, so every button feels late. The Deck app reads the screen's real rate
//    (desktop/screen.cjs, `told`) and pictures are drawn on that beat, each on the nearest tick.
// 3. Picture quality only drops when that really makes frames faster. A frame rate held back from outside is taken as it is.
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, near = (list) => { const s = [...list].sort((a, b) => a - b), mid = s[s.length >> 1]; return mean(s.filter((x) => x < mid * 2.6)); };
const push = (list, v, n) => { list.push(v); if (list.length > n) list.shift(); };
export class Clock {
  constructor() { this.panel = this.lim = this.beat = this.due = 0; this.long = false; this.work = this.tick = this.nt = this.owe = this.dry = this.paid = this.hot = 0; this.again = 1500; this.vain = 4000; this.retry = 0; this.late = []; this.limit = 0; this.raw = []; this.last = this.shown = 0; this.gaps = []; this.debt = 0; this.look(); }
  look() { if (this.capped) this.gaps = []; this.capped = false; this.free = []; this.held = this.known = false; this.every = 1; this.seen = 0; this.r = 0; } // draw every refresh for a moment and see how fast they really come
  set(fps) { if (fps === this.limit) return; this.limit = fps; this.look(); }
  told({ hz = 0, limit = 0 } = {}) { hz = hz > 20 && hz < 400 ? hz : 0; if (hz === this.panel && limit === this.lim) return; this.panel = hz; this.lim = limit; this.tick = this.dry = this.retry = 0; this.again = 1500; this.vain = 4000; this.look(); } // the screen's real rate and the limiter's number, from outside the browser
  // the pace of the screen when it is slower than the browser's ticks, ms, or 0
  slower() { if (!this.panel) return 0; if (this.capped) return 1000 / this.lim; const s = 1000 / this.panel; return s > (this.tick || this.refresh) * 1.03 ? s : 0; }
  get refresh() { if (this.raw.length < 12) return 1000 / 60; const s = [...this.raw].sort((a, b) => a - b), q = s[s.length >> 2]; return mean(s.filter((x) => x > q * .6 && x < q * 1.4)); } // one screen refresh, ms
  fit(fps = this.limit, r = this.slower() || this.refresh) { return fps ? Math.max(1, Math.ceil(1000 / fps / r * .94)) : 1; }
  shows(fps) { if (this.panel) { const r = this.slower() || this.refresh; return Math.round(Math.min(fps, 1000 / r / this.fit(fps, r))); } const n = this.known && fps === this.limit ? this.every : this.fit(fps), r = this.known && fps === this.limit && !this.held ? Math.min(fps, 1000 / near(this.free)) : 1000 / this.refresh / n; return Math.round(Math.min(fps, r)); } // what a limit gives on this screen
  get goal() { return this.beat || this.own; }
  get own() { return this.held ? this.every * this.r : this.limit ? 1000 / this.limit : 0; } // ms between pictures that the limit asks for
  // is this one of the pictures to leave out? B: ms a picture has; full: at a slower rate than the screen's the row empties by itself
  drain(t, B, full) {
    if (this.work > B * .97) { this.hot = t; this.owe = full ? 2 : 0; } else if (!this.owe && t > this.retry && this.late.length === 3 && t - this.late[0] < 320) { this.owe = 1; this.vain = t - this.retry < 30000 ? Math.min(120000, this.vain * 2) : 4000; this.retry = t + this.vain; }
    if (!this.owe || t - this.hot <= 150 || t - this.paid <= 65 || (this.owe === 2 && this.work > B * .8 && t <= this.dry && t - this.hot < 1500)) return false; // waits between tries only while the graphics hover around what fits
    if (this.owe-- === 2) this.again = t - this.dry < 6000 ? Math.min(60000, this.again * 2) : 1500; else this.dry = t + this.again; this.paid = t; this.late = []; return true;
  }
  // called on every refresh; returns the seconds to move on, or 0 to leave this refresh out
  next(t) {
    const d = t - this.last; this.last = t; if (d <= 0) return 0; if (d < 120) push(this.raw, d, 90);
    if (this.panel && this.raw.length >= 30 && ++this.nt % 15 === 0) this.tick = Math.min(this.tick || 99, this.refresh); // the browser's own ticks: the fastest seen, because a limiter holds them back too
    const S = this.raw.length < 12 ? 0 : this.slower(), B = S ? S * this.fit(this.limit, S) : 0; if (B !== this.beat) { this.beat = B; this.due = t; if (B) { if (this.begun) this.owe = 2; else { this.begun = true; this.due = t + S * 2.6; } } this.late = []; this.gaps = []; this.debt = 0; } // begins with a breath, so that the pictures already waiting get shown
    if (this.lim && !this.capped && this.lim < this.panel * .97 && this.gaps.length === 24 && Math.abs(near(this.gaps) * this.lim / 1000 - 1) < .04) this.capped = true; // the limiter's number can be an old one, so it counts once pictures really come at that rate
    if (B) { const r = this.tick || this.refresh; if (t - this.due > B * 1.5) this.due = t; if (t < this.due - r / 2) return 0;
      // A busy moment, however short, leaves finished pictures waiting in a row, and the row never gets shorter by itself: 50 ms of delay for good. When the row is full
      // the browser holds its ticks back. So two pictures are left out after a heavy moment, a little apart, and one when the ticks alone tell. If that keeps coming back the wait before the next try doubles.
      if (d > r * 1.6 && d < 120) push(this.late, t, 3);
      if (this.drain(t, B, B < S * 1.5)) { this.due += B; return 0; }
      this.due += B * (B < S * 1.5 ? 1.0012 : 1); } // a touch slower than the screen, so that pictures never queue up
    else if (this.panel && this.raw.length >= 12) { this.r = this.tick || this.refresh; const n = this.fit(this.limit, this.r); this.known = true; this.held = n > 1; if (n !== this.every) { this.every = n; this.gaps = []; this.debt = 0; } if (n > 1 && t - this.shown < (n - .5) * this.r) return 0; if (n === 1 && this.drain(t, this.r, true)) return 0; }
    else if (this.limit) {
      if (!this.held) {
        if (d < 120) push(this.free, d, 45);
        const L = this.long ? 45 : 14; if (this.free.length >= L && near(this.known ? this.free : this.free.slice(this.long ? 20 : 3)) < 1000 / this.limit * .94) { this.held = this.known = true; this.r = this.refresh; this.every = this.fit(); this.gaps = []; this.debt = 0; } else if (this.free.length >= L) this.known = true;
      } else if (++this.seen >= 45) { this.seen = 0; this.r = this.refresh; const n = this.fit(); if (n !== this.every) { this.every = n; this.gaps = []; this.debt = 0; } }
      if (this.held && t - this.shown < (this.every - .5) * this.r) return 0;
    }
    const g = t - this.shown; this.shown = t; if (g > 120 || g <= 0) { this.debt = 0; return Math.min(.05, Math.max(1, g) / 1000); }
    push(this.gaps, g, 24); let avg = near(this.gaps); const l = this.gaps.slice(-3);
    if (this.gaps.length > 5 && (l.every((x) => x > avg * 1.3) || l.every((x) => x < avg * .77))) { this.gaps = l; this.debt = 0; avg = near(l); return Math.min(50, g) / 1000; } // a new frame rate: follow it at once
    if (this.gaps.length < 6) return Math.min(50, g) / 1000;
    this.debt += g; let step = avg + (this.debt - avg) * .08; if (Math.abs(this.debt - step) > Math.max(34, avg * 1.6)) step = this.debt = Math.min(50, g); // too far behind the real clock: jump back onto it
    step = Math.min(50, Math.max(avg * .5, step)); this.debt -= step; return step / 1000;
  }
}
// Decides when the picture should get softer or sharper. `work` is the measured graphics time in ms, or 0 where the browser can't tell.
export class Judge {
  constructor() { this.cap = 0; this.wait = 20; this.quiet = 0; this.calm = 45; this.reset(); }
  reset() { this.t = 0; this.rest = this.wait; this.quiet = this.raised = this.over = this.veto = 0; this.ms = []; this.from = null; this.hold = 1; }
  retry() { if (this.t >= this.quiet) this.cap = 0; } // between battles: is it still held back from outside?
  // returns null, or { scale } to change to, or { level: -1 } when a softer picture is not enough, or { level: 1 } to take that back
  step(ms, scale, limit = 0, work = 0, canDrop = true) {
    if (ms > 120) return null; const dt = ms / 1000; this.t += dt; if ((this.hold -= dt) > 0) { this.ms = []; return null; } push(this.ms, ms, 40); if (this.ms.length < 20) return null;
    const now = near(this.ms), base = Math.max(1000 / 60, limit); if (this.cap && now < this.cap * .92) this.cap = 0; const goal = Math.max(base, this.cap), late = now > goal * (work ? 1.04 : 1.15); // where the graphics time is known, a few late frames are enough to act on
    if (this.from && !late) this.from = null; // it helped
    if (!late) {
      this.over = 0; if (scale >= 1) { this.wait = 20; return null; } if (this.t < this.rest) return null;
      if (work && work * ((scale + .1) / scale) ** 2 > goal * .85 && (this.veto += dt) < 30) return null; // graphics time also grows when an idle chip slows itself down, so in the end just try
      this.veto = 0; this.rest = this.t + 3; this.raised = this.t; return this.go(Math.min(1, scale + .1));
    }
    if ((this.over += dt) < 1.2 || this.t < this.quiet) return null;
    if (work && work < base * .9) return this.stop(now, scale); // the graphics are done in time, so they are not what it waits for
    this.from ??= { scale, now }; if (this.raised && this.t - this.raised < 6) { this.wait = Math.min(240, this.wait * 2); this.raised = 0; } this.rest = this.t + this.wait;
    if (scale > .56) return this.go(Math.max(.55, scale - .15), .8);
    if (now > this.from.now * .92) { if (!work && canDrop && !this.tried) { this.tried = this.from.level = true; this.hold = 1.5; this.over = 0; return { level: -1 }; } return this.stop(now, scale); } // a far smaller picture was no faster, so something else holds it back
    if (canDrop) { this.from = null; this.hold = 1.5; this.over = 0; return { level: -1 }; } this.cap = now; return null;
  }
  stop(now, scale) { const f = this.from; this.from = null; this.cap = now; this.over = 0; if (!f) return null; this.quiet = this.t + this.calm; this.calm = Math.min(300, this.calm * 2); if (f.level) { this.hold = 1.5; return { level: 1, scale: f.scale }; } return f.scale === scale ? null : this.go(f.scale); }
  go(scale, hold = 1) { this.hold = hold; this.over = scale < 1 && this.from ? .9 : 0; return { scale }; }
}
