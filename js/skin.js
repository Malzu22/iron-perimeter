// GPU crowd skinning: Mixamo clips are stored as bone matrices in a texture; every soldier of a type is one draw call.
import * as THREE from 'three';
export function parseVat(meta, buf, base = 0) {
  const w = meta.bones * 3, h = meta.frames;
  const t = new THREE.DataTexture(new Uint16Array(buf.slice(base, base + w * h * 8)), w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return { tex: t, ...meta };
}
export function parseSkin(meta, buf, base = 0) {
  let o = base; const nv = meta.nv;
  const pos = new Uint16Array(buf, o, nv * 4); o += nv * 8; const nrm = new Int8Array(buf, o, nv * 4); o += nv * 4;
  const uv = new Uint16Array(buf, o, nv * 2); o += nv * 4; const sk = new Uint8Array(buf, o, nv * 4); o += nv * 4;
  const idx = new Uint16Array(buf, o, meta.ni);
  const fp = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) fp[i * 3 + k] = meta.lo[k] + pos[i * 4 + k] / 65535 * meta.ex[k];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(fp, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('aSkin', new THREE.BufferAttribute(sk, 4, false));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2);
  g.userData.muzzle = new THREE.Vector3(...meta.muzzle); return g;
}
const HEAD = `attribute vec4 aSkin; attribute vec3 aAnim; attribute vec4 aTint; uniform highp sampler2D uBones; varying vec4 vTint;
vec4 bt(float b,float r,float f){return texelFetch(uBones,ivec2(int(b)*3+int(r),int(f)),0);}
void skinIt(inout vec3 p,inout vec3 n){vec4 p4=vec4(p,1.);vec3 P=vec3(0.),N=vec3(0.);
 for(int k=0;k<2;k++){float b=k==0?aSkin.x:aSkin.y,w=(k==0?aSkin.z:aSkin.w)/255.;if(w<.004)continue;
  vec4 r0=mix(bt(b,0.,aAnim.x),bt(b,0.,aAnim.y),aAnim.z),r1=mix(bt(b,1.,aAnim.x),bt(b,1.,aAnim.y),aAnim.z),r2=mix(bt(b,2.,aAnim.x),bt(b,2.,aAnim.y),aAnim.z);
  P+=w*vec3(dot(r0,p4),dot(r1,p4),dot(r2,p4));N+=w*vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));}p=P;n=normalize(N);}`;
export function skinMaterial(map, vat, drab) {
  const u = { value: vat.tex };
  const m = new THREE.MeshStandardMaterial({ map, roughness: .82, metalness: .05 });
  m.onBeforeCompile = s => {
    s.uniforms.uBones = u;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <beginnormal_vertex>', 'vec3 sp=position,objectNormal=vec3(normal);skinIt(sp,objectNormal);vTint=aTint;')
      .replace('#include <begin_vertex>', 'vec3 transformed=sp;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vTint;')
      .replace('#include <map_fragment>', '#include <map_fragment>\n '+(drab ? 'if(diffuseColor.r>.12&&diffuseColor.r>diffuseColor.g*2.2)diffuseColor.rgb=vec3(.085,.10,.045)*(.6+diffuseColor.r);' : '')+' diffuseColor.rgb*=vTint.rgb*1.38;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.85,.7)*vTint.a;');
  };
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  if (drab) m.customProgramCacheKey = () => 'skd';
  d.onBeforeCompile = s => {
    s.uniforms.uBones = u;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', 'vec3 sp=position,sn=normal;skinIt(sp,sn);vTint=aTint;vec3 transformed=sp;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vTint;');
  };
  return { mat: m, depth: d };
}
export class SkinPool {
  constructor(geo, mats, vat, max = 160) {
    const g = geo.clone(); this.vat = vat; this.max = max; this.n = 0; this.muzzle = geo.userData.muzzle;
    this.anim = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); this.tint = new THREE.InstancedBufferAttribute(new Float32Array(max * 4).fill(1), 4);
    this.anim.setUsage(THREE.DynamicDrawUsage); this.tint.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAnim', this.anim); g.setAttribute('aTint', this.tint);
    this.mesh = new THREE.InstancedMesh(g, mats.mat, max); this.mesh.customDepthMaterial = mats.depth; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.count = 0;
  }
  begin() { this.n = 0; }
  frame(clip, t, out) { // t in seconds
    const c = this.vat.clips[clip]; let f = t * this.vat.fps;
    if (c.loop) f = ((f % c.n) + c.n) % c.n; else f = Math.min(Math.max(f, 0), c.n - 1.001);
    const a = Math.floor(f), b = c.loop ? (a + 1) % c.n : Math.min(a + 1, c.n - 1); out[0] = c.s + a; out[1] = c.s + b; out[2] = f - a; return out;
  }
  add(mtx, clip, t, r = 1, g = 1, b = 1, flash = 0) {
    if (this.n >= this.max) return; const i = this.n++; mtx.toArray(this.mesh.instanceMatrix.array, i * 16);
    const A = SkinPool.tmp; this.frame(clip, t, A); this.anim.array.set(A, i * 3); const T = this.tint.array, o = i * 4; T[o] = r; T[o + 1] = g; T[o + 2] = b; T[o + 3] = flash;
  }
  end() { this.mesh.count = this.n; if (this.n) { this.mesh.instanceMatrix.needsUpdate = this.anim.needsUpdate = this.tint.needsUpdate = true; } }
}
SkinPool.tmp = [0, 0, 0];
