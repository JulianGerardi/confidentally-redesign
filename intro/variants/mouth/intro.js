// Variante "boca", hero principal: entrada de una sola vez (~7 s, con reloj, sin scroll). El 30 es 3D (three.js + molar.bin): sale del alvéolo
// girando, la boca se va y el diente vuela a opciones.heroSlot, arriba de "Included". Sólo clic/toque/Escape/Enter la adelantan (el scroll no). Ver README.md y DECISIONES.md.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const aqui = (f) => new URL(`./${f}`, import.meta.url).href;
const recurso = (f) => new URL(`../../${f}`, import.meta.url).href;
const GIRO = Math.PI * 2;

// Arcada en px CSS (archivos a 2×): 640×740 partida en 368. molar: cuello del 30 y ancho de su corona. MOLAR: alto de molar.bin.
const ARCO = { w: 640, h: 740, corte: 368, molar: { x: 182, y: 489, w: 108 } };
const MOLAR = { y0: -0.934, y1: 0.8, alto: 1.734, centro: -0.067, cuello: 0.08 };
// Tramos del progreso: sale del alvéolo → arriba (gira 360°) → la boca se va y vuela al hero → entrega el canvas al hueco.
// r29: reloj propio (como un video). Tramos: el diente sube y gira → la boca se va → el diente se vuelve la marca (marca) → se escribe el nombre (palabra) → el logo vuela a su lugar en el header mientras el fondo se levanta como un telón (iris → listo).
const P = { sale: 0.06, arriba: 0.42, va: 0.54, llega: 0.66, marca: 0.64, palabra: 0.7, iris: 0.84, listo: 0.97, entrega: 0.999 };
// Reloj → progreso [segundos, p] (r17: ×1,43, de 4,9 a 7 s); ADELANTO: lo que tarda en terminar desde un clic, toque, Escape o Enter.
const RELOJ = [[0, 0], [0.7, 0.02], [3.4, 0.42], [4.2, 0.54], [5.0, 0.66], [6.5, 0.84], [7.8, 1]], DURA = 7.8, ADELANTO = 0.8, PX = 360; // r19: el scroll maneja el reloj: PX px de rueda = 1 s de reloj (unos 2500 px la entrada completa)
const enReloj = (t) => { for (let i = 1; i < RELOJ.length; i++) { const [t1, p1] = RELOJ[i], [t0, p0] = RELOJ[i - 1]; if (t <= t1) return mix(p0, p1, clamp((t - t0) / (t1 - t0))); } return 1; };
// Borde de los dientes de arriba (arcada, px CSS): x → y más bajo. La corona nunca lo cruza.
const BORDE = [[120, 308], [160, 346], [200, 336], [240, 304], [280, 291], [400, 291], [440, 302], [480, 335], [520, 348], [560, 311]];
const borde = (x) => { const i = BORDE.findIndex(([bx]) => bx >= x); if (i <= 0) return BORDE[i < 0 ? BORDE.length - 1 : 0][1]; const [x0, y0] = BORDE[i - 1], [x1, y1] = BORDE[i]; return mix(y0, y1, (x - x0) / (x1 - x0)); };
const TITULO = 'Every surface, <span>on the record.</span>';
// Vidrio de la corona (ref-gen/novein-tooth.png): cobalto poco saturado, esmerilado, con borde pálido.
const CORONA = [12, 64, 158], VIDRIO = { rug: 0.4, trans: 0.55, borde: '0.5', brillo: '0.02' };

function armarDom(root, titulo) {
  root.classList.add('mx-intro');
  const inf = (f, c = '') => `<div class="mx-arco__inf"><img${c} src="${aqui(f)}" width="${ARCO.w}" height="${ARCO.h - ARCO.corte}" alt="" fetchpriority="high"></div>`;
  root.innerHTML = `
  <div class="mx-intro__stage">
    <div class="mx-intro__bg" aria-hidden="true"></div>
    <div class="mx-intro__ui">
      <img class="mx-intro__logo" src="${recurso('logo-full.png')}" width="632" height="119" alt="Confidentally">
      <h2 class="mx-intro__titulo">${titulo}</h2>
    </div>
    <div class="mx-arco" aria-hidden="true">
      <div class="mx-arco__sup"><img src="${aqui('arch-up.webp')}" width="${ARCO.w}" height="${ARCO.corte}" alt="" fetchpriority="high"></div>
      ${inf('arch-lo-azul.webp')}
    </div>
    <div class="mx-anillo" aria-hidden="true"></div>
    <div class="mx-logo" aria-hidden="true"><img class="mx-logo__marca" src="${recurso('logo-full.png')}" width="632" height="119" alt=""><img class="mx-logo__nombre" src="${recurso('logo-full.png')}" width="632" height="119" alt=""></div>
    <div class="mx-arco mx-frente" aria-hidden="true" hidden>${inf('arch-frente.webp')}</div>
    <div class="mx-intro__chip" aria-hidden="true"><span class="mx-intro__chip-txt"><i></i>Tooth 30</span><span class="mx-intro__chip-linea"></span></div>
    <button type="button" class="mx-intro__cue" tabindex="-1" aria-hidden="true">
      <span class="mx-intro__flecha" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg></span>
      <span>Scroll to explore</span>
    </button>
    <button type="button" class="mx-intro__skip" data-cx-skip>Skip intro</button>
  </div>`;
  const u = (s) => root.querySelector(s);
  return {
    stage: u('.mx-intro__stage'), bg: u('.mx-intro__bg'), ui: u('.mx-intro__ui'), titulo: u('.mx-intro__titulo'), cue: u('.mx-intro__skip'),
    logo: u('.mx-logo'), anillo: u('.mx-anillo'), marca: u('.mx-logo__marca'), nombre: u('.mx-logo__nombre'), arco: u('.mx-arco'), sup: u('.mx-arco__sup'), inf: u('.mx-arco__inf'), infImg: u('.mx-arco__inf img'),
    frente: u('.mx-frente'), frenteInf: u('.mx-frente .mx-arco__inf'), chip: u('.mx-intro__chip'), chipTxt: u('.mx-intro__chip-txt'),
  };
}

// Malla horneada (intro/molar.bin): cabecera [vértices, índices, bytes por índice], posiciones int16, normales int8, índices.
async function geometria(THREE) {
  const buf = await (await fetch(recurso('molar.bin'))).arrayBuffer();
  const [nv, ni, bi] = new Uint32Array(buf, 0, 3), al = (x) => x + ((4 - (x % 4)) % 4);
  let o = 12;
  const p16 = new Int16Array(buf, o, nv * 3); o = al(o + nv * 6);
  const n8 = new Int8Array(buf, o, nv * 3); o = al(o + nv * 3);
  const pos = Float32Array.from(p16, (v) => v / 32767), uv = new Float32Array(nv * 2);
  for (let i = 0; i < nv; i++) { // u = altura menos el festón del cuello (por vértice: sin costura donde el ángulo da la vuelta), v = ángulo
    const v = Math.atan2(pos[i * 3 + 2], pos[i * 3]) / (2 * Math.PI) + 0.5;
    uv[i * 2] = (pos[i * 3 + 1] - MOLAR.y0) / MOLAR.alto - 0.022 * Math.cos(4 * Math.PI * v) - 0.008 * Math.sin(10 * Math.PI * v + 1); uv[i * 2 + 1] = v;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(n8, (v) => v / 127), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(bi === 4 ? new Uint32Array(buf, o, ni) : new Uint16Array(buf, o, ni), 1));
  g.translate(0, -MOLAR.centro, 0);
  return g;
}

// Escena: cámara ortográfica en px CSS (y hacia abajo), corona de vidrio cobalto esmerilado (novein-tooth.png), raíces de yeso mate, sombra suave.
function escena3D(THREE, RoomEnvironment, geo) {
  const canvas = document.createElement('canvas');
  canvas.className = 'mx-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0xffffff, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; // conserva el tono del cobalto (ACES lo corre a violeta)
  renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const luz = new THREE.DirectionalLight(0xffffff, 2); luz.position.set(-0.5, 1, 0.8); scene.add(luz);
  const camara = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 6000); camara.position.z = 3000;

  // Texturas de 256×64 (altura × ángulo): color, y R = máscara de corona (transmisión/clearcoat/borde), G = rugosidad.
  const corona = (u) => tramo(0.568, 0.608, u); // el festón ya viene en la u de cada vértice
  const grano = (i, j) => ((Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1 + 1) % 1; // yeso con textura en las raíces
  const tira = (f, srgb) => { const d = new Uint8Array(256 * 64 * 4); for (let j = 0; j < 64; j++) for (let i = 0; i < 256; i++) d.set(f(corona(i / 255, j / 63), grano(i, j)), (j * 256 + i) * 4); const t = new THREE.DataTexture(d, 256, 64); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const color = tira((c, n) => { const y = (1 - c) * (n - 0.5) * 6; return [mix(236 + y, CORONA[0], c), mix(238 + y, CORONA[1], c), mix(242 + y, CORONA[2], c), 255]; }, true);
  const props = tira((c, n) => [c * 255, mix(0.9 + 0.08 * (n - 0.5), VIDRIO.rug, c) * 255, 0, 255]);
  const vidrio = new THREE.MeshPhysicalMaterial({
    map: color, transmission: VIDRIO.trans, transmissionMap: props, roughness: 1, roughnessMap: props, thickness: 0.8, ior: 1.4,
    clearcoat: 0.8, clearcoatMap: props, clearcoatRoughness: 0.24, envMapIntensity: 0.55,
  });
  // Borde fresnel pálido y brillo interior suave, sólo en la corona.
  vidrio.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{
    float m = texture2D(clearcoatMap, vClearcoatMapUv).r, fr = pow(1.0 - saturate(dot(normal, geometryViewDir)), 2.0);
    float cuello = 1.0 - smoothstep(.6, .9, vMapUv.x); // luz que atraviesa: más clara hacia el cuello, cúspides más hondas
    outgoingLight = outgoingLight * mix(1.0, .82 + .18 * cuello, m) + m * (vec3(.62, .8, 1.) * fr * ${VIDRIO.borde} + vec3(.18, .5, 1.) * (1.0 - fr) * (${VIDRIO.brillo} + .3 * cuello)); }
    #include <opaque_fragment>`); };
  const giro = new THREE.Group(), inclina = new THREE.Group();
  inclina.add(giro); scene.add(inclina);
  giro.add(new THREE.Mesh(geo, vidrio));
  // Núcleo celeste dentro de la corona: a través del vidrio esmerilado se ve como un brillo interior difuso.
  const nucleo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, toneMapped: false }));
  nucleo.scale.set(0.3, 0.2, 0.26); nucleo.position.y = 0.46 - MOLAR.centro; giro.add(nucleo);
  // Sombra: elipse radial que no gira con el diente.
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 64;
  const cx = lienzo.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(24,48,104,.34)'); gr.addColorStop(1, 'rgba(24,48,104,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzo), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
  sombra.renderOrder = -1; scene.add(sombra);

  let ancho = 0, alto = 0;
  return {
    canvas,
    tamano(w, h, dpr) {
      if (w === ancho && h === alto && renderer.getPixelRatio() === dpr) return;
      ancho = w; alto = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      camara.right = w; camara.bottom = -h; camara.updateProjectionMatrix();
    },
    // x, y: centro del diente en px; k: px por unidad del molar; rx/ry/rz en radianes; s: opacidad de la sombra.
    pintar({ x, y, k, rx, ry, rz, s }) {
      inclina.position.set(x, -y, 0); inclina.scale.setScalar(k);
      inclina.rotation.set(rx, 0, rz); giro.rotation.y = ry;
      sombra.visible = s > 0.01; sombra.material.opacity = s;
      sombra.position.set(x, -(y + k * 0.98), -k * 2); sombra.scale.set(k * 1.25, k * 0.3, 1);
      renderer.render(scene, camara);
    },
    destruir() { renderer.dispose(); pmrem.dispose(); canvas.remove(); },
  };
}

export function mountIntro(rootEl, opciones = {}) {
  if (!rootEl) throw new Error('mountIntro: falta el elemento');
  const dom = armarDom(rootEl, opciones.titulo || TITULO);
  const soportaGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  const reducido = !opciones.animar && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const quieto = reducido || !soportaGL; // sin entrada: estado final directo y el diente quieto en el hueco
  const punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const slot = opciones.heroSlot || null, logoDestino = opciones.logoDestino || null;
  const limpiezas = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); limpiezas.push(() => el.removeEventListener(ev, fn, o)); };
  const html = document.documentElement;
  html.dataset.intro = 'active';
  rootEl.style.height = '100svh'; // sin pista: la entrada tapa la primera pantalla y la página scrollea normal desde el hero

  // Hueco del hero: el módulo le da tamaño (mx-slot) y pone adentro el diente (canvas al final, o la imagen quieta).
  let hueco = null;
  const imagenQuieta = () => { if (hueco && !hueco.firstChild) hueco.innerHTML = `<img src="${aqui('tooth-still.webp')}" width="182" height="240" alt="" decoding="async">`; };
  if (slot) {
    slot.classList.add('mx-slot');
    hueco = document.createElement('div'); hueco.className = 'mx-hueco'; hueco.setAttribute('aria-hidden', 'true');
    slot.appendChild(hueco);
  }

  // Reloj: arranca cuando el diente 3D está listo; adelantar acelera lo que falta para que termine en ADELANTO s.
  let t = 0, ritmo = 1, corre = false, terminado = false, progreso = 0, destruido = false, revelado = false, salio = false;
  const adelantar = () => { if (terminado) return; if (!corre) return terminar(); ritmo = 4.5; despertar(); };
  const terminar = () => { t = DURA; progreso = 1; corre = false; if (!tres) imagenQuieta(); despertar(); pintar(performance.now()); };
  on(dom.cue, 'click', adelantar);
  // r19: la entrada la maneja el scroll (rueda, dedo o teclas) y se puede volver atrás hasta que sale; "Skip intro", Escape o Enter la saltean.
  let alvo = 0;
  const mueve = () => {}; // r28: el scroll no maneja la entrada; corre sola
  const frena = (e) => { if (!terminado && e.cancelable) e.preventDefault(); };
  const TECLAS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '];
  on(window, 'wheel', (e) => { frena(e); mueve(e.deltaY * (e.deltaMode === 1 ? 16 : 1) / PX); }, { passive: false });
  let dedoY = null;
  on(window, 'touchstart', (e) => { dedoY = e.touches[0]?.clientY ?? null; }, { passive: true });
  on(window, 'touchmove', (e) => { frena(e); const y = e.touches[0]?.clientY; if (y != null && dedoY != null) mueve((dedoY - y) * 1.5 / PX); dedoY = y ?? dedoY; }, { passive: false });
  on(window, 'keydown', (e) => {
    if (terminado) return;
    if (e.key === 'Escape' || e.key === 'Enter') return adelantar();
    if (!TECLAS.includes(e.key) || e.target !== document.body) return;
    e.preventDefault();
    const d = { ArrowDown: 0.5, ArrowUp: -0.5, PageDown: 1.6, ' ': 1.6, PageUp: -1.6, End: DURA, Home: -DURA }[e.key]; mueve(d);
  });

  // Encuadre: la arcada entre el título y "Scroll to website".
  let W = 1, H = 1, movil = false, z = 1, base = { x: 0, y: 0 }, anchoChip = 0;
  const medir = () => {
    W = dom.stage.clientWidth; H = dom.stage.clientHeight; movil = W < 768;
    const arriba = dom.titulo.offsetTop + dom.titulo.offsetHeight + (movil ? 16 : 24), abajo = H - (movil ? 88 : 92);
    z = Math.min((abajo - arriba) / ARCO.h, ((movil ? 0.96 : 0.58) * W) / ARCO.w);
    base = { x: W / 2, y: arriba + (abajo - arriba) / 2 };
    const lw = movil ? Math.min(W * 0.74, 320) : clamp(W * 0.34, 300, 500), lh = lw * 119 / 632, ly = H * (movil ? 0.44 : 0.46);
    logoPos = { lw, h: lh, y: ly, x0: W / 2 - lw / 2, y0: ly - lh / 2, mx: W / 2 - lw / 2 + lw * 51 / 632 };
    if (aterriza) medirDestino();
    dom.logo.style.cssText = `--lw:${lw.toFixed(1)}px;--lh:${lh.toFixed(1)}px;left:${(W / 2 - lw / 2).toFixed(1)}px;top:${(ly - lh / 2).toFixed(1)}px`;
  };
  let logoPos = { lw: 300, h: 56, y: 0, x0: 0, y0: 0, mx: 0 }, aterriza = false, dest = null;
  const medirDestino = () => { if (!logoDestino) return; const r = logoDestino.getBoundingClientRect(), s = dom.stage.getBoundingClientRect(); dest = r.width ? { x: r.left - s.left, y: r.top - s.top, w: r.width } : null; };
  // Marca (el diente se vuelve la C), nombre que se escribe; después el logo vuela al logo del header y el fondo se levanta de abajo hacia arriba.
  const pintarLogo = (p) => {
    const m = tramo(P.marca, P.marca + 0.05, p), n = tramo(P.palabra, P.palabra + 0.09, p);
    const f0 = clamp((p - P.iris) / (P.listo - P.iris)), f = f0 < 0.5 ? 4 * f0 * f0 * f0 : 1 - Math.pow(-2 * f0 + 2, 3) / 2;
    dom.marca.style.opacity = String(m);
    dom.marca.style.transform = `scale(${(0.82 + 0.18 * m).toFixed(3)})`;
    dom.nombre.style.clipPath = `inset(0 ${((1 - n) * 83.5).toFixed(2)}% 0 16.5%)`;
    dom.nombre.style.opacity = String(Math.min(1, n * 3));
    if (f0 > 0 && !aterriza) { aterriza = true; html.classList.add('intro-land'); medirDestino(); }
    if (dest) {
      const k = mix(1, dest.w / logoPos.lw, f), x = mix(0, dest.x - logoPos.x0, f), y = mix(0, dest.y - logoPos.y0, f);
      dom.logo.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${k.toFixed(4)})`;
      dom.logo.style.opacity = p > P.listo ? '0' : '1';
    } else { // sin logo de destino: el logo sube un poco y se apaga
      dom.logo.style.transform = `translate3d(0,${(-f * 40).toFixed(1)}px,0)`;
      dom.logo.style.opacity = String(1 - tramo(P.iris, P.listo - 0.03, p));
    }
    // telón: sube detrás del logo (el logo viaja siempre sobre blanco) y despeja la franja del header justo cuando aterriza
    const w = clamp((p - P.iris - 0.012) / (P.listo - P.iris - 0.012)), e = w < 0.5 ? 4 * w * w * w : 1 - Math.pow(-2 * w + 2, 3) / 2;
    const mk = f0 > 0 ? `linear-gradient(to top, transparent ${(e * 124 - 24).toFixed(1)}%, #000 ${(e * 124).toFixed(1)}%)` : 'none';
    dom.bg.style.webkitMaskImage = dom.bg.style.maskImage = mk;
  };

  const raton = { x: 0, y: 0, tx: 0, ty: 0 };
  if (punteroFino && !quieto) on(window, 'pointermove', (e) => { raton.tx = (e.clientX / innerWidth) * 2 - 1; raton.ty = (e.clientY / innerHeight) * 2 - 1; despertar(); }, { passive: true });

  // Arcada y header: la boca se abre, y al final baja, se achica y se va (sin velo); el header sube y se apaga.
  let alveolo = { x: 0, y: 0, k: 1 }, arco = { x: 0, y: 0, z: 1, sup: 0 };
  const pintarArco = (p) => {
    const abre = tramo(0.02, 0.3, p), va = tramo(P.va, P.va + 0.2, p);
    const zz = z * (1 - 0.14 * va);
    const ax = base.x - (ARCO.w / 2) * zz + raton.x * 6, ay = base.y - (ARCO.h / 2) * zz + va * H * 0.42 + raton.y * 4;
    const supY = -abre * 60, infY = abre * 10;
    const caja = `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0) scale(${zz.toFixed(4)})`;
    dom.arco.style.transform = dom.frente.style.transform = caja;
    dom.sup.style.transform = `translate3d(0,${supY.toFixed(1)}px,0)`;
    dom.inf.style.transform = dom.frenteInf.style.transform = `translate3d(0,${infY.toFixed(1)}px,0)`;
    const op = String(1 - tramo(P.va + 0.01, P.va + 0.14, p)); // la arcada (fondo blanco) se va antes que el fondo
    dom.arco.style.opacity = dom.frente.style.opacity = op;
    dom.arco.style.visibility = op === '0' ? 'hidden' : '';
    arco = { x: ax, y: ay, z: zz, sup: supY };
    alveolo = { x: ax + ARCO.molar.x * zz, y: ay + (ARCO.molar.y + infY) * zz, k: (ARCO.molar.w * zz) / 0.98, boca: ay + (ARCO.corte - 6 + supY / 2) * zz };
    const ui = tramo(P.va, P.va + 0.12, p);
    dom.ui.style.opacity = String(1 - ui);
    dom.ui.style.transform = `translate3d(0,${(-ui * 28).toFixed(1)}px,0)`;
    const cue = tramo(P.va - 0.1, P.va, p);
    dom.cue.style.opacity = String(1 - cue);
    dom.cue.style.visibility = cue >= 1 ? 'hidden' : '';
    dom.bg.style.opacity = '1';
    dom.stage.classList.toggle('is-clear', p > P.va + 0.16);
    // Chip "Tooth 30" sobre el molar, sólo al principio.
    const chip = 0; // sin globo "Tooth 30"
    dom.chip.style.opacity = String(chip);
    if (chip > 0) {
      const mw = (anchoChip ||= dom.chipTxt.offsetWidth) / 2, cy = alveolo.y - alveolo.k * 0.8;
      dom.chip.style.transform = `translate3d(${alveolo.x.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      dom.chipTxt.style.translate = `${(clamp(alveolo.x, 16 + mw, W - 16 - mw) - alveolo.x).toFixed(1)}px 0`;
    }
  };
  // Techo de la corona en px del escenario: el borde de los dientes de arriba bajo todo el ancho de la corona, con margen.
  const techo = (x, k) => {
    const ax = (x - arco.x) / arco.z, m = (0.6 * k) / arco.z;
    return arco.y + (Math.max(borde(ax - m), borde(ax), borde(ax + m)) + arco.sup) * arco.z + 0.95 * k + 8;
  };

  // Destino del vuelo: el hueco del hero (en px del escenario). Sin hueco, sale por arriba.
  const destino = () => {
    if (!slot) return { x: logoPos.mx, y: logoPos.y, k: (logoPos.h * 1.04) / MOLAR.alto };
    const r = slot.getBoundingClientRect(), s = dom.stage.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height * 0.44, k: (r.height * 0.78) / MOLAR.alto };
  };
  // Pose del diente según el progreso (en px del escenario): sube hacia adelante (crece) sin cruzar la arcada de arriba. giroLibre y flota vienen del reloj.
  let giroLibre = 0, flota = 0;
  const RX0 = 0.62, RY0 = 0.55;
  const pose = (p) => {
    const A = alveolo, u = clamp((p - P.sale) / (P.arriba - P.sale));
    const sube = tramo(0, 0.3, u), viaje = tramo(0.16, 1, u);
    const kA = Math.min(H * (movil ? 0.24 : 0.3), movil ? W * 0.62 : 300) / MOLAR.alto;
    let x = mix(A.x, W / 2, viaje), k = mix(A.k, kA, viaje);
    let y = mix(A.y + 0.147 * A.k - 1.25 * A.k * sube, A.boca, viaje);
    y = Math.max(y, techo(x, k)); // en el alvéolo la corona ya queda debajo del borde
    let ry = RY0 + GIRO * tramo(0.06, 1, u) + giroLibre, rx = mix(RX0, 0.22, tramo(0, 0.45, u)), rz = Math.sin(Math.PI * viaje) * -0.16;
    const f = tramo(P.va + 0.04, P.llega, p), T = destino();
    x = mix(x, T.x, f); y = mix(y, T.y, f) - Math.sin(Math.PI * f) * H * 0.06; k = mix(k, T.k, tramo(P.va, P.llega - 0.1, p)); // se achica antes de llegar al texto
    ry += GIRO * 0.5 * f; rx = mix(rx, 0.12, f);
    y += flota * (3 + k * 0.03);
    return { x, y, k, rx, ry, rz, s: 0, frente: u < 0.34 };
  };

  // three.js: se carga aparte; mientras tanto queda la arcada con el 30 de vidrio de la imagen. Si tarda o falla, estado final.
  let tres = null, enHueco = false;
  if (!quieto) {
    const espera = setTimeout(() => { if (!tres) terminar(); }, 8000);
    limpiezas.push(() => clearTimeout(espera));
    Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js')])
      .then(([THREE, { RoomEnvironment }]) => geometria(THREE).then((geo) => {
        if (destruido) return;
        const listo = new Image(); listo.src = aqui('arch-lo.webp');
        return listo.decode().then(() => {
          if (destruido) return;
          tres = escena3D(THREE, RoomEnvironment, geo);
          if (terminado || progreso > 0) hueco?.replaceChildren(); // llegó tarde: el 3D reemplaza a la imagen quieta
          else { corre = true; previo = performance.now(); dom.infImg.src = listo.src; } // el alvéolo vacío aparece en el mismo cuadro que el diente 3D
          dom.stage.insertBefore(tres.canvas, dom.frente);
          ubicarCanvas(true);
          rootEl.classList.add('is-3d');
          pintar(performance.now());
          despertar();
        });
      }))
      .catch((e) => { console.warn('Intro mouth: sin three.js, queda la imagen', e); terminar(); });
  }
  // El canvas vive en el escenario y, al llegar, pasa al hueco del hero (mismo contexto WebGL, otro tamaño).
  const ubicarCanvas = (forzar) => {
    const quiere = !!hueco && progreso >= P.entrega;
    if (quiere === enHueco && !forzar) return;
    enHueco = quiere;
    (enHueco ? hueco : dom.stage).insertBefore(tres.canvas, enHueco ? null : dom.frente);
    tamanoCanvas();
  };
  const tamanoCanvas = () => {
    if (!tres) return;
    if (enHueco) tres.tamano(hueco.clientWidth || 1, hueco.clientHeight || 1, Math.min(devicePixelRatio, 2));
    else tres.tamano(W, H, Math.min(devicePixelRatio, 1.5));
  };

  // Eventos del contrato: intro:reveal cuando la boca empieza a irse; data-intro done / intro:exit al terminar (una sola vez).
  const pintarDom = (p) => {
    dom.stage.classList.toggle('is-gone', p >= 0.995);
    pintarLogo(p);
    if (p >= P.iris && !revelado) { revelado = true; rootEl.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true })); }
    if (p > P.listo && !salio) { salio = true; html.dataset.intro = 'done'; html.classList.remove('intro-land'); rootEl.dispatchEvent(new CustomEvent('intro:exit', { bubbles: true })); }
    if (p >= 1) terminado = true;
  };

  // reloj de la entrada en tiempo real (tope 200 ms por cuadro); vista: segundos visibles desde el primer cuadro, pasados DURA + 1 s cierra en ADELANTO
  let previo = performance.now(), reloj = 0, vista = 0;
  function pintar(ahora) {
    const real = Math.max(0, ahora - previo) / 1000, dt = Math.min(0.1, real); previo = ahora;
    if (corre) { t += dt * ritmo; progreso = enReloj(t); if (t >= DURA) { t = DURA; corre = false; } }
    const kr = 1 - Math.exp(-dt / 0.3);
    raton.x += (raton.tx - raton.x) * kr; raton.y += (raton.ty - raton.y) * kr;
    const p = progreso;
    // Reposo: desde arriba del todo el diente flota y gira lento con el reloj.
    const libre = tramo(P.arriba - 0.04, P.arriba, p);
    reloj += dt * libre; giroLibre += dt * 0.45 * libre; flota = Math.sin(reloj * 1.3) * libre;
    pintarArco(p);
    pintarDom(p);
    if (tres) {
      ubicarCanvas();
      const q = pose(p);
      dom.frente.hidden = !q.frente || enHueco;
      if (enHueco) { const r = hueco.getBoundingClientRect(), s = dom.stage.getBoundingClientRect(); q.x -= r.left - s.left; q.y -= r.top - s.top; }
      tres.pintar(q);
      tres.canvas.style.opacity = String(1 - tramo(P.marca, P.marca + 0.05, p));
    }
  }

  // Bucle sólo cuando hace falta: entrada en curso, mouse, o el diente flotando en el hueco visible.
  // En el hero el diente flota a ~30 fps y se queda quieto a los 10 s; vuelve a flotar si el hueco sale y entra de la pantalla.
  let raf = 0, huecoVisible = false, ultimo = 0, flotaDesde = 0;
  const reposo = () => terminado && enHueco;
  const vivo = () => {
    if (destruido || document.hidden || quieto) return false;
    if (corre || Math.abs(raton.tx - raton.x) + Math.abs(raton.ty - raton.y) > 0.002 && !terminado) return true;
    if (reposo()) return huecoVisible && performance.now() - flotaDesde < 10000;
    return !!tres && (enHueco ? huecoVisible : !terminado && progreso >= P.arriba - 0.04);
  };
  const cuadro = (ahora) => {
    raf = 0;
    if (!reposo() || ahora - ultimo > 31) { ultimo = ahora; pintar(ahora); }
    if (reposo() && !flotaDesde) flotaDesde = ahora;
    if (vivo()) raf = requestAnimationFrame(cuadro);
  };
  const despertar = () => { if (!raf && !destruido) { previo = performance.now(); raf = requestAnimationFrame(cuadro); } };

  on(document, 'visibilitychange', () => despertar());
  const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting && !huecoVisible) flotaDesde = 0; huecoVisible = e.isIntersecting; }); despertar(); });
  if (slot) io.observe(slot);
  const ro = new ResizeObserver(() => { medir(); tamanoCanvas(); despertar(); });
  ro.observe(dom.stage); if (hueco) ro.observe(hueco);
  document.fonts?.ready.then(() => { if (!destruido) { anchoChip = 0; medir(); despertar(); } });
  limpiezas.push(() => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); });

  medir();
  const vuelve = scrollY > innerHeight * 0.5 && performance.getEntriesByType('navigation')[0]?.type !== 'navigate';
  if (quieto || vuelve) terminar(); // movimiento reducido, sin WebGL o la página vuelve a mitad de camino (recarga / atrás)
  else { if (scrollY) scrollTo(0, 0); pintar(performance.now()); } // una rueda antes de montar no deja la página corrida bajo la entrada
  requestAnimationFrame(() => rootEl.classList.add('is-ready'));

  return function cleanup() {
    destruido = true;
    limpiezas.forEach((f) => f());
    tres?.destruir();
    hueco?.remove(); slot?.classList.remove('mx-slot');
    delete html.dataset.intro; html.classList.remove('intro-land');
    rootEl.style.height = '';
    rootEl.classList.remove('mx-intro', 'is-ready', 'is-3d');
    rootEl.innerHTML = '';
  };
}
