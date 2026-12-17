// Intro "medilens" (ronda 10): el render de yeso y vidrio azul (img/, horneado con bake.py) en 2.5D; cada parte se marca en vidrio (mouse, toque o scroll). Mismo contrato que intro/intro.js.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// Partes del diente 30 (Universal). lado/fila: dónde va el nodo en escritorio. ax/ay: ancla en la imagen (0–1).
const PARTES = [
  { id: 'O', nombre: 'Occlusal', lado: 'izq', fila: 0, ax: 0.49, ay: 0.315 },
  { id: 'M', nombre: 'Mesial', lado: 'izq', fila: 1, ax: 0.305, ay: 0.47 },
  { id: 'B', nombre: 'Buccal', lado: 'izq', fila: 2, ax: 0.5, ay: 0.505 },
  { id: 'D', nombre: 'Distal', lado: 'der', fila: 0, ax: 0.715, ay: 0.46 },
  { id: 'L', nombre: 'Lingual', lado: 'der', fila: 1, ax: 0.55, ay: 0.17 },
  { id: 'R', nombre: 'Roots', lado: 'der', fila: 2, ax: 0.62, ay: 0.74 },
];
const marcaEn = (k) => 0.075 + k * 0.08;
// La imagen: el diente ocupa del 12.7 % al 92 % del alto y medio 49 % del ancho; su centro está en (0.508, 0.52).
const IMG = { alto: 0.79, ancho: 0.49, cx: 0.508, cy: 0.52 };

function armarDom(root) {
  root.classList.add('mx-intro');
  const url = (f) => new URL(f, import.meta.url).href;
  const partes = PARTES.map((pt, i) => `
      <span class="mx-regla" data-i="${i}" data-lado="${pt.lado}" aria-hidden="true"></span>
      <button type="button" class="mx-nodo" data-i="${i}" style="--i:${i}" aria-pressed="false" aria-label="${pt.nombre}, tooth 30">${pt.id}</button>
      <span class="mx-etiqueta" data-i="${i}" data-lado="${pt.lado}" aria-hidden="true"><b>${pt.nombre}</b><span>· Tooth 30</span></span>`).join('');
  const capas = [...PARTES.map((pt) => pt.id), 'F'].map((id) => `<span class="mx-capa" style="--m:url('${url(`img/parte-${id}.png`)}')"></span>`).join('');
  root.innerHTML = `
  <div class="mx-intro__stage" style="--vidrio:url('${url('img/vidrio.webp')}');--silueta:url('${url('img/silueta.png')}')">
    <div class="mx-intro__escena" aria-hidden="true">
      <div class="mx-intro__diente">
        <img class="mx-intro__base" src="${url('img/base.webp')}" width="1024" height="1024" alt="" decoding="async" fetchpriority="high">
        ${capas}
        <span class="mx-intro__brillo"><i></i></span>
      </div>
    </div>
    <div class="mx-intro__ui">
      <img class="mx-intro__logo" src="${url('../../logo-full.png')}" width="632" height="119" alt="Confidentally">
      <h2 class="mx-intro__titulo">Every surface, <span>on the record.</span></h2>
      <div class="mx-intro__partes">
        <svg class="mx-intro__guias" aria-hidden="true"><path pathLength="1"/><circle r="5"/></svg>
        ${partes}
      </div>
      <div class="mx-intro__pie mx-intro__pie--izq"><span class="mx-chip">Tooth 30</span><span>Lower right first molar<br>Universal numbering</span></div>
      <div class="mx-intro__pie mx-intro__pie--der"><span class="mx-intro__cuenta">00</span><span class="mx-intro__de">/ 06</span><span class="mx-intro__parte">Hover a surface</span></div>
      <button type="button" class="mx-intro__cue" data-cx-skip>
        <span class="mx-intro__flecha" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg></span>
        <span>Scroll to website</span>
      </button>
    </div>
  </div>`;
  const q = (s) => [...root.querySelectorAll(s)];
  return {
    stage: root.querySelector('.mx-intro__stage'), ui: root.querySelector('.mx-intro__ui'), escena: root.querySelector('.mx-intro__escena'),
    diente: root.querySelector('.mx-intro__diente'), base: root.querySelector('.mx-intro__base'), capas: q('.mx-capa'),
    reglas: q('.mx-regla'), nodos: q('.mx-nodo'), etiquetas: q('.mx-etiqueta'),
    guia: root.querySelector('.mx-intro__guias path'), punto: root.querySelector('.mx-intro__guias circle'),
    cuenta: root.querySelector('.mx-intro__cuenta'), parte: root.querySelector('.mx-intro__parte'),
  };
}

// Mapa de toque 64×64 (img/toque.png): rojo = (índice de la parte + 1) × 40.
async function mapaDeToque() {
  const im = new Image(); im.src = new URL('img/toque.png', import.meta.url).href;
  await im.decode();
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 64, 64);
  const d = x.getImageData(0, 0, 64, 64).data;
  return (u, v) => (u < 0 || v < 0 || u >= 1 || v >= 1 ? -1 : Math.round(d[(Math.floor(v * 64) * 64 + Math.floor(u * 64)) * 4] / 40) - 1);
}

export function mountIntro(rootEl) {
  if (!rootEl) throw new Error('mountIntro: falta el elemento');
  const dom = armarDom(rootEl);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const punteroFino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const limpiezas = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); limpiezas.push(() => el.removeEventListener(ev, fn, o)); };
  let destruido = false, progreso = 0, progresoSuave = 0, salio = false;
  const html = document.documentElement;
  html.dataset.intro = 'active';
  if (reducido) rootEl.classList.add('is-static');

  const finDePista = () => rootEl.offsetTop + rootEl.offsetHeight - innerHeight;
  const leerProgreso = () => clamp((scrollY - rootEl.offsetTop) / Math.max(1, rootEl.offsetHeight - innerHeight));
  const entrar = () => scrollTo({ top: finDePista(), behavior: reducido ? 'auto' : 'smooth' });
  rootEl.querySelectorAll('[data-cx-skip]').forEach((b) => on(b, 'click', entrar));

  // Qué parte se marca: la del mouse sobre el diente, la del nodo, la tocada o, si no hay ninguna, la del scroll.
  const est = { diente: -1, nodo: -1, fija: -1, fijaEn: 0 };
  const delScroll = (p) => { let a = -1; PARTES.forEach((_, k) => { if (p >= marcaEn(k) - 0.035) a = k; }); return a; };
  const litScroll = (i, p) => tramo(marcaEn(i) - 0.05, marcaEn(i) - 0.015, p);
  // Lo ya recorrido queda en vidrio tenue; la parte en foco, en vidrio pleno.
  const nivel = (i, f, p) => (i === f ? 1 : 0.45 * litScroll(i, p));
  // Arriba de todo y sin tocar nada, las partes se marcan solas cada 2.6 s (no con movimiento reducido).
  const MUESTRA = [0, 2, 3, 5, 1, 4];
  let tocado = performance.now();
  const muestra = (p) => { const t = performance.now() - tocado - 1400; return reducido || p > 0.03 || t < 0 ? -1 : MUESTRA[Math.floor(t / 2600) % MUESTRA.length]; };
  const foco = (p) => (est.diente >= 0 ? est.diente : est.nodo >= 0 ? est.nodo : est.fija >= 0 ? est.fija : p > 0.03 ? delScroll(p) : muestra(p));

  // Caja del diente en px (la imagen es cuadrada): lado, origen y medio ancho del diente.
  let W = 1, H = 1, caja = { x: 0, y: 0, lado: 1, cy: 0, mitad: 0 };
  const medir = () => {
    W = dom.stage.clientWidth; H = dom.stage.clientHeight;
    const chico = W < 768, cy = H * (chico ? 0.5 : 0.575);
    const lado = Math.min((H * (chico ? 0.46 : 0.64)) / IMG.alto, (W * (chico ? 0.78 : 0.5)) / IMG.ancho);
    caja = { lado, x: W / 2 - IMG.cx * lado, y: cy - IMG.cy * lado, cy, mitad: (IMG.ancho * lado) / 2 };
    dom.escena.style.cssText = `width:${lado.toFixed(1)}px;height:${lado.toFixed(1)}px;transform:translate3d(${caja.x.toFixed(1)}px,${caja.y.toFixed(1)}px,0)`;
    medidas[0] = 0;
  };

  let mapa = null;
  mapaDeToque().then((m) => { mapa = m; }).catch(() => {});
  const parteEn = (x, y) => (mapa ? mapa((x - caja.x - flot.x) / caja.lado, (y - caja.y - flot.y) / caja.lado) : -1);

  let despertar = () => {};
  // Nodos: mouse y foco de teclado marcan; clic o toque la deja fija.
  {
    const nodoDe = (e) => e.target.closest?.('.mx-nodo');
    on(dom.stage, 'pointerover', (e) => { const b = nodoDe(e); if (b && e.pointerType === 'mouse') { tocado = performance.now(); est.nodo = +b.dataset.i; despertar(); } });
    on(dom.stage, 'pointerout', (e) => { const b = nodoDe(e); if (b && e.pointerType === 'mouse' && !b.contains(e.relatedTarget)) { est.nodo = -1; despertar(); } });
    on(dom.stage, 'click', (e) => {
      const b = nodoDe(e); if (!b) return;
      const i = +b.dataset.i; tocado = performance.now();
      if (est.fija === i) est.fija = -1; else { est.fija = i; est.fijaEn = progreso; }
      despertar();
    });
    on(dom.stage, 'focusin', (e) => { const b = nodoDe(e); if (b && b.matches(':focus-visible')) { est.nodo = +b.dataset.i; despertar(); } });
    on(dom.stage, 'focusout', (e) => { if (nodoDe(e)) { est.nodo = -1; despertar(); } });
    on(document, 'keydown', (e) => { if (e.key === 'Escape' && (est.fija >= 0 || est.nodo >= 0)) { est.fija = est.nodo = -1; despertar(); } });
  }
  // Mouse / toque sobre el diente: la parte del mapa en ese punto.
  const fuera = (e) => e.target.closest('.mx-nodo,.mx-intro__cue');
  if (punteroFino) {
    on(dom.stage, 'pointermove', (e) => {
      const r = dom.stage.getBoundingClientRect(), i = e.pointerType !== 'mouse' || fuera(e) ? -1 : parteEn(e.clientX - r.left, e.clientY - r.top);
      if (i >= 0) tocado = performance.now();
      if (i !== est.diente) { est.diente = i; dom.stage.style.cursor = i >= 0 ? 'pointer' : ''; despertar(); }
    }, { passive: true });
    on(dom.stage, 'pointerleave', () => { if (est.diente >= 0) { est.diente = -1; dom.stage.style.cursor = ''; despertar(); } });
  }
  on(dom.stage, 'pointerup', (e) => {
    if (e.pointerType === 'mouse' || fuera(e)) return;
    const r = dom.stage.getBoundingClientRect(), i = parteEn(e.clientX - r.left, e.clientY - r.top);
    if (i < 0 && !e.target.closest('.mx-intro__escena')) return;
    tocado = performance.now();
    if (i < 0 || est.fija === i) est.fija = -1; else { est.fija = i; est.fijaEn = progreso; }
    despertar();
  });

  // Estado visible de capas, nodos, reglas, etiqueta y contador (las clases sólo cambian con el foco).
  let focoPrevio = null;
  const marcar = (f, lit) => {
    lit.forEach((v, i) => { const s = v.toFixed(3); dom.capas[i].style.opacity = s; if (i < PARTES.length) { dom.reglas[i].style.setProperty('--lit', s); dom.nodos[i].style.setProperty('--lit', s); } });
    if (f === focoPrevio) return;
    focoPrevio = f;
    dom.nodos.forEach((b, i) => { b.classList.toggle('is-on', i === f); b.setAttribute('aria-pressed', String(i === est.fija)); });
    dom.etiquetas.forEach((e, i) => e.classList.toggle('is-on', i === f));
    dom.guia.parentNode.classList.toggle('is-on', f >= 0);
    dom.guia.parentNode.classList.remove('is-draw'); void dom.guia.getBoundingClientRect(); if (f >= 0) dom.guia.parentNode.classList.add('is-draw');
    dom.cuenta.textContent = f >= 0 ? String(f + 1).padStart(2, '0') : '00';
    dom.parte.textContent = f < 0 ? (punteroFino ? 'Hover a surface' : 'Tap a surface') : PARTES[f].id === 'R' ? 'Roots' : `${PARTES[f].nombre} surface`;
  };

  // Nodos en las orillas, reglas hasta el diente y la guía desde la etiqueta hasta el ancla.
  const medidas = PARTES.map(() => 0);
  const colocar = (f) => {
    const cx = W / 2, chico = W < 768, { cy, mitad } = caja;
    const ancla = (i) => ({ x: caja.x + flot.x + PARTES[i].ax * caja.lado, y: caja.y + flot.y + PARTES[i].ay * caja.lado });
    rootEl.classList.toggle('is-movil', chico);
    if (!medidas[0]) dom.etiquetas.forEach((e, i) => { medidas[i] = e.offsetWidth; });
    if (chico) {
      const paso = 48, x0 = cx - (paso * (PARTES.length - 1)) / 2, fy = H - 132;
      dom.nodos.forEach((b, i) => { b.style.transform = `translate3d(${(x0 + i * paso).toFixed(1)}px,${fy}px,0) translate(-50%,-50%)`; });
      dom.etiquetas.forEach((e, i) => { e.style.transform = `translate3d(${(cx - medidas[i] / 2).toFixed(1)}px,${fy - 70}px,0)`; });
      if (f >= 0) { const a = ancla(f); dom.guia.setAttribute('d', `M${cx},${fy - 70} L${a.x.toFixed(1)},${a.y.toFixed(1)}`); }
    } else {
      const lado = Math.min(W / 2 - 76, 560), paso = clamp(H * 0.14, 84, 140);
      PARTES.forEach((pt, i) => {
        const s = pt.lado === 'izq' ? -1 : 1, nx = cx + s * lado, ny = cy + (pt.fila - 1) * paso;
        const ini = nx - s * 30, codo = cx + s * (mitad + 28);
        dom.nodos[i].style.transform = `translate3d(${nx.toFixed(1)}px,${ny.toFixed(1)}px,0) translate(-50%,-50%)`;
        const r = dom.reglas[i], a0 = Math.min(ini, codo), largo = Math.max(0, Math.abs(codo - ini));
        r.style.transform = `translate3d(${a0.toFixed(1)}px,${(ny - 1).toFixed(1)}px,0) scaleX(${(largo / 100).toFixed(4)})`;
        dom.etiquetas[i].style.transform = `translate3d(${(s < 0 ? ini + 12 : ini - 12 - medidas[i]).toFixed(1)}px,${(ny - 16).toFixed(1)}px,0)`;
        if (i === f) {
          const a = ancla(i), x1 = s < 0 ? ini + 12 + medidas[i] : ini - 12 - medidas[i];
          dom.guia.setAttribute('d', `M${x1.toFixed(1)},${ny.toFixed(1)} H${codo.toFixed(1)} L${a.x.toFixed(1)},${a.y.toFixed(1)}`);
        }
      });
    }
    if (f >= 0) { const a = ancla(f); dom.punto.setAttribute('cx', a.x.toFixed(1)); dom.punto.setAttribute('cy', a.y.toFixed(1)); }
    if (!rootEl.classList.contains('is-anclado')) { rootEl.classList.add('is-anclado'); document.fonts?.ready.then(() => { medidas[0] = 0; despertar(); }); }
  };

  // Salida y eventos del contrato (igual que intro/intro.js): velo a los 66 %, intro:reveal, data-intro done a los 70 %.
  let revelado = false, saliendo = false, visible = true;
  const pintarDom = (p) => {
    let salida;
    // Con movimiento reducido no hay fundido largo sobre el hero: corte (150 ms) al 60 %.
    const [va, vuelve] = reducido ? [0.6, 0.56] : [0.66, 0.6];
    if (!saliendo && p >= va) saliendo = true;
    else if (saliendo && p < vuelve) saliendo = false;
    dom.stage.classList.toggle('is-leaving', saliendo);
    salida = saliendo ? 1 : 0;
    dom.stage.classList.toggle('is-gone', p >= 0.995);
    if (salida > 0 && !revelado) { revelado = true; rootEl.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true })); }
    dom.ui.style.setProperty('--fin', tramo(0.56, 0.64, p).toFixed(3));
    rootEl.classList.toggle('is-paused', !visible || document.hidden || p >= 0.995);
    const ahora = p > 0.7;
    if (ahora !== salio) {
      salio = ahora;
      html.dataset.intro = ahora ? 'done' : 'active';
      rootEl.dispatchEvent(new CustomEvent(ahora ? 'intro:exit' : 'intro:enter', { bubbles: true }));
    }
  };

  // Cuadro: se inclina con el mouse y las capas de vidrio siguen al foco (lit[6] = capa final).
  const flot = { x: 0, y: 0 }, raton = { x: 0, y: 0, tx: 0, ty: 0 }, lit = [...PARTES, 0].map(() => 0);
  if (punteroFino && !reducido) on(window, 'pointermove', (e) => { raton.tx = (e.clientX / innerWidth) * 2 - 1; raton.ty = (e.clientY / innerHeight) * 2 - 1; despertar(); }, { passive: true });
  const t0 = performance.now();
  let raf = 0, previo = t0, animando = true;
  const pintar = (ahora) => {
    const dt = Math.min(64, ahora - previo); previo = ahora;
    progresoSuave += (progreso - progresoSuave) * (reducido ? 1 : 1 - Math.exp(-dt / 110));
    if (Math.abs(progreso - progresoSuave) < 0.0005) progresoSuave = progreso;
    const p = progresoSuave, f = foco(p), kl = reducido ? 1 : 1 - Math.exp(-dt / 160);
    // Al terminar el recorrido por scroll la última parte se apaga: todo el diente queda en vidrio tenue.
    // Final: el cuerpo pasa a vidrio de abajo hacia arriba (capa F) y las partes se apagan.
    const fin = f >= 0 && est.diente < 0 && est.nodo < 0 && est.fija < 0 && p > marcaEn(PARTES.length - 1) + 0.05;
    animando = false;
    lit.forEach((_, i) => {
      const o = i === PARTES.length ? (fin ? 1 : 0) : fin ? 0 : i === f ? 1 : reducido ? (p >= marcaEn(i) - 0.035 ? 0.45 : 0) : nivel(i, f, p);
      lit[i] += (o - lit[i]) * kl; if (Math.abs(o - lit[i]) > 0.003) animando = true; else lit[i] = o;
    });
    if (!reducido) {
      // Sin flotar en loop: sólo se inclina con el mouse (puntero fino) y se acerca apenas al salir.
      const kr = 1 - Math.exp(-dt / 500);
      raton.x += (raton.tx - raton.x) * kr; raton.y += (raton.ty - raton.y) * kr;
      if (Math.abs(raton.tx - raton.x) + Math.abs(raton.ty - raton.y) > 0.002) animando = true;
      const esc = 1 + tramo(0.56, 0.66, p) * 0.05;
      dom.diente.style.transform = `rotateX(${(-raton.y * 3).toFixed(2)}deg) rotateY(${(raton.x * 4).toFixed(2)}deg) scale(${esc.toFixed(4)})`;
    }
    marcar(f, lit);
    colocar(f);
    pintarDom(p);
  };
  const debeCorrer = () => !destruido && visible && !document.hidden && (progresoSuave !== progreso || animando);
  const cuadro = (ahora) => { raf = 0; pintar(ahora); if (debeCorrer()) raf = requestAnimationFrame(cuadro); };
  despertar = () => { if (!raf && !destruido && !document.hidden) { previo = performance.now(); raf = requestAnimationFrame(cuadro); } };

  on(window, 'scroll', () => {
    progreso = leerProgreso();
    if (reducido || scrollY > finDePista() + innerHeight * 0.5) progresoSuave = progreso;
    if (est.fija >= 0 && Math.abs(progreso - est.fijaEn) > 0.02) est.fija = -1;
    despertar();
  }, { passive: true });
  on(document, 'visibilitychange', () => { rootEl.classList.toggle('is-paused', document.hidden || !visible); despertar(); });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; rootEl.classList.toggle('is-paused', !visible || progreso >= 0.995); despertar(); });
  io.observe(rootEl);
  // La muestra automática cambia de parte cada 2.6 s: un reloj despierta el cuadro sólo cuando cambia.
  let focoMuestra = -1;
  const reloj = setInterval(() => { const m = muestra(progreso); if (m !== focoMuestra) { focoMuestra = m; despertar(); } }, 200);
  limpiezas.push(() => clearInterval(reloj));
  const ro = new ResizeObserver(() => { medir(); despertar(); });
  ro.observe(dom.stage);
  limpiezas.push(() => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); });

  progreso = progresoSuave = leerProgreso();
  medir();
  const listo = () => { if (!destruido) { rootEl.classList.add('is-vivo'); despertar(); } };
  dom.base.decode().then(listo, listo);
  requestAnimationFrame(() => rootEl.classList.add('is-ready'));
  despertar();

  return function cleanup() {
    destruido = true;
    limpiezas.forEach((f) => f());
    delete html.dataset.intro;
    rootEl.classList.remove('mx-intro', 'is-ready', 'is-paused', 'is-anclado', 'is-static', 'is-vivo', 'is-movil');
    rootEl.innerHTML = '';
  };
}
