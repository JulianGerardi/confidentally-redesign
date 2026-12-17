// tooth.bin: header [verts, indices, bytes per index], int16 positions, int16 normals, indices.
// Bakes tooth.bin (chunky molar: rounded crown ~55 %, two short thick roots) from an SDF. Run with the :5251 server up: node bake-tooth.mjs
import { chromium } from '/Users/juliangerardi/Desktop/Claude/red-dental-studio/node_modules/playwright-core/index.mjs';
import fs from 'fs';
const OUT = new URL('./tooth.bin', import.meta.url).pathname;
const RES = +(process.argv[2] || 128), S = 1.1; // S: grid margin so the root tips are not clipped

function sdfTooth(x, y, z) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const elip = (cx, cy, cz, rx, ry, rz) => { // iq sdEllipsoid
    const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = Math.hypot(px, py, pz);
    const k1 = Math.hypot(px / rx, py / ry, pz / rz); return k0 * (k0 - 1) / k1;
  };
  const cono = (ax, ay, az, bx, by, bz, r1, r2) => { // iq sdRoundCone
    const bax = bx - ax, bay = by - ay, baz = bz - az, l2 = bax * bax + bay * bay + baz * baz;
    const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2, pax = x - ax, pay = y - ay, paz = z - az;
    const yy = pax * bax + pay * bay + paz * baz, zz = yy - l2;
    const wx = pax * l2 - bax * yy, wy = pay * l2 - bay * yy, wz = paz * l2 - baz * yy;
    const x2 = wx * wx + wy * wy + wz * wz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  };
  // crown (~55 % of the height): one smooth rounded block, a gentle cervical waist (~85 %), four low cusps and a shallow fossa, no buccal groove
  const sm = clamp((0.25 - y) / 0.3), ang = 1 + sm * sm * (3 - 2 * sm) * 0.18, cx = x * ang, cz = z * ang;
  const lobulo = (ox) => { const px = (cx - ox) / 0.33, py = (y - 0.47) / 0.44, pz = cz / 0.37, k0 = Math.hypot(px, py, pz); return k0 * (k0 - 1) / Math.hypot(px / 0.33, py / 0.44, pz / 0.37) / ang; };
  let d = smin(lobulo(-0.16), lobulo(0.16), 0.22);
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) d = smin(d, elip(sx * 0.18, 0.8, sz * 0.12, 0.15, 0.1, 0.14), 0.08);
  d = smax(d, -elip(0, 0.93, 0, 0.11, 0.07, 0.1), 0.06); // central fossa
  // two short, thick roots (mesial/distal), ~8 degrees of splay, rounded tips
  d = smin(d, cono(-0.2, 0.12, 0, -0.3, -0.6, 0, 0.17, 0.08), 0.12);
  d = smin(d, cono(0.2, 0.12, 0, 0.3, -0.6, 0, 0.17, 0.08), 0.12);
  return d;
}

const b = await chromium.launch(); const p = await b.newPage();
await p.goto('http://127.0.0.1:5251/09-final/intro/variants/smilix/test.html?nogl');
const out = await p.evaluate(async ([src, n0, S]) => {
  const THREE = await import('three');
  const { MarchingCubes } = await import('three/addons/objects/MarchingCubes.js');
  const { mergeVertices } = await import('three/addons/utils/BufferGeometryUtils.js');
  const sdf = new Function(src + '; return sdfTooth;')();
  const mc = new MarchingCubes(n0, new THREE.MeshBasicMaterial(), false, false, 400000);
  const n = mc.size, f = mc.field;
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) f[k * n * n + j * n + i] = -sdf(S * (i - n / 2) / (n / 2), S * (j - n / 2) / (n / 2), S * (k - n / 2) / (n / 2));
  mc.isolation = 0; mc.update();
  const c = mc.count, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(mc.geometry.getAttribute('position').array.slice(0, c * 3), 3));
  const m = mergeVertices(g, 1e-4), P = m.getAttribute('position').array;
  // snap to the surface and take the analytic SDF normal: smooth shading without marching-cube facets
  const N = new Float32Array(P.length), e = 0.002;
  for (let i = 0; i < P.length; i += 3) {
    let [x, y, z] = [P[i] * S, P[i + 1] * S, P[i + 2] * S];
    for (let s = 0; s < 3; s++) {
      const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e);
      const l = Math.hypot(gx, gy, gz) || 1, dd = sdf(x, y, z);
      x -= gx / l * dd; y -= gy / l * dd; z -= gz / l * dd;
      if (s === 2) { N[i] = gx / l; N[i + 1] = gy / l; N[i + 2] = gz / l; }
    }
    P[i] = x / S; P[i + 1] = y / S; P[i + 2] = z / S;
  }
  let mx = 0; for (const v of P) mx = Math.max(mx, Math.abs(v));
  return { verts: P.length / 3, mx, P: Array.from(P), N: Array.from(N), I: Array.from(m.index.array) };
}, [sdfTooth.toString(), RES, S]);
console.log('verts', out.verts, 'idx', out.I.length, 'max', out.mx);
const V = out.verts, big = V > 65535, pad = (x) => (4 - x % 4) % 4;
const pos = Int16Array.from(out.P, (v) => Math.round(v * 32767)), nrm = Int16Array.from(out.N, (v) => Math.round(v * 32767));
const idx = big ? Uint32Array.from(out.I) : Uint16Array.from(out.I);
fs.writeFileSync(OUT, Buffer.concat([Buffer.from(new Uint32Array([V, out.I.length, big ? 4 : 2]).buffer), Buffer.from(pos.buffer), Buffer.alloc(pad(pos.byteLength)), Buffer.from(nrm.buffer), Buffer.alloc(pad(nrm.byteLength)), Buffer.from(idx.buffer)]));
console.log('wrote', OUT, fs.statSync(OUT).size);
await b.close();
