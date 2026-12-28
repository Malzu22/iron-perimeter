// ---------- The supply crate that comes down on a parachute ----------
import * as THREE from 'three';
const face = lid => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 4; i++) { x.fillStyle = ['#a8703a', '#9a6432', '#b0773f', '#946030'][i]; x.fillRect(0, i * 32, 128, 32); x.fillStyle = 'rgba(40,20,5,.55)'; x.fillRect(0, i * 32 + 30, 128, 2); } x.strokeStyle = '#5a3616'; x.lineWidth = 18; x.strokeRect(9, 9, 110, 110); x.fillStyle = '#2f4a1c'; x.fillRect(54, 0, 20, 128); if (lid) x.fillRect(0, 54, 128, 20); x.beginPath(); x.arc(64, 64, 36, 0, 7); x.fill(); x.fillStyle = '#fbf8ec'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 12 : 29; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export class Crate {
  constructor(scene) {
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g); const M = o => new THREE.MeshStandardMaterial({ roughness: .75, ...o }), side = M({ map: face(0) }), top = M({ map: face(1) });
    this.box = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 2.5), [side, side, top, top, side, side]); this.box.position.y = 1.1; this.box.castShadow = true;
    // canopy: twelve puffed panels, orange and white
    const n = 12, S = 4, K = 7, R = 3.7, P = [], C = [], I = [], N = n * S, a = new THREE.Color(0xf2601c), b = new THREE.Color(0xf6f2e6), at = (i, j) => { const w = i / N * Math.PI * 2, k = Math.abs(Math.sin(w * n / 2)), t = j / K * 1.68, r = Math.max(.12, Math.sin(t)) * R * (1 - .08 * (1 - k) * j / K); return [Math.cos(w) * r, Math.cos(t) * R * .78 - (1 - k) * .12 * j / K, Math.sin(w) * r]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const c = (i / S | 0) % 2 ? a : b, o = P.length / 3; for (const [p, q] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { P.push(...at(p, q)); C.push(c.r, c.g, c.b); } I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    this.top = new THREE.Group(); this.top.position.y = 2.2; const cn = new THREE.Mesh(g, M({ vertexColors: true, side: THREE.DoubleSide })); cn.position.y = 4.6; cn.castShadow = true; const L = []; for (let i = 0; i < n; i++) { const q = at(i * S, K); L.push(0, 0, 0, q[0], q[1] + 4.6, q[2]); } const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); this.top.add(cn, new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xe8dfc2 }))); this.g.add(this.box, this.top);
  }
  // t: seconds since it left the plane, T: seconds until it lands, y: ground height, end: 0..1 while it is being packed away
  show(x, y, z, t, T, end, time) {
    const u = Math.min(1, t / T), h = 15 * (1 - u) * (1 - u * .15), sw = Math.sin(time * 2.1) * .13 * (1 - u), op = Math.min(1, t * 4), fall = Math.max(0, t - T) * 1.7; this.g.visible = true; this.g.position.set(x, y + h, z); this.g.rotation.set(sw * .6, .55, sw); this.g.scale.setScalar(Math.max(.001, 1 - end)); this.top.visible = fall < 1; this.top.scale.set(op * (1 + fall * .25), op * Math.max(.02, 1 - fall), op * (1 + fall * .25)); this.top.rotation.set(-.30 - fall * .5, 0, .16);
  }
  hide() { this.g.visible = false; }
}
