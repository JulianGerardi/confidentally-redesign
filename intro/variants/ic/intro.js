// intro "ic": giant wordmark + a deck of real app screens; the last one (the dashboard) lands in the hero. Once per session.
const RUNS = [[114,139],[156,186],[206,230],[253,272],[291,295],[318,344],[365,385],[406,430],[449,471],[486,517],[535,553],[572,590],[605,632]];
const ARCS = ['M100.1 23.9A54 54 0 1 0 100.1 96.1', 'M87.5 35.2A37 37 0 1 0 87.5 84.8', 'M74.9 46.6A20 20 0 1 0 74.9 73.4'];
const DRAW = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.16,1,.3,1)', CUT = 'cubic-bezier(.22,1,.36,1)', WIPE = 'cubic-bezier(.76,0,.24,1)', MOVE = 'cubic-bezier(.77,0,.175,1)';

export function mountIntro(root) {
  const html = document.documentElement, d = document;
  const reveal = () => root.dispatchEvent(new Event('intro:reveal'));
  const exit = () => root.dispatchEvent(new Event('intro:exit'));
  let seen = false; try { seen = !!sessionStorage.getItem('cf-intro'); } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches || d.hidden) { reveal(); html.dataset.intro = 'done'; exit(); root.remove(); return; }
  try { sessionStorage.setItem('cf-intro', '1'); } catch (e) {}
  html.dataset.intro = 'active';

  const here = (p) => new URL(p, import.meta.url).href;
  const W = innerWidth, H = innerHeight, mob = W < 600;
  const heroImg = d.querySelector('#hdash>img');
  // odontogram, consent signature, clinical mode (phone: findings, pending documents); the hero dashboard comes last
  const srcs = mob ? ['m1', 'm3'].map((n) => here(n + '.webp'))
    : [1, 3, 5].map((n) => here(`d${n}${devicePixelRatio > 1.25 ? '' : '-1x'}.webp`));

  // layout: wordmark on top, deck under it, the pair centred vertically
  const wmW = Math.round(W * (mob ? .92 : .8)), wmH = wmW * 119 / 632, gap = mob ? 26 : Math.max(20, H * .03);
  let cw = W * (mob ? .88 : .64), ch = cw / (mob ? .8 : 1.6);
  const room = H * .92 - wmH - gap; if (ch > room) { ch = room; cw = ch * (mob ? .8 : 1.6); }
  const top = Math.max(H * .04, (H - wmH - gap - ch) / 2), dx = (W - cw) / 2, dy = top + wmH + gap;

  const el = d.createElement('div'); el.className = 'icx on'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="icx-bg"></div><div class="icx-deck">${srcs.map((s) => `<div class="icx-c"><img src="${s}" alt=""><i class="icx-dim"></i></div>`).join('')}</div>
    <div class="icx-land"><img src="${heroImg ? heroImg.currentSrc || heroImg.src : here('d1.webp')}" alt=""></div>
    <div class="icx-wm"><svg class="icx-mk" viewBox="0 0 120 120"><defs><mask id="icm" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">${ARCS.map((p) => `<path d="${p}" pathLength="1" fill="none" stroke="#fff" stroke-width="16" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</mask></defs>
    <image href="${here('../../logo-white.png')}" x="0" y="0" width="632" height="119" mask="url(#icm)"/></svg>
    ${RUNS.map(([a, b]) => `<span class="icx-ch" style="left:${a - 1}em;width:${b - a + 2}em"><i style="background-position:${1 - a}em 0"></i></span>`).join('')}
    <img class="icx-dark" src="${here('../../logo-full.png')}" alt=""></div>`;
  const wm = el.querySelector('.icx-wm'), bg = el.querySelector('.icx-bg'), cards = [...el.querySelectorAll('.icx-c')], land = el.querySelector('.icx-land');
  Object.assign(wm.style, { left: (W - wmW) / 2 + 'px', top: top + 'px', width: wmW + 'px', fontSize: wmW / 632 + 'px' });
  cards.forEach((c, i) => Object.assign(c.style, { left: dx + 'px', top: dy + 'px', width: cw + 'px', height: ch + 'px', zIndex: i }));
  root.append(el);

  const anims = [], timers = [], t0 = performance.now();
  const A = (node, kf, o) => { const a = node.animate(kf, { fill: 'both', ...o }); anims.push(a); return a; };
  const at = (ms, fn) => timers.push(setTimeout(fn, Math.max(0, ms)));
  let ended = false;

  // where the hero dashboard really sits (its strip at the bottom of the hero), in viewport px
  const geo = () => {
    const dash = d.getElementById('hdash'), scr = d.querySelector('.hscr');
    if (!heroImg || !dash || !scr) return null;
    const I = heroImg.getBoundingClientRect(), D = dash.getBoundingClientRect(), S = scr.getBoundingClientRect();
    const F = { l: Math.max(I.left, D.left, S.left, 0), r: Math.min(I.right, D.right, S.right, W), t: Math.max(I.top, D.top, S.top, 0), b: Math.min(I.bottom, D.bottom, S.bottom, H) };
    if (!I.width || F.r - F.l < 40 || F.b - F.t < 24) return null;
    const rad = (parseFloat(getComputedStyle(dash).borderTopLeftRadius) || 0) * D.width / (dash.offsetWidth || D.width);
    return { I, F, rad };
  };
  const target = () => {
    const img = d.querySelector('.hdr .nav-logo img');
    if (!img) return null;
    const r = img.getBoundingClientRect(), hdr = d.querySelector('.hdr'), dy2 = hdr ? -new DOMMatrixReadOnly(getComputedStyle(hdr).transform).m42 : 0;
    return r.width ? { x: r.left, y: r.top + dy2, w: r.width } : null;
  };
  const handoff = () => {
    if (html.dataset.intro === 'done') return;
    html.classList.add('icx-now'); html.dataset.intro = 'done'; exit();
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('icx-now')));
  };
  const cleanup = () => { ended = true; timers.forEach(clearTimeout); removeEventListener('keydown', onKey, true); el.remove(); root.remove(); };
  let revealed = false;
  const doReveal = () => { if (!revealed) { revealed = true; reveal(); } };
  const finish = () => {
    if (ended) return; ended = true;
    timers.forEach(clearTimeout); doReveal(); handoff(); el.style.pointerEvents = 'none';
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
    setTimeout(cleanup, 400);
  };
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish(); };

  // 1. wordmark, at once: C draws, letters rise
  el.querySelectorAll('mask path').forEach((p, i) => A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 600, delay: i * 70, easing: DRAW }));
  A(el.querySelector('.icx-mk'), [{ transform: 'rotate(-24deg)' }, { transform: 'none' }], { duration: 760, easing: OUT });
  el.querySelectorAll('.icx-ch i').forEach((c, i) => A(c, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 560, delay: 40 + i * 30, easing: OUT }));

  // 2. the deck (once its images are decoded): real screens cut in, the previous one steps back
  const run = (withDeck) => {
    const off = performance.now() - t0, S = Math.max(380, off), T = (ms) => ms - off; // T: absolute ms -> delay from now
    const STEP = 300, REV = 380, R = 14;
    const pose = (k) => `translateY(${-12 * k}px) scale(${1 - .05 * k})`;
    const stepBack = (i, t) => cards.slice(0, i).forEach((c, j) => {
      const k = i - j;
      A(c, [{ transform: pose(k - 1) }, { transform: pose(k) }], { duration: REV, delay: T(t), easing: CUT, fill: 'forwards' });
      A(c.querySelector('.icx-dim'), [{ opacity: Math.min(.55 * (k - 1), .8) }, { opacity: Math.min(.55 * k, .8) }], { duration: REV, delay: T(t), easing: CUT, fill: 'forwards' });
      if (k >= 2) at(T(t + REV), () => (c.style.visibility = 'hidden'));
    });
    if (withDeck) {
      cards.forEach((c, i) => {
        const t = S + i * STEP;
        A(c, [{ clipPath: `inset(100% 0 0 0 round ${R}px)` }, { clipPath: `inset(0 0 0 0 round ${R}px)` }], { duration: REV, delay: T(t), easing: CUT });
        A(c, [{ translate: `0 ${4 * H / 100}px` }, { translate: '0 0' }], { duration: REV, delay: T(t), easing: CUT });
        stepBack(i, t);
      });
    } else cards.forEach((c) => (c.style.display = 'none'));
    const g = withDeck ? geo() : null, tLast = S + cards.length * STEP;
    let I, F, s0, tx, ty, lx0, lw, vh0;
    if (g) {
      ({ I, F } = g);
      lx0 = F.l - I.left; lw = F.r - F.l; s0 = cw / lw; tx = dx - I.left - s0 * lx0; ty = dy - I.top; vh0 = Math.min(ch / s0, I.height);
      Object.assign(land.style, { left: I.left + 'px', top: I.top + 'px', width: I.width + 'px', height: I.height + 'px', display: 'block' });
      const rgt = I.width - lx0 - lw, r0 = (R / s0).toFixed(2);
      A(land, [{ transform: `translate(${tx}px,${ty + 4 * H / 100}px) scale(${s0})`, clipPath: `inset(${vh0}px ${rgt}px ${I.height - vh0}px ${lx0}px round ${r0}px)` },
        { transform: `translate(${tx}px,${ty}px) scale(${s0})`, clipPath: `inset(0px ${rgt}px ${I.height - vh0}px ${lx0}px round ${r0}px)` }], { duration: REV, delay: T(tLast), easing: CUT });
      stepBack(cards.length, tLast);
      // a landing card shorter than the deck would leave the older cards hanging out below it
      if (vh0 * s0 < ch - 2) cards.forEach((c) => A(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: T(tLast), easing: 'linear', fill: 'forwards' }));
    } else land.remove();

    // 3. hand-off: the wordmark flies to the header, the navy wipes down, the dashboard drops into the hero
    const tFlip = withDeck ? tLast + 20 : 900, tL = withDeck ? tLast + 300 : 1000, FLIP = 700;
    at(T(tFlip), () => {
      const t = target(), r = wm.getBoundingClientRect();
      if (t) {
        A(wm, [{ transform: 'none' }, { transform: `translate(${t.x - r.left}px,${t.y - r.top}px) scale(${t.w / r.width})` }], { duration: FLIP, easing: MOVE });
        // white letters while over navy, dark ones once the wipe has uncovered the header band
        A(wm.querySelector('.icx-dark'), [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: tL - tFlip + 170, easing: 'linear' });
      } else A(wm, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'linear' });
      A(d.querySelector('.hdr .nav-r') || el, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: FLIP - 100, easing: 'linear' });
      at(FLIP, handoff);
    });
    at(T(tL), () => {
      el.style.pointerEvents = 'none'; doReveal();
      A(bg, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }], { duration: 850, easing: WIPE });
      cards.forEach((c) => A(c, [{ opacity: 0 }], { duration: 200, easing: 'linear', fill: 'forwards' }));
      if (g) {
        const g2 = geo() || g, J = g2.I, G = g2.F, r1 = g2.rad, dxI = J.left - I.left, dyI = J.top - I.top;
        A(land, [{ transform: `translate(${tx}px,${ty}px) scale(${s0})` }, { transform: `translate(${dxI}px,${dyI}px) scale(${J.width / I.width})` }], { duration: 850, easing: MOVE });
        const r0 = (R / s0).toFixed(2), k = I.width / J.width;
        A(land, [{ clipPath: `inset(0px ${I.width - lx0 - lw}px ${I.height - vh0}px ${lx0}px round ${r0}px ${r0}px ${r0}px ${r0}px)` },
          { clipPath: `inset(${(G.t - J.top) * k}px ${(J.right - G.r) * k}px ${(J.bottom - G.b) * k}px ${(G.l - J.left) * k}px round ${r1 * k}px ${r1 * k}px 0px 0px)` }], { duration: 850, easing: MOVE });
        // ease into the hero's resting look (soft, 70%) over the whole flight, then hand over to the real image
        const rest = getComputedStyle(heroImg), blur = rest.filter === 'none' ? 'blur(0px)' : rest.filter;
        A(land.firstElementChild, [{ opacity: 1, filter: blur.replace(/[\d.]+px/, '0px') }, { opacity: rest.opacity, filter: blur }], { duration: 850, easing: MOVE });
        A(land, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay: 850, easing: 'linear' });
      }
      at(1010, cleanup);
    });
  };

  el.addEventListener('click', finish);
  addEventListener('keydown', onKey, true);
  at(6000, finish);
  const deckReady = Promise.all([...el.querySelectorAll('.icx-c img, .icx-land img')].map((i) => i.decode())).then(() => true, () => false);
  const wait = new Promise((r) => setTimeout(() => r(false), 700));
  Promise.race([deckReady, wait]).then((ok) => { if (!ended) requestAnimationFrame(() => run(!!ok)); });
}
