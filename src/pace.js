// Keeps motion even, with or without a frame limiter (the game's own, or one outside it, like the Steam Deck's).
// 1. The limit counts whole screen refreshes, so every picture stays up equally long. 60 does not fit into 90, so there it shows 45.
// 2. The time step is the recent average with a small correction. Behind an outside limiter the browser's times jump (11, 22, 11 ms) although
//    the pictures come evenly; moving by those raw times is what shakes.
// 3. Picture quality only drops when that really makes frames faster. A frame rate held back from outside is taken as it is.
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, near = (list) => { const s = [...list].sort((a, b) => a - b), mid = s[s.length >> 1]; return mean(s.filter((x) => x < mid * 2.6)); };
const push = (list, v, n) => { list.push(v); if (list.length > n) list.shift(); };
export class Clock {
  constructor() { this.limit = 0; this.raw = []; this.last = this.shown = 0; this.gaps = []; this.debt = 0; this.look(); }
  look() { this.free = []; this.held = this.known = false; this.every = 1; this.seen = 0; this.r = 0; } // draw every refresh for a moment and see how fast they really come
  set(fps) { if (fps === this.limit) return; this.limit = fps; this.look(); }
  get refresh() { if (this.raw.length < 12) return 1000 / 60; const s = [...this.raw].sort((a, b) => a - b), q = s[s.length >> 2]; return mean(s.filter((x) => x > q * .6 && x < q * 1.4)); } // one screen refresh, ms
  fit(fps = this.limit) { return fps ? Math.max(1, Math.ceil(1000 / fps / this.refresh * .94)) : 1; }
  shows(fps) { const n = this.known && fps === this.limit ? this.every : this.fit(fps), r = this.known && fps === this.limit && !this.held ? Math.min(fps, 1000 / near(this.free)) : 1000 / this.refresh / n; return Math.round(Math.min(fps, r)); } // what a limit gives on this screen
  get goal() { return this.held ? this.every * this.r : this.limit ? 1000 / this.limit : 0; } // ms between pictures that the limit asks for
  // called on every refresh; returns the seconds to move on, or 0 to leave this refresh out
  next(t) {
    const d = t - this.last; this.last = t; if (d <= 0) return 0; if (d < 120) push(this.raw, d, 90);
    if (this.limit) {
      if (!this.held) {
        if (d < 120) push(this.free, d, 45);
        if (this.free.length >= 14 && near(this.known ? this.free : this.free.slice(3)) < 1000 / this.limit * .94) { this.held = this.known = true; this.r = this.refresh; this.every = this.fit(); this.gaps = []; this.debt = 0; } else if (this.free.length >= 14) this.known = true;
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
    const now = near(this.ms), base = Math.max(1000 / 60, limit); if (this.cap && now < this.cap * .92) this.cap = 0; const goal = Math.max(base, this.cap), late = now > goal * 1.15;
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
