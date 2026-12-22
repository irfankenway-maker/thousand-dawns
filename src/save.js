// Two separate saves: the real one, and Free Play where everything is already yours.
import { FITS } from './data.js';
const KEY = { real: 'dawns.save', free: 'dawns.free' }, SET = 'dawns.set'; const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const fresh = (free) => ({ v: 1, free, mon: 0, resolve: 0, shrine: {}, own: {}, look: structuredClone(FITS[0].look), dawns: 0, wins: 0, best: 0, kills: 0, rank: 0, level: free ? 'free' : 'normal', beat: {}, seen: {} });
export let sv = null; export const load = (free) => { const d = read(free ? KEY.free : KEY.real); sv = { ...fresh(free), ...d, free }; sv.look.charms ??= []; return sv; }; export const keep = () => put(sv.free ? KEY.free : KEY.real, sv);
export const set = { sound: true, music: true, buzz: true, quality: -1, fps: 0, sens: 1, shake: 1, blood: true, subs: true, nums: false, glow: true, autoStance: null, autoGuard: false, invert: false, binds: null, ...read(SET) }; export const keepSet = () => put(SET, set);
export const owns = (kind, it) => sv.free || !it.cost || !!sv.own[kind + ':' + it.id];
