// Loads the Blender-built models (packed geometry + baked textures)
import * as THREE from 'three';
export const texLoader = new THREE.TextureLoader();
export function parseModel(meta, buf, base = 0) {
  const parts = {};
  for (const p of meta.parts) {
    let o = base + p.off;
    const pos = new Uint16Array(buf, o, p.nv * 4); o += p.nv * 8;
    const nrm = new Int8Array(buf, o, p.nv * 4); o += p.nv * 4;
    const uv = new Uint16Array(buf, o, p.nv * 2); o += p.nv * 4;
    let wh = null; if (p.wh) { wh = new Float32Array(buf, o, p.nv * 3); o += p.nv * 12; }
    const idx = p.wide ? new Uint32Array(buf, o, p.ni) : new Uint16Array(buf, o, p.ni);
    const fp = new Float32Array(p.nv * 3);
    for (let i = 0; i < p.nv; i++) for (let k = 0; k < 3; k++) fp[i * 3 + k] = p.lo[k] + pos[i * 4 + k] / 65535 * p.ex[k];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true));
    if (p.um > 1) { const fu = new Float32Array(p.nv * 2); for (let i = 0; i < p.nv * 2; i++) fu[i] = uv[i] / 65535 * p.um; g.setAttribute('uv', new THREE.BufferAttribute(fu, 2)); } else g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    if (wh) g.setAttribute('aWh', new THREE.BufferAttribute(wh, 3)); // wheel centre x, height, radius
    g.setIndex(new THREE.BufferAttribute(idx, 1)); if (p.nl) { let q = base + p.lod; g.userData.lod = new THREE.BufferAttribute(p.wide ? new Uint32Array(buf, q, p.nl) : new Uint16Array(buf, q, p.nl), 1); }
    g.computeBoundingSphere(); g.computeBoundingBox();
    parts[p.name] = { name: p.name, parent: p.parent, pivot: new THREE.Vector3(...p.pivot), geo: g };
  }
  return { name: meta.name, parts, empties: meta.empties, order: meta.parts.map(p => p.name) };
}
export function makeMaterial(c, o, n, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ map: c, normalMap: n, roughnessMap: o, metalnessMap: o, metalness: 1, roughness: 1, normalScale: new THREE.Vector2(1, 1), envMapIntensity: opts.env ?? 1 });
  m.userData.glow = { value: opts.glow ?? 2.2 };
  m.onBeforeCompile = s => {
    s.uniforms.uGlow = m.userData.glow;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * texture2D(roughnessMap, vRoughnessMapUv).r * uGlow;');
  };
  return m;
}
