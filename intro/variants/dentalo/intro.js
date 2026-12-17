// Intro, variante "dentalo" (ref/dribbble/dentalo-2.png). Mismo contrato que intro/intro.js; requiere el importmap de "three" (ver test.html).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const RAIZ = new URL('../../', import.meta.url); // molar.bin y logos del intro principal
const FOV = 30, TAN = Math.tan((FOV * Math.PI) / 360);
const BAKE = { lado: 1000, k: 300 }; // px por unidad del diente en tooth-static.webp
const CHISPAS = [[0.36, 0.8, 0.22], [-0.5, 0.3, 0.3]]; // destellos: corona arriba a la derecha y uno chico a la izquierda
const CHISPAS_IMG = [[57.6, 22.8], [32.1, 39.9]]; // dónde caen sobre tooth-static.webp (en %), medido con ?bake

// Sólo datos del producto, nada de métricas de marketing.
const DATOS = [
  { n: 32, cap: 'Teeth charted, Universal numbering', col: 'l' },
  { n: 7, cap: 'Surfaces per tooth', col: 'l' },
  { n: 3, cap: 'Finding statuses: Active, In treatment, Discarded', col: 'r' },
  { n: 1, cap: 'Signed note per visit', col: 'r' },
];

const ESTRELLA = '<svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 0C52 30 70 48 100 50C70 52 52 70 50 100C48 70 30 52 0 50C30 48 48 30 50 0Z"/><circle cx="50" cy="50" r="7" fill="#fff"/></svg>';

function armarDom(root) {
  root.classList.add('dx-intro');
  const dato = (d, i) => `<div class="dx-stat"><dt class="dx-sr">${d.cap}</dt><dd style="margin:0"><span class="dx-num" data-n="${d.n}" aria-hidden="true">${d.n}</span><span class="dx-sr">${d.n}</span><span class="dx-cap" aria-hidden="true">${d.cap}</span></dd></div>`;
  const stats = (c) => DATOS.filter((d) => d.col === c).map(dato).join('');
  root.innerHTML = `
  <div class="dx-stage">
    <div class="dx-glow" aria-hidden="true"></div>
    <div class="dx-fallback dx-poster" aria-hidden="true"><img src="${new URL('./tooth-static.webp', import.meta.url).href}" width="1000" height="1000" alt="" decoding="async" fetchpriority="high"></div>
    ${CHISPAS.map((_, i) => `<span class="dx-spark${i ? ' dx-spark--2' : ''}" aria-hidden="true">${ESTRELLA}</span>`).join('')}
    <div class="dx-ui">
      <div class="dx-top"><i></i><img class="dx-logo" src="${new URL('logo-full.png', RAIZ).href}" width="632" height="119" alt="Confidentally"><i></i></div>
      <div class="dx-grid">
        <div class="dx-col dx-col--l">
          <div class="dx-head" style="--i:0"><span class="dx-eyebrow">The clinical record</span><h2 class="dx-h">One chart for every tooth. <span>Every finding on record.</span></h2></div>
          <dl class="dx-stats" style="--i:2">${stats('l')}</dl>
        </div>
        <div class="dx-col dx-col--r">
          <dl class="dx-stats" style="--i:1">${stats('r')}</dl>
          <div class="dx-copy" style="--i:3">
            <p>Chart conditions and procedures on all 32 teeth, follow each finding from Active to In treatment, and close every visit with a signed note.</p>
            <button type="button" class="dx-cue" data-cx-skip><span class="dx-cue__flecha" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg></span><span>Scroll to website</span></button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  return { stage: $('.dx-stage'), glow: $('.dx-glow'), poster: $('.dx-poster'), chispas: $$('.dx-spark'), top: $('.dx-top'),
    head: $('.dx-head'), statsL: $('.dx-col--l .dx-stats'), statsR: $('.dx-col--r .dx-stats'), copy: $('.dx-copy'), nums: $$('.dx-num') };
}

// Encuadre: k = px por unidad del diente, cy = centro del diente en px. Escritorio: entre las dos columnas; teléfono: entre titular y datos.
function encuadre(dom, W, H) {
  if (dom.bake) return { k: BAKE.k, cy: BAKE.lado / 2 };
  const s = dom.stage.getBoundingClientRect(), r = (el) => el.getBoundingClientRect();
  if (W < 768) {
    const a = r(dom.head).bottom - s.top, b = r(dom.statsL).top - s.top;
    return { k: Math.min((b - a) * 0.92 / 2.05, (W * 0.94) / 2.2), cy: (a + b) / 2 };
  }
  const medio = r(dom.statsR).left - r(dom.head).right;
  return { k: Math.min((H * 0.62) / 2.05, medio / 2.05), cy: H * 0.53 };
}

// Malla horneada del intro principal (molar.bin): cabecera [vértices, índices, bytes por índice], posiciones int16, normales int8, índices.
async function geometriaHorneada(THREE) {
  const buf = await (await fetch(new URL('molar.bin', RAIZ))).arrayBuffer();
  const [nv, ni, bi] = new Uint32Array(buf, 0, 3), al = (x) => x + ((4 - (x % 4)) % 4);
  let o = 12;
  const p16 = new Int16Array(buf, o, nv * 3); o = al(o + nv * 6);
  const n8 = new Int8Array(buf, o, nv * 3); o = al(o + nv * 3);
  const idx = bi === 4 ? new Uint32Array(buf, o, ni) : new Uint16Array(buf, o, ni);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p16, (v) => v / 32767), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(n8, (v) => v / 127), 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  // porcelana blanca en la corona que pasa a celeste grisáceo en las raíces, como el diente de la referencia
  const pos = g.getAttribute('position'), col = new Float32Array(nv * 3), raiz = new THREE.Color(0xa9c3e3), corona = new THREE.Color(0xf7faff), c = new THREE.Color();
  for (let i = 0; i < nv; i++) { c.lerpColors(raiz, corona, tramo(-0.92, 0.35, pos.getY(i))); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeBoundingSphere();
  return g;
}

// Cinta: banda alrededor del diente que se tuerce; las hebras, el brillo que corre y el degradé se dibujan en el shader.
function geometriaCinta(THREE, R, ancho, fase) {
  const S = 360, pos = [], uv = [], idx = [];
  for (let i = 0; i <= S; i++) {
    const u = i / S, a = u * Math.PI * 2, tw = 0.75 * Math.sin(a + fase), w = ancho * (0.7 + 0.3 * Math.sin(a * 2 + fase * 1.7)) / 2;
    const cx = Math.cos(a) * R, cz = Math.sin(a) * R, cy = Math.sin(a * 2 + fase) * 0.045;
    const dx = Math.cos(a) * Math.sin(tw), dy = Math.cos(tw), dz = Math.sin(a) * Math.sin(tw);
    [-1, 1].forEach((v) => { pos.push(cx + dx * v * w, cy + dy * v * w, cz + dz * v * w); uv.push(u, (v + 1) / 2); });
    if (i < S) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
const VERT_CINTA = /* glsl */`
varying vec2 vUv; varying float vFondo;
uniform float uCentro;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vFondo = smoothstep(-0.2, 0.8, uCentro - (-mv.z));
  gl_Position = projectionMatrix * mv;
}`;
const FRAG_CINTA = /* glsl */`
uniform float uTime, uAlpha, uFase; uniform vec3 uHondo, uCielo, uNucleo;
varying vec2 vUv; varying float vFondo;
void main(){
  float th = vUv.x * 6.2831853, v = vUv.y * 2.0 - 1.0, aa = fwidth(v) * 1.3, hebras = 0.0, nucleo = 0.0;
  for (int i = 0; i < 6; i++) {
    float f = float(i), s = f / 5.0 * 2.0 - 1.0;
    float o = s * 0.82 * (0.45 + 0.55 * (0.5 + 0.5 * sin(th * 2.0 + uFase + f * 0.7 + uTime * 0.35))) + 0.07 * sin(th * 5.0 + f * 2.1 - uTime * 0.6);
    float w = mix(0.03, 0.085, 0.5 + 0.5 * sin(th * 3.0 + f * 1.3 + uTime * 0.5));
    float d = abs(v - o);
    float l = smoothstep(w + aa, max(w * 0.25 - aa, 0.0), d) * (0.6 + 0.4 * sin(th + f * 1.1 + uTime * 0.4));
    hebras += l; nucleo += smoothstep(w * 0.45 + aa, 0.0, d);
  }
  float bruma = exp(-v * v * 2.2) * 0.16;
  float corre = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(th - uTime * 0.9 + uFase), 2.0);
  float a = clamp(hebras * 1.05 + bruma, 0.0, 1.0) * corre * mix(1.0, 0.5, vFondo) * uAlpha;
  vec3 c = mix(uHondo, uCielo, clamp(hebras, 0.0, 1.0) * (0.55 + 0.45 * sin(th * 1.5 + uFase)));
  c = mix(c, uNucleo, clamp(nucleo, 0.0, 1.0) * corre * 0.75);
  gl_FragColor = vec4(c, a);
}`;

export function mountIntro(rootEl, opciones = {}) {
  if (!rootEl) throw new Error('mountIntro: falta el elemento');
  const dom = armarDom(rootEl);
  const horneado = dom.bake = !!opciones.bake;
  const reducido = horneado || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;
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

  // Encuadre compartido por WebGL, la imagen de respaldo, el brillo y el velo de salida.
  let marco = { k: 300, cy: 400 };
  const medir = () => {
    const W = dom.stage.clientWidth, H = dom.stage.clientHeight;
    marco = encuadre(dom, W, H);
    rootEl.style.setProperty('--dx-cy', `${marco.cy.toFixed(1)}px`);
    rootEl.style.setProperty('--dx-img', `${((BAKE.lado * marco.k) / BAKE.k).toFixed(1)}px`);
    return { W, H };
  };

  // Datos: cuentan desde 0 cuando aparecen (una vez). Con movimiento reducido quedan fijos.
  let contado = false;
  const contar = () => {
    if (contado || reducido) return; contado = true;
    const t0 = performance.now() + 450;
    const paso = (ahora) => {
      if (destruido) return;
      let falta = false;
      dom.nums.forEach((el, i) => {
        const t = clamp((ahora - t0 - i * 140) / 1300), n = +el.dataset.n;
        el.textContent = String(Math.round(n * easeOut(t))); if (t < 1) falta = true;
      });
      if (falta) requestAnimationFrame(paso);
    };
    dom.nums.forEach((el) => { el.textContent = '0'; });
    requestAnimationFrame(paso);
  };

  // Capas DOM según el progreso: las columnas se abren hacia los costados, después el velo y la salida (igual que intro/intro.js).
  let revelado = false, saliendo = false;
  const pintarDom = (p) => {
    // Salida: el diente sube y se apaga (0.62-0.92) mientras el escenario se funde sobre el hero desde 0.8; sin tramo vacío.
    let salida;
    if (reducido) salida = tramo(0.45, 0.75, p);
    else {
      if (!saliendo && p >= 0.8) saliendo = true;
      else if (saliendo && p < 0.74) saliendo = false;
      dom.stage.classList.toggle('is-leaving', saliendo);
      salida = saliendo ? 1 : 0;
    }
    if (reducido) { dom.stage.style.opacity = String(1 - salida); dom.stage.style.pointerEvents = salida > 0.95 ? 'none' : ''; }
    dom.stage.classList.toggle('is-gone', reducido ? salida >= 0.999 : p >= 0.995);
    if (salida > 0 && !revelado) { revelado = true; rootEl.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true })); }
    const ui = tramo(0, 0.18, p), abre = reducido ? 0 : ui * Math.min(64, innerWidth * 0.05);
    [[dom.head, -1], [dom.statsL, -1], [dom.statsR, 1], [dom.copy, 1]].forEach(([el, lado], i) => {
      el.style.opacity = String(1 - tramo(i * 0.02, 0.14 + i * 0.02, p));
      el.style.translate = innerWidth < 768 ? `0 ${(-abre * 0.4).toFixed(1)}px` : `${(lado * abre).toFixed(1)}px 0`;
    });
    dom.top.style.opacity = String(1 - ui);
    dom.chispas.forEach((c) => { c.style.opacity = String(1 - tramo(0.02, 0.2, p)); });
    pausar();
    const ahora = p > 0.7;
    if (ahora !== salio) {
      salio = ahora;
      html.dataset.intro = ahora ? 'done' : 'active';
      rootEl.dispatchEvent(new CustomEvent(ahora ? 'intro:exit' : 'intro:enter', { bubbles: true }));
    }
  };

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
  medir();
  pintarDom(progreso);
  requestAnimationFrame(() => { rootEl.classList.add('is-ready'); if (progreso < 0.1) contar(); });

  // Destellos sobre la imagen horneada (póster mientras carga three.js y respaldo sin WebGL).
  let enVivo = false;
  const enImagen = () => {
    if (enVivo || destruido) return;
    const { W } = medir(), lado = (BAKE.lado * marco.k) / BAKE.k;
    dom.chispas.forEach((c, i) => {
      const [px, py] = CHISPAS_IMG[i];
      c.style.transform = `translate3d(${(W / 2 + (px / 100 - 0.5) * lado).toFixed(1)}px,${(marco.cy + (py / 100 - 0.5) * lado).toFixed(1)}px,0)`;
    });
  };
  const roImagen = new ResizeObserver(enImagen); roImagen.observe(dom.stage);
  limpiezas.push(() => roImagen.disconnect());
  const respaldo = () => { if (destruido) return; enVivo = false; dom.poster.classList.remove('dx-poster'); enImagen(); pintarDom(progreso); };
  const sacarPoster = () => {
    const f = dom.poster; if (!f?.isConnected || !f.classList.contains('dx-poster')) return;
    f.classList.add('is-out'); enVivo = true; roImagen.disconnect();
    setTimeout(() => f.remove(), reducido ? 0 : 700);
  };

  let escena = null, despertar = () => {};
  const soportaGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
  if (!soportaGL || opciones.sinGL) respaldo();
  else Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js')])
    .then(([THREE, { RoomEnvironment }]) => geometriaHorneada(THREE).then((geo) => { if (!destruido) escena = armarEscena(THREE, RoomEnvironment, geo); }))
    .catch((e) => { console.warn('Intro: sin WebGL/three, uso la imagen de respaldo', e); respaldo(); });

  function armarEscena(THREE, RoomEnvironment, geo) {
    const canvas = document.createElement('canvas');
    canvas.className = 'dx-canvas'; canvas.setAttribute('aria-hidden', 'true');
    dom.stage.insertBefore(canvas, dom.chispas[0]);
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: horneado }); }
    catch (e) { canvas.remove(); respaldo(); return null; }
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = entorno;
    const camara = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    // estudio claro: luz blanca arriba a la izquierda, contraluz celeste que recorta el borde, rebote azul desde abajo
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8fb2e0, 0.75));
    const clave = new THREE.DirectionalLight(0xffffff, 1.7); clave.position.set(-2.4, 3.2, 3); scene.add(clave);
    const contra = new THREE.DirectionalLight(0x5ab8f0, 2.2); contra.position.set(2.6, 1, -3); scene.add(contra);
    const relleno = new THREE.DirectionalLight(0xc6dcff, 0.5); relleno.position.set(1.5, -2, 2); scene.add(relleno);

    const grupo = new THREE.Group(), pivote = new THREE.Group(), aros = new THREE.Group();
    scene.add(grupo); grupo.add(pivote, aros);
    const matDiente = new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
      sheen: 0.2, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xd6e8ff), envMapIntensity: 0.95,
    });
    const diente = new THREE.Mesh(geo, matDiente);
    diente.position.y = 0.04; pivote.add(diente);

    // Dos cintas: una a la altura del cuello y otra que abraza las raíces, con inclinaciones cruzadas como en la referencia.
    const centro = { value: 6 };
    const cintas = [
      { R: 0.9, ancho: 0.26, fase: 0.4, rot: [0.36, 0, 0.16], y: 0.14, vel: 0.32 },
      { R: 0.82, ancho: 0.22, fase: 2.3, rot: [0.3, 0, -0.2], y: -0.4, vel: -0.26 },
    ].map((c) => {
      const plano = new THREE.Group(); plano.rotation.set(...c.rot); plano.position.y = c.y; aros.add(plano);
      const u = { uTime: { value: 0 }, uAlpha: { value: 1 }, uFase: { value: c.fase }, uCentro: centro,
        uHondo: { value: new THREE.Color(0x3286e6) }, uCielo: { value: new THREE.Color(0x6cc6f7) }, uNucleo: { value: new THREE.Color(0xf2fbff) } };
      const m = new THREE.Mesh(geometriaCinta(THREE, c.R, c.ancho, c.fase), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT_CINTA, fragmentShader: FRAG_CINTA, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      m.renderOrder = 2; plano.add(m);
      return { plano, m, u, vel: c.vel };
    });
    const anclasChispa = CHISPAS.map((p) => new THREE.Vector3(...p));
    const v = new THREE.Vector3();

    let W = 1, H = 1;
    const redimensionar = () => {
      ({ W, H } = horneado ? { W: BAKE.lado, H: BAKE.lado } : medir());
      renderer.setPixelRatio(horneado ? 1 : Math.min(devicePixelRatio, 1.75));
      renderer.setSize(W, H, false);
      camara.aspect = W / H;
      camara.position.set(0, 0, H / (2 * TAN * marco.k)); camara.lookAt(0, 0, 0);
      camara.setViewOffset(W, H, 0, H / 2 - marco.cy, W, H);
      centro.value = camara.position.z;
      pintar(performance.now());
    };

    const raton = { x: 0, y: 0, tx: 0, ty: 0 };
    const alMover = (e) => { raton.tx = (e.clientX / innerWidth) * 2 - 1; raton.ty = (e.clientY / innerHeight) * 2 - 1; despertar(); };
    if (punteroFino && !reducido) { addEventListener('pointermove', alMover, { passive: true }); limpiezas.push(() => removeEventListener('pointermove', alMover)); }

    const t0 = performance.now();
    let dt = 16, primero = true;
    function pintar(ahora) {
      const t = reducido ? 2.2 : (ahora - t0) / 1000, p = reducido ? 0 : progresoSuave;
      const kr = 1 - Math.exp(-dt / 300);
      raton.x += (raton.tx - raton.x) * kr; raton.y += (raton.ty - raton.y) * kr;
      // scroll: el diente gira y se acerca, las cintas aceleran, se abren y se apagan
      const g = easeOut(tramo(0, 0.6, p)), abre = tramo(0.04, 0.5, p);
      const sale = tramo(0.62, 0.92, p);
      grupo.position.y = Math.sin(t * 0.9) * 0.03 * (1 - p) + g * 0.1 + sale * 0.3;
      grupo.scale.setScalar((1 + g * 0.3) * (1 + sale * 0.15));
      pivote.rotation.set(0.1 + raton.y * 0.08 + g * 0.2, -0.42 + Math.sin(t * 0.3) * 0.2 + raton.x * 0.22 + g * 1.5, 0.05);
      aros.rotation.set(raton.y * 0.05, raton.x * 0.1, 0);
      cintas.forEach((c, i) => {
        c.m.rotation.y = t * c.vel + p * 5 * Math.sign(c.vel);
        c.plano.scale.setScalar(1 + abre * (0.7 + i * 0.25));
        c.u.uTime.value = t; c.u.uAlpha.value = 1 - tramo(0.18, 0.48, p);
        c.m.visible = c.u.uAlpha.value > 0.001;
      });
      matDiente.opacity = 1 - sale;
      if (matDiente.transparent !== matDiente.opacity < 1) { matDiente.transparent = matDiente.opacity < 1; matDiente.needsUpdate = true; } // opaco en reposo: bordes limpios
      diente.visible = matDiente.opacity > 0.001;
      renderer.render(scene, camara);
      if (primero) { primero = false; sacarPoster(); }
      if (p < 0.25) {
        diente.updateMatrixWorld();
        anclasChispa.forEach((a, i) => {
          v.copy(a).applyMatrix4(diente.matrixWorld).project(camara);
          dom.chispas[i].style.transform = `translate3d(${(((v.x + 1) / 2) * W).toFixed(1)}px,${(((1 - v.y) / 2) * H).toFixed(1)}px,0)`;
        });
      }
    }

    let enPantalla = true, raf = 0, previo = performance.now();
    const debeCorrer = () => !destruido && !reducido && enPantalla && !document.hidden && progresoSuave < 0.999;
    const cuadro = (ahora) => {
      raf = 0;
      dt = Math.min(64, ahora - previo); previo = ahora;
      progresoSuave += (progreso - progresoSuave) * (1 - Math.exp(-dt / 110));
      if (Math.abs(progreso - progresoSuave) < 0.0005) progresoSuave = progreso;
      pintar(ahora); pintarDom(progresoSuave);
      if (debeCorrer() || progresoSuave !== progreso) raf = requestAnimationFrame(cuadro);
    };
    despertar = () => { if (!raf && !destruido && (debeCorrer() || progresoSuave !== progreso)) raf = requestAnimationFrame(cuadro); };
    const io = new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; despertar(); }, { threshold: 0 });
    io.observe(rootEl);
    const alVisibilidad = () => despertar();
    document.addEventListener('visibilitychange', alVisibilidad);
    const ro = new ResizeObserver(redimensionar); ro.observe(dom.stage);
    redimensionar();
    despertar();
    if (horneado) {
      // ?bake: deja dónde caen los destellos (en % de la imagen) para CHISPAS_IMG
      window.__chispas = dom.chispas.map((c) => c.style.transform.match(/[\d.]+px/g).slice(0, 2).map((n, j) => +((parseFloat(n) / (j ? H : W)) * 100).toFixed(1)));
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
    rootEl.classList.remove('dx-intro', 'is-ready', 'is-paused', 'is-static', 'is-bake');
    rootEl.style.removeProperty('--dx-cy'); rootEl.style.removeProperty('--dx-img');
    rootEl.innerHTML = '';
  };
}
