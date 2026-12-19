// intro "logo" (r24): dibujo de la C → nombre → la pantalla se abre en dos hojas → el logo vuela al del header. Una vez por sesión.
const RUNS = [[114,139],[156,186],[206,230],[253,272],[291,295],[318,344],[365,385],[406,430],[449,471],[486,517],[535,553],[572,590],[605,632]];
const ARCS = ['M100.1 23.9A54 54 0 1 0 100.1 96.1', 'M87.5 35.2A37 37 0 1 0 87.5 84.8', 'M74.9 46.6A20 20 0 1 0 74.9 73.4'];
const DRAW = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.23,1,.32,1)', DOOR = 'cubic-bezier(.76,0,.24,1)', MOVE = 'cubic-bezier(.77,0,.175,1)';

export function mountIntro(root) {
  const html = document.documentElement, d = document;
  const reveal = () => root.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true }));
  const done = () => { html.dataset.intro = 'done'; root.dispatchEvent(new CustomEvent('intro:exit', { bubbles: true })); };
  let seen = false; try { seen = !!sessionStorage.getItem('cf-intro'); } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches || d.visibilityState === 'hidden') { reveal(); done(); root.remove(); return; }
  try { sessionStorage.setItem('cf-intro', '1'); } catch (e) {}
  html.dataset.intro = 'active';

  const base = new URL('../../', import.meta.url).href;
  const el = d.createElement('div'); el.className = 'lx'; el.setAttribute('aria-hidden', 'true');
  const ns = 'http://www.w3.org/2000/svg';
  el.innerHTML = `<div class="lx-d t"></div><div class="lx-d b"></div><i class="lx-seam"></i><div class="lx-logo">
    <svg class="lx-mk" viewBox="0 0 120 120"><defs><mask id="lxm" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">${ARCS.map((p) => `<path d="${p}" pathLength="1" fill="none" stroke="#fff" stroke-width="16" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</mask></defs>
    <image href="${base}logo-white.png" x="0" y="0" width="632" height="119" mask="url(#lxm)"/></svg>
    ${RUNS.map(([a, b]) => `<span class="lx-ch" style="left:${a - 1}em;width:${b - a + 2}em"><i style="background-position:${1 - a}em 0"></i></span>`).join('')}
    <img class="lx-dark" src="${base.replace('intro/', '')}img/logo.png" alt=""></div>
    <button class="lx-skip" type="button" tabindex="-1">Skip intro</button>`;
  root.append(el);
  const logo = el.querySelector('.lx-logo'), dark = el.querySelector('.lx-dark'), arcs = [...el.querySelectorAll('mask path')], chars = [...el.querySelectorAll('.lx-ch i')];
  const [top, bot] = el.querySelectorAll('.lx-d'), anims = [];
  const A = (node, kf, o) => { const a = node.animate(kf, { fill: 'both', ...o }); anims.push(a); return a; };
  let ended = false, timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  const target = () => {
    const img = d.querySelector('.hdr .nav-logo img');
    if (!img) return null;
    const r = img.getBoundingClientRect(), hdr = d.querySelector('.hdr'), dy = hdr ? -new DOMMatrixReadOnly(getComputedStyle(hdr).transform).m42 : 0;
    return r.width ? { x: r.left, y: r.top + dy, w: r.width } : null;
  };

  const land = () => {
    html.classList.add('lx-now'); done();
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('lx-now')));
  };
  const finish = () => {
    if (ended) return; ended = true;
    timers.forEach(clearTimeout); anims.forEach((a) => { try { a.finish(); } catch (e) {} });
    reveal(); land(); el.remove(); root.remove(); removeEventListener('keydown', finish, true);
  };

  const run = () => {
    el.classList.add('on');
    arcs.forEach((p, i) => A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 620, delay: 80 + i * 90, easing: DRAW }));
    A(el.querySelector('.lx-mk'), [{ transform: 'rotate(-28deg)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 820, delay: 80, easing: OUT });
    chars.forEach((c, i) => A(c, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 560, delay: 480 + i * 26, easing: OUT }));
    // the screen opens: two doors part from the seam, the hero rises behind them
    at(1380, () => {
      el.classList.add('go'); el.style.pointerEvents = 'none'; reveal();
      A(el.querySelector('.lx-seam'), [{ opacity: 0, transform: 'scaleX(.2)' }, { opacity: 1, transform: 'scaleX(1)', offset: .35 }, { opacity: 0, transform: 'scaleX(1)' }], { duration: 520, easing: OUT });
      A(d.querySelector('.hdr .nav-r') || el, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 760, easing: 'linear' });
      A(top, [{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 900, delay: 60, easing: DOOR });
      A(bot, [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 900, delay: 60, easing: DOOR });
      const t = target(), r = logo.getBoundingClientRect();
      if (t) {
        const s = t.w / r.width;
        logo.style.left = r.left + 'px'; logo.style.top = r.top + 'px'; logo.style.transform = 'none';
        A(logo, [{ transform: 'none' }, { transform: `translate(${t.x - r.left}px,${t.y - r.top}px) scale(${s})` }], { duration: 820, easing: MOVE });
        A(dark, [{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 260, easing: 'linear' });
      } else A(logo, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'linear' });
      at(830, land);
      at(980, () => { ended = true; removeEventListener('keydown', finish, true); el.remove(); root.remove(); });
    });
  };

  el.addEventListener('click', finish);
  addEventListener('keydown', finish, true);
  at(6000, finish);
  const img = new Image(); img.src = `${base}logo-white.png`;
  Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 700))]).then(() => requestAnimationFrame(run));
}
