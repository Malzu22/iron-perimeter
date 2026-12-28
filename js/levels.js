// ---------- 500 battles generated from a seed: composition, twist, weather and a difficulty curve ----------
import { ENEMIES, DIFFS } from './data.js';
import { MAPS, levelCount, rng, POS, airFrom } from './maps.js';
import { CAL } from './cal.js';
export const TWISTS = {
  standard: { name: 'Assault', text: 'A mixed force. Expect a bit of everything.' },
  infantry: { name: 'Infantry Rush', text: 'Waves of soldiers. Flames, machine guns and blast damage pay off.', w: { inf: 3 } },
  recon: { name: 'Lightning Raid', text: 'Fast vehicles, short breaks. Slow them down.', w: { light: 3 }, gap: .75, sp: 1.12 },
  armor: { name: 'Armor Column', text: 'Tanks and more tanks. Bring cannons and railguns.', w: { heavy: 3.5 } },
  air: { name: 'Air Raid', text: 'Most of this attack flies.', w: { air: 4 } },
  naval: { name: 'Coastal Assault', text: 'Boats lead the attack.', w: { naval: 4 } },
  swarm: { name: 'Swarm', text: 'Weaker enemies, twice as many.', count: 2, hp: .56 },
  elite: { name: 'Elite Guard', text: 'Fewer enemies, far tougher.', count: .5, hp: 1.9 },
  siege: { name: 'Siege', text: 'Long-range guns go for your turrets. Spread out and repair.', w: { siege: 4 } },
  lean: { name: 'Tight Budget', text: '25% less cash, slightly weaker enemies.', cash: .75, hp: .8 },
  long: { name: 'Long March', text: 'More waves than usual, with a little more money.', waves: 1.35, cash: 1.08 },
  boss: { name: 'Boss Battle', text: 'A super-heavy leads the last wave.' },
};
export const WEATHER = {
  clear: { name: 'Clear' }, rain: { name: 'Rain', text: 'Fire −25%, tesla +20%', fire: .75, shock: 1.2 }, storm: { name: 'Thunderstorm', text: 'Fire −30%, tesla +30%, range −5%', fire: .7, shock: 1.3, range: .95 },
  snow: { name: 'Snowfall', text: 'Cryo slows 15% more', cryo: 1.15 }, blizzard: { name: 'Blizzard', text: 'Range −8%, cryo slows 25% more', range: .92, cryo: 1.25 },
  sand: { name: 'Sandstorm', text: 'Range −10%, lasers −15%', range: .9, energy: .85 }, fog: { name: 'Fog', text: 'Range −8%', range: .92 }, ash: { name: 'Ashfall', text: 'Fire +20%, aircraft 10% slower', fire: 1.2, airsp: .9 },
};
const BW = { farm: ['clear', 'clear', 'rain', 'fog'], desert: ['clear', 'clear', 'sand'], forest: ['clear', 'fog', 'rain'], snow: ['clear', 'snow', 'snow', 'blizzard'], quarry: ['clear', 'clear', 'fog'], harbor: ['clear', 'fog', 'rain'], town: ['clear', 'sand', 'clear'], industrial: ['clear', 'fog', 'rain'], river: ['clear', 'rain', 'fog'], canyon: ['clear', 'clear', 'sand'], night: ['clear', 'rain', 'fog'], jungle: ['rain', 'rain', 'storm', 'fog'], airfield: ['clear', 'clear', 'fog'], arctic: ['snow', 'clear', 'blizzard'], volcanic: ['ash', 'clear', 'ash'], oil: ['clear', 'sand', 'clear'], ruins: ['clear', 'fog', 'ash'], storm: ['storm', 'rain', 'storm'], fortress: ['clear', 'snow', 'fog'], last: ['ash', 'storm', 'clear', 'fog'] };
const TOD = { night: ['night'], oil: ['dusk', 'dusk', 'night'], arctic: ['day', 'dawn', 'dusk'], storm: ['storm'], last: ['dusk', 'dawn', 'night'] };
export const BOSS = ['goliath', 'goliath', 'walker', 'walker', 'goliath', 'battleship', 'gunship', 'walker', 'battleship', 'landship', 'gunship', 'walker', 'gunship', 'battleship', 'landship', 'landship', 'battleship', 'battleship', 'landship', 'landship'];
// how far along the campaign a battle is, and how advanced the enemy army is by then
export const stage = p => p <= 43 ? p * 1.4 : 60 + (p - 43) * .23;
export const isBoss = (mi, lv) => (mi + 3 * lv) % 10 === 0 || lv === levelCount(mi);
const BSEQ = ['goliath', 'walker', 'gunship', 'landship', 'battleship'];
export function levelInfo(mi, lv) {
  const m = MAPS[mi], n = levelCount(mi), r = rng(9000 + mi * 131 + lv * 7), last = lv === n, pos = POS[mi][lv] || 500; let tw;
  const pool = ['standard', 'infantry', 'recon', 'standard', 'armor', 'swarm', 'elite', 'lean', 'long']; const gi = stage(pos);
  if (isBoss(mi, lv)) tw = 'boss'; else if (pos <= 2) tw = 'standard'; else {
    if (gi > 7) pool.push('air'); if (m.air && gi > 4) pool.push('air', 'air', 'air'); if (m.sea) pool.push('naval', 'naval', 'naval'); if (gi > 34) pool.push('siege');
    tw = pool[r() * pool.length | 0]; if (tw === 'armor' && gi < 10) tw = 'recon'; if (tw === 'elite' && gi < 6) tw = 'infantry'; if (tw === 'lean' && pos < 15) tw = 'swarm';
  }
  const ws = BW[m.biome], wx = lv === 1 ? ws[0] : ws[r() * ws.length | 0], ts = TOD[m.biome] || ['day', 'day', 'dawn', 'day', 'dusk', 'night'], tod = lv === 1 ? (TOD[m.biome] || ['day'])[0] : ts[(lv + mi) % ts.length];
  let bt = BSEQ[(pos / 10 | 0) % 5]; if (bt === 'battleship' && !m.sea) bt = 'walker';
  return { mi, lv, n, pos, tw, twist: TWISTS[tw], wx, weather: WEATHER[wx], tod, bossType: tw === 'boss' ? (last ? BOSS[mi] : bt) : null };
}
// Money the player is expected to have earned by wave w, and how much enemy health that can answer
export const income = (w, k) => 125 + 34 * w + 1.9 * w * w * k;
export function genLevel(mi, lv, di = 1, endless = 0) {
  const m = MAPS[mi], I = levelInfo(mi, lv), D = DIFFS[di], T = I.twist, r = rng(50000 + mi * 1009 + lv * 97);
  const pos = I.pos, gi = stage(pos); // when each enemy type first appears
  let nw = Math.round((15 + 3 * Math.min(1, pos / 20) + pos * .024) * (T.waves || 1)); nw = Math.min(40, nw); if (endless) nw = 999;
  const roads = m.roads.map((q, i) => i), sea = (m.sea || []).map((q, i) => i);
  const start = Math.round((620 + Math.min(pos, 60) * 3 + pos * .4) * (T.cash || 1) * D.cash / 10) * 10;
  const cal = calAt(mi, lv) * D.hp * (I.tw === 'lean' ? .82 : 1);
  // aircraft use the same one, two or three routes for the whole battle, so the player can plan for them
  const af = airFrom(m.roads[0].p[m.roads[0].p.length - 1]).map((q, i) => i), ar = rng(7000 + mi * 53 + lv * 11); for (let i = af.length - 1; i > 0; i--) { const j = ar() * (i + 1) | 0; [af[i], af[j]] = [af[j], af[i]]; }
  const AL = af.slice(0, pos < 12 && !m.air && !endless ? 1 : pos < 70 && !endless ? 2 : 3);
  // a big tank leads the attack halfway through every battle, and a bigger one leads the last wave. Long battles get one more on the way.
  const bigs = {}; if (!endless) { const n = nw >= 24 ? 3 : 2; for (let i = 1; i < n; i++) bigs[Math.round(nw * i / n) - 1] = 'ironclad'; if (I.tw !== 'boss') bigs[nw - 1] = pos < 30 ? 'goliath' : ['goliath', 'landship', 'goliath', 'walker'][(pos + mi) % 4]; }
  const waves = []; let cum = start;
  const genWave = w => {
    const inc = income(w, 1) * (T.cash || 1) * D.cash, grow = Math.pow(cum, 1.08) * .011;
    let P = cal * (28 + cum * (.62 + .018 * w) + grow * w); if (w === 0) P *= .62; else if (w === 1) P *= .8; // effective health of this wave
    cum += inc; const rr = rng(777 + mi * 31337 + lv * 911 + w * 53), W = { groups: [], reward: Math.round(inc * .42), cash: inc * .58, kinds: {} };
    const isBoss = (I.tw === 'boss' && w === nw - 1) || (endless && w % 12 === 11), big = isBoss ? null : endless ? (w % 12 === 5 ? 'ironclad' : null) : bigs[w], mini = !isBoss && !big && w > 3 && w % 6 === 5;
    // choose archetypes
    const w8 = T.w || {}, cand = [];
    for (const [id, e] of Object.entries(ENEMIES)) {
      if (e.boss) continue; let g = e.from; if (e.sea) { if (!sea.length) continue; g = (id === 'boat' ? 0 : 6); if (gi < g) continue; } else if (gi < g) continue;
      if (w < 2 && (e.hp > 300 + gi * 14 || e.cls === 'air')) continue;
      let q = 1; const age = gi - g; if (!e.sea && age > 40) q *= Math.max(.25, 1 - (age - 40) / 90); if (!e.sea && age < 6) q *= 1.7;
      if (e.cls === 'air') q *= .75 * (m.air || 1); if (e.cls === 'naval') q *= 1.3; if (e.heal || e.emp || e.dome) q *= .7;
      if (w8[e.cls]) q *= w8[e.cls]; if (w8.siege && (id === 'siege' || id === 'mlrs')) q *= 6;
      // bigger things later in the battle
      q *= Math.exp(-Math.pow(Math.log(e.hp / (60 * Math.pow(1.17, w) * (1 + gi * .035))) / 1.6, 2)); cand.push([id, e, q]);
    }
    const nk = Math.min(cand.length, 1 + (rr() < .75 ? 1 : 0) + (w > 5 && rr() < .6 ? 1 : 0) + (w > 11 && rr() < .5 ? 1 : 0)), pick = [];
    for (let k = 0; k < nk; k++) { let s = 0; for (const c of cand) s += c[2]; let x = rr() * s; for (let i = 0; i < cand.length; i++) { x -= cand[i][2]; if (x <= 0) { pick.push(cand[i]); cand.splice(i, 1); break; } } }
    if (!pick.length) pick.push(['rifleman', ENEMIES.rifleman, 1]);
    const share = pick.map(() => .5 + rr()); const ss = share.reduce((a, b) => a + b, 0); let bossP = 0; if (isBoss) { bossP = P * 1.25; P *= .6; } else if (big) { bossP = P * (big === 'ironclad' ? .52 : .74) * (pos < 5 ? .85 : 1); P *= .6; }
    let t0 = 0; const spMul = T.sp || 1;
    // directions: never fewer than two, soon all of them. The heaviest part of the wave keeps changing sides.
    const nd = Math.min(roads.length, w < 2 ? 2 : w < 6 ? Math.max(2, roads.length - 1) : roads.length), order = roads.slice(); for (let i = order.length - 1; i > 0; i--) { const j = rr() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; } const dirs = order.slice(0, nd); if (w < 2 && roads.length > 1) { dirs[0] = roads[w % roads.length]; dirs[1] = roads[(w + 1) % roads.length]; } let turn = 0;
    pick.forEach(([id, e], k) => {
      const pw = P * share[k] / ss, eff = e.hp * (1 + (e.shield || 0) * .7) * (1 + (e.armor || 0) * .03);
      // split the budget between "more of them" and "tougher": count grows slower than health
      const ratio = pw / eff, small = e.hp < 100; let cnt = Math.max(1, Math.round((small ? 8 : e.hp < 500 ? 3.1 : 1.7) * Math.pow(Math.max(.05, ratio) / (small ? 6 : 2), small ? .42 : .45) * (T.count || 1))); cnt = Math.min(cnt, small ? 40 : e.hp < 500 ? 20 : 11);
      let hm = pw / (cnt * eff); if (e.cls === 'air') hm *= .8; if (e.sea) hm *= .72; if (e.stealth) hm *= .8; if (e.cls === 'inf') hm *= .95;
      const lanes = e.air ? null : e.sea ? sea : dirs, iv = e.air ? (small ? .55 : 1.9) : small ? .62 : e.hp < 500 ? 1.5 : 2.5;
      W.groups.push({ id, n: cnt, hp: hm, iv: iv / spMul, t: t0, lane: lanes ? (cnt > 1 ? -1 : lanes[turn++ % lanes.length]) : AL[rr() * AL.length | 0], lanes, share: share[k] / ss * (isBoss ? .4 : big ? .5 : 1), elite: 0 }); W.kinds[id] = cnt; t0 += e.air ? 2 : 3.5 + rr() * 3;
    });
    const tail = () => Math.max(...W.groups.map(g => g.t + (g.n - 1) * g.iv)) + 2.6; // the big one drives behind its escort
    if (isBoss) { const id = endless ? BOSS[(w / 12 | 0) % 20] : I.bossType, e = ENEMIES[id], sid = e.sea && !sea.length ? 'goliath' : id, b = ENEMIES[sid]; W.groups.push({ id: sid, n: 1, hp: Math.max(.12, bossP * 1.9 / b.hp), iv: 1, t: tail(), lane: b.air ? AL[rr() * AL.length | 0] : (b.sea ? sea : roads)[rr() * (b.sea ? sea : roads).length | 0], lanes: null, share: .6, elite: 0 }); W.boss = W.big = sid; W.kinds[sid] = 1; }
    if (big) { const b = ENEMIES[big]; W.groups.push({ id: big, n: 1, hp: Math.max(.08, bossP * 1.9 / b.hp), iv: 1, t: tail(), lane: b.air ? AL[rr() * AL.length | 0] : roads[rr() * roads.length | 0], lanes: null, share: .5, elite: 0, leak: big === 'ironclad' ? 8 : 10 }); W.big = big; W.kinds[big] = 1; }
    if (mini) { const g = W.groups.reduce((a, b) => ENEMIES[a.id].hp > ENEMIES[b.id].hp ? a : b); W.groups.push({ ...g, n: 1, hp: g.hp * Math.min(6, g.n * .7 + 1.4), t: t0 + 3, lane: g.lanes ? g.lanes[g.lanes.length - 1] : g.lane, share: .2, elite: 1 }); W.elite = 1; }
    W.span = Math.max(...W.groups.map(g => g.t + (g.n - 1) * g.iv)); W.gap = T.gap || 1; return W;
  };
  if (!endless) for (let w = 0; w < nw; w++) waves.push(genWave(w));
  const flies = W => W.groups.some(g => ENEMIES[g.id].air || g.id === 'walker'), airAt = endless ? 0 : waves.findIndex(flies); // first wave with aircraft, or -1
  const used = new Set(waves.flatMap(W => W.groups.flatMap(g => g.id === 'walker' ? AL : ENEMIES[g.id].air ? [g.lane] : []))), airLast = endless ? 1e9 : waves.reduce((a, W, i) => flies(W) ? i : a, -1);
  return { ...I, nw, start, waves, roads, sea, genWave, endless, diff: di, D, bigs, airLanes: endless || !used.size ? AL : AL.filter(l => used.has(l)), airAt, airLast };
}
export function calAt(mi, lv) { const c = CAL[mi]; return c[Math.min(c.length, lv) - 1]; }
