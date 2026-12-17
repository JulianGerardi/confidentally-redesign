// Intro 3D, variante "Oravieo" (ref/dribbble/oravieo-1.png). Mismo contrato que intro/intro.js; requiere el importmap de "three" y "three/addons/".
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const base = (f) => new URL(f, import.meta.url).href;

// Hallazgos del diente 30 con el vocabulario del modo voz (intro/intro.js). p: punto aproximado sobre el molar; y del barrido = p[1].
const NOTAS = [
  { n: 1, cond: 'Interproximal caries', estado: 'Active', tono: 'ok', ico: 'alerta', p: [-0.2, 0.46, 0.5], lado: 'izq', piel: 'claro' },
  { n: 2, cond: 'Root caries', estado: 'In treatment', tono: 'info', ico: 'check', p: [0.26, -0.3, 0.3], lado: 'der', piel: 'hondo' },
  { n: 3, cond: 'Periapical radiolucency', estado: 'Monitoring', tono: 'warn', ico: 'ojo', p: [-0.26, -0.86, 0.06], lado: 'izq', piel: 'hondo' },
];
// Caja casi cúbica alrededor de la corona (las raíces salen por abajo), en espacio del objeto, y dónde empieza / termina el barrido.
const CAJA = { x: 0.62, y0: -0.26, y1: 0.8, z: 0.56 };
const BARRIDO = { arriba: 0.42, abajo: -1.08 };
// Pines sobre scan-static.png (horneado con ?bake en test.html), en % de la imagen; y la caja en % de ancho.
const ANCLAS_IMG = [[29.3, 32.6], [56.3, 64.7], [36.5, 82.6]];
const CAJA_IMG = [4.1, 91.5];
const IMG = { w: 900, h: 1000 };

const ICONOS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alerta: '<path d="M12 6v8"/><path d="M12 18.5h.01" stroke-width="3"/>',
  ojo: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
};

function armarDom(root) {
  root.classList.add('cxo');
  const notas = NOTAS.map((f) => `
      <i class="cxo__punto" data-n="${f.n}"></i>
      <div class="cxo__nota" data-n="${f.n}" data-lado="${f.lado}" role="listitem"><div class="cxo-pill cxo-pill--${f.piel}">
        <span class="cxo-pill__n" aria-hidden="true">${f.n}</span><span class="cxo-pill__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONOS[f.ico]}</svg></span>
        <span class="cxo-pill__txt"><span class="cxo-pill__cond">${f.cond}</span>
        <span class="cxo-pill__meta">Tooth 30 <span class="cxo-pill__estado cxo-pill__estado--${f.tono}">${f.estado}</span></span></span>
      </div></div>`).join('');
  const texto = 'Scroll to website • Scroll to website • ';
  root.innerHTML = `
  <div class="cxo__stage">
    <div class="cxo__bg" aria-hidden="true"><i class="cxo__sombra"></i><i class="cxo__bruma"></i><i class="cxo__haz cxo__haz--1"></i><i class="cxo__haz cxo__haz--2"></i><i class="cxo__haz cxo__haz--3"></i><i class="cxo__piso"></i></div>
    <div class="cxo__fallback cxo__poster" aria-hidden="true"><img src="${base('./scan-static.png')}" width="${IMG.w}" height="${IMG.h}" alt="" decoding="async" fetchpriority="high"></div>
    <div class="cxo__luz" aria-hidden="true"></div>
    <div class="cxo__ui">
      <img class="cxo__logo" src="${base('../../logo-white.png')}" width="632" height="119" alt="Confidentally">
      <div class="cxo__head">
        <p class="cxo__ojo">Radiographic findings • Tooth-level charting</p>
        <h1 class="cxo__h1"><span>Scan every surface.</span><span>Chart every finding.</span></h1>
        <p class="cxo__sub">Findings land on the tooth they belong to, each with its status.</p>
      </div>
      <div class="cxo__notas" role="list" aria-label="Findings on tooth 30">
        <svg class="cxo__guias" aria-hidden="true">${NOTAS.map((f) => `<line data-n="${f.n}" pathLength="1"/>`).join('')}</svg>
        ${notas}
      </div>
      <p class="cxo__dato"><b>32</b><span>teeth, 7 surfaces each,<br>Universal numbering</span></p>
      <p class="cxo__rubros">Radiographs<i>/</i>Odontogram<i>/</i>Clinical notes</p>
      <button type="button" class="cxo__cue" data-cx-skip aria-label="Scroll to website">
        <svg class="cxo__anillo" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="cxo-circ" d="M60 60m-49 0a49 49 0 1 1 98 0a49 49 0 1 1-98 0"/></defs><text><textPath href="#cxo-circ" textLength="304">${texto}</textPath></text></svg>
        <span class="cxo__centro" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="m18 15-6 6-6-6"/></svg></span>
      </button>
    </div>
  </div>`;
  const q = (s) => [...root.querySelectorAll(s)];
  return {
    stage: root.querySelector('.cxo__stage'), ui: root.querySelector('.cxo__ui'), head: root.querySelector('.cxo__head'),
    luz: root.querySelector('.cxo__luz'), poster: root.querySelector('.cxo__poster'),
    notas: q('.cxo__nota'), puntos: q('.cxo__punto'), guias: q('.cxo__guias line'),
  };
}

// Molar horneado (../../molar.bin): cabecera [vértices, índices, bytes por índice], posiciones int16, normales int8, índices.
async function geometriaHorneada(THREE) {
  const buf = await (await fetch(base('../../molar.bin'))).arrayBuffer();
  const [nv, ni, bi] = new Uint32Array(buf, 0, 3), al = (x) => x + ((4 - (x % 4)) % 4);
  let o = 12;
  const p16 = new Int16Array(buf, o, nv * 3); o = al(o + nv * 6);
  const n8 = new Int8Array(buf, o, nv * 3); o = al(o + nv * 3);
  const idx = bi === 4 ? new Uint32Array(buf, o, ni) : new Uint16Array(buf, o, ni);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p16, (v) => v / 32767), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(n8, (v) => v / 127), 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  return g;
}

// Vértice más cercano a p (para pegar los puntos de hallazgo a la superficie).
function aSuperficie(geo, p) {
  const pos = geo.getAttribute('position').array, nor = geo.getAttribute('normal').array;
  let mejor = 0, dMin = Infinity;
  for (let i = 0; i < pos.length; i += 3) {
    const d = (pos[i] - p[0]) ** 2 + (pos[i + 1] - p[1]) ** 2 + (pos[i + 2] - p[2]) ** 2;
    if (d < dMin) { dMin = d; mejor = i; }
  }
  return { p: [pos[mejor], pos[mejor + 1], pos[mejor + 2]], n: [nor[mejor], nor[mejor + 1], nor[mejor + 2]] };
}

const VERT = /* glsl */`
varying vec3 vP; varying vec3 vN; varying vec3 vV;
void main(){
  vP = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
// Malla de escaneo: meridianos + paralelos en el espacio del molar; fuerte en lo ya barrido y en la franja del plano.
const FRAG_MALLA = /* glsl */`
uniform float uR, uS, uA; uniform vec3 uLinea, uBrillo;
varying vec3 vP; varying vec3 vN; varying vec3 vV;
void main(){
  float ang = atan(vP.z, vP.x) / 6.2831853;
  float u = ang * 52.0, fu = min(fwidth(u), fwidth(fract(ang + 0.5) * 52.0));
  float v = vP.y * 30.0, fv = fwidth(v);
  float gu = abs(fract(u - 0.5) - 0.5) / max(fu, 1e-4), gv = abs(fract(v - 0.5) - 0.5) / max(fv, 1e-4);
  float g = 1.0 - min(min(gu, gv), 1.0);
  float f = pow(1.0 - clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.6);
  float hecho = smoothstep(uR - 0.05, uR + 0.05, vP.y);
  float banda = exp(-pow((vP.y - uS) * 14.0, 2.0));
  float a = g * (0.06 + 0.3 * hecho + 0.7 * banda) * (0.35 + 0.65 * f);
  gl_FragColor = vec4(mix(uLinea, uBrillo, clamp(banda + f * 0.3, 0.0, 1.0)), a * uA);
}`;
// Brillo aditivo: borde celeste en lo ya barrido y la franja luminosa donde corta el plano.
const FRAG_BRILLO = /* glsl */`
uniform float uR, uS, uA; uniform vec3 uC;
varying vec3 vP; varying vec3 vN; varying vec3 vV;
void main(){
  float f = pow(1.0 - clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 3.0);
  float hecho = smoothstep(uR - 0.05, uR + 0.05, vP.y);
  float banda = exp(-pow((vP.y - uS) * 22.0, 2.0));
  gl_FragColor = vec4(uC, (f * (0.12 + 0.3 * hecho) + banda * 0.55) * uA);
}`;
const VERT_PLANO = /* glsl */`varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG_PLANO = /* glsl */`
uniform float uA; varying vec2 vU;
void main(){
  vec2 d = abs(vU - 0.5) * 2.0; float m = max(d.x, d.y);
  gl_FragColor = vec4(0.78, 0.9, 1.0, (0.05 + 0.3 * smoothstep(0.7, 1.0, m)) * uA);
}`;
const VERT_NODO = /* glsl */`uniform float uSize; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uSize / -mv.z; }`;
const FRAG_NODO = /* glsl */`
uniform float uA;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, d) * 0.5 + smoothstep(0.28, 0.1, d);
  gl_FragColor = vec4(0.85, 0.95, 1.0, a * uA);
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

  // Línea de barrido (y del molar) según el scroll: arriba la corona ya escaneada, abajo el ápice. Con movimiento reducido, todo escaneado.
  let todo = false;
  const lineaBarrido = (p) => (reducido || todo ? BARRIDO.abajo : BARRIDO.arriba + (BARRIDO.abajo - BARRIDO.arriba) * tramo(0.03, 0.46, p));

  // Zona libre para el diente: debajo del titular y arriba del pie.
  const zona = (H) => {
    if (horneado) return { top: 0, bottom: H };
    const r = dom.head.getBoundingClientRect(), s = dom.stage.getBoundingClientRect();
    return { top: r.bottom - s.top + (movil() ? 14 : 4), bottom: H - (movil() ? 120 + altoLista() + 16 : 24) };
  };

  // Teléfono: las píldoras van en lista debajo de la caja (bottom 120 px, 8 px entre una y otra).
  let lista = 0;
  const altoLista = () => lista || (lista = dom.notas.reduce((a, n) => a + n.offsetHeight, 0) + 8 * (dom.notas.length - 1));

  // Escritorio: píldoras al costado de la caja, a la altura de su punto; la guía va de la píldora al punto.
  const med = NOTAS.map(() => ({ w: 0, h: 0 }));
  let anchoPrevio = 0;
  const colocarNotas = (anclas, caja, W, H) => {
    if (W !== anchoPrevio) { anchoPrevio = W; lista = 0; med.forEach((m) => { m.w = 0; }); }
    const z = zona(H), chico = W < 768;
    NOTAS.forEach((f, i) => {
      const a = anclas[i], nota = dom.notas[i], punto = dom.puntos[i], guia = dom.guias[i], m = med[i];
      if (!m.w) { m.w = nota.offsetWidth; m.h = nota.offsetHeight; }
      punto.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0)`;
      punto.style.setProperty('--f', a.frente.toFixed(2));
      if (chico) {
        const y = H - 120 - altoLista() + med.slice(0, i).reduce((s2, n) => s2 + n.h + 8, 0);
        nota.style.transform = `translate3d(${Math.max(16, (W - m.w) / 2).toFixed(1)}px,${y.toFixed(1)}px,0)`;
        guia.style.display = 'none';
        return;
      }
      // Escritorio: cada píldora queda 28 px afuera de la caja, unida a su punto por una guía.
      const lado = f.lado;
      if (nota.dataset.lado !== lado) nota.dataset.lado = lado;
      const x = clamp(lado === 'izq' ? caja.izq - 28 - m.w : caja.der + 28, 12, W - 12 - m.w);
      const y = clamp(a.y - m.h / 2, z.top - 8, H - 100 - m.h); // encima del dato del pie
      nota.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      const gx = lado === 'izq' ? x + m.w : x, gy = y + m.h / 2;
      guia.style.display = '';
      guia.setAttribute('x1', gx.toFixed(1)); guia.setAttribute('y1', gy.toFixed(1));
      guia.setAttribute('x2', a.x.toFixed(1)); guia.setAttribute('y2', a.y.toFixed(1));
    });
    if (!rootEl.classList.contains('is-anclado')) {
      rootEl.classList.add('is-anclado');
      document.fonts?.ready.then(() => { lista = 0; med.forEach((m) => { m.w = 0; }); });
    }
  };

  // Capas DOM según el progreso (vale para WebGL y para la imagen de respaldo).
  let revelado = false, saliendo = false;
  const encendidas = NOTAS.map(() => false);
  const pintarDom = (p) => {
    // Hallazgos: cada píldora sale cuando el barrido pasa por su punto.
    const r = lineaBarrido(p);
    NOTAS.forEach((f, i) => {
      const on = r < f.p[1] + 0.04;
      if (on === encendidas[i]) return;
      encendidas[i] = on;
      dom.notas[i].classList.toggle('is-on', on); dom.puntos[i].classList.toggle('is-on', on); dom.guias[i].classList.toggle('is-on', on);
    });
    // Salida: un velo del color de la página se abre desde el diente; pasado el 66 % el escenario se va solo.
    if (!reducido) {
      dom.luz.style.opacity = String(tramo(0.5, 0.64, p));
      dom.luz.style.transform = `translate(-50%,-50%) scale(${0.02 + tramo(0.48, 0.7, p) * 1.2})`;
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
    // Titular, píldoras y pie se quedan durante el escaneo y se van con el velo.
    const ui = reducido ? 0 : tramo(0.5, 0.6, p);
    dom.ui.style.opacity = String(1 - ui);
    dom.ui.style.transform = ui ? `translate3d(0,${-ui * 12}px,0)` : '';
    rootEl.classList.toggle('is-ui-off', ui >= 1);
    pausar();
    const ahora = p > 0.7;
    if (ahora !== salio) {
      salio = ahora;
      html.dataset.intro = ahora ? 'done' : 'active';
      rootEl.dispatchEvent(new CustomEvent(ahora ? 'intro:exit' : 'intro:enter', { bubbles: true }));
    }
  };

  // Loops CSS (haces, insignia) en pausa fuera de pantalla o con el intro terminado.
  let visible = true;
  const pausar = () => rootEl.classList.toggle('is-paused', !visible || progreso >= 0.995);
  const ioPausa = new IntersectionObserver(([e]) => { visible = e.isIntersecting; pausar(); });
  ioPausa.observe(rootEl);
  limpiezas.push(() => ioPausa.disconnect());

  const lejos = () => scrollY > finDePista() + innerHeight * 0.5;
  const alScroll = () => {
    progreso = leerProgreso(); if (reducido || lejos()) progresoSuave = progreso; if (reducido || !escena) pintarDom(progreso); else despertar();
  };
  addEventListener('scroll', alScroll, { passive: true });
  limpiezas.push(() => removeEventListener('scroll', alScroll));
  progreso = progresoSuave = leerProgreso();
  pintarDom(progreso);
  requestAnimationFrame(() => rootEl.classList.add('is-ready'));

  // Imagen horneada: póster hasta el primer cuadro de WebGL y respaldo sin WebGL, en la misma zona que ocuparía el diente.
  let enVivo = false;
  const ubicarEnImagen = () => {
    if (enVivo || destruido) return;
    const s = dom.stage.getBoundingClientRect(), W = s.width, H = s.height, z = zona(H);
    const alto = Math.min(z.bottom - z.top, ((W * (movil() ? 1.3 : 0.9)) * IMG.h) / IMG.w), ancho = (alto * IMG.w) / IMG.h;
    const top = (z.top + z.bottom) / 2 - alto / 2, left = W / 2 - ancho / 2;
    Object.assign(dom.poster.style, { top: `${top}px`, height: `${alto}px` });
    const enImg = ([px, py]) => ({ x: left + (px / 100) * ancho, y: top + (py / 100) * alto, frente: 1 });
    colocarNotas(ANCLAS_IMG.map(enImg), { izq: left + (CAJA_IMG[0] / 100) * ancho, der: left + (CAJA_IMG[1] / 100) * ancho }, W, H);
  };
  const roImagen = new ResizeObserver(ubicarEnImagen); roImagen.observe(dom.stage);
  limpiezas.push(() => roImagen.disconnect());
  const respaldo = () => {
    if (destruido) return;
    enVivo = false; todo = true;
    dom.poster.classList.remove('cxo__poster');
    ubicarEnImagen();
    pintarDom(progreso);
  };
  const sacarPoster = () => {
    const f = dom.poster; if (!f?.isConnected || !f.classList.contains('cxo__poster')) return;
    f.classList.add('is-out'); enVivo = true; roImagen.disconnect();
    setTimeout(() => f.remove(), reducido ? 0 : 700);
  };

  let escena = null, despertar = () => {};
  const soportaGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

  if (!soportaGL || opciones.sinGL) respaldo();
  else Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js'), import('three/addons/lines/LineSegments2.js'), import('three/addons/lines/LineSegmentsGeometry.js'), import('three/addons/lines/LineMaterial.js')])
    .then(([THREE, { RoomEnvironment }, { LineSegments2 }, { LineSegmentsGeometry }, { LineMaterial }]) => geometriaHorneada(THREE).then((geo) => { if (!destruido) escena = armarEscena(THREE, { RoomEnvironment, LineSegments2, LineSegmentsGeometry, LineMaterial }, geo); }))
    .catch((e) => { console.warn('Intro: sin WebGL/three, uso la imagen de respaldo', e); respaldo(); });

  function armarEscena(THREE, X, geo) {
    const canvas = document.createElement('canvas');
    canvas.className = 'cxo__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    dom.stage.insertBefore(canvas, dom.luz);
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: horneado }); }
    catch (e) { canvas.remove(); respaldo(); return null; }
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const entorno = pmrem.fromScene(new X.RoomEnvironment(), 0.04).texture;
    scene.environment = entorno;
    const camara = new THREE.PerspectiveCamera(24, 1, 0.1, 50);

    // Esmalte blanco brillante con luz fría: clave arriba, contraluz celeste que dibuja el borde.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x5a8bd0, 0.45));
    const clave = new THREE.DirectionalLight(0xffffff, 1.5); clave.position.set(-2.5, 3.5, 2.5); scene.add(clave);
    const contra = new THREE.DirectionalLight(0xbfe0ff, 2.6); contra.position.set(2.5, 1, -3); scene.add(contra);
    const relleno = new THREE.DirectionalLight(0x9cc4f5, 0.5); relleno.position.set(0, -2, 2); scene.add(relleno);

    const liviano = movil() || (navigator.deviceMemory || 8) <= 4;
    const grupo = new THREE.Group(), pivote = new THREE.Group();
    scene.add(grupo); grupo.add(pivote);

    const diente = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
      color: 0xe4ebf6, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08,
      sheen: 0.6, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xd6e8ff), envMapIntensity: 0.75,
      iridescence: liviano ? 0 : 0.15, iridescenceIOR: 1.3, iridescenceThicknessRange: [200, 500],
    }));
    pivote.add(diente);

    const uMalla = { uR: { value: 0 }, uS: { value: 0 }, uA: { value: 1 }, uLinea: { value: new THREE.Color(0x5d8fd0) }, uBrillo: { value: new THREE.Color(0xe8f6ff) } };
    const malla = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uMalla, vertexShader: VERT, fragmentShader: FRAG_MALLA, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    malla.renderOrder = 1; pivote.add(malla);
    const uBrillo = { uR: uMalla.uR, uS: uMalla.uS, uA: { value: 1 }, uC: { value: new THREE.Color(0xa6dcff) } };
    const brillo = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uBrillo, vertexShader: VERT, fragmentShader: FRAG_BRILLO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    brillo.scale.setScalar(1.006); brillo.renderOrder = 2; pivote.add(brillo);

    // Caja luminosa: aristas en dos pasadas (halo ancho y tenue + hilo fino), nodos en las esquinas.
    const { x: bx, y0, y1, z: bz } = CAJA;
    const esq = [[-bx, y0, -bz], [bx, y0, -bz], [bx, y0, bz], [-bx, y0, bz], [-bx, y1, -bz], [bx, y1, -bz], [bx, y1, bz], [-bx, y1, bz]];
    const aristas = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].flatMap(([a, b]) => [...esq[a], ...esq[b]]);
    const materiales = [];
    const trazo = (pos, ancho, op, color) => {
      const g = new X.LineSegmentsGeometry(); g.setPositions(pos);
      const m = new X.LineMaterial({ color, linewidth: ancho, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, worldUnits: false });
      materiales.push(m);
      const l = new X.LineSegments2(g, m); l.renderOrder = 3; l.userData.op = op; return l;
    };
    const caja = new THREE.Group(); pivote.add(caja);
    const trazosCaja = [trazo(aristas, 7, 0.14, 0x9fd2ff), trazo(aristas, 1.3, 0.85, 0xeaf6ff)];
    trazosCaja.forEach((l) => caja.add(l));
    const nodosPos = [...esq.flat(), 0, y1, -bz, -bx * 0.25, y1, bz, bx * 0.3, y1, bz];
    const gNodos = new THREE.BufferGeometry(); gNodos.setAttribute('position', new THREE.Float32BufferAttribute(nodosPos, 3));
    const uNodo = { uSize: { value: 90 }, uA: { value: 1 } };
    const nodos = new THREE.Points(gNodos, new THREE.ShaderMaterial({ uniforms: uNodo, vertexShader: VERT_NODO, fragmentShader: FRAG_NODO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    nodos.renderOrder = 4; caja.add(nodos);

    // Plano de escaneo: lámina tenue con su contorno brillante.
    const plano = new THREE.Group(); caja.add(plano);
    const uPlano = { uA: { value: 1 } };
    const lamina = new THREE.Mesh(new THREE.PlaneGeometry(bx * 2, bz * 2), new THREE.ShaderMaterial({ uniforms: uPlano, vertexShader: VERT_PLANO, fragmentShader: FRAG_PLANO, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    lamina.rotation.x = -Math.PI / 2; lamina.renderOrder = 3; plano.add(lamina);
    const borde = [[-bx, 0, -bz], [bx, 0, -bz], [bx, 0, bz], [-bx, 0, bz]];
    const contorno = [0, 1, 2, 3].flatMap((i) => [...borde[i], ...borde[(i + 1) % 4]]);
    const trazosPlano = [trazo(contorno, 9, 0.22, 0xbfe4ff), trazo(contorno, 1.8, 1, 0xffffff)];
    trazosPlano.forEach((l) => plano.add(l));

    // Puntos de los hallazgos sobre la superficie, con su normal (para atenuar los que miran hacia atrás).
    const anclas = NOTAS.map((f) => { const s = aSuperficie(geo, f.p); return { p: new THREE.Vector3(...s.p), n: new THREE.Vector3(...s.n) }; });
    const vA = new THREE.Vector3(), vN = new THREE.Vector3(), vC = new THREE.Vector3(), mNormal = new THREE.Matrix3();

    let W = 1, H = 1, dist = 6, centroY = 0;
    const redimensionar = () => {
      W = dom.stage.clientWidth; H = dom.stage.clientHeight;
      renderer.setPixelRatio(horneado ? 1 : Math.min(devicePixelRatio, 1.75));
      renderer.setSize(W, H, false);
      materiales.forEach((m) => m.resolution.set(W, H));
      uNodo.uSize.value = 95 * renderer.getPixelRatio() * (H / 900);
      camara.aspect = W / H;
      // Distancia para que la caja entre en la zona libre (alto) y en el ancho; la zona se centra con un desplazamiento de vista.
      const z = zona(H), alto = Math.max(160, z.bottom - z.top), t = Math.tan((12 * Math.PI) / 180) * 2;
      dist = Math.max((2.15 * H) / (t * alto), (Math.hypot(CAJA.x, CAJA.z) * 2) / (t * camara.aspect * (horneado ? 0.9 : movil() ? 0.64 : 0.46)));
      centroY = (z.top + z.bottom) / 2;
      camara.setViewOffset(W, H, 0, H / 2 - centroY, W, H);
      camara.updateProjectionMatrix();
      pintar(performance.now());
    };

    const raton = { x: 0, y: 0, tx: 0, ty: 0 };
    const alMover = (e) => { raton.tx = (e.clientX / innerWidth) * 2 - 1; raton.ty = (e.clientY / innerHeight) * 2 - 1; despertar(); };
    if (punteroFino && !reducido) { addEventListener('pointermove', alMover, { passive: true }); limpiezas.push(() => removeEventListener('pointermove', alMover)); }

    const t0 = performance.now(), elev = 0.3; // cámara algo más alta: se ve la cara de arriba de la caja
    let dtCuadro = 16, primerCuadro = true;
    function pintar(ahora) {
      const t = reducido ? 0 : (ahora - t0) / 1000;
      const p = reducido ? 0 : progresoSuave;
      const kr = 1 - Math.exp(-dtCuadro / 300);
      raton.x += (raton.tx - raton.x) * kr; raton.y += (raton.ty - raton.y) * kr;

      // Barrido: en reposo recorre la corona; con el scroll baja hasta el ápice y deja la malla encendida a su paso.
      const r = lineaBarrido(p), reposo = 1 - tramo(0.01, 0.06, p);
      const s = reducido ? 0.12 : r + (CAJA.y1 - 0.08 - r) * (0.5 + 0.5 * Math.sin(t * 1.3 - 1.2)) * reposo;
      uMalla.uR.value = r; uMalla.uS.value = s; plano.position.y = s;
      const fin = tramo(0.46, 0.54, p);
      uPlano.uA.value = 1 - fin;
      trazosPlano.forEach((l) => { l.material.opacity = l.userData.op * (1 - fin); });

      const sale = easeOut(tramo(0.5, 0.72, p));
      grupo.position.y = Math.sin(t * 0.8) * 0.025 * (1 - p);
      pivote.rotation.set(0.06 + raton.y * 0.06, -0.42 + Math.sin(t * 0.28) * 0.16 + raton.x * 0.18 + tramo(0.03, 0.5, p) * 0.5, 0);
      const d = dist * (1 - sale * 0.45);
      camara.position.set(0, Math.sin(elev) * d - 0.04, Math.cos(elev) * d);
      camara.lookAt(0, -0.04, 0);
      const apaga = 1 - tramo(0.55, 0.66, p);
      uBrillo.uA.value = uNodo.uA.value = apaga;
      trazosCaja.forEach((l) => { l.material.opacity = l.userData.op * apaga; });

      renderer.render(scene, camara);
      if (primerCuadro) { primerCuadro = false; sacarPoster(); }

      // Píldoras y puntos siguen al diente.
      if (p < 0.62 || horneado) {
        camara.updateMatrixWorld(); pivote.updateMatrixWorld(); mNormal.getNormalMatrix(diente.matrixWorld);
        const proy = (v) => { v.project(camara); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
        const xs = esq.map((c) => proy(vA.set(...c).applyMatrix4(pivote.matrixWorld)).x);
        colocarNotas(anclas.map((a) => {
          vA.copy(a.p).applyMatrix4(diente.matrixWorld);
          vN.copy(a.n).applyMatrix3(mNormal).normalize();
          const frente = clamp((vN.dot(vC.copy(camara.position).sub(vA).normalize()) + 0.5) / 0.6, 0.25, 1);
          return { ...proy(vA), frente };
        }), { izq: Math.min(...xs), der: Math.max(...xs) }, W, H);
        if (horneado) window.__caja = [Math.min(...xs), Math.max(...xs)];
      }
    }

    // Loop: sólo con la pista en pantalla, la pestaña visible y el intro sin terminar. Suavizado por tiempo.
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
      // ?bake en test.html: deja en window dónde cayeron los puntos, para recortar scan-static.png.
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
    rootEl.classList.remove('cxo', 'is-ready', 'is-paused', 'is-ui-off', 'is-anclado', 'is-static', 'is-bake');
    rootEl.innerHTML = '';
  };
}
