// Intro 3D de la web, versión clara (ronda 7, ver DECISIONES.md). Requiere importmap con "three" y "three/addons/" (ver test.html); se monta antes del nav.
const PALETA = { azul: 0x1d56bc, cielo: 0x3aa0e0, cian: 0x5fd0ff };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// Hallazgos del diente 30 con el vocabulario y los colores de estado de la plataforma (voz/piezas.tsx, dental/data.ts).
// p: punto aproximado en el espacio del molar, se pega a la superficie con el SDF. lado: dónde va la píldora en escritorio.
const NOTAS = [
  { n: 1, cond: 'Interproximal caries', estado: 'Active', tono: 'ok', p: [-0.2, 0.46, 0.5], lado: 'izq' },
  { n: 2, cond: 'Root caries', estado: 'In treatment', tono: 'info', p: [0.26, -0.3, 0.3], lado: 'der' },
  { n: 3, cond: 'Periapical radiolucency', estado: 'Monitoring', tono: 'warn', p: [-0.26, -0.86, 0.06], lado: 'izq' },
];
// Dónde caen los pines sobre tooth-static.webp (horneado con ?bake en test.html), en % de la imagen.
const ANCLAS_IMG = [[44, 38.6], [53.9, 59.4], [43, 73.7]];

function armarDom(root) {
  root.classList.add('cx-intro');
  const logo = new URL('./logo-full.png', import.meta.url).href;
  const notas = NOTAS.map((f) => `
      <button type="button" class="cx-intro__pin" data-n="${f.n}" style="--i:${f.n - 1}" aria-expanded="false" aria-label="Finding ${f.n} on tooth 30: ${f.cond}, ${f.estado}"><i class="cx-intro__pin-bola cx-intro__pin--${f.tono}"></i></button>
      <div class="cx-intro__nota" data-n="${f.n}" aria-hidden="true"><div class="cx-nota">
        <span class="cx-nota__bola cx-intro__pin--${f.tono}">${f.n}</span>
        <span class="cx-nota__tramo">Tooth 30</span>
        <span class="cx-nota__cond">${f.cond}</span>
        <span class="cx-nota__estado cx-nota__estado--${f.tono}">${f.estado}</span>
      </div></div>`).join('');
  root.innerHTML = `
  <div class="cx-intro__stage">
    <div class="cx-intro__bg" aria-hidden="true"><span class="cx-intro__blob cx-intro__blob--1"></span><span class="cx-intro__blob cx-intro__blob--2"></span><span class="cx-intro__blob cx-intro__blob--3"></span><span class="cx-intro__halo"></span></div>
    <div class="cx-intro__fallback cx-intro__poster" aria-hidden="true"><img src="${new URL('./tooth-static.webp', import.meta.url).href}" width="1040" height="846" alt="" decoding="async" fetchpriority="high"></div>
    <div class="cx-intro__luz" aria-hidden="true"></div>
    <div class="cx-intro__ui">
      <img class="cx-intro__logo" src="${logo}" width="632" height="119" alt="Confidentally">
      <div class="cx-intro__notas">
        <svg class="cx-intro__guias" aria-hidden="true">${NOTAS.map((f) => `<line data-n="${f.n}" pathLength="1"/>`).join('')}</svg>
        ${notas}
      </div>
      <button type="button" class="cx-intro__cue" data-cx-skip>
        <span class="cx-intro__flecha" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg></span>
        <span>Scroll to website</span>
      </button>
    </div>
  </div>`;
  const q = (s) => [...root.querySelectorAll(s)];
  return {
    stage: root.querySelector('.cx-intro__stage'),
    ui: root.querySelector('.cx-intro__ui'),
    luz: root.querySelector('.cx-intro__luz'),
    halo: root.querySelector('.cx-intro__halo'),
    poster: root.querySelector('.cx-intro__poster'),
    pines: q('.cx-intro__pin'),
    notas: q('.cx-intro__nota'),
    guias: q('.cx-intro__guias line'),
  };
}

// SDF de un molar: corona con 4 cúspides + 2 raíces cónicas, unidas con smooth-min. Se hornea con intro/bake-molar.mjs a molar.bin (node intro/bake-molar.mjs, con el servidor :5251 andando).
function sdfMolar(x, y, z) {
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const esfera = (cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;
  const cajaRedonda = (cx, cy, cz, bx, by, bz, r) => {
    const qx = Math.abs(x - cx) - bx, qy = Math.abs(y - cy) - by, qz = Math.abs(z - cz) - bz;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  };
  const conoRedondo = (ax, ay, az, bx, by, bz, r1, r2) => { // iq sdRoundCone (a→b)
    const bax = bx - ax, bay = by - ay, baz = bz - az, l2 = bax * bax + bay * bay + baz * baz;
    const rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
    const pax = x - ax, pay = y - ay, paz = z - az;
    const yy = pax * bax + pay * bay + paz * baz, zz = yy - l2;
    const wx = pax * l2 - bax * yy, wy = pay * l2 - bay * yy, wz = paz * l2 - baz * yy;
    const x2 = wx * wx + wy * wy + wz * wz, y2 = yy * yy * l2, z2 = zz * zz * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  };
  // corona: se angosta hacia el cuello
  const ang = 1 + clamp(0.36 - y, 0, 0.5) * 0.9;
  const cx0 = x * ang, cz0 = z * ang;
  const qx = Math.abs(cx0) - 0.22, qy = Math.abs(y - 0.34) - 0.06, qz = Math.abs(cz0) - 0.16;
  let d = (Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - 0.27) / ang;
  d = smin(d, esfera(-0.2, 0.6, 0.15, 0.2), 0.09);
  d = smin(d, esfera(0.2, 0.6, 0.15, 0.2), 0.09);
  d = smin(d, esfera(-0.2, 0.6, -0.14, 0.19), 0.09);
  d = smin(d, esfera(0.2, 0.6, -0.14, 0.19), 0.09);
  d = smax(d, -esfera(0, 0.86, 0, 0.17), 0.07); // fosa central
  d = smax(d, -conoRedondo(-0.5, 0.79, 0, 0.5, 0.79, 0, 0.04, 0.04), 0.05); // surco M-D
  d = smax(d, -conoRedondo(0, 0.79, -0.5, 0, 0.79, 0.5, 0.035, 0.035), 0.05); // surco B-L
  d = smin(d, conoRedondo(0, 0.1, 0, 0, -0.14, 0, 0.3, 0.27), 0.08); // tronco radicular
  // diente 30 (primer molar inferior): dos raíces, mesial y distal, anchas en sentido buco-lingual
  d = smin(d, conoRedondo(-0.17, -0.08, 0, -0.26, -0.86, 0, 0.22, 0.075), 0.1);
  d = smin(d, conoRedondo(0.17, -0.08, 0, 0.24, -0.84, 0, 0.21, 0.07), 0.1);
  return d;
}

function geometriaMolar(THREE, MarchingCubes, resolucion) {
  const mc = new MarchingCubes(resolucion, new THREE.MeshBasicMaterial(), false, false, 160000);
  const n = mc.size, campo = mc.field;
  for (let k = 0; k < n; k++) {
    const fz = (k - n / 2) / (n / 2);
    for (let j = 0; j < n; j++) {
      const fy = (j - n / 2) / (n / 2);
      for (let i = 0; i < n; i++) campo[k * n * n + j * n + i] = -sdfMolar((i - n / 2) / (n / 2), fy, fz);
    }
  }
  mc.isolation = 0;
  mc.update();
  const cuenta = mc.count;
  const pos = mc.geometry.getAttribute('position').array.slice(0, cuenta * 3);
  const nor = mc.geometry.getAttribute('normal').array.slice(0, cuenta * 3);
  for (let i = 0; i < nor.length; i += 3) {
    const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1;
    nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l;
  }
  mc.geometry.dispose(); mc.material.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.computeBoundingSphere();
  return g;
}

// Malla horneada (molar.bin): cabecera [vértices, índices, bytes por índice], posiciones int16, normales int8, índices.
async function geometriaHorneada(THREE) {
  const buf = await (await fetch(new URL('./molar.bin', import.meta.url))).arrayBuffer();
  const [nv, ni, bi] = new Uint32Array(buf, 0, 3), al = (x) => x + ((4 - (x % 4)) % 4);
  let o = 12;
  const p16 = new Int16Array(buf, o, nv * 3); o = al(o + nv * 6);
  const n8 = new Int8Array(buf, o, nv * 3); o = al(o + nv * 3);
  const idx = bi === 4 ? new Uint32Array(buf, o, ni) : new Uint16Array(buf, o, ni);
  const pos = Float32Array.from(p16, (v) => v / 32767), nor = Float32Array.from(n8, (v) => v / 127);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  return g;
}

// Puntos sobre la superficie (para el escaneo y para disolverse al hacer scroll).
function nubeSuperficie(THREE, geo, cantidad) {
  const p = geo.getAttribute('position').array, nrm = geo.getAttribute('normal').array, ix = geo.index.array, tris = ix.length / 3;
  const pos = new Float32Array(cantidad * 3), nor = new Float32Array(cantidad * 3), azar = new Float32Array(cantidad * 4);
  for (let i = 0; i < cantidad; i++) {
    const t = (Math.random() * tris) | 0;
    let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const w = 1 - u - v;
    const a = ix[t * 3] * 3, b = ix[t * 3 + 1] * 3, cc = ix[t * 3 + 2] * 3;
    for (let c = 0; c < 3; c++) {
      pos[i * 3 + c] = p[a + c] * w + p[b + c] * u + p[cc + c] * v;
      nor[i * 3 + c] = nrm[a + c] * w + nrm[b + c] * u + nrm[cc + c] * v;
    }
    azar[i * 4] = Math.random(); azar[i * 4 + 1] = Math.random() * 2 - 1; azar[i * 4 + 2] = Math.random() * 2 - 1; azar[i * 4 + 3] = Math.random() * 2 - 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aNormal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('aRand', new THREE.BufferAttribute(azar, 4));
  return g;
}

function anillo(THREE, radio, cantidad) {
  const pos = new Float32Array(cantidad * 3), azar = new Float32Array(cantidad * 4);
  for (let i = 0; i < cantidad; i++) {
    const a = (i / cantidad) * Math.PI * 2, r = radio + (Math.random() - 0.5) * 0.12;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = (Math.random() - 0.5) * 0.04; pos[i * 3 + 2] = Math.sin(a) * r;
    azar[i * 4] = Math.random(); azar[i * 4 + 1] = Math.random() * 2 - 1; azar[i * 4 + 2] = Math.random(); azar[i * 4 + 3] = Math.random() * 2 - 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aNormal', new THREE.BufferAttribute(new Float32Array(cantidad * 3), 3));
  g.setAttribute('aRand', new THREE.BufferAttribute(azar, 4));
  return g;
}

// Lleva un punto a la superficie del molar (pasos de Newton sobre el SDF) y devuelve también su normal.
function aSuperficie(p) {
  let [x, y, z] = p;
  const e = 0.004, grad = () => {
    const gx = sdfMolar(x + e, y, z) - sdfMolar(x - e, y, z), gy = sdfMolar(x, y + e, z) - sdfMolar(x, y - e, z), gz = sdfMolar(x, y, z + e) - sdfMolar(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l];
  };
  for (let i = 0; i < 12; i++) { const d = sdfMolar(x, y, z), [gx, gy, gz] = grad(); x -= gx * d; y -= gy * d; z -= gz * d; }
  return { p: [x, y, z], n: grad() };
}

const VERT_PUNTOS = /* glsl */`
uniform float uTime, uBurst, uSize, uPixel, uSweep, uProf, uDist;
attribute vec3 aNormal; attribute vec4 aRand;
varying float vA; varying float vScan; varying float vMix;
void main(){
  vec3 p = position;
  float b = uBurst * (0.55 + aRand.x * 0.9);
  vec3 dir = normalize(aNormal * 1.2 + aRand.yzw);
  p += dir * b * 1.5;
  p.y += sin(uTime * 0.6 + aRand.x * 6.28) * 0.01;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vScan = exp(-pow((position.y - uSweep) * 9.0, 2.0));
  vA = (0.35 + 0.65 * aRand.x) * (1.0 - uProf * smoothstep(uDist - 0.3, uDist + 1.0, -mv.z));
  vMix = aRand.x;
  gl_PointSize = uSize * uPixel * (0.6 + aRand.x * 0.8) * (1.0 + vScan * 0.6 + uBurst * 0.6) / -mv.z;
}`;
// Fondo claro: mezcla normal (no aditiva), puntos del azul de la plataforma al celeste.
const FRAG_PUNTOS = /* glsl */`
uniform vec3 uColor, uColor2; uniform float uAlpha, uScanBoost;
varying float vA; varying float vScan; varying float vMix;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.1, d);
  gl_FragColor = vec4(mix(uColor, uColor2, vMix), a * vA * clamp(uAlpha + vScan * uScanBoost, 0.0, 1.0));
}`;
const VERT_HOLO = /* glsl */`
varying vec3 vN; varying vec3 vV; varying float vY;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  vY = position.y;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
// Borde azul en degradé (fresnel) y una franja de escaneo celeste que sube y baja.
const FRAG_HOLO = /* glsl */`
uniform float uAlpha, uSweep; uniform vec3 uA, uB;
varying vec3 vN; varying vec3 vV; varying float vY;
void main(){
  float f = pow(1.0 - clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 2.6);
  float barrido = exp(-pow((vY - uSweep) * 12.0, 2.0));
  vec3 c = mix(uA, uB, clamp(vY * 0.6 + 0.5, 0.0, 1.0));
  gl_FragColor = vec4(c, (f * 0.7 + barrido * 0.16) * uAlpha);
}`;

export function mountIntro(rootEl, opciones = {}) {
  if (!rootEl) throw new Error('mountIntro: falta el elemento');
  const dom = armarDom(rootEl);
  const horneado = !!opciones.bake;
  const reducido = horneado || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const movil = () => innerWidth < 768;
  const limpiezas = [];
  let destruido = false, progreso = 0, progresoSuave = 0, salio = false;
  const html = document.documentElement;
  html.dataset.intro = 'active';
  if (horneado) rootEl.classList.add('is-bake');
  if (reducido) rootEl.classList.add('is-static');

  const finDePista = () => rootEl.offsetTop + rootEl.offsetHeight - innerHeight;
  const leerProgreso = () => clamp((scrollY - rootEl.offsetTop) / Math.max(1, rootEl.offsetHeight - innerHeight));
  const entrar = () => scrollTo({ top: finDePista(), behavior: reducido ? 'auto' : 'smooth' });
  rootEl.querySelectorAll('[data-cx-skip]').forEach((b) => { b.addEventListener('click', entrar); limpiezas.push(() => b.removeEventListener('click', entrar)); });

  // Hallazgos: puntos que laten sobre el diente; la píldora sale al acercar el mouse (o al tocar / enfocar el punto). Una a la vez.
  const posNota = dom.notas.map(() => ({ y: null, w: 0, h: 0 }));
  const anclasVis = NOTAS.map(() => null);
  const pt = { x: -1e4, y: -1e4 };
  let anchoPrevio = 0, abierta = -1, porTeclado = false;
  const abrir = (i) => {
    if (i === abierta) return;
    abierta = i;
    dom.pines.forEach((b, k) => {
      const on = k === i;
      b.classList.toggle('is-open', on); b.setAttribute('aria-expanded', String(on));
      dom.notas[k].classList.toggle('is-open', on); dom.guias[k].classList.toggle('is-open', on);
    });
  };
  // Cercanía: abre la del punto más próximo al puntero (40 px para entrar, 64 para salir), aunque el diente se mueva debajo.
  const cerca = () => {
    if (!punteroFino || porTeclado) return;
    let mejor = -1, dMin = Infinity;
    anclasVis.forEach((a, i) => {
      if (!a) return;
      const d = Math.hypot(a.x - pt.x, a.y - pt.y);
      if (d < (i === abierta ? 64 : 40) && d < dMin) { dMin = d; mejor = i; }
    });
    abrir(mejor);
  };
  // mitad: medio ancho del diente en px. Al costado si entra la píldora; si no, arriba del diente (corona) o abajo (raíces), fuera de los otros puntos.
  const colocarNotas = (anclas, w, h, dt = 16, mitad = 130) => {
    const anchoMax = Math.max(300, ...posNota.map((o) => o.w));
    const lados = (w / 2 - mitad) >= anchoMax + 48, cx = w / 2, k = 1 - Math.exp(-dt / 80), esc = h / 900;
    if (w !== anchoPrevio) { anchoPrevio = w; posNota.forEach((o) => { o.w = 0; o.y = null; }); }
    const techo = (w < 768 ? 26 : 32) + clamp(w * 0.039, 36, 56) + 20, piso = h - 96;
    let alguna = false;
    NOTAS.forEach((f, i) => {
      const a = anclas[i], pin = dom.pines[i], nota = dom.notas[i], guia = dom.guias[i];
      const visible = !!a;
      pin.hidden = nota.hidden = !visible; guia.style.display = visible ? '' : 'none';
      const fija = abierta === i;
      anclasVis[i] = visible && (a.frente > 0.2 || fija) ? { x: a.x, y: a.y } : null;
      if (!anclasVis[i] && fija) abrir(-1);
      if (!visible) return;
      alguna = true;
      pin.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0) translate(-50%,-50%)`;
      pin.style.opacity = String(fija ? Math.max(0.85, a.frente) : a.frente);
      pin.style.pointerEvents = anclasVis[i] ? '' : 'none';
      if (!posNota[i].w) { posNota[i].w = nota.offsetWidth; posNota[i].h = nota.offsetHeight; }
      const nw = posNota[i].w, nh = posNota[i].h;
      const lado = lados ? f.lado : i === 0 ? 'arriba' : 'abajo';
      if (nota.dataset.lado !== lado) nota.dataset.lado = lado;
      let x, y, gx, gy;
      if (lados) {
        posNota[i].y = posNota[i].y == null ? a.y : posNota[i].y + (a.y - posNota[i].y) * k;
        y = clamp(posNota[i].y - nh / 2, 110, h - 120 - nh);
        x = clamp(lado === 'izq' ? Math.min(a.x - 64, cx - mitad - 24) - nw : Math.max(a.x + 64, cx + mitad + 24), 16, w - 16 - nw);
        gx = lado === 'izq' ? x + nw : x; gy = y + nh / 2;
      } else {
        x = clamp(a.x - nw / 2, 16, w - 16 - nw);
        y = lado === 'arriba' ? techo : piso - nh;
        gx = clamp(a.x, x + 22, x + nw - 22); gy = lado === 'arriba' ? y + nh : y;
      }
      nota.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      // la guía nace en la píldora y termina en el punto (se dibuja en ese sentido)
      guia.setAttribute('x1', gx.toFixed(1)); guia.setAttribute('y1', gy.toFixed(1));
      guia.setAttribute('x2', a.x.toFixed(1)); guia.setAttribute('y2', a.y.toFixed(1));
    });
    cerca();
    if (alguna && !rootEl.classList.contains('is-anclado')) {
      rootEl.classList.add('is-anclado');
      document.fonts?.ready.then(() => posNota.forEach((o) => { o.w = 0; }));
    }
  };
  {
    const alPuntero = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = dom.stage.getBoundingClientRect();
      pt.x = e.clientX - r.left; pt.y = e.clientY - r.top; porTeclado = false; cerca();
    };
    const alSalir = (e) => { if (e.pointerType === 'mouse') { pt.x = pt.y = -1e4; cerca(); } };
    // Toque: tocar el punto abre / cierra; tocar fuera cierra. Teclado: Enter / espacio igual, Escape cierra.
    const alTocar = (e) => {
      const b = e.target.closest?.('.cx-intro__pin');
      if (!b) { if (e.pointerType !== 'mouse') abrir(-1); return; }
    };
    const alClic = (e) => {
      const b = e.target.closest('.cx-intro__pin'); if (!b) return;
      const i = dom.pines.indexOf(b);
      if (e.pointerType === 'mouse') { abrir(i); return; }
      porTeclado = !e.pointerType; abrir(abierta === i ? -1 : i);
    };
    const alFoco = (e) => { const i = dom.pines.indexOf(e.target); if (i >= 0 && e.target.matches(':focus-visible')) { porTeclado = true; abrir(i); } };
    const alDesenfoque = (e) => { if (porTeclado && dom.pines.includes(e.target)) { porTeclado = false; abrir(-1); } };
    const alTecla = (e) => { if (e.key === 'Escape' && abierta >= 0) abrir(-1); };
    dom.stage.addEventListener('pointermove', alPuntero, { passive: true });
    dom.stage.addEventListener('pointerleave', alSalir);
    document.addEventListener('pointerdown', alTocar, { passive: true });
    dom.stage.addEventListener('click', alClic);
    dom.stage.addEventListener('focusin', alFoco);
    dom.stage.addEventListener('focusout', alDesenfoque);
    document.addEventListener('keydown', alTecla);
    limpiezas.push(() => {
      dom.stage.removeEventListener('pointermove', alPuntero); dom.stage.removeEventListener('pointerleave', alSalir);
      document.removeEventListener('pointerdown', alTocar); dom.stage.removeEventListener('click', alClic);
      dom.stage.removeEventListener('focusin', alFoco); dom.stage.removeEventListener('focusout', alDesenfoque);
      document.removeEventListener('keydown', alTecla);
    });
  }

  // Capas DOM según el progreso (vale para WebGL y para la imagen de respaldo).
  let revelado = false, saliendo = false;
  const pintarDom = (p) => {
    // Salida: un velo del color de la página se abre desde el diente; apenas cubre todo (66 %) el escenario se va solo (450 ms).
    if (!reducido) {
      dom.luz.style.opacity = String(tramo(0.42, 0.62, p));
      dom.luz.style.transform = `translate(-50%,-50%) scale(${0.02 + tramo(0.4, 0.7, p) * 1.2})`;
    }
    let salida;
    if (reducido) salida = tramo(0.45, 0.75, p);
    else {
      if (!saliendo && p >= 0.66) saliendo = true;
      else if (saliendo && p < 0.6) saliendo = false;
      dom.stage.classList.toggle('is-leaving', saliendo);
      salida = saliendo ? 1 : 0;
    }
    if (reducido) {
      dom.stage.style.opacity = String(1 - salida);
      dom.stage.style.pointerEvents = salida > 0.95 ? 'none' : '';
    }
    dom.stage.classList.toggle('is-gone', reducido ? salida >= 0.999 : p >= 0.995);
    if (salida > 0 && !revelado) { revelado = true; rootEl.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true })); }
    // Logo, puntos, píldoras y "Scroll to website" se van antes de que el diente avance.
    const ui = tramo(0, 0.1, p);
    dom.ui.style.opacity = String(1 - ui);
    dom.ui.style.transform = reducido ? '' : `translate3d(0,${-ui * 12}px,0)`;
    rootEl.classList.toggle('is-ui-off', ui >= 1);
    if (p > 0.03 && abierta >= 0 && !reducido) abrir(-1);
    pausar();
    const ahora = p > 0.7;
    if (ahora !== salio) {
      salio = ahora;
      html.dataset.intro = ahora ? 'done' : 'active';
      rootEl.dispatchEvent(new CustomEvent(ahora ? 'intro:exit' : 'intro:enter', { bubbles: true }));
    }
  };

  // Loops CSS (manchas de color, flecha) en pausa fuera de pantalla o con el intro terminado.
  let visible = true;
  const pausar = () => rootEl.classList.toggle('is-paused', !visible || progreso >= 0.995);
  const ioPausa = new IntersectionObserver(([e]) => { visible = e.isIntersecting; pausar(); });
  ioPausa.observe(rootEl);
  limpiezas.push(() => ioPausa.disconnect());

  // Salto lejos de la pista (ancla, recarga): sin interpolar, el intro ya no se ve.
  const lejos = () => scrollY > finDePista() + innerHeight * 0.5;
  const alScroll = () => {
    progreso = leerProgreso(); if (reducido || lejos()) progresoSuave = progreso; if (reducido || !escena) pintarDom(progreso); else despertar();
  };
  addEventListener('scroll', alScroll, { passive: true });
  limpiezas.push(() => removeEventListener('scroll', alScroll));
  progreso = progresoSuave = leerProgreso();
  pintarDom(progreso);
  requestAnimationFrame(() => rootEl.classList.add('is-ready'));

  // Pines sobre la imagen horneada: valen para el póster (hasta el primer cuadro de WebGL) y para el respaldo sin WebGL.
  let enVivo = false;
  const ubicarEnImagen = () => {
    if (enVivo || destruido) return;
    const f = dom.poster, r = f.getBoundingClientRect(), s = dom.stage.getBoundingClientRect();
    colocarNotas(ANCLAS_IMG.map(([px, py]) => ({ x: r.left - s.left + (px / 100) * r.width, y: r.top - s.top + (py / 100) * r.height, frente: 1 })), s.width, s.height, 16, r.height * 0.155);
  };
  const roImagen = new ResizeObserver(ubicarEnImagen); roImagen.observe(dom.stage);
  limpiezas.push(() => roImagen.disconnect());
  // Sin WebGL: el diente horneado en imagen, con las píldoras en los mismos puntos.
  const respaldo = () => {
    if (destruido) return;
    enVivo = false;
    dom.poster.classList.remove('cx-intro__poster');
    dom.visual = dom.poster;
    ubicarEnImagen();
    pintarDom(progreso);
  };
  // La imagen horneada hace de póster mientras carga three.js; se funde cuando el canvas pinta su primer cuadro.
  const sacarPoster = () => {
    const f = dom.poster; if (!f?.isConnected || !f.classList.contains('cx-intro__poster')) return;
    f.classList.add('is-out'); enVivo = true; roImagen.disconnect();
    setTimeout(() => f.remove(), reducido ? 0 : 700);
  };

  let escena = null, despertar = () => {};
  const soportaGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

  if (!soportaGL || opciones.sinGL) respaldo();
  else Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js'), import('three/addons/lines/Line2.js'), import('three/addons/lines/LineMaterial.js'), import('three/addons/lines/LineGeometry.js')])
    .then(([THREE, { RoomEnvironment }, { Line2 }, { LineMaterial }, { LineGeometry }]) => geometriaHorneada(THREE).then((geo) => { if (!destruido) escena = armarEscena(THREE, { RoomEnvironment, Line2, LineMaterial, LineGeometry }, geo); }))
    .catch((e) => { console.warn('Intro: sin WebGL/three, uso la imagen de respaldo', e); respaldo(); });

  function armarEscena(THREE, X, geo) {
    const canvas = document.createElement('canvas');
    canvas.className = 'cx-intro__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    dom.stage.insertBefore(canvas, dom.luz.nextSibling);
    dom.visual = canvas;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: horneado }); }
    catch (e) { canvas.remove(); respaldo(); return null; }
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    // Niebla sólo para las órbitas: el tramo de atrás se aclara y el de adelante queda nítido.
    scene.fog = new THREE.Fog(0xf2f6ff, 5, 8);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const entorno = pmrem.fromScene(new X.RoomEnvironment(), 0.04).texture;
    scene.environment = entorno;
    const camara = new THREE.PerspectiveCamera(34, 1, 0.1, 50);

    // Porcelana sobre fondo claro: luz blanca de frente, contraluz celeste que dibuja el borde.
    scene.add(new THREE.HemisphereLight(0xffffff, 0xa9c6f5, 0.7));
    const clave = new THREE.DirectionalLight(0xffffff, 1.6); clave.position.set(-2.5, 3, 3); scene.add(clave);
    const contra = new THREE.DirectionalLight(PALETA.cielo, 2.4); contra.position.set(2.5, 1.2, -3); scene.add(contra);
    const relleno = new THREE.DirectionalLight(0xb9d4ff, 0.6); relleno.position.set(0, -2, 2); scene.add(relleno);

    const liviano = movil() || (navigator.deviceMemory || 8) <= 4;
    const grupo = new THREE.Group(), pivote = new THREE.Group();
    scene.add(grupo); grupo.add(pivote);

    const matDiente = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5fb, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12,
      sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xcfe4ff),
      iridescence: liviano ? 0 : 0.25, iridescenceIOR: 1.3, iridescenceThicknessRange: [200, 500],
      envMapIntensity: 0.9, transparent: true, opacity: 1, fog: false,
    });
    const diente = new THREE.Mesh(geo, matDiente);
    diente.renderOrder = 0;
    pivote.add(diente);

    const uHolo = { uAlpha: { value: 1 }, uSweep: { value: 0 }, uA: { value: new THREE.Color(PALETA.azul) }, uB: { value: new THREE.Color(PALETA.cian) } };
    const holo = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uHolo, vertexShader: VERT_HOLO, fragmentShader: FRAG_HOLO, transparent: true, depthWrite: false }));
    holo.scale.setScalar(1.01); holo.renderOrder = 1;
    pivote.add(holo);

    const pixel = renderer.getPixelRatio();
    const uDist = { value: 6 };
    const uPuntos = { uTime: { value: 0 }, uBurst: { value: 0 }, uSize: { value: 4.5 }, uPixel: { value: pixel }, uSweep: { value: 0 }, uProf: { value: 0 }, uDist, uColor: { value: new THREE.Color(PALETA.azul) }, uColor2: { value: new THREE.Color(PALETA.cian) }, uAlpha: { value: 0 }, uScanBoost: { value: 0.3 } };
    const nube = new THREE.Points(nubeSuperficie(THREE, geo, liviano ? 1600 : 3600), new THREE.ShaderMaterial({ uniforms: uPuntos, vertexShader: VERT_PUNTOS, fragmentShader: FRAG_PUNTOS, transparent: true, depthWrite: false }));
    nube.renderOrder = 3; pivote.add(nube);

    // Órbitas ceñidas al diente y dentro de su pivote (se mueven con él): cada aro tiene una pasada normal, tapada por el diente,
    // y un fantasma tenue que sólo se ve donde pasa por detrás (depthFunc Greater), así se lee que lo envuelve.
    const c1 = new THREE.Color(PALETA.azul), c2 = new THREE.Color(PALETA.cielo), c3 = new THREE.Color(PALETA.cian), tmp = new THREE.Color();
    const degrade = (t) => (t < 0.5 ? tmp.lerpColors(c1, c2, t * 2) : tmp.lerpColors(c2, c3, (t - 0.5) * 2));
    const materiales = [], lineas = [];
    const aro = (r, ancho, op, fase = 0) => {
      const pos = [], col = [];
      for (let i = 0; i <= 180; i++) {
        const a = (i / 180) * Math.PI * 2;
        pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
        const c = degrade(0.5 + 0.5 * Math.cos(a + fase)); col.push(c.r, c.g, c.b);
      }
      const g = new X.LineGeometry(); g.setPositions(pos); g.setColors(col);
      const grupoAro = new THREE.Group();
      [[op, THREE.LessEqualDepth, 2], [op * 0.12, THREE.GreaterDepth, 2]].forEach(([o, df, ro]) => {
        const m = new X.LineMaterial({ vertexColors: true, linewidth: ancho, transparent: true, opacity: o, depthWrite: false, worldUnits: false, fog: true });
        m.depthFunc = df; materiales.push(m);
        const l = new X.Line2(g, m); l.computeLineDistances(); l.userData.op = o; l.renderOrder = ro;
        lineas.push(l); grupoAro.add(l);
      });
      return grupoAro;
    };
    const orbitas = new THREE.Group(); pivote.add(orbitas);
    // Aro principal tipo Saturno: adelante cruza el tronco radicular, atrás pasa por detrás de la corona.
    const planoA = new THREE.Group(); planoA.rotation.set(0.5, 0, -0.2); orbitas.add(planoA);
    const aro1 = aro(0.74, 1.8, 0.9); planoA.add(aro1);
    // Hilo tenue que cruza el cuello con otra inclinación; se mece (no gira entero) para no quedar nunca de canto.
    const planoB = new THREE.Group(); orbitas.add(planoB);
    const inclinado = new THREE.Group(); inclinado.rotation.set(0.2, 0, 0.42); planoB.add(inclinado);
    const aro3 = aro(0.86, 1, 0.22, 4); inclinado.add(aro3);
    const uAnillo = { ...uPuntos, uBurst: { value: 0 }, uAlpha: { value: 0.5 }, uSize: { value: 3.4 }, uSweep: { value: 99 }, uScanBoost: { value: 0 }, uProf: { value: 0.85 }, uDist, uColor: { value: new THREE.Color(PALETA.cielo) }, uColor2: { value: new THREE.Color(PALETA.azul) } };
    const anilloPuntos = new THREE.Points(anillo(THREE, 0.81, liviano ? 200 : 380), new THREE.ShaderMaterial({ uniforms: uAnillo, vertexShader: VERT_PUNTOS, fragmentShader: FRAG_PUNTOS, transparent: true, depthWrite: false }));
    anilloPuntos.renderOrder = 2; planoA.add(anilloPuntos);

    // Puntos de los hallazgos, pegados a la superficie, con su normal (para saber si miran a cámara).
    const anclas = NOTAS.map((f) => { const s = aSuperficie(f.p); return { p: new THREE.Vector3(...s.p), n: new THREE.Vector3(...s.n) }; });
    const vA = new THREE.Vector3(), vN = new THREE.Vector3(), vC = new THREE.Vector3(), mNormal = new THREE.Matrix3();

    let encuadre = { y: 0.12, z: 6 }, W = 1, H = 1;
    const redimensionar = () => {
      W = dom.stage.clientWidth; H = dom.stage.clientHeight;
      renderer.setPixelRatio(horneado ? 1 : Math.min(devicePixelRatio, 1.5));
      uPuntos.uPixel.value = uAnillo.uPixel.value = renderer.getPixelRatio() * (H / 900) * 2.2;
      renderer.setSize(W, H, false);
      materiales.forEach((m) => m.resolution.set(W, H));
      camara.aspect = W / H; camara.updateProjectionMatrix();
      // Distancia para que el diente y sus órbitas (±1.0 de ancho) entren siempre: 5.8 en escritorio, más lejos en vertical.
      encuadre = { y: 0.06, z: clamp(1.0 / ((W / H) * Math.tan((17 * Math.PI) / 180)), 5.8, 8.6) };
      pintar(performance.now());
    };

    const raton = { x: 0, y: 0, tx: 0, ty: 0 };
    const alMover = (e) => { raton.tx = (e.clientX / innerWidth) * 2 - 1; raton.ty = (e.clientY / innerHeight) * 2 - 1; despertar(); };
    const vO = new THREE.Vector3();
    if (punteroFino && !reducido) { addEventListener('pointermove', alMover, { passive: true }); limpiezas.push(() => removeEventListener('pointermove', alMover)); }

    const t0 = performance.now();
    let dtCuadro = 16, primerCuadro = true;
    function pintar(ahora) {
      const t = reducido ? 2.2 : (ahora - t0) / 1000;
      const p = reducido ? 0 : progresoSuave;
      const kr = 1 - Math.exp(-dtCuadro / 300);
      raton.x += (raton.tx - raton.x) * kr; raton.y += (raton.ty - raton.y) * kr;

      const entra = easeOut(tramo(0.08, 0.85, p));
      grupo.position.set(0, encuadre.y + (0.12 - encuadre.y) * entra + Math.sin(t * 0.9) * 0.05 * (1 - p), 0);
      // Giro acotado (no vuelta entera) para que los hallazgos queden a la vista.
      pivote.rotation.set(0.16 + raton.y * 0.1 + entra * 0.5, -0.32 + Math.sin(t * 0.32) * 0.26 + raton.x * 0.22 + entra * 1.6, -0.05);
      camara.position.set(0, 0.12, encuadre.z - entra * 3.4);
      camara.lookAt(0, 0.12, 0);
      // El degradé corre por los aros (giran sobre su eje) y el aro inclinado se mece alrededor del diente.
      aro1.rotation.y = t * 0.22; aro3.rotation.y = t * 0.3;
      anilloPuntos.rotation.y = -t * 0.18;
      planoB.rotation.y = Math.sin(t * 0.25) * 0.4;
      const dist = camara.position.length();
      scene.fog.near = dist - 0.25; scene.fog.far = dist + 1.7; uDist.value = dist;

      uHolo.uSweep.value = uPuntos.uSweep.value = Math.sin(t * 0.7) * 0.85;
      uPuntos.uTime.value = uAnillo.uTime.value = t;

      const disuelve = tramo(0.1, 0.36, p);
      matDiente.opacity = 1 - disuelve;
      diente.visible = matDiente.opacity > 0.001;
      uHolo.uAlpha.value = 1 - tramo(0.2, 0.55, p);
      uPuntos.uBurst.value = easeOut(tramo(0.1, 0.8, p));
      uPuntos.uAlpha.value = tramo(0.06, 0.3, p) * 0.9 - tramo(0.6, 0.85, p) * 1.2;
      uPuntos.uScanBoost.value = 0.3 * (1 - tramo(0.1, 0.3, p));
      const orb = 1 - tramo(0.05, 0.4, p);
      orbitas.scale.setScalar(1 + (1 - orb) * 0.8);
      uAnillo.uAlpha.value = 0.55 * orb;
      lineas.forEach((l) => { l.material.opacity = l.userData.op * orb; });

      renderer.render(scene, camara);
      if (primerCuadro) { primerCuadro = false; sacarPoster(); }

      // El halo blanco sigue al centro del diente.
      vO.setFromMatrixPosition(pivote.matrixWorld).project(camara);
      dom.halo.style.transform = `translate(-50%,-50%) translate3d(0,${((-vO.y * H) / 2).toFixed(1)}px,0)`;

      // Pines y píldoras siguen al diente mientras se ven.
      if (p < 0.12) {
        camara.updateMatrixWorld(); mNormal.getNormalMatrix(diente.matrixWorld);
        colocarNotas(anclas.map((a) => {
          vA.copy(a.p).applyMatrix4(diente.matrixWorld);
          vN.copy(a.n).applyMatrix3(mNormal).normalize();
          const frente = clamp((vN.dot(vC.copy(camara.position).sub(vA).normalize()) + 0.3) / 0.35);
          vA.project(camara);
          return { x: (vA.x + 1) / 2 * W, y: (1 - vA.y) / 2 * H, frente };
        }), W, H, dtCuadro, (0.55 * H) / (2 * Math.tan((17 * Math.PI) / 180) * camara.position.z));
      }
    }

    // Loop: sólo con la pista en pantalla, la pestaña visible y el intro sin terminar. Suavizado por tiempo (igual a 60 o 120 Hz).
    let enPantalla = true, raf = 0, previo = performance.now();
    const debeCorrer = () => !destruido && !reducido && enPantalla && !document.hidden && progresoSuave < 0.999;
    const cuadro = (ahora) => {
      raf = 0;
      dtCuadro = Math.min(64, ahora - previo); previo = ahora;
      progresoSuave += (progreso - progresoSuave) * (1 - Math.exp(-dtCuadro / 110));
      if (Math.abs(progreso - progresoSuave) < 0.0005) progresoSuave = progreso;
      pintar(ahora);
      pintarDom(progresoSuave);
      if (debeCorrer() || progresoSuave !== progreso) raf = requestAnimationFrame(cuadro);
    };
    despertar = () => { if (!raf && !destruido && (debeCorrer() || progresoSuave !== progreso)) raf = requestAnimationFrame(cuadro); };

    const io = new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; despertar(); }, { threshold: 0 });
    io.observe(rootEl);
    const alVisibilidad = () => despertar();
    document.addEventListener('visibilitychange', alVisibilidad);
    const ro = new ResizeObserver(redimensionar); ro.observe(dom.stage);
    redimensionar();
    renderer.compile(scene, camara);
    despertar();
    if (horneado) {
      // ?bake en test.html: deja en window dónde cayeron los pines, para recortar tooth-static.webp.
      camara.updateMatrixWorld();
      window.__anclas = anclas.map((a) => { vA.copy(a.p).applyMatrix4(diente.matrixWorld).project(camara); return [(vA.x + 1) / 2 * W, (1 - vA.y) / 2 * H]; });
      window.__listo = true;
    }

    return {
      destruir() {
        cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
        document.removeEventListener('visibilitychange', alVisibilidad);
        scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
        entorno.dispose(); pmrem.dispose(); renderer.dispose(); canvas.remove();
      },
    };
  }

  return function cleanup() {
    destruido = true;
    escena?.destruir();
    limpiezas.forEach((f) => f());
    delete html.dataset.intro;
    rootEl.classList.remove('cx-intro', 'is-ready', 'is-paused', 'is-ui-off', 'is-anclado', 'is-static', 'is-bake');
    rootEl.innerHTML = '';
  };
}
