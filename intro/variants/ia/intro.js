// intro "ia" — Through the C: the wordmark draws on navy, then the camera dives into the C and the site opens from its centre.
// letters: vector trace of logo-full.png (632x119 space), one entry per letter run: [path, bbox].
const L = [['M126.6 45.2 124.6 45.9 123 46.1 121.9 46.8 120.9 47.2 119.4 48.1 118.1 49.2 116.2 51.4 115.2 53.1 114.1 55.6 113.9 57.6 114.1 63.7 114.3 64.4 114.9 65.4 115.2 66.4 117.1 69.1 120.1 71.7 121.7 72.7 125.2 73.9 131.7 73.9 133.2 73.1 134.4 72.9 135.4 72.2 136.5 71.8 138.2 70.2 138.6 69.8 138.6 69.2 137.4 68.1 136.4 67.9 133.8 69.7 132.2 70.1 130.9 70.9 130.2 71.0 126.1 70.9 124.8 70.2 123.6 69.9 121.7 68.8 119.3 66.5 118 64.3 117.8 63.3 117.1 61.6 117 58.0 117.8 56.0 118.1 54.7 120.1 52.1 122.3 50.1 123.2 49.8 124.6 48.9 127.6 48.4 129.4 48.4 132.6 49.0 134.6 50.1 136.3 51.5 136.9 51.6 137.8 50.9 138.6 49.8 138.4 49.1 137.5 48.2 136.4 47.8 135.8 47.2 134.8 46.8 133.5 46.1 132.2 45.9 129.3 45.1Z',[113.9, 45.1, 138.6, 73.9]],['M165.8 46.1 164.3 46.9 163.3 47.2 161.8 48.4 159.3 50.8 158.1 52.4 157.2 54.1 156.9 55.9 156.3 56.9 156.1 57.6 156.1 61.4 156.8 63.5 157.1 64.9 159.1 68.5 161.3 70.8 164.3 72.7 165.8 73.1 167.2 73.8 168.1 73.9 172.1 74.0 174.8 73.8 176.2 73.1 177.6 72.7 180.6 70.8 182.8 68.5 184.7 65.4 185.8 61.5 185.8 57.6 185.1 55.8 184.8 54.2 183.8 52.3 181.4 49.3 178.6 47.2 177.6 46.9 176.4 46.1 174.4 45.8 172.3 45.1 169.6 45.1 167.5 45.8ZM167.1 49.0 169.8 48.4 171.5 48.4 175.4 49.1 177.2 50.2 178.9 51.5 180.8 53.9 181.9 56.2 182.1 57.9 182.1 62.1 181.9 63.2 181.2 64.4 180.8 65.6 177.6 68.9 176.3 69.8 174.9 70.2 173.6 70.9 168.7 70.9 165.9 69.8 164.3 68.9 162 66.6 161.2 65.5 160.1 63.2 159.8 59.1 160.1 56.1 161.2 53.9 162.2 52.6 164.8 50.2Z',[156.1, 45.1, 185.8, 74.0]],['M206.9 45.9 206.5 46.8 206.5 72.2 206.8 73.5 207.5 73.9 209 73.9 209.6 73.8 209.9 73.0 209.9 52.6 210.1 52.1 210.6 51.9 210.9 52.2 216.1 59.6 217.7 61.5 218.2 62.5 219.8 64.4 221.1 66.5 222.8 68.4 226.1 73.2 226.6 73.7 227.4 73.9 229.6 73.8 230 73.0 230 46.7 229.8 45.9 229.2 45.5 227.8 45.5 227.2 45.9 226.9 46.7 227 67.2 226.6 67.8 226.2 67.7 224.7 65.4 223.1 63.6 215.8 53.3 212.1 48.6 210.8 46.5 210.1 45.9 209.2 45.5 207.8 45.5Z',[206.5, 45.5, 230.0, 73.9]],['M271.4 45.9 270.2 45.5 254.8 45.5 254.2 45.7 253.7 46.2 253.5 46.8 253.5 72.2 253.6 73.2 254.1 73.8 256 73.9 256.6 73.8 256.9 73.3 256.9 62.6 257.3 61.9 257.8 61.8 269.2 61.8 269.8 61.5 270 60.5 270 59.7 269.8 59.2 269.2 58.9 257.8 59.0 257.2 58.8 256.9 58.4 256.9 49.6 257.1 49.1 257.8 48.8 270.7 48.8 271.6 48.2 271.8 47.4 271.8 46.4Z',[253.5, 45.5, 271.8, 73.9]],['M292.6 45.5 291.6 45.9 291.1 46.6 291.1 72.6 291.2 73.2 291.6 73.7 292.4 73.9 293.6 73.9 294.6 73.5 294.8 72.6 294.8 46.6 294.4 45.9 293.6 45.6Z',[291.1, 45.5, 294.8, 73.9]],['M318.6 45.9 318.1 46.6 318.1 72.6 318.4 73.5 319.4 73.9 332.5 73.8 333.2 73.6 334.4 73.0 335.8 72.8 337.4 71.9 339.1 70.6 341.5 68.2 342.7 66.6 343 65.4 343.8 64.2 343.9 63.2 343.9 55.8 343.1 54.4 342.9 53.3 341.8 51.4 338.5 48.2 336.6 47.1 335.6 46.8 334.1 46.0 332.7 46.0 330.1 45.5 319.8 45.5ZM322.2 48.9 322.8 48.8 331.1 48.8 333.2 49.1 335.5 50.2 336.6 51.0 338.9 53.3 339.8 54.9 340.9 58.0 340.9 61.6 340.2 63.1 339.9 64.3 338.8 66.2 336.2 68.8 334.3 69.9 333.1 70.1 330.9 70.9 322.8 71.0 321.9 70.5 321.8 70.2 321.8 49.8Z',[318.1, 45.5, 343.9, 73.9]],['M365.4 45.8 365 46.5 365 73.0 365.2 73.6 365.9 73.9 384 73.9 384.6 73.8 384.9 73.0 384.9 71.6 384.4 71.0 369.7 71.0 368.8 70.8 368.4 70.2 368.4 61.7 368.8 61.1 369.4 60.9 381.6 60.9 382.1 60.8 382.6 60.4 382.8 59.6 382.6 58.5 382.1 58.1 381.6 58.0 369.4 58.0 368.8 57.8 368.4 57.2 368.4 49.7 368.9 49.0 369.8 48.8 383.3 48.8 383.9 48.6 384.3 47.9 384.4 46.7 384.2 46.2 383.8 45.7 383.2 45.5 366.7 45.5Z',[365.0, 45.5, 384.9, 73.9]],['M406.6 45.9 406.1 46.6 406.1 72.6 406.4 73.5 407 73.9 408.6 73.9 409.4 73.7 409.8 73.1 409.8 53.0 409.9 52.5 410.1 52.2 410.5 52.2 410.9 52.6 412.1 54.5 412.9 55.4 415.1 58.6 418.8 63.4 420.2 65.5 426.4 73.8 426.9 73.9 429 73.9 429.6 73.8 429.9 73.0 429.9 46.5 429.7 45.9 429 45.6 427.4 45.6 426.9 45.9 426.5 46.8 426.6 66.8 426.4 67.2 426.1 67.2 424.9 66.4 423.7 64.4 422.1 62.6 420.8 60.4 416.2 54.4 415.7 53.4 414.1 51.5 412.8 49.4 411.1 47.6 410.6 46.6 409.7 45.8 409.1 45.6 407.7 45.5Z',[406.1, 45.5, 429.9, 73.9]],['M449.9 45.9 449.5 46.7 449.6 47.9 450.2 48.7 450.6 48.8 457.2 48.8 458.1 49.0 458.5 49.5 458.6 73.0 458.8 73.5 459.5 73.9 461.3 73.9 461.8 73.6 461.9 73.0 462 49.4 462.3 48.9 462.8 48.8 470.4 48.8 470.8 48.5 470.9 48.0 470.9 46.1 470.2 45.5 450.8 45.5Z',[449.5, 45.5, 470.9, 73.9]],['M498.8 45.8 498.1 46.5 497.9 47.5 497.1 48.7 496.8 49.9 496.2 50.7 495.8 52.2 494.1 55.5 493.8 56.7 493.1 57.8 492.9 58.9 492.1 60.2 491.8 61.4 491.1 62.5 490.9 63.4 490.1 64.6 489.8 65.9 489.2 66.7 488.9 67.9 488.1 69.2 487.9 70.2 487.1 71.6 486.6 73.2 486.8 73.6 487.5 73.9 491.6 73.9 492.4 73.7 492.7 73.4 493.1 72.1 493.8 70.8 494.2 69.3 494.8 68.5 495.6 67.9 507.4 67.9 507.9 68.2 508.7 69.5 509.2 71.2 509.9 72.4 510.2 73.4 510.6 73.8 511.3 73.9 515.6 73.9 516.3 73.8 516.5 73.1 515.8 71.2 515.1 69.9 514.8 68.7 514 67.6 513.8 66.4 512.1 63.2 511.8 61.7 511 60.6 510.8 59.6 510.1 58.4 509.9 57.4 509.1 56.2 508.8 55.0 508 53.6 507.8 52.7 507.1 51.5 506.9 50.5 506.1 49.4 505.9 48.2 504.8 46.2 504.2 45.7 503.2 45.5 499.8 45.5ZM501.4 52.9 501.8 53.1 502.1 53.6 502.2 54.4 502.9 55.4 503.1 56.5 503.8 57.8 504.1 59.1 504.9 60.4 505.1 61.2 505.6 62.2 505.6 62.6 505.3 62.9 504.4 63.0 497.6 62.9 497.2 62.7 497.2 62.2 497.8 61.3 498 60.3 498.8 58.9 499.1 57.6 499.9 56.4 500.1 55.2 500.7 54.3 500.9 53.6Z',[486.6, 45.5, 516.5, 73.9]],['M535.4 45.6 535.1 46.1 534.9 46.7 534.9 73.0 535.1 73.6 535.6 73.9 552 73.9 552.6 73.8 552.9 73.0 552.9 69.5 552.7 68.9 552.2 68.6 541.7 68.6 541.1 68.1 540.9 67.6 540.9 46.5 540.7 45.9 540 45.6 535.8 45.5Z',[534.9, 45.5, 552.9, 73.9]],['M572.4 45.6 572.1 46.1 571.9 46.7 571.9 73.0 572.1 73.6 572.6 73.9 588.6 73.9 589.4 73.7 589.7 73.2 589.8 72.6 589.8 69.6 589.6 69.1 588.9 68.6 588.2 68.5 578.7 68.6 578 68.1 577.8 67.2 577.8 46.6 577.4 45.9 576.6 45.6 572.8 45.5Z',[571.9, 45.5, 589.8, 73.9]],['M605.9 45.8 605.6 46.1 605.6 46.6 606.1 47.7 606.8 48.4 607.1 49.5 607.9 50.6 608.2 51.6 608.8 52.3 609.2 53.4 610.8 55.9 611.2 56.9 611.7 57.5 612.1 58.5 613.7 61.1 614.1 62.4 615.1 63.7 615.6 65.6 615.5 72.2 615.8 73.5 616.5 73.9 620.6 73.9 621.4 73.7 621.7 73.2 621.8 72.6 621.8 64.6 622 63.6 622.8 62.5 623.2 61.4 623.9 60.5 626.1 56.1 626.7 55.4 627.1 54.2 627.7 53.5 628.2 52.1 628.7 51.6 629.1 50.4 629.8 49.6 630.2 48.4 630.8 47.7 631.2 46.8 631.1 46.1 630.8 45.7 630.2 45.5 626.8 45.5 625.6 46.0 619.1 57.3 618.6 57.8 618.4 57.8 618 57.4 616.8 54.9 615.2 52.5 614.8 51.4 614.1 50.8 613.7 49.7 611.4 46.0 610.2 45.5 606.7 45.5Z',[605.6, 45.5, 631.2, 73.9]]];
const K = 0.7431, Q = 0.6691, CX = 59.5, CY = 59.5;
const ARCS = [55, 38, 21].map((r) => `M${(CX + r * K).toFixed(2)} ${(CY - r * Q).toFixed(2)}A${r} ${r} 0 1 0 ${(CX + r * K).toFixed(2)} ${(CY + r * Q).toFixed(2)}`);
const DRAW = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.16,1,.3,1)', DIVE = 'cubic-bezier(.7,0,.2,1)';
const HOLE = 21 - 4.7; // inner arc radius minus half stroke, in logo units

const svg = `<svg class="ia-wm" viewBox="0 0 632 119" overflow="visible"><defs>
  <linearGradient id="ia-gm" gradientUnits="userSpaceOnUse" x1="0" x2="101"><stop offset="0" stop-color="#1d56bc"/><stop offset="1" stop-color="#37a9e1"/></linearGradient>
  ${L.map(([d], i) => `<path id="ia-l${i}" d="${d}"/>`).join('')}
  ${L.map(([, b], i) => `<clipPath id="ia-c${i}"><rect x="${b[0] - 1}" y="${b[1] - 1}" width="${b[2] - b[0] + 2}" height="${b[3] - b[1] + 2}"/></clipPath>`).join('')}
</defs>
  <g class="ia-mk">${ARCS.map((d) => `<path d="${d}" pathLength="1" fill="none" stroke="url(#ia-gm)" stroke-width="9.4" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}</g>
  <g class="ia-txt">${L.map((_, i) => `<g clip-path="url(#ia-c${i})"><use class="ia-ch" href="#ia-l${i}" fill="${i >= 9 ? '#2f74f5' : '#7f90bd'}"/></g>`).join('')}</g>
</svg>`;

export function mountIntro(root) {
  const html = document.documentElement, d = document;
  // the page preloads both logo PNGs for this key; requesting them here keeps the preloads used
  ['intro/logo-white.png', 'intro/logo-full.png'].forEach((s) => { const i = new Image(); i.decoding = 'async'; i.src = s; });
  const reveal = () => root.dispatchEvent(new CustomEvent('intro:reveal', { bubbles: true }));
  const done = () => { html.dataset.intro = 'done'; root.dispatchEvent(new CustomEvent('intro:exit', { bubbles: true })); };
  let seen = false; try { seen = !!sessionStorage.getItem('cf-intro'); } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches || d.visibilityState === 'hidden') { reveal(); done(); root.remove(); return; }
  try { sessionStorage.setItem('cf-intro', '1'); } catch (e) {}
  html.dataset.intro = 'active';

  const el = d.createElement('div'); el.className = 'ia'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="ia-hole"></div><div class="ia-glow"></div>${svg}<div class="ia-band"></div><button class="ia-skip" type="button" tabindex="-1">Skip intro</button>`;
  root.append(el);
  const wm = el.querySelector('.ia-wm'), hole = el.querySelector('.ia-hole'), band = el.querySelector('.ia-band'), glow = el.querySelector('.ia-glow');
  const chars = [...wm.querySelectorAll('.ia-ch')], timers = [];
  const A = (node, kf, o) => node.animate(kf, { fill: 'both', ...o });
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  let ended = false;

  const cleanup = () => { ended = true; timers.forEach(clearTimeout); removeEventListener('keydown', onKey, true); el.remove(); root.remove(); };
  // click / Esc / Enter / Space: the sheet fades in 400ms and the page is handed over
  const finish = () => {
    if (ended) return; ended = true;
    timers.forEach(clearTimeout); el.style.pointerEvents = 'none';
    reveal(); done();
    el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
    setTimeout(cleanup, 400);
  };
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { if (e.key === ' ') e.preventDefault(); finish(); } };

  const run = () => {
    el.classList.add('on');
    const r = wm.getBoundingClientRect(), u = r.width / 632;
    const mx = r.left + CX * u, my = r.top + CY * u;
    // arcs: invisible until their own start, so no stray caps
    wm.querySelectorAll('.ia-mk path').forEach((p, i) => A(p, [{ strokeDashoffset: 1, opacity: 0 }, { opacity: 1, offset: 0.04 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 640, delay: 60 + i * 70, easing: DRAW }));
    A(wm.querySelector('.ia-mk'), [{ transform: 'rotate(-28deg)' }, { transform: 'none' }], { duration: 900, delay: 60, easing: OUT });
    // letters rise from fully inside their clip boxes
    chars.forEach((c, i) => { const b = L[i][1]; A(c, [{ transform: `translateY(${(b[3] - b[1]) * 1.1 + 2}px)` }, { transform: 'none' }], { duration: 600, delay: 160 + i * 26, easing: OUT }); });
    // scan: a soft light band sweeps the wordmark and leaves the letters white
    const s0 = 620, sd = 560, x0 = r.left - innerWidth * 0.14, x1 = r.right;
    band.style.top = `${my}px`;
    A(band, [{ transform: `translate(${x0}px,-50%) skewX(-14deg)`, opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { transform: `translate(${x1}px,-50%) skewX(-14deg)`, opacity: 0 }], { duration: sd, delay: s0, easing: 'cubic-bezier(.45,0,.4,1)' });
    chars.forEach((c, i) => { if (i >= 9) return; const cx = r.left + (L[i][1][0] + L[i][1][2]) / 2 * u, k = (cx - x0) / (x1 - x0); A(c, [{ fill: '#7f90bd' }, { fill: '#fff' }], { duration: 160, delay: s0 + sd * Math.min(1, k * 1.05), easing: 'linear' }); });
    A(glow, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 200, easing: 'ease-out' });

    // dive: the camera falls into the C; the site opens from the centre of its inner arc
    const t0 = 1100, dur = 1200;
    hole.style.left = `${mx}px`; hole.style.top = `${my}px`;
    const far = Math.hypot(Math.max(mx, innerWidth - mx), Math.max(my, innerHeight - my));
    const r0 = HOLE * u, S = (far / r0) * 1.08, N = 12;
    const zk = [], hk = [];
    for (let j = 0; j <= N; j++) { const s = Math.pow(S, j / N); zk.push({ transform: `scale(${s})`, offset: j / N }); hk.push({ width: `${2 * r0 * (s - 1)}px`, height: `${2 * r0 * (s - 1)}px`, offset: j / N }); }
    at(t0, () => {
      el.style.pointerEvents = 'none'; el.classList.add('go'); reveal();
      wm.style.transformOrigin = `${CX * u}px ${CY * u}px`;
      A(wm, zk, { duration: dur, easing: DIVE });
      A(hole, hk, { duration: dur, easing: DIVE });
      A(wm.querySelector('.ia-txt'), [{ opacity: 1 }, { opacity: 0 }], { duration: dur * 0.16, easing: 'linear' });
      A(glow, [{ opacity: 1 }, { opacity: 0 }], { duration: dur * 0.6, easing: 'ease-in' });
      at(dur - 20, done);
      at(dur + 60, cleanup);
    });
  };

  el.addEventListener('click', finish);
  addEventListener('keydown', onKey, true);
  at(6000, finish);
  requestAnimationFrame(run);
}
