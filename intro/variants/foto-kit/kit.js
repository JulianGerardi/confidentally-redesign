// Tres intros que terminan siendo el hero. Un solo reloj (t en ms) mueve todas las animaciones, así se pueden saltar o recorrer.
import { MARCA, LETRAS } from './logo.js';
const OUT = 'cubic-bezier(.23,1,.32,1)', IO = 'cubic-bezier(.76,0,.18,1)', SOFT = 'cubic-bezier(.32,.72,0,1)';
const F = 'img/fotos/', foto = { ola: F + 'ola.jpg', agua: F + 'agua.jpg', costa: F + 'costa.jpg', pared: F + 'pared.jpg', doc: 'img/nota/dentist.jpg', p1: 'img/portal/person-1.jpg', p2: 'img/portal/person-2.jpg' };
const $ = (q) => document.querySelector(q), R = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const px = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
const el = (tag, cls, html = '', st = {}) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; Object.assign(e.style, st); return e; };
const cargar = (us) => Promise.race([Promise.all(us.map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 3500))]);

export async function mount(root, { logoDestino } = {}, cual) {
  const html = document.documentElement, fin = () => { html.dataset.intro = 'done'; html.classList.remove('intro-land'); root.dispatchEvent(new CustomEvent('intro:exit', { bubbles: true })); };
  const reveal = () => root.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !$('.gx-hero')) { reveal(); fin(); root.remove(); return; }
  foto.hero = $('.gx-col .p1 img').getAttribute('src'); // la última foto de la intro es la del hero
  html.dataset.intro = 'active'; const ov = html.style.overflow; html.style.overflow = 'hidden'; scrollTo(0, 0);
  const st = el('div', 'fi'); st.appendChild(el('div', 'fi-bg')); root.appendChild(st);
  await Promise.all([document.fonts.ready, cargar([foto.hero, foto.agua, ...(cual === 'nombre' ? [foto.pared, foto.p1, foto.doc, foto.p2, foto.costa] : [])])]);

  const W = innerWidth, H = innerHeight, mob = W < 768, anims = [], ticks = [], hitos = [];
  const add = (n) => { st.appendChild(n); return n; };
  const an = (e, k, at, d, easing = OUT) => { const a = e.animate(k, { delay: at, duration: d, easing, fill: 'both' }); a.pause(); anims.push(a); return a; };
  const ph = (src, r) => add(el('div', 'fi-ph', `<img src="${src}" alt="">`, px(r)));
  const P1 = R($('.gx-col .p1')), P2 = R($('.hz-a') || $('.gx-col .p2')); P1.w = Math.min(P1.w, W - P1.x + 40);
  const hd = R($('.hdr')), lg0 = R(logoDestino), LG = { x: lg0.x - hd.x, y: lg0.y - hd.y, w: lg0.w }; // el header está corrido hacia arriba mientras dura la intro
  const pieza = (ds, x, y, k) => { const s = add(el('div', 'fi-lg', `<svg width="${632 * k}" height="${119 * k}" viewBox="0 0 632 119" style="display:block;overflow:visible"><defs><linearGradient id="fig" gradientUnits="userSpaceOnUse" x1="0" x2="104"><stop stop-color="#1d56bc"/><stop offset="1" stop-color="#37a9e1"/></linearGradient></defs>${ds}</svg>`)); s.style.left = x + 'px'; s.style.top = y + 'px'; return s; };
  let T = 0;

  if (cual === 'nombre') {
    const k = (mob ? Math.min(W * .74, 330) : Math.min(W * .54, 780)) / 632, corte = (LETRAS[8][1] + LETRAS[9][0]) / 2, w = mob ? W * .5 : Math.min(W * .165, 240), h = w * 1.26, g = mob ? 26 : 30;
    const x0 = (W - 632 * k) / 2, y0 = H / 2 - 59.5 * k, lt = (a) => a.map((l) => `<path class="l" fill="#16181d" fill-rule="evenodd" d="${l[2]}"/>`).join('');
    const A = pieza(`<path class="m" fill="url(#fig)" fill-rule="evenodd" d="${MARCA}"/>` + lt(LETRAS.slice(0, 9)), x0, y0, k), B = pieza(lt(LETRAS.slice(9)), x0, y0, k);
    an(A.querySelector('.m'), [{ opacity: 0, transform: 'rotate(-120deg) scale(.7)', transformOrigin: '50% 50%' }, { opacity: 1, transform: 'none', transformOrigin: '50% 50%' }], 100, 1000);
    [...A.querySelectorAll('.l'), ...B.querySelectorAll('.l')].forEach((l, i) => an(l, [{ opacity: 0, transform: 'translateY(70%)' }, { opacity: 1, transform: 'none' }], 320 + i * 38, 700));
    // se abre: a los costados en escritorio, arriba y abajo en el teléfono
    const cx = mob ? W / 2 : x0 + corte * k, dA = mob ? [W / 2 - (x0 + corte * k / 2), -h / 2 - g - 40 * k] : [-(w / 2 + g), 0], dB = mob ? [W / 2 - (x0 + (corte + 632) / 2 * k), h / 2 + g] : [w / 2 + g, 0];
    const fl = ['pared', 'p1', 'agua', 'doc', 'costa', 'p2', 'hero'], ab = 1350, paso = 270, sale = ab + 520 + paso * fl.length;
    const vp = ph(foto.hero, { x: cx, y: H / 2, w: 0, h }), v = ph(foto.agua, P2); st.insertBefore(v, vp); vp.style.background = '#e8eef8';
    fl.slice(0, -1).forEach((n, i) => { const im = el('img', ''); im.src = foto[n]; vp.appendChild(im); im.style.zIndex = 20 - i; an(im, [{ opacity: 1 }, { opacity: 0 }], ab + 520 + paso * i, 1, 'steps(1,end)'); });
    vp.querySelectorAll('img').forEach((im) => an(im, [{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], ab, sale - ab + 500, 'cubic-bezier(.2,.6,.3,1)'));
    const c0 = mob ? { x: cx - w / 2, y: H / 2, w, h: 0 } : { x: cx, y: H / 2 - h / 2, w: 0, h }, c1 = { x: cx - w / 2, y: H / 2 - h / 2, w, h };
    an(vp, [{ ...px(c0), easing: IO }, { ...px(c1), offset: 800 / (sale - ab + 1150) }, { ...px(c1), offset: (sale - ab) / (sale - ab + 1150), easing: IO }, px(P1)], ab, sale - ab + 1150, 'linear');
    an(v, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], sale + 420, 800, SOFT);
    const s = LG.w / (632 * k), vuelo = (e, d) => an(e, [{ transform: 'translate(0,0) scale(1)', easing: IO }, { transform: `translate(${d[0]}px,${d[1]}px) scale(1)`, offset: 800 / (sale - ab + 1100) }, { transform: `translate(${d[0]}px,${d[1]}px) scale(1)`, offset: (sale - ab) / (sale - ab + 1100), easing: IO }, { transform: `translate(${LG.x - x0}px,${LG.y - y0}px) scale(${s})` }], ab, sale - ab + 1100, 'linear');
    vp.style.zIndex = 3; v.style.zIndex = 4; vuelo(A, dA); vuelo(B, dB);
    T = sale + 1220; hitos.push([sale + 300, () => html.classList.add('intro-land')]); hitos.push([T, () => { html.classList.add('fi-fotos'); st.querySelector('.fi-bg').remove(); vp.remove(); v.remove(); reveal(); }]); hitos.push([T + 60, () => fin()]);
  }

  if (cual === 'lente') {
    const k = (mob ? Math.min(W * .8, 340) : Math.min(W * .56, 820)) / 632, x0 = (W - 632 * k) / 2, y0 = H / 2 - 59.5 * k, zoom0 = 1500, zd = 1500, lleno = zoom0 + zd, sale = lleno + 1250;
    const full = { x: 0, y: 0, w: W, h: H }, o = ph(foto.hero, full), a = ph(foto.agua, P2); const hp = getComputedStyle($('.gx-col .p1 img')).objectPosition; Object.assign(o.firstChild.style, { top: 0, height: '100%', objectPosition: hp }); if ($('.hz-a')) Object.assign(a.firstChild.style, { top: 0, height: '100%', objectPosition: getComputedStyle($('.hz-a')).objectPosition }); if (mob) an(o.firstChild, [{ objectPosition: '76% 50%' }, { objectPosition: hp }], sale, 1150, IO); a.style.zIndex = 2; o.style.zIndex = 1;
    an(o.firstChild, [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 0, sale + 900, 'cubic-bezier(.3,.4,.2,1)');
    const sc = el('div', 'fi-scrim'), ti = el('div', 'fi-tinta'); o.append(ti, sc); an(ti, [{ opacity: 1 }, { opacity: 0 }], zoom0 + zd * .45, zd * .6, 'linear'); // el logo se lee azul; al entrar la foto toma su color
    // tapa blanca con el logo calado: por los huecos se ve el mar
    const arco = ['M100.1 23.9A54 54 0 1 0 100.1 96.1', 'M87.5 35.2A37 37 0 1 0 87.5 84.8', 'M74.9 46.6A20 20 0 1 0 74.9 73.4'];
    const cap = add(el('div', '', `<svg width="${W}" height="${H}" style="position:absolute;inset:0"><defs><mask id="fim" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g class="z">${arco.map((d) => `<path class="a" d="${d}" pathLength="1" stroke-dasharray="1.002" fill="none" stroke="#000" stroke-width="10"/>`).join('')}${LETRAS.map((l) => `<path class="l" fill="#000" fill-rule="evenodd" d="${l[2]}"/>`).join('')}</g></mask></defs><rect width="${W}" height="${H}" fill="#fafbfe" mask="url(#fim)"/></svg>`, { position: 'absolute', inset: 0, zIndex: 3 }));
    cap.querySelectorAll('.a').forEach((p, i) => an(p, [{ strokeDashoffset: 1.002 }, { strokeDashoffset: 0 }], 80 + i * 130, 950, IO));
    cap.querySelectorAll('.l').forEach((l, i) => an(l, [{ opacity: 0, transform: 'translateY(50%)' }, { opacity: 1, transform: 'none' }], 520 + i * 34, 620));
    const z = cap.querySelector('.z'), S = Math.max(W, H) * 1.25 / (10 * k); // el hueco del arco del medio llega a cubrir la pantalla
    ticks.push((t) => { const p = Math.min(1, Math.max(0, (t - zoom0) / zd)), e = p * p * (3 - 2 * p), s = k * Math.pow(S, e), m = Math.min(1, e * 1.5), qx = x0 + 23 * k + (W / 2 - x0 - 23 * k) * m, qy = H / 2; z.setAttribute('transform', `translate(${qx - 23 * s} ${qy - 60 * s}) scale(${s})`); cap.style.display = p >= 1 ? 'none' : ''; });
    // el título del hero aparece grande sobre el mar y baja a su lugar
    const h1 = $('.gx-hero h1'), hr = R(h1), ty = new DOMMatrix(getComputedStyle(h1).transform).m42, cs = getComputedStyle(h1), g = mob ? 1 : 1.22;
    const c = add(el('h1', 'fi-h1', h1.innerHTML, { left: hr.x + 'px', top: hr.y - ty + 'px', width: hr.w + 'px', fontSize: cs.fontSize, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, zIndex: 4 }));
    const de = `translate(0px,${H / 2 - (hr.y - ty) - hr.h * g / 2}px) scale(${g})`, az = c.querySelector('span');
    an(c, [{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(-5% -10% -10% -5%)' }], lleno - 260, 900, SOFT);
    an(c, [{ transform: de }, { transform: 'none' }], sale, 1150, IO); an(c, [{ color: '#fff' }, { color: '#09090b' }], sale + 430, 320, 'linear'); an(az, [{ color: '#fff' }, { color: '#1d56bc' }], sale + 430, 320, 'linear');
    an(sc, [{ opacity: 0 }, { opacity: 1 }], lleno - 500, 600, 'linear'); an(sc, [{ opacity: 1 }, { opacity: 0 }], sale + 330, 420, 'linear').effect.updateTiming({ fill: 'forwards' });
    an(o, [px(full), px(P1)], sale, 1150, IO); an(a, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], sale + 500, 800, SOFT);
    T = sale + 1320; hitos.push([T, () => { html.classList.add('fi-fotos', 'fi-tit'); st.style.display = 'none'; reveal(); fin(); }]);
  }

  if (cual === 'papeles') {
    const N = mob ? 11 : 17, sw = mob ? W * .46 : Math.min(W * .19, 270), sh = sw * 1.32, cx = W / 2 - sw / 2, cy = H / 2 - sh / 2, D = ['Medical History Update', 'Periodontal Consent', 'HIPAA Acknowledgement', 'Financial Policy', 'Patient Questionnaire', 'Clinical Note'];
    const big = add(el('div', 'fi-clip', '<div class="fi-big">Paperwork</div>', { inset: 0 })).firstChild; an(big, [{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 60, 900); an(big, [{ opacity: 1 }, { opacity: 0 }], 2050, 260, 'linear').effect.updateTiming({ fill: 'forwards' });
    const junta = 2250, sale = junta + 950, win = R($('.gx-col .gx-win')), wy = new DOMMatrix(getComputedStyle($('.gx-col .gx-win')).transform).m42; win.y -= wy; win.w = Math.min(win.w, W - win.x + 20);
    const o = ph(foto.hero, P1), a = ph(foto.agua, P2);
    an(o, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], sale + 350, 850, SOFT); an(a, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], sale + 480, 800, SOFT);
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, cols = mob ? 3 : 5;
    for (let i = 0; i < N; i++) {
      const ul = i === N - 1, s = add(el('div', 'fi-s', `<div class="c"><i>RD</i>Red Dental Studio</div><b>${D[ul ? 5 : i % 5]}</b>${[92, 78, 88, 64, 84, 72, 40].map((q) => `<u style="width:${q}%"></u>`).join('')}<svg viewBox="0 0 96 30"><path d="M3 21c7-17 12-19 9-3-2 9 5 9 9-3 3-8 6-6 5 1-1 6 4 5 7-1 3-6 6-5 5 1 0 5 5 5 12-7 6-6 12-6 21-5 6 1 11 3 22 2"/></svg>`, px({ x: cx, y: cy, w: sw, h: sh })));
      const col = (i * 2 + (i / cols | 0)) % cols, X = ul ? 0 : ((col + .5) / cols - .5) * W * .86 + (rnd() - .5) * 60, Y = ul ? 0 : (((i * 7) % 3) / 2 - .5) * H * .5 + (rnd() - .5) * 70, r = ul ? -3 : (rnd() - .5) * 34, at = 620 + 1050 * Math.pow(i / N, .72);
      an(s, [{ opacity: 0, transform: `translate(${X * 1.1}px,${Y - 90}px) rotate(${r * 1.9}deg) scale(1.5)` }, { opacity: 1, offset: .35 }, { opacity: 1, transform: `translate(${X}px,${Y}px) rotate(${r}deg) scale(1)` }], at, 520, 'cubic-bezier(.2,.8,.3,1)');
      const pila = `translate(${(i - N) * -.7}px,${(N - i) * 1.4}px) rotate(0deg) scale(1)`;
      an(s, [{ transform: `translate(${X}px,${Y}px) rotate(${r}deg) scale(1)` }, { transform: pila }], junta + (N - i) * 14, 640, IO).effect.updateTiming({ fill: 'forwards' });
      if (!ul && i < N - 5) an(s, [{ boxShadow: '0 0 0 1px rgb(15 30 60/.08),0 26px 44px -22px rgb(6 20 60/.45)' }, { boxShadow: '0 0 0 1px rgb(15 30 60/.05),0 0 0 0 rgb(6 20 60/0)' }], junta + 300, 300, 'linear');
      if (!ul) an(s, [{ opacity: 1 }, { opacity: 0 }], sale + 40, 160, 'linear').effect.updateTiming({ fill: 'forwards' });
      else { an(s, [{ ...px({ x: cx, y: cy, w: sw, h: sh }), borderRadius: '6px' }, { ...px(win), borderRadius: mob ? '14px 0 0 14px' : '14px 0 0 14px' }], sale, 1000, IO); [...s.children].forEach((c) => an(c, [{ opacity: 1 }, { opacity: 0 }], sale, 260, 'linear')); }
    }
    T = sale + 1320; hitos.push([T, () => { html.classList.add('fi-fotos', 'fi-win'); st.style.display = 'none'; reveal(); fin(); }]);
  }

  const skip = add(el('button', 'fi-skip', html.lang === 'es' ? 'Saltar intro' : 'Skip intro')); skip.type = 'button';
  let t0 = 0, t = 0, raf = 0, listo = false; /* si la carga traba un cuadro, la intro espera en vez de saltar */ const pinta = (t) => { anims.forEach((a) => { a.currentTime = t; }); ticks.forEach((f) => f(t)); };
  const cerrar = () => { if (listo) return; listo = true; cancelAnimationFrame(raf); removeEventListener('keydown', tecla); html.style.overflow = ov; setTimeout(() => { html.classList.remove('fi-fotos', 'fi-win', 'fi-tit', 'intro-land'); root.remove(); }, 1500); };
  const saltar = () => { if (listo) return; const f = st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }); reveal(); fin(); f.onfinish = () => { st.style.display = 'none'; }; cerrar(); };
  const tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter') saltar(); };
  addEventListener('keydown', tecla); st.addEventListener('click', saltar);
  const f = (n) => { if (listo) return; t += t0 ? Math.min(48, n - t0) : 0; t0 = n; pinta(t); while (hitos.length && t >= hitos[0][0]) hitos.shift()[1](); if (!hitos.length) return cerrar(); raf = requestAnimationFrame(f); };
  hitos.sort((a, b) => a[0] - b[0]); pinta(0);
  if (new URLSearchParams(location.search).has('cuadro')) { window.__intro = { pinta, T, hitos }; return; } // para revisar cuadro por cuadro
  raf = requestAnimationFrame(f);
}
