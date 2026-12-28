// ---------- Asset loading with progress and on-demand textures ----------
import * as THREE from 'three';
import { parseModel, makeMaterial } from './models.js';
import { parseSkin, parseVat } from './skin.js';
const GEO = {}, RAW = ['soldiers', 'trees', 'props']; for (const [g, l] of Object.entries({
  soldiers: 'rifleman rpg runner medic heavy shieldman sniper solA_vat solB_vat solV_vat',
  trees: 'ash1 aspen1 bush1 dead1 oak1 oak2 pine1 pine2',
  props: 'pbase pgen pind purb',
  lands: 'pland plan2 prock',
  e1: 'buggy truck apc ltank',
  e2: 'drone heli theli jet',
  e3: 'ifv repair mbt siege',
  e4: 'emp stealth mlrs shield htank',
  e5: 'boat gunboat',
  e6: 'bomber fbomber ftank fdrone',
  u_sentry: 'sentry1 sentry2 sentry3 sentryA sentryB',
  u_bastion: 'bastion1 bastion2 bastion3 bastionA bastionB',
  u_glacier: 'glacier1 glacier2 glacier3 glacierA glacierB',
  u_talon: 'talon1 talon2 talon3 talonA talonB',
  u_inferno: 'inferno1 inferno2 inferno3 infernoA infernoB',
  u_longbow: 'longbow1 longbow2 longbow3 longbowA longbowB',
  u_vulcan: 'vulcan1 vulcan2 vulcan3 vulcanA vulcanB',
  u_tempest: 'tempest1 tempest2 tempest3 tempestA tempestB',
  u_hail: 'hail1 hail2 hail3 hailA hailB',
  u_overwatch: 'overwatch1 overwatch2 overwatch3 overwatchA overwatchB',
  u_prism: 'prism1 prism2 prism3 prismA prismB',
  u_garrison: 'garrison1 garrison2 garrison3 garrisonA garrisonB',
  u_hive: 'hive1 hive2 hive3 hiveA hiveB',
  u_lancer: 'lancer1 lancer2 lancer3 lancerA lancerB',
})) for (const n of l.split(' ')) GEO[n] = g;
export class Assets {
  constructor() { this.cache = {}; this.meta = null; this.pending = 0; this.done = 0; this.scale = 1; this.onprog = null; }
  async init() { this.meta = await (await fetch('assets/geo/index.json')).json(); }
  track(p) { this.pending++; const f = () => { this.done++; this.onprog && this.onprog(this.done, this.pending); }; p.then(f, f); return p; }
  once(k, f) { return this.cache[k] || (this.cache[k] = this.track(f())); }
// soldiers, trees and buildings come in packs; vehicles and turrets come in small compressed packs
  pack(g) { return this.cache['g:' + g] || (this.cache['g:' + g] = fetch('assets/geo/' + g + '.json').then(r => { if (!r.ok) throw new Error('missing pack ' + g); return r.json(); })); }
  async bin(n) { const g = GEO[n], un = s => { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s).buffer; const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer; }; let z; if (g) { const s = (await this.pack(g))[n]; if (!s) throw new Error('missing ' + n); z = un(s); if (RAW.includes(g)) return z; } else { const r = await fetch('assets/geo/' + n + '.json'); if (!r.ok) throw new Error('missing ' + n); z = un((await r.json()).z); } return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }
  tex(url, o = {}) { return this.once(url + (o.max || ''), async () => { const b = await (await fetch(url)).blob(); let im; const flip = o.flip !== 0; try { im = await createImageBitmap(b, { imageOrientation: flip ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const mx = o.max; if (mx && im.width > mx) { const j = await createImageBitmap(im, { resizeWidth: mx, resizeHeight: Math.round(im.height * mx / im.width), resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); im.close(); im = j; } } catch (e) { im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(b); }); } const t = new THREE.Texture(im); t.flipY = !(im instanceof ImageBitmap) && flip; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = o.aniso || 4; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }); }
  // colour 1024, and surface + normal map 512 beside it. The tiles are stored upside down, so nothing has to be flipped here
  async sheet(n) { const b = await (await fetch('assets/models/' + n + '.webp')).blob(), lo = this.scale < 1 ? .5 : 1; let src = null; const cut = async (x, y, w) => { const o = Math.round(w * lo); try { return await createImageBitmap(b, x, y, w, w, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', resizeWidth: o, resizeHeight: o, resizeQuality: 'medium' }); } catch (e) { if (!src) src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(b); }); const c = document.createElement('canvas'); c.width = c.height = o; c.getContext('2d').drawImage(src, x, y, w, w, 0, 0, o, o); return c; } }; const mk = (im, srgb) => { const t = new THREE.Texture(im); t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }; const [c, o, k] = await Promise.all([cut(0, 0, 1024), cut(1024, 0, 512), cut(1024, 512, 512)]); return { _c: mk(c, 1), _o: mk(o), _n: mk(k) }; }
  model(n, noTex) { return this.once('m:' + n, async () => { const meta = this.meta[n]; const one = !noTex && GEO[n] && GEO[n].startsWith('u_') ? this.sheet(n) : null, f = one ? s => one.then(q => q[s]) : s => this.tex('assets/models/' + n + s + '.webp', { srgb: s === '_c', max: this.scale < 1 ? (s === '_c' ? 1024 : 512) : s === '_c' ? 2048 : 1024 }); const [b, c, o, nn] = await Promise.all([this.bin(n), noTex ? null : f('_c'), noTex ? null : f('_o'), noTex ? null : f('_n')]); const md = parseModel(meta, b); md.meta = meta; if (!noTex) { md.mat = makeMaterial(c, o, nn, { glow: 2.4 }); md.mat.clone2 = () => makeMaterial(c, o, nn, { glow: 2.4 }); } return md; }); }
  // every battle is on another battlefield, so whatever this one does not need is given back to the graphics card
  trim(keep) { for (const k in this.cache) if (k.startsWith('m:') && !keep.has(k.slice(2))) this.free(k.slice(2)); }
  free(n) { const k = 'm:' + n; if (!this.cache[k]) return; this.cache[k].then(md => { const M = [md.mat, md.fxmat], seen = new Set(); for (const q of M) if (q) { for (const t of [q.map, q.normalMap, q.roughnessMap]) if (t && !seen.has(t)) { seen.add(t); t.dispose(); t.image && t.image.close && t.image.close(); } q.dispose(); } for (const p in md.parts) md.parts[p].geo.dispose(); }).catch(() => { }); delete this.cache[k]; for (const u in this.cache) if (u.startsWith('assets/models/' + n + '_')) delete this.cache[u]; }
  drop(url) { for (const u in this.cache) if (u.startsWith(url)) { this.cache[u].then(t => { t.dispose(); t.image && t.image.close && t.image.close(); }).catch(() => { }); delete this.cache[u]; } }
  skin(n) { return this.once('s:' + n, async () => parseSkin(this.meta[n], await this.bin(n))); }
  vat(n) { return this.once('v:' + n, async () => parseVat(this.meta[n + '_vat'], await this.bin(n + '_vat'))); }
}
