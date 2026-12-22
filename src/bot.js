// Plays by itself, for tests: ?bot=1. Skill 0 to 1.
import { STANCES } from './fight.js'; import { wrap } from './util.js';
export class Bot {
  constructor(skill = .7) { this.k = skill; this.t = 0; this.st = 0; this.plan = null; this.hold = 0; }
  input(F, dt) {
    const I = { mx: 0, mz: 0 }, p = F.hero; if (!p || p.dead) return I; this.t -= dt; this.st -= dt; this.hold -= dt; if (this.hold > 0) I.guardHeld = 1; let T = p.target(40, undefined, undefined, 1) ?? null; if (!T) { let m = 1e9; for (const f of F.foes) if (!f.dead) { let d = p.dist(f); d *= (f.K.far && d < 9 ? .7 : 1); if (d < m) { m = d; T = f; } } } if (!T) return I; const d = p.dist(T), a = p.dir(T);
    for (const f of F.foes) { if (f.dead || f.state !== 'attack' || f.hi >= f.mv.hits.length) continue; const eta = (f.mv.hits[f.hi][0] / f.rate - f.t), id = f.mv.clip + f.hi + f.t.toFixed(0) + f.kind; if (eta < .13 && eta > 0 && p.dist(f) < 4.6 && this.seen !== f.mv.hits[f.hi] + id) { this.seen = f.mv.hits[f.hi] + id; if (Math.random() < this.k) { if (f.mv.red) { const s = a + (Math.random() < .5 ? 1.5 : -1.5); I.mx = Math.sin(s); I.mz = Math.cos(s); I.dodge = 1; } else { I.guard = 1; this.hold = .2; } return I; } } }
    for (const m of [...F.marks, ...F.waves]) { const q = Math.hypot(p.x - m.x, p.z - m.z); if ((m.t < .25 && q < m.r) || (m.v && !m.hit && q - m.r < 1.2 && q > m.r)) if (Math.random() < this.k) { I.dodge = 1; I.mx = Math.sin(a + 1.4); I.mz = Math.cos(a + 1.4); return I; } }
    if (p.hp < p.max * .5 && p.will >= 1 && this.t < 0 && d > 2) { I.heal = 1; this.t = 1; return I; } const w = STANCES.findIndex((s) => s.beats === T.type); if (w !== p.stance && this.st < 0 && Math.random() < this.k) { I.stance = w; this.st = 1; } if (p.spirit >= 100 && F.alive > 1 && this.t < 0) { I.art = 1; return I; }
    if (this.t < 0 && p.will >= p.st.powCost + (p.hp < p.max * .7 ? 1 : 0) && d < 7 && (F.alive > 1 || T.boss) && Math.random() < .5 * this.k + .1) { I.power = 1; this.t = .4; return I; } if (d > 2.6) { I.mx = Math.sin(a); I.mz = Math.cos(a); I.sprint = d > 7; if (d > 9 && T.K.far && p.arrows && this.t < 0) { I.shoot = 1; this.t = 1.2; } } if (d < p.S.lunge + 2 && this.t < 0) { this.t = .16 + Math.random() * .22 * (2 - this.k) + (1 - this.k) * .3; const wary = T.up && Math.random() < .35 + this.k * .6; if (wary) { I.heavy = 1; this.t += .25; } else I.light = 1; } return I;
  }
}
