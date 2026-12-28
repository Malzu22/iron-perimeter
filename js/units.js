// ---------- Vehicles, turrets, soldiers: instanced drawing of the Blender models ----------
import * as THREE from 'three';
import { SkinPool, skinMaterial } from './skin.js';
const M4 = THREE.Matrix4, tmpA = new M4(), tmpB = new M4(), Yax = new THREE.Vector3(0, 1, 0);
export function patchFx(mat) { // per-instance: x burnt, y hit flash, z frost, w visibility
  const prev = mat.onBeforeCompile; mat.onBeforeCompile = s => {
    prev && prev(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aFx; attribute vec3 aWh; attribute float aRoll; varying vec4 vFx;').replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
 float wc=1.,ws=0.; if(aWh.z>.02){ float wa=aRoll/aWh.z; wc=cos(wa); ws=sin(wa); objectNormal.xy=vec2(objectNormal.x*wc+objectNormal.y*ws,objectNormal.y*wc-objectNormal.x*ws); }`).replace('#include <begin_vertex>', `#include <begin_vertex>
 vFx=aFx; if(aWh.z>.02){ vec2 wq=transformed.xy-aWh.xy; transformed.xy=aWh.xy+vec2(wq.x*wc+wq.y*ws,wq.y*wc-wq.x*ws); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vFx;').replace('#include <map_fragment>', `#include <map_fragment>
 if(vFx.w<.99){ float n=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453); if(n>vFx.w)discard; }
 diffuseColor.rgb=pow(diffuseColor.rgb,vec3(.90))*1.30;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.13+vec3(.012,.009,.007),vFx.x); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.80,.92),vFx.z*.68);`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance*=1.-vFx.x; if(vFx.y>=0.){ totalEmissiveRadiance+=vec3(1.,.72,.5)*vFx.y*.17; } else { float rm=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.4); totalEmissiveRadiance+=vec3(1.5,.26,.02)*-vFx.y*(.045+rm*.55); }');
  }; mat.customProgramCacheKey = () => 'fx'; return mat;
}
export const LOD = { low: false }; // far away or on slow devices, models use their lighter mesh
function share(a) { const g = new THREE.BufferGeometry(); g.index = a.index; for (const k in a.attributes) g.setAttribute(k, a.attributes[k]); g.boundingSphere = a.boundingSphere; g.boundingBox = a.boundingBox; return g; }
export class ModelPool { // all copies of one model
  constructor(md, scene, max) {
    this.md = md; this.scene = scene; this.max = max; this.n = 0; this.parts = []; this.W = {}; const o = md.order; for (const n of o) { const p = md.parts[n], g = share(p.geo); const roll = p.geo.attributes.aWh ? new THREE.InstancedBufferAttribute(new Float32Array(max), 1) : null; if (roll) { roll.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aRoll', roll); } const fx = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); fx.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aFx', fx); const im = new THREE.InstancedMesh(g, md.fxmat, max); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; if (p.geo.userData.lod) { const hi = p.geo.index, lo = p.geo.userData.lod; im.onBeforeRender = () => { g.index = LOD.low ? lo : hi; }; im.onBeforeShadow = () => { g.index = lo; }; im.onAfterShadow = () => { g.index = hi; }; } scene.add(im); this.parts.push({ n, p, im, fx, roll, par: p.parent, w: new M4() }); this.W[n] = this.parts[this.parts.length - 1].w; }
  }
  begin() { this.n = 0; }
  // anim(partName, localMatrix) edits the local rotation; returns world matrices in this.W until the next add
  add(root, anim, burnt = 0, flash = 0, frost = 0, vis = 1, hide, roll = 0) { const i = this.n; if (i >= this.max) return -1; this.n++; for (const q of this.parts) { const pv = q.p.pivot; tmpA.makeTranslation(pv.x, pv.y, pv.z); if (anim) { tmpB.identity(); if (anim(q.n, tmpB)) tmpA.multiply(tmpB); } q.w.multiplyMatrices(q.par ? this.W[q.par] : root, tmpA); if (hide && hide(q.n)) { q.im.instanceMatrix.array.fill(0, i * 16, i * 16 + 16); } else q.w.toArray(q.im.instanceMatrix.array, i * 16); const a = q.fx.array, o = i * 4; a[o] = burnt; a[o + 1] = flash; a[o + 2] = frost; a[o + 3] = vis; if (q.roll) q.roll.array[i] = roll; } return i; }
  end() { for (const q of this.parts) { q.im.count = this.n; q.im.visible = this.n > 0; if (this.n) { q.im.instanceMatrix.needsUpdate = true; q.fx.needsUpdate = true; if (q.roll) q.roll.needsUpdate = true; } } }
  empty(name, out) { const e = this.md.empties[name]; if (!e) return null; out.set(...e.pos); return out.applyMatrix4(e.part ? this.W[e.part] : this.parts[0].w); }
  dispose() { for (const q of this.parts) { this.scene.remove(q.im); q.im.geometry.dispose(); q.im.dispose(); } }
}
const SK = { rifleman: ['solA', 'solA_e'], rpg: ['solA', 'solA_e'], medic: ['solA', 'solA_e'], runner: ['solB', 'solB_e'], heavy: ['solV', 'solV_e'], shieldman: ['solV', 'solV_e'], f_rifle: ['solA', 'solA_f', 'rifleman'], f_rpg: ['solA', 'solA_f', 'rpg'], f_sniper: ['solA', 'solA_f', 'sniper'] };
export const isSoldier = id => id in SK;
export class Units {
  constructor(gfx, assets) { this.g = gfx; this.A = assets; this.pools = {}; this.skins = {}; this.root = new THREE.Group(); gfx.scene.add(this.root); this.wrecks = []; this.bodies = []; this.muz = new Map(); this.v = new THREE.Vector3(); this.recoil = new Map(); }
  // draw every loaded model once, too small to see, so nothing has to be prepared when it first appears
  prime(gfx) { const r = gfx.r, m = new M4().makeScale(1e-4, 1e-4, 1e-4); for (const k in this.pools) { const P = this.pools[k], mt = P.md.fxmat; for (const t of [mt.map, mt.normalMap, mt.roughnessMap, mt.metalnessMap, mt.aoMap, mt.emissiveMap]) if (t) r.initTexture(t); P.begin(); P.add(m, null); P.end(); } }
  async need(models, soldiers) { await Promise.all([...models.map(async ([n, max]) => { if (this.pools[n]) return; const md = await this.A.model(n); if (!md.fxmat) md.fxmat = patchFx(md.mat.clone2()); if (!this.pools[n]) this.pools[n] = new ModelPool(md, this.root, max); }), ...soldiers.map(async s => { if (this.skins[s]) return; const [v, t, g] = SK[s]; const [geo, vat, tx] = await Promise.all([this.A.skin(g || s), this.A.vat(v), this.A.tex('assets/models/' + t + '_c.webp', { srgb: 1, flip: 0 })]); this.skins[s] = new SkinPool(geo, skinMaterial(tx, vat, s === 'rpg' || s === 'f_rpg'), vat, s.startsWith('f_') ? 150 : 200); this.root.add(this.skins[s].mesh); })]); }
  clear() { for (const k in this.pools) this.pools[k].dispose(); for (const k in this.skins) { this.root.remove(this.skins[k].mesh); this.skins[k].mesh.geometry.dispose(); this.skins[k].mesh.dispose(); } this.pools = {}; this.skins = {}; this.wrecks = []; this.bodies = []; this.muz.clear(); this.recoil.clear(); }
  begin() { for (const k in this.pools) this.pools[k].begin(); for (const k in this.skins) this.skins[k].begin(); }
  end() { for (const k in this.pools) this.pools[k].end(); for (const k in this.skins) this.skins[k].end(); }
  tstage(t) { return t.id + (t.sp || (t.lv >= 5 ? 3 : t.lv >= 3 ? 2 : 1)); }
  static root(m, x, y, z, a, s = 1, pitch = 0, roll = 0) { Units.e.set(roll, -a, pitch, 'YZX'); return m.compose(Units.p.set(x, y, z), Units.q.setFromEuler(Units.e), Units.s.set(s, s, s)); }
  dieSoldier(e, type) { const fling = (type === 'blast' || (type === 'ap' && Math.random() < .5)) && e.id !== 'heavy', fa = Math.random() * 6.28, fv = 2 + Math.random() * 4; const big = e.id === 'heavy' || e.id === 'shieldman'; this.bodies.push({ id: e.id, x: e.x, y: e.y, a: e.a + (e.spd ? 0 : 0), t: 0, clip: e.burnT > 0 ? 'die4' : ['die1', 'die2', 'die3', 'die4'][Math.random() * 4 | 0], s: (e.E.scale || 1) * (e.elite ? 1.3 : 1) * 1.45, burnt: e.burnT > 0 ? .55 : type === 'blast' ? .4 : 0, fly: fling ? 1 : 0, z: 0, vz: 5 + Math.random() * 5, vx: Math.cos(fa) * fv, vy: Math.sin(fa) * fv, rp: 0, rs: (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 5), rr: (Math.random() - .5) * 3 }); if (this.bodies.length > 60) this.bodies.shift(); }
  wreck(e) { if (!this.pools[e.E.model]) return; const air = e.z > 1, boss = e.E.boss; this.wrecks.push({ id: e.E.model, x: e.x, y: e.y, z: e.z, a: e.a, ta: e.ta || 0, t: 0, s: (e.elite ? 1.35 : 1) * SC(e.E), air, vz: 0, vx: Math.cos(e.a) * e.spd * (air ? .9 : .25), vy: Math.sin(e.a) * e.spd * (air ? .9 : .25), sp: air ? (Math.random() - .5) * 5 : 0, roll: 0, pitch: 0, sea: e.E.sea, tz: 0, tv: boss ? 4 : 5 + Math.random() * 5, tr: (Math.random() - .5) * 6, life: boss ? 14 : e.E.sea ? 5 : 10, pop: !e.E.sea && !air && Math.random() < .65, land: 0 }); if (this.wrecks.length > 46) this.wrecks.shift(); }
}
Units.e = new THREE.Euler(); Units.p = new THREE.Vector3(); Units.q = new THREE.Quaternion(); Units.s = new THREE.Vector3();
export const SC = E => E.boss ? 1 : E.sea ? 1 : E.air ? (E.r < 1 ? 1.15 : .92) : .96;
export const SOLDIER_SCALE = 1.45;
