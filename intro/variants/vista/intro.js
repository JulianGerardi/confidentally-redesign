// Intro, variante "vista" (vistaenergy.com, notas en DECISIONES.md 2026-12-16). Mismo contrato que intro/intro.js; no usa three.js.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tramo = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const RAIZ = new URL('../../', import.meta.url);

// Tiempos de Vista medidos desde que aparece la cortina (s).
const T = { logo: 0.75, bandaA: 0.9, bandaB: 2.1, disA: 2.65, disB: 4.55, logoFuera: 3.95, titulo: 4.35, paso: 0.045 };
// Vista: el bloque de abajo entra ~0,3 s después de la última letra del título.
const TOMAS = ['shot-arch', 'shot-tooth', 'shot-arch', 'shot-tooth']; // sin venas (ref-gen/novein-*, webp); 3 y 4 espejadas; corte seco cada 3,5 s
const LINKS = [['Overview', 'overview'], ['Features', 'features'], ['Records', 'records'], ['Patient portal', 'portal'], ['Clinical Mode', 'clinical-mode'], ['Compliance', 'compliance']];
const TITULO = [['Every visit documented.', ''], ['Every decision defended.', 'vs-accent']];
const FRASE = 'Cloud-based clinical records for dental practices. Chart in real time or after the visit, get consents signed on screen, and close every visit with a signed note.';

let n = 0;
const letras = (txt, cls = 'vs-ch') => txt.split(' ').map((w) => `<span class="vs-w">${[...w].map((c) => `<span class="${cls}" style="--i:${n++}">${c}</span>`).join('')}</span>`).join(' ');

function armarDom(root) {
  root.classList.add('vs-intro');
  n = 0;
  const h1 = TITULO.map(([t, c]) => `<span class="vs-ln ${c}">${letras(t)}</span>`).join('');
  n = 0;
  const frase = letras(FRASE, 'vs-fc');
  root.innerHTML = `
  <div class="vs-stage">
    <div class="vs-media" aria-hidden="true">${TOMAS.map((f, i) => `<img class="vs-shot" style="--k:${i}" src="${new URL(f + '.webp', import.meta.url).href}" alt="" decoding="async"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join('')}</div>
    <div class="vs-veil" aria-hidden="true"><i></i><i></i></div>
    <div class="vs-chrome">
    <header class="vs-nav">
      <img class="vs-nav__logo" src="${new URL('logo-full.png', RAIZ).href}" width="632" height="119" alt="Confidentally">
      <ul class="vs-nav__links">${LINKS.map(([l, id], i) => `<li><a href="#${id}"${i ? '' : ' aria-current="true"'}>${l}</a></li>`).join('')}</ul>
      <a class="vs-nav__contact" href="#contact">Contact</a>
      <button type="button" class="vs-nav__sq" data-cx-skip aria-label="Skip intro"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg></button>
    </header>
    </div>
    <h1 class="vs-h"><span class="vs-sr">Every visit documented. Every decision defended.</span><span aria-hidden="true">${h1}</span></h1>
    <div class="vs-chrome vs-chrome--b">
    <i class="vs-line" aria-hidden="true"></i>
    <div class="vs-block"><span class="vs-eyebrow">Cloud-based clinical records</span><p>Get consents signed on screen and close every visit with a signed note.</p></div>
    <span class="vs-explore" aria-hidden="true">Scroll</span>
    </div>
    <div class="vs-frase"><span class="vs-eyebrow">The clinical record</span><p><span class="vs-sr">${FRASE}</span><span aria-hidden="true">${frase}</span></p></div>
    <div class="vs-curtain" aria-hidden="true"><i class="vs-curtain__azul"></i><i class="vs-band"></i>
      <div class="vs-logo"><img class="vs-logo__blur" src="${new URL('logo-white.png', RAIZ).href}" width="632" height="119" alt=""><img class="vs-logo__ok" src="${new URL('logo-white.png', RAIZ).href}" width="632" height="119" alt=""></div>
    </div>
  </div>`;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  return { stage: $('.vs-stage'), media: $('.vs-media'), veil: $('.vs-veil'), glow: $$('.vs-veil i'), chrome: $$('.vs-chrome'), h: $('.vs-h'), block: $('.vs-block'),
    line: $('.vs-line'), explore: $('.vs-explore'), frase: $('.vs-frase'), fc: $$('.vs-fc'), curtain: $('.vs-curtain'), azul: $('.vs-curtain__azul'),
    band: $('.vs-band'), logo: $('.vs-logo'), blur: $('.vs-logo__blur'), ok: $('.vs-logo__ok') };
}

export function mountIntro(rootEl, opciones = {}) {
  if (!rootEl) throw new Error('mountIntro: falta el elemento');
  const dom = armarDom(rootEl);
  const bloque = T.titulo + rootEl.querySelectorAll('.vs-ch').length * T.paso + 0.3, fin = bloque + 1;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const html = document.documentElement, limpiezas = [];
  let destruido = false, raf = 0, salio = false, revelado = false;
  html.dataset.intro = 'active';
  rootEl.style.height = 'calc(100svh + 200vh)'; // Vista: dos pantallas de scroll antes del sitio
  if (reducido) rootEl.classList.add('is-static');

  const finDePista = () => rootEl.offsetTop + rootEl.offsetHeight - innerHeight;
  const leerProgreso = () => clamp((scrollY - rootEl.offsetTop) / Math.max(1, rootEl.offsetHeight - innerHeight));
  const entrar = () => { saltar(); scrollTo({ top: finDePista(), behavior: reducido ? 'auto' : 'smooth' }); };
  rootEl.querySelectorAll('[data-cx-skip]').forEach((b) => { b.addEventListener('click', entrar); limpiezas.push(() => b.removeEventListener('click', entrar)); });

  // Apertura con reloj: cortina, banda que enfoca el logo, disolución hacia claro, título letra por letra, bloque.
  let t = 0, prev = 0, fase = ''; // reloj acumulado con tope de 100 ms por cuadro: si el hilo se traba, la banda no se saltea
  const marcar = (c, si) => rootEl.classList.toggle(c, si);
  const apertura = (ahora) => {
    raf = 0;
    if (destruido) return;
    t += prev ? Math.min(ahora - prev, 100) / 1000 : 0; prev = ahora;
    const W = dom.stage.clientWidth;
    const bw = Math.min(350, W * 0.45), u = easeInOut(clamp((t - T.bandaA) / (T.bandaB - T.bandaA)));
    const borde = (W + bw) * u; // borde duro de la banda, en px del escenario
    dom.band.style.transform = `translate3d(${(borde - bw).toFixed(1)}px,0,0)`;
    const r = dom.logo.getBoundingClientRect(), s = dom.stage.getBoundingClientRect();
    const nitido = clamp(borde - (r.left - s.left), 0, r.width);
    dom.ok.style.clipPath = `inset(0 ${(r.width - nitido).toFixed(1)}px 0 0)`;
    dom.blur.style.clipPath = `inset(-30px -30px -30px ${nitido.toFixed(1)}px)`;
    dom.logo.style.opacity = String(tramo(T.logo, T.logo + 0.4, t) * (1 - tramo(T.disA, T.logoFuera, t)));
    // Vista baja la opacidad 1 → .74 → .58 → .31 → .13 → 0 mientras el color va a casi blanco: dos capas, el azul se va antes.
    const d = clamp((t - T.disA) / (T.disB - T.disA));
    dom.curtain.style.opacity = String(1 - d * (2 - d) * 0.97 - (d >= 1 ? 0.03 : 0));
    dom.azul.style.opacity = String(1 - tramo(0, 0.55, d));
    dom.media.style.transform = `scale(${(1.2 - 0.2 * easeOut(d)).toFixed(4)})`;
    marcar('is-head', t >= T.titulo);
    marcar('is-block', t >= bloque);
    if (d >= 1) dom.curtain.hidden = true;
    if (t < fin) raf = requestAnimationFrame(apertura); else fase = 'lista';
  };
  const saltar = () => { if (fase === 'lista') return; t = fin; prev = 0; cancelAnimationFrame(raf); apertura(performance.now()); };

  // Scroll: velo azul sobre las tomas, el título sube más lento, la frase se enciende letra por letra y un borde inclinado destapa el sitio.
  const pintar = (p) => {
    const H = innerHeight, W = innerWidth;
    dom.veil.style.opacity = String(tramo(0.02, 0.4, p) * 0.96);
    dom.h.style.transform = `translate3d(0,${(-tramo(0, 0.5, p) * H * 0.28).toFixed(1)}px,0)`;
    dom.h.style.opacity = String(1 - tramo(0.12, 0.36, p));
    dom.chrome.forEach((el) => { el.style.opacity = String(1 - tramo(0.02, 0.2, p)); });
    dom.frase.style.transform = `translate3d(0,${((1 - tramo(0.2, 0.5, p)) * H * 0.5 - tramo(0.62, 0.9, p) * H * 0.2).toFixed(1)}px,0)`;
    dom.frase.style.opacity = String(tramo(0.2, 0.34, p));
    const q = reducido ? 1 : clamp((p - 0.3) / 0.3) * (dom.fc.length + 12);
    dom.fc.forEach((c, i) => { c.style.opacity = String(0.28 + 0.72 * clamp((q - i) / 12)); });
    let libre = p > 0.92; // el header del sitio entra recién cuando el borde inclinado ya pasó su franja (92 px)
    if (reducido) dom.stage.style.opacity = String(1 - tramo(0.74, 0.92, p));
    else {
      const caida = W * Math.tan((4 * Math.PI) / 180), y = (1 - tramo(0.72, 1, p)) * (H + caida) - caida;
      dom.stage.style.clipPath = p > 0.72 ? `polygon(0 0,100% 0,100% ${y.toFixed(1)}px,0 ${(y + caida).toFixed(1)}px)` : '';
      libre = p > 0.72 && y + caida <= 0;
    }
    dom.stage.classList.toggle('is-gone', p >= 0.999);
    if (p > 0.72 && !revelado) { revelado = true; rootEl.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true })); }
    const ahora = libre;
    if (ahora !== salio) {
      salio = ahora;
      html.dataset.intro = ahora ? 'done' : 'active';
      rootEl.dispatchEvent(new CustomEvent(ahora ? 'intro:exit' : 'intro:enter', { bubbles: true }));
    }
  };
  const alScroll = () => { const p = leerProgreso(); if (p > 0.01) saltar(); pintar(p); };
  addEventListener('scroll', alScroll, { passive: true });
  limpiezas.push(() => removeEventListener('scroll', alScroll));

  // Brillo azul que sigue al mouse con retraso dentro del velo (Vista), sólo con puntero fino.
  if (fino && !reducido) {
    let mx = 0, my = 0, gx = 0, gy = 0, gr = 0;
    const paso = () => {
      gr = 0; gx += (mx - gx) * 0.08; gy += (my - gy) * 0.08;
      dom.glow.forEach((g, i) => { g.style.translate = `${(gx * (i ? 0.6 : 1)).toFixed(1)}px ${(gy * (i ? 0.6 : 1)).toFixed(1)}px`; });
      if (Math.abs(mx - gx) + Math.abs(my - gy) > 0.5) gr = requestAnimationFrame(paso);
    };
    const mover = (e) => { mx = (e.clientX / innerWidth - 0.5) * 190; my = (e.clientY / innerHeight - 0.5) * 120; if (!gr) gr = requestAnimationFrame(paso); };
    addEventListener('pointermove', mover, { passive: true });
    limpiezas.push(() => { removeEventListener('pointermove', mover); cancelAnimationFrame(gr); });
  }

  const io = new IntersectionObserver(([e]) => rootEl.classList.toggle('is-paused', !e.isIntersecting));
  io.observe(rootEl);
  limpiezas.push(() => io.disconnect());

  const p0 = leerProgreso();
  if (reducido || p0 > 0.01 || opciones.saltar) { fase = 'x'; saltar(); }
  else {
    apertura(0); cancelAnimationFrame(raf); raf = 0; // pinta la cortina quieta; el reloj arranca cuando la primera toma está decodificada
    rootEl.querySelector('.vs-shot').decode().catch(() => {}).then(() => { if (!destruido && fase === '') raf = requestAnimationFrame((a) => { prev = a; apertura(a); }); });
  }
  pintar(p0);
  requestAnimationFrame(() => rootEl.classList.add('is-ready'));

  return function cleanup() {
    destruido = true; cancelAnimationFrame(raf);
    limpiezas.forEach((f) => f());
    delete html.dataset.intro;
    rootEl.classList.remove('vs-intro', 'is-ready', 'is-paused', 'is-static', 'is-head', 'is-block');
    rootEl.style.height = '';
    rootEl.innerHTML = '';
  };
}
