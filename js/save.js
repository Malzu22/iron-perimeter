// ---------- Progress: stored on this device and, when signed in, in the player's private cloud document ----------
import { MAPS, levelCount, TOUR } from './maps.js';
import { TOWERS, ABILITIES, RESEARCH, RANKS } from './data.js';
const KEY = 'iron-perimeter-save-v1';
export const fresh = () => ({ v: 1, t: 0, lv: {}, medals: 0, credits: 0, research: {}, mastery: {}, loadout: ['airstrike'], endless: {}, stat: { kills: 0, battles: 0, wins: 0, time: 0, boss: 0 }, tips: {}, fav: {}, set: { sfx: .8, music: .7, voice: .9, q: '', autoOD: true, autoUp: false, rush: true, autoSend: false, auto: false, shake: true, diff: 1, paths: false, brk: 'normal', v2: 1 } });
export class Save {
  constructor() { this.d = fresh(); try { const s = localStorage.getItem(KEY); if (s) this.d = this.fix(JSON.parse(s)); } catch (e) { } this.cloud = null; }
  fix(s) { const f = fresh(); const o = { ...f, ...s, stat: { ...f.stat, ...(s.stat || {}) }, set: { ...f.set, ...(s.set || {}) } }; if (!s.set?.v2) { o.set.v2 = 1; o.set.autoSend = false; o.tips = { ...o.tips, intro: 0 }; } return o; }
  async connect(cb) { try { if (!window.claude?.use) return; const db = await claude.use('db'), user = await claude.use('user'); if (!db || !user) return; const id = await user.id(); if (!id) return; const doc = db.doc('data/users/' + id + '/campaign'); let s = await doc.get(); for (let i = 0; i < 8 && !s.exists && s.metadata && s.metadata.fromCache; i++) { await new Promise(r => setTimeout(r, 4000)); s = await doc.get(); } if (!s.exists && s.metadata && s.metadata.fromCache) return; this.cloud = doc; if (s.exists && s.data().json) { const r = this.fix(JSON.parse(s.data().json)); this.merge(r); cb && cb(); } this.write(1); } catch (e) { } }
  merge(r) { const a = this.d, B = q => q.stat.battles || 0, newer = B(r) !== B(a) ? (B(r) > B(a) ? r : a) : (r.t || 0) > (a.t || 0) ? r : a, older = newer === r ? a : r; const m = { ...newer, lv: { ...older.lv } }; for (const k in newer.lv) { const p = m.lv[k], q = newer.lv[k]; m.lv[k] = p ? { s: Math.max(p.s || 0, q.s || 0), d: { ...(p.d || {}), ...(q.d || {}) } } : q; } this.d = m; }
  write(now) { this.d.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { } if (!this.cloud) return; clearTimeout(this.tm); this.tm = setTimeout(async () => { if (this.busy) return this.write(); this.busy = 1; try { await this.cloud.set({ json: JSON.stringify(this.d) }); } catch (e) { } this.busy = 0; }, now ? 50 : 1500); }
  key(m, l) { return m + '-' + l; }
  stars(m, l) { return this.d.lv[m + '-' + l]?.s || 0; }
  get cleared() { return Object.keys(this.d.lv).length; }
  mapCleared(m) { let n = 0; for (let l = 1; l <= levelCount(m); l++) if (this.d.lv[m + '-' + l]) n++; return n; }
  // battlefields won at least once. There are always three new ones to choose from.
  get seen() { let n = 0; for (let m = 0; m < MAPS.length; m++) if (this.mapCleared(m)) n++; return n; }
  mapOpen(m) { return m <= this.seen + 2 || this.mapCleared(m) > 0; }
  next() { const q = this.d.last, av = q && this.stars(q[0], q[1]) ? q[0] : -1, L = TOUR.filter(([m, l]) => !this.stars(m, l) && this.levelOpen(m, l)); return L.find(e => e[0] !== av) || L[0] || TOUR.find(([m, l]) => this.stars(m, l) < 3 && m !== av) || [0, 1]; } // never the battlefield that was just won
  levelOpen(m, l) { return this.mapOpen(m) && (l === 1 || !!this.d.lv[m + '-' + (l - 1)]); }
  nextLevel(m) { for (let l = 1; l <= levelCount(m); l++) if (!this.d.lv[m + '-' + l]) return l; return levelCount(m); }
  tower(id) { return this.cleared >= TOWERS[id].unlock; }
  abil(id) { return this.cleared >= ABILITIES[id].unlock; }
  get slots() { return 3 + (this.d.research.slot || 0); }
  resCost(r) { const k = this.d.research[r.id] || 0; return r.cost + Math.floor(k * r.cost * .5); }
  get rank() { const s = Object.values(this.d.lv).reduce((a, q) => a + q.s, 0); const n = [0, 6, 18, 40, 80, 140, 230, 360, 540, 800, 1150]; let i = 0; while (i < n.length - 1 && s >= n[i + 1]) i++; return { name: RANKS[i], i, stars: s, next: n[i + 1] }; }
  result(m, l, stars, diff, credits) { const k = m + '-' + l, p = this.d.lv[k] || { s: 0, d: {} }; const w = [1, 1.5, 2, 3][diff], was = p.d[diff] || 0, med = Math.max(0, Math.round((stars - was) * w)); const first = !this.d.lv[k]; if (stars > was) p.d[diff] = stars; p.s = Math.max(p.s, stars); this.d.lv[k] = p; this.d.medals += med; this.d.credits += credits; return { med, first }; }
}
