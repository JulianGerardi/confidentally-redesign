// Intro 3D, SMILIX variant: glossy white molar on a sky gradient with a thin orbit and two labelled nodes. Same contract as intro/intro.js.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

// Orbit nodes: angle on the orbit (rad) and two-line product facts.
const NODOS = [
  { a: 3.5, l1: 'Charted', l2: 'in the chair', lado: 'izq' },
  { a: -0.32, l1: 'Signed', l2: 'every visit', lado: 'der' },
];
// Orbit in tooth space: radius, height, tilt (x), roll (z).
const ORBITA = { r: 1.22, y: 0.16, rx: 0.1, rz: -0.06 };
// Where the nodes land on tooth-static.webp (baked with ?bake), in % of the image.
const ANCLAS_IMG = [[18.8, 44.2], [81.7, 51.2]];
const IMG = { w: 1120, h: 640 };

function armarDom(root) {
  root.classList.add('cx-intro', 'cx-smx');
  const url = (f) => new URL(f, import.meta.url).href;
  root.innerHTML = `
  <div class="cx-intro__stage">
    <div class="cx-smx__bg" aria-hidden="true"><span class="cx-smx__glow"></span></div>
    <div class="cx-smx__fallback cx-intro__poster" aria-hidden="true"><img src="${url('./tooth-static.webp')}" width="${IMG.w}" height="${IMG.h}" alt="" decoding="async" fetchpriority="high"></div>
    <div class="cx-intro__ui">
      <img class="cx-smx__logo" src="${url('../../logo-full.png')}" width="632" height="119" alt="Confidentally">
      <div class="cx-smx__copy">
        <p class="cx-smx__title">Every tooth charted.<br>Every visit signed.</p>
        <p class="cx-smx__sub">Cloud clinical records for US dental practices: the odontogram, findings and notes in one place.</p>
      </div>
      <ul class="cx-smx__nodos">${NODOS.map((n) => `<li class="cx-smx__nodo" data-lado="${n.lado}"><i aria-hidden="true"></i><span>${n.l1}<br>${n.l2}</span></li>`).join('')}</ul>
      <p class="cx-smx__dato"><b>32</b><span>Teeth on Universal numbering,<br>7 surfaces on each.</span></p>
      <button type="button" class="cx-smx__cue" data-cx-skip>
        <span>Scroll to website</span>
        <span class="cx-smx__capsula" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m18 13-6 6-6-6"/></svg></span>
      </button>
    </div>
  </div>`;
  return {
    stage: root.querySelector('.cx-intro__stage'),
    ui: root.querySelector('.cx-intro__ui'),
    glow: root.querySelector('.cx-smx__glow'),
    poster: root.querySelector('.cx-intro__poster'),
    nodos: [...root.querySelectorAll('.cx-smx__nodo')],
  };
}

// tooth.bin (bake-tooth.mjs): header [verts, indices, bytes per index], int16 positions, int16 normals, indices.
async function geometria(THREE) {
  const buf = await (await fetch(new URL('./tooth.bin', import.meta.url))).arrayBuffer();
  const [nv, ni, bi] = new Uint32Array(buf, 0, 3), al = (x) => x + ((4 - (x % 4)) % 4);
  let o = 12;
  const p16 = new Int16Array(buf, o, nv * 3); o = al(o + nv * 6);
  const n16 = new Int16Array(buf, o, nv * 3); o = al(o + nv * 6);
  const idx = bi === 4 ? new Uint32Array(buf, o, ni) : new Uint16Array(buf, o, ni);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p16, (v) => v / 32767), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(n16, (v) => v / 32767), 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  return g;
}

export function mountIntro(rootEl, opciones = {}) {
  if (!rootEl) throw new Error('mountIntro: missing element');
  const dom = armarDom(rootEl);
  const horneado = !!opciones.bake;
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

  // Nodes follow the orbit on screen.
  let ultimos = [];
  const colocarNodos = (pts) => (ultimos = pts).forEach((a, i) => {
    const el = dom.nodos[i];
    el.hidden = !a; if (!a) return;
    el.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0)`;
  });

  // DOM layers by progress (WebGL and image fallback alike).
  let revelado = false, saliendo = false;
  const pintarDom = (p) => {
    // Exit: the tooth keeps rising and fades (0.62-0.92); at 0.8 the stage cross-fades over the hero.
    if (!reducido && dom.canvas) dom.canvas.style.opacity = String(1 - tramo(0.62, 0.92, p));
    let salida;
    if (reducido) salida = tramo(0.45, 0.75, p);
    else {
      if (!saliendo && p >= 0.8) saliendo = true;
      else if (saliendo && p < 0.74) saliendo = false;
      dom.stage.classList.toggle('is-leaving', saliendo);
      salida = saliendo ? 1 : 0;
    }
    if (reducido) {
      dom.stage.style.opacity = String(1 - salida);
      dom.stage.style.pointerEvents = salida > 0.95 ? 'none' : '';
    }
    dom.stage.classList.toggle('is-gone', reducido ? salida >= 0.999 : p >= 0.995);
    if (salida > 0 && !revelado) { revelado = true; rootEl.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true })); }
    // Logo, headline, nodes and the scroll cue leave before the tooth moves.
    const ui = tramo(0, 0.12, p);
    dom.ui.style.opacity = String(1 - ui);
    dom.ui.style.transform = reducido ? '' : `translate3d(0,${-ui * 16}px,0)`;
    rootEl.classList.toggle('is-ui-off', ui >= 1);
    pausar();
    const ahora = p > 0.7;
    if (ahora !== salio) {
      salio = ahora;
      html.dataset.intro = ahora ? 'done' : 'active';
      rootEl.dispatchEvent(new CustomEvent(ahora ? 'intro:exit' : 'intro:enter', { bubbles: true }));
    }
  };

  // CSS loops paused off screen or once the intro is over.
  let visible = true;
  const pausar = () => rootEl.classList.toggle('is-paused', !visible || progreso >= 0.995);
  const ioPausa = new IntersectionObserver(([e]) => { visible = e.isIntersecting; pausar(); });
  ioPausa.observe(rootEl);
  limpiezas.push(() => ioPausa.disconnect());

  // Jump far from the track (anchor, reload): no easing, the intro is already gone.
  const lejos = () => scrollY > finDePista() + innerHeight * 0.5;
  const alScroll = () => {
    progreso = leerProgreso(); if (reducido || lejos()) progresoSuave = progreso; if (reducido || !escena) pintarDom(progreso); else despertar();
  };
  addEventListener('scroll', alScroll, { passive: true });
  limpiezas.push(() => removeEventListener('scroll', alScroll));
  progreso = progresoSuave = leerProgreso();
  pintarDom(progreso);
  requestAnimationFrame(() => rootEl.classList.add('is-ready'));

  // Nodes over the baked image: poster until the first WebGL frame, and the no-WebGL fallback.
  let enVivo = false;
  const ubicarEnImagen = () => {
    if (enVivo || destruido) return;
    const r = dom.poster.getBoundingClientRect(), s = dom.stage.getBoundingClientRect();
    colocarNodos(ANCLAS_IMG.map(([px, py]) => ({ x: r.left - s.left + (px / 100) * r.width, y: r.top - s.top + (py / 100) * r.height })));
  };
  const roImagen = new ResizeObserver(ubicarEnImagen); roImagen.observe(dom.stage);
  limpiezas.push(() => roImagen.disconnect());
  const respaldo = () => {
    if (destruido) return;
    enVivo = false;
    dom.poster.classList.remove('cx-intro__poster');
    ubicarEnImagen();
    pintarDom(progreso);
  };
  const sacarPoster = () => {
    const f = dom.poster; if (!f?.isConnected || !f.classList.contains('cx-intro__poster')) return;
    f.classList.add('is-out'); enVivo = true; roImagen.disconnect();
    setTimeout(() => f.remove(), reducido ? 0 : 700);
  };

  let escena = null, despertar = () => {};
  const soportaGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();

  if (!soportaGL || opciones.sinGL) respaldo();
  else Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js'), import('three/addons/lines/Line2.js'), import('three/addons/lines/LineMaterial.js'), import('three/addons/lines/LineGeometry.js')])
    .then(([THREE, { RoomEnvironment }, { Line2 }, { LineMaterial }, { LineGeometry }]) => geometria(THREE).then((geo) => { if (!destruido) escena = armarEscena(THREE, { RoomEnvironment, Line2, LineMaterial, LineGeometry }, geo); }))
    .catch((e) => { console.warn('Intro: no WebGL/three, using the fallback image', e); respaldo(); });

  function armarEscena(THREE, X, geo) {
    const canvas = document.createElement('canvas');
    canvas.className = 'cx-smx__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    dom.stage.insertBefore(canvas, dom.ui); dom.canvas = canvas;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: horneado }); }
    catch (e) { canvas.remove(); respaldo(); return null; }
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.85;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const entorno = pmrem.fromScene(new X.RoomEnvironment(), 0.03).texture;
    scene.environment = entorno; scene.environmentIntensity = 0.35;
    const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 60);

    // Soft studio light: big white key from top left, cool sky bounce from below, a rim from behind.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x7f97bb, 0.3));
    const clave = new THREE.DirectionalLight(0xffffff, 3.4); clave.position.set(-3.5, 3.5, 3); scene.add(clave);
    const relleno = new THREE.DirectionalLight(0xcfe3ff, 0.35); relleno.position.set(3, -1, 2.5); scene.add(relleno);
    const contra = new THREE.DirectionalLight(0xdff0ff, 0.9); contra.position.set(3, 1.5, -3); scene.add(contra);

    const grupo = new THREE.Group(), pivote = new THREE.Group();
    scene.add(grupo); grupo.add(pivote);
    // Glossy porcelain: clearcoat over a soft base, a faint sky sheen in the grazing angles.
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xeef1f5, roughness: 0.15, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
      sheen: 0.2, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xd6e9ff),
    });
    // Subsurface feel: light wraps past the terminator so the shadows stay luminous and slightly cool.
    mat.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        float wrapSSS = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.6);
        outgoingLight += vec3(0.80, 0.88, 1.0) * wrapSSS * 0.12;
        #include <opaque_fragment>`);
    };
    const diente = new THREE.Mesh(geo, mat);
    geo.computeBoundingBox(); const caja = geo.boundingBox;
    pivote.add(diente);

    // Thin orbit: a white hairline; where it passes behind the tooth the depth test hides it.
    const orbita = new THREE.Group(); orbita.position.y = ORBITA.y; orbita.rotation.set(ORBITA.rx, 0, ORBITA.rz); grupo.add(orbita);
    const pos = [];
    for (let i = 0; i <= 240; i++) { const a = (i / 240) * Math.PI * 2; pos.push(Math.cos(a) * ORBITA.r, 0, Math.sin(a) * ORBITA.r); }
    const lg = new X.LineGeometry(); lg.setPositions(pos);
    const lm = new X.LineMaterial({ color: 0xffffff, linewidth: 1.6, transparent: true, opacity: 1, worldUnits: false, depthWrite: false });
    const linea = new X.Line2(lg, lm); linea.computeLineDistances(); orbita.add(linea);
    const puntos = NODOS.map((n) => new THREE.Vector3(Math.cos(n.a) * ORBITA.r, 0, Math.sin(n.a) * ORBITA.r));
    const vP = new THREE.Vector3(), vO = new THREE.Vector3();

    let W = 1, H = 1, encuadre = { z: 6, mira: 0.6, orb: 1 };
    const redimensionar = () => {
      W = dom.stage.clientWidth; H = dom.stage.clientHeight;
      renderer.setPixelRatio(horneado ? 1 : Math.min(devicePixelRatio, 1.75));
      renderer.setSize(W, H, false);
      lm.resolution.set(W, H);
      camara.aspect = W / H; camara.updateProjectionMatrix();
      // Tooth ~54 % of the height, root tips at ~96 % of the viewport (breaking the edge); on phones the orbit fits the width, tips above the scroll pill.
      const movil = W < 768, t = Math.tan((15 * Math.PI) / 180), alto = caja.max.y - caja.min.y;
      const zAlto = alto / (2 * 0.54 * t), zAncho = (ORBITA.r * 2 + 0.6) / (2 * t * (W / H));
      const z = movil ? Math.max(zAlto, (caja.max.x - caja.min.x) / (0.46 * 2 * t * (W / H))) : Math.max(zAlto, zAncho), m = z * t;
      // Phones: orbit ~72 % of the width, tooth ~46 % so the node labels keep 16 px+ from the edges.
      const orb = movil ? Math.min(1, (0.72 * m * (W / H)) / ORBITA.r) : 1;
      encuadre = { z, orb, mira: caja.min.y + m * (movil ? 1 - 2 * (120 / H) : 0.92) };
      pintar(performance.now());
    };

    const raton = { x: 0, y: 0, tx: 0, ty: 0 };
    const alMover = (e) => { raton.tx = (e.clientX / innerWidth) * 2 - 1; raton.ty = (e.clientY / innerHeight) * 2 - 1; despertar(); };
    if (punteroFino && !reducido) { addEventListener('pointermove', alMover, { passive: true }); limpiezas.push(() => removeEventListener('pointermove', alMover)); }

    const t0 = performance.now();
    let dtCuadro = 16, primerCuadro = true;
    function pintar(ahora) {
      const t = reducido ? 0 : (ahora - t0) / 1000;
      const p = reducido ? 0 : progresoSuave;
      const kr = 1 - Math.exp(-dtCuadro / 400);
      raton.x += (raton.tx - raton.x) * kr; raton.y += (raton.ty - raton.y) * kr;

      // Scroll: the tooth rises to the centre, comes closer and turns; the orbit opens and fades.
      const entra = easeOut(tramo(0.04, 0.7, p));
      const flota = Math.sin(t * 0.8) * 0.035 * (1 - entra);
      const sale = tramo(0.62, 0.92, p);
      grupo.position.set(0, flota + entra * (encuadre.mira - 0.05) + sale * 0.25, 0);
      grupo.scale.setScalar(1 + sale * 0.15);
      grupo.rotation.set(0.05 + raton.y * 0.06, raton.x * 0.18, 0);
      pivote.rotation.set(0, -0.45 + Math.sin(t * 0.35) * 0.35 * (1 - entra) + entra * 0.9, 0);
      camara.position.set(0, encuadre.mira + 0.35, encuadre.z * (1 - entra * 0.3));
      camara.lookAt(0, encuadre.mira, 0);
      const orb = 1 - tramo(0.02, 0.3, p);
      orbita.scale.setScalar(encuadre.orb * (1 + (1 - orb) * 0.7));
      lm.opacity = orb; linea.visible = orb > 0.01;

      renderer.render(scene, camara);
      if (primerCuadro) { primerCuadro = false; sacarPoster(); }

      // White glow follows the tooth centre.
      vO.set(0, 0.1, 0).applyMatrix4(grupo.matrixWorld).project(camara);
      const gy = ((1 - vO.y) / 2) * H;
      dom.glow.style.transform = `translate3d(-50%,${(gy - H / 2).toFixed(1)}px,0) translateY(-50%)`;
      if (p < 0.14 || reducido) {
        camara.updateMatrixWorld(); orbita.updateMatrixWorld();
        colocarNodos(puntos.map((v) => { vP.copy(v).applyMatrix4(orbita.matrixWorld).project(camara); return { x: (vP.x + 1) / 2 * W, y: (1 - vP.y) / 2 * H }; }));
      }
    }

    // Loop only with the track on screen, the tab visible and the intro unfinished. Time-based easing (same at 60 or 120 Hz).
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
      // ?bake: crop the render to IMG around the tooth and leave it (plus the node anchors) on window.
      renderer.render(scene, camara);
      const x0 = (W - IMG.w) / 2, y0 = H - IMG.h, c2 = document.createElement('canvas');
      c2.width = IMG.w; c2.height = IMG.h; c2.getContext('2d').drawImage(canvas, x0, y0, IMG.w, IMG.h, 0, 0, IMG.w, IMG.h);
      window.__img = c2.toDataURL('image/webp', 0.9);
      window.__anclas = ultimos.map((a) => [((a.x - x0) / IMG.w) * 100, ((a.y - y0) / IMG.h) * 100]);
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
    rootEl.classList.remove('cx-intro', 'cx-smx', 'is-ready', 'is-paused', 'is-ui-off', 'is-static', 'is-bake');
    rootEl.innerHTML = '';
  };
}
