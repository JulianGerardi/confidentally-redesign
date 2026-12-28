// Intro del sitio: el logo es una ventana a la clínica. La cámara entra por la C y la foto queda en el lugar exacto que tiene en el hero.
// Un solo reloj (t en ms) mueve todas las animaciones, así se puede saltar o revisar cuadro por cuadro (?cuadro). El logo arranca enseguida; si la foto tarda, el reloj la espera antes de acercarse.
import { LETRAS } from '../foto-kit/logo.js';
const OUT = 'cubic-bezier(.23,1,.32,1)', IO = 'cubic-bezier(.76,0,.18,1)', SOFT = 'cubic-bezier(.32,.72,0,1)';
const $ = (q) => document.querySelector(q), R = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const px = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
const el = (tag, cls, html = '', st = {}) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; Object.assign(e.style, st); return e; };

export async function mountIntro(root) {
  const html = document.documentElement, hf = $('.hf'), caja = $('.hf-i'), im = caja && caja.querySelector('img');
  const avisa = (n) => root.dispatchEvent(new CustomEvent('intro:' + n, { bubbles: true })), reveal = () => avisa('reveal'), fin = () => { html.dataset.intro = 'done'; avisa('exit'); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !im) { reveal(); fin(); root.remove(); return; }
  const antes = html.style.overflow, suelta = () => { html.style.overflow = antes; };
  html.dataset.intro = 'active'; html.style.overflow = 'hidden'; scrollTo(0, 0); // el lugar de la barra lo reserva r52.css
  try { await corre(root, { html, hf, caja, im, reveal, fin, suelta }); } catch (e) { suelta(); fin(); throw e; } // si algo falla, la página nunca queda trabada
}

async function corre(root, { html, hf, caja, im, reveal, fin, suelta }) {
  const st = el('div', 'fi', '<div class="fi-bg"></div>'); root.appendChild(st);
  const W = st.offsetWidth, H = st.offsetHeight, mob = W < 768, anims = [], ticks = [], hitos = [], add = (n) => { st.appendChild(n); return n; };
  const an = (e, k, at, d, easing = OUT) => { const a = e.animate(k, { delay: at, duration: d, easing, fill: 'both' }); a.pause(); anims.push(a); return a; };
  const k = (mob ? Math.min(W * .8, 340) : Math.min(W * .56, 820)) / 632, x0 = (W - 632 * k) / 2, zoom0 = 1500, zd = 1500, lleno = zoom0 + zd, sale = lleno + 1250, T = sale + 1170;

  // tapa blanca con el logo calado: por los huecos se ve la foto (o el azul, mientras llega)
  const arco = ['M100.1 23.9A54 54 0 1 0 100.1 96.1', 'M87.5 35.2A37 37 0 1 0 87.5 84.8', 'M74.9 46.6A20 20 0 1 0 74.9 73.4'];
  const cap = add(el('div', 'fi-tapa', `<svg width="${W}" height="${H}"><defs><mask id="fim" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g class="z">${arco.map((d) => `<path class="a" d="${d}" pathLength="1" stroke-dasharray="1.002" fill="none" stroke="#000" stroke-width="10"/>`).join('')}${LETRAS.map((l) => `<path class="l" fill="#000" fill-rule="evenodd" d="${l[2]}"/>`).join('')}</g></mask></defs><rect width="${W}" height="${H}" fill="#fafbfe" mask="url(#fim)"/></svg>`));
  cap.querySelectorAll('.a').forEach((p, i) => an(p, [{ strokeDashoffset: 1.002 }, { strokeDashoffset: 0 }], 80 + i * 130, 950, IO));
  cap.querySelectorAll('.l').forEach((l, i) => an(l, [{ opacity: 0, transform: 'translateY(50%)' }, { opacity: 1, transform: 'none' }], 520 + i * 34, 620));
  const z = cap.querySelector('.z'), S = Math.max(W, H) * 1.25 / (10 * k); // el hueco del arco del medio llega a cubrir la pantalla
  ticks.push((t) => { const p = Math.min(1, Math.max(0, (t - zoom0) / zd)), e = p * p * (3 - 2 * p), s = k * Math.pow(S, e), n = Math.min(1, e * 1.5), qx = x0 + 23 * k + (W / 2 - x0 - 23 * k) * n; z.setAttribute('transform', `translate(${qx - 23 * s} ${H / 2 - 60 * s}) scale(${s})`); cap.style.display = p >= 1 ? 'none' : ''; });
  const o = add(el('div', 'fi-ph')), ti = el('div', 'fi-tinta'); o.append(ti);
  an(ti, [{ opacity: 1 }, { opacity: 0 }], zoom0 + zd * .45, zd * .6, 'linear'); ticks.push((t) => { ti.style.display = t > zoom0 + zd * 1.05 ? 'none' : ''; }); // el logo se lee azul; al entrar la foto toma su color

  const f = new Image(); let armada = false, desde = 0; f.alt = '';
  const arma = () => {
    const C = R(caja), I = R(im), B = R(hf), dp = devicePixelRatio || 1, gr = (v) => Math.round(v * dp) / dp, pila = C.y > 1; // pila: texto arriba y foto abajo (celular y tablet parada)
    { const x = gr(I.x), y = gr(I.y); I.w = gr(I.x + I.w) - x; I.h = gr(I.y + I.h) - y; I.x = x; I.y = y; }
    // la foto a pantalla completa: q veces la del hero; al salir vuelve a su medida. En pila entran las dos caras (tablet) o el dentista solo (celular); al costado, el dentista nunca se corta
    const pared = I.w / I.h > 2 ? .375 / 1.375 : 0, en = (n) => pared + n * (1 - pared), ve = W * I.h / (H * I.w), dos = pila && ve > .367, amp = dos ? Math.min(1.22, Math.max(1.02, ve / .42)) : 1.22;
    const foco = en(!pila ? .74 : dos ? .675 : Math.max(.74, .612 + ve / 2.44)), q = pila ? Math.max(H * amp / I.h, W / I.w) : Math.max(1, H * 1.01 / (I.y + I.h));
    const jx = Math.min(0, Math.max(W - I.w * q, pila ? W / 2 - foco * I.w * q : Math.min(I.x + foco * I.w * (1 - q), W - en(.86) * I.w * q))), jy = pila ? 0 : I.y * q;
    if (pila) o.before(el('div', 'fi-caja', '', { ...px(B), background: getComputedStyle(hf).getPropertyValue('--fondo') }));
    const m = el('div', 'fi-m', '', px(I)); m.append(f); ti.before(m); f.style.transformOrigin = foco * 100 + '% 45%';
    an(f, [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 0, sale + 900, 'cubic-bezier(.3,.4,.2,1)');
    an(m, [{ transform: `translate(${jx - I.x}px,${jy - I.y}px) scale(${q})` }, { transform: 'translate(0px,0px) scale(1)' }], sale, 1150, IO);
    const borde = an(o, [{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: `inset(${C.y}px 0px ${Math.max(0, H - C.y - C.h)}px 0px)` }], sale, 1150, IO);
    // lo que el hero le pone encima a la foto: arriba se funde con el fondo (pila) o la pared se aclara detrás del texto
    if (pila) { const M = `linear-gradient(#000,transparent ${getComputedStyle(caja).getPropertyValue('--bruma')})`, b = el('div', 'fi-caja', '<i></i>', { ...px(C), maskImage: M, webkitMaskImage: M }); Object.assign(b.firstChild.style, { ...px({ x: 0, y: B.y - C.y, w: B.w, h: B.h }), background: getComputedStyle(hf).getPropertyValue('--fondo') }); ti.before(b); an(b, [{ transform: `translateY(${-C.y}px)` }, { transform: 'translateY(0px)' }], sale, 1150, IO); an(b, [{ opacity: 0 }, { opacity: 1 }], sale + 120, 420, 'linear'); }
    else { const v = el('div', 'fi-caja', '', { ...px({ ...C, h: Math.max(C.h, H) }), background: getComputedStyle(caja, '::after').backgroundImage }); ti.before(v); an(v, [{ opacity: 0 }, { opacity: 1 }], sale + 330, 620, 'linear'); }

    const h1 = hf.querySelector('h1'), cs = getComputedStyle(h1), hr = R(h1); hr.y -= new DOMMatrix(cs.transform).m42;
    const sc = el('div', 'fi-scrim'), hb = hr.y + hr.h; ti.after(sc);
    if (pila) sc.style.background = `linear-gradient(rgb(6 20 60/.86),rgb(6 20 60/.7) ${hb}px,rgb(6 20 60/.1) ${hb + H * .24}px,rgb(6 20 60/.26))`;
    an(sc, [{ opacity: 0 }, { opacity: 1 }], lleno - 500, 600, 'linear');
    if (pila) ticks.push((t) => { if (t < sale) return void (sc.style.filter = ''); const y = borde.effect.getComputedTiming().progress * C.y, d = hb * .75; sc.style.filter = `opacity(${1 - Math.min(1, Math.max(0, (y - d) / (C.y - d)))})`; }); // se va a medida que el borde deja atrás el título
    else an(sc, [{ opacity: 1 }, { opacity: 0 }], sale + 330, 420, 'linear').effect.updateTiming({ fill: 'forwards' });

    // el título aparece en blanco sobre la foto. En pila queda quieto y el borde de la foto, al bajar, lo pasa a su color; al costado se achica hasta su lugar
    const copia = () => el('div', 'fi-h1', h1.innerHTML, { left: hr.x + 'px', top: hr.y + 'px', width: hr.w + 'px', fontSize: cs.fontSize, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, color: '#fff' });
    const c = copia(), az = c.querySelector('span'), cz = getComputedStyle(h1.querySelector('span')).color, g = 1.22;
    an(c, [{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(-5% -10% -10% -5%)' }], lleno - 260, 900, SOFT);
    if (pila) { const n = copia(); n.style.color = cs.color; n.querySelector('span').style.color = cz; n.style.zIndex = 0; o.before(n); o.append(c); }
    else { add(c); an(c, [{ transform: `translate(0px,${B.h / 2 - hr.y - hr.h * g / 2}px) scale(${g})` }, { transform: 'translate(0px,0px) scale(1)' }], sale, 1150, IO); an(c, [{ color: '#fff' }, { color: cs.color }], sale + 480, 200, 'linear'); an(az, [{ color: '#fff' }, { color: cz }], sale + 480, 200, 'linear'); }
    hitos.push([T, () => { html.classList.add('fi-tit'); st.style.pointerEvents = 'none'; st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).onfinish = () => { st.style.display = 'none'; }; reveal(); fin(); }]);
    if (t > 60) m.animate([{ opacity: 0 }, { opacity: 1 }], 300); // llegó tarde: aparece adentro de las letras
    armada = true;
  };

  const skip = add(el('button', 'fi-skip', html.lang === 'es' ? 'Saltar intro' : 'Skip intro')); skip.type = 'button';
  let t0 = 0, t = 0, raf = 0, listo = false; const pinta = (t) => { anims.forEach((a) => { a.currentTime = t; }); ticks.forEach((h) => h(t)); };
  const cerrar = () => { if (listo) return; listo = true; cancelAnimationFrame(raf); removeEventListener('keydown', tecla); removeEventListener('resize', gira); suelta(); setTimeout(() => { html.classList.remove('fi-tit'); root.remove(); }, 1500); };
  const saltar = () => { if (listo) return; const s = st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }); reveal(); fin(); s.onfinish = () => { st.style.display = 'none'; }; cerrar(); };
  const tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter') saltar(); }, raton = matchMedia('(pointer: fine)').matches, gira = () => { if (Math.abs(st.offsetWidth - W) > 1 || (raton && Math.abs(st.offsetHeight - H) > 1)) saltar(); }; // si giran la pantalla o cambia la ventana, las medidas ya no sirven
  addEventListener('keydown', tecla); addEventListener('resize', gira); st.addEventListener('click', saltar);
  const paso = (n) => {
    if (listo) return;
    t += t0 ? Math.min(48, n - t0) : 0; t0 = n; // si la carga traba un cuadro, la intro espera en vez de saltar
    if (!armada) t = Math.min(t, zoom0); else if (n - (desde ||= n) > 9000) return saltar(); // sin foto todavía, el logo queda quieto; en un equipo muy lento se muestra la página
    try { pinta(t); while (hitos.length && t >= hitos[0][0]) hitos.shift()[1](); } catch (e) { return saltar(); }
    if (armada && !hitos.length) return cerrar();
    raf = requestAnimationFrame(paso);
  };
  const cuadro = new URLSearchParams(location.search).has('cuadro'), espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const foto = Promise.all([document.fonts.ready, im.decode().then(() => { f.src = im.currentSrc || im.src; return f.decode(); })]).then(() => f.naturalWidth > 0, () => false);
  pinta(0);
  const ya = await Promise.race([foto, espera(cuadro ? 20000 : 250)]); if (listo) return;
  if (ya === false) return saltar(); // sin foto no hay intro: se muestra la página
  if (ya) arma();
  if (cuadro) { pinta(0); window.__intro = { pinta, T, hitos }; return; } // para revisar cuadro por cuadro
  raf = requestAnimationFrame(paso);
  if (!ya) Promise.race([foto, espera(3250)]).then((v) => { if (!listo) v ? arma() : saltar(); }).catch(() => { if (!listo) saltar(); });
}
