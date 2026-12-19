// intro "ib": the C draws, the name snaps in beside it, then the C's centre opens as an iris onto the hero. Once per session.
const GLYPHS = ["M126.6 45.3 124.6 45.9 123.1 46.2 120.8 47.3 119.5 48.2 117.9 49.5 116.2 51.6 115.1 53.4 114.3 55.1 114.1 55.8 114 57.2 114 62.3 114.1 63.5 114.3 64.2 115.3 66.3 116.7 68.4 117.5 69.4 118.6 70.4 120.5 71.9 122 72.7 124.3 73.6 125 73.8 126 73.9 129.8 73.9 131.5 73.8 132.2 73.6 134.6 72.6 137 71.2 137.9 70.5 138.3 69.9 138.4 69.4 138.1 68.8 137.4 68.2 137 68 136.6 68 136 68.2 133.6 69.8 132 70.3 130.7 70.9 129.9 71 127.1 71 126 70.8 123.4 69.8 121.8 68.9 121.2 68.4 119.6 66.8 119.1 66.2 118.1 64.5 117 61.4 116.9 60.5 116.9 58.3 117.2 57.4 118.1 54.6 119 53.2 120.3 51.7 121.6 50.6 122.5 50 124.7 48.9 127 48.4 128.6 48.3 130 48.5 132.6 49 134.5 50.1 135.8 51 136.5 51.3 136.9 51.3 137.4 51.1 137.8 50.6 138.2 50 138.3 49.6 138.2 49.2 137.6 48.5 135.6 47.2 133.6 46.2 129.3 45.2 127.7 45.2Z","M169.6 45.2 165.7 46.2 163.3 47.4 162.1 48.2 161.2 48.9 159.2 51 158.2 52.4 157.4 54 156.8 55.8 156.4 57 156.2 58 156.2 61.4 157.2 64.9 158.4 67.2 159.6 68.9 161.3 70.6 162.4 71.4 164.6 72.7 166.7 73.5 167.6 73.8 169.2 73.9 173 73.9 174.2 73.8 175.1 73.5 177.3 72.7 179.3 71.5 180.7 70.5 182.3 68.9 183 68 183.6 67.1 184.7 65.1 185.6 62.2 185.7 61.2 185.7 57.6 184.6 54.1 183.9 52.6 181.8 49.9 180.2 48.5 178.6 47.4 176 46.1 172.2 45.2ZM169.7 48.4 171.3 48.3 174.9 49 175.8 49.4 178.1 50.8 179.4 52 180.6 53.7 181.8 56 182.1 57 182.2 58.7 182.2 60.9 182.1 62.1 181.8 63.4 180.7 65.7 179.2 67.4 177.4 69 176.1 69.8 173.8 70.8 173.2 71 169.4 71 168.5 70.9 166 69.8 164.5 69 163.5 68.2 162.7 67.4 161.3 65.6 160.2 63.4 159.8 62.1 159.7 60.9 159.7 58.7 159.9 56.6 160.2 55.8 161.3 53.6 162.2 52.5 163.3 51.4 164.8 50.1 166.9 49.1Z","M229.4 45.8 229.1 45.7 228.6 45.5 227.8 45.7 227.3 46.1 227 46.8 227 66.2 226.8 67 226.7 67.3 226.4 67.4 226 67.3 225.3 66.6 210.6 46.4 209.7 45.8 209 45.6 207.7 45.6 207.3 45.8 206.9 46.1 206.7 46.6 206.6 47.2 206.6 72.2 206.7 73 207.1 73.5 207.5 73.7 208.1 73.9 209 73.8 209.6 73.4 209.8 72.8 209.9 71.6 209.9 54.7 209.8 53.8 210 52.7 210.2 52.4 210.5 52.3 210.9 52.4 211.5 53.1 224.2 70.6 226.2 73.2 227 73.7 228.1 73.9 229.1 73.8 229.7 73.4 229.8 73 229.9 72.4 229.9 47.1 229.8 46.4Z","M271 45.8 270.5 45.6 270 45.6 255.1 45.6 254.3 45.8 253.8 46.3 253.7 46.7 253.6 47.3 253.6 72.3 253.8 73.1 254.2 73.6 255.1 73.9 255.9 73.8 256.5 73.5 256.8 73 256.9 71.8 256.8 63.4 257 62.6 257.3 62 257.7 61.8 258.2 61.7 268.8 61.7 269.2 61.6 269.6 61.3 269.8 60.9 269.9 60.4 269.9 59.8 269.6 59.4 269.3 59.1 268.9 59 258.3 59 257.7 58.9 257.3 58.7 257 58.2 256.8 57.3 256.9 56.2 256.8 50.5 256.9 49.7 257.1 49.3 257.6 48.8 258.2 48.7 269.7 48.7 270.4 48.6 270.9 48.5 271.3 48.2 271.6 47.4 271.7 47 271.6 46.5 271.3 46.1Z","M292.9 45.6 292.3 45.7 291.7 46 291.4 46.4 291.2 47.1 291.2 72 291.3 72.9 291.6 73.5 292.2 73.8 293.1 73.8 293.8 73.7 294.3 73.5 294.6 73 294.7 72.3 294.7 47.4 294.6 46.7 294.3 46 293.6 45.7Z","M318.7 46 318.3 46.6 318.2 47.4 318.2 72.1 318.3 72.8 318.6 73.4 319.1 73.7 320.3 73.9 329.8 73.9 331.9 73.8 332.9 73.6 334.2 73 336.1 72.5 337.8 71.5 339.5 70.2 341.1 68.5 342.6 66.5 343.6 64 343.9 62.6 343.9 57.1 343.8 55.9 342.6 53.1 341.8 51.7 341.2 50.9 339.2 48.9 338.2 48.1 336.6 47.2 334.1 46.1 332.6 46 330.5 45.6 319.8 45.6 319.2 45.7ZM322.3 49 322.7 48.8 323.2 48.7 330.3 48.7 333 49 335.2 50 336.3 50.8 337.8 52.1 338.9 53.4 339.8 55 340.8 57.6 341 58.7 341 61.3 340.8 62 339.8 64.5 338.9 66.1 338.3 66.8 336.3 68.7 334.4 69.8 331.4 70.8 330.5 71 323.1 71 322.4 70.8 322 70.5 321.8 70 321.7 69.5 321.7 50.3 321.9 49.5Z","M365.6 45.9 365.4 46.1 365.2 46.5 365 47.6 365 71.8 365.1 72.9 365.3 73.3 365.8 73.7 367.1 73.9 382.8 73.9 383.9 73.8 384.3 73.6 384.7 73.1 384.9 72.2 384.6 71.5 384.4 71.2 384 71 369.8 71 369.1 70.8 368.6 70.5 368.4 70 368.3 69.4 368.3 62.3 368.5 61.6 368.9 61.2 369.3 61 369.8 60.9 380.9 60.9 381.7 60.8 382.2 60.5 382.5 60.1 382.6 59.5 382.5 58.8 382.2 58.4 381.7 58.1 380.9 58 369.8 58 369.3 57.9 368.9 57.7 368.4 57.2 368.3 56.5 368.3 50.4 368.4 49.8 368.6 49.4 369.1 48.9 369.9 48.7 383.1 48.6 383.8 48.3 384.1 47.8 384.3 46.9 384 46.2 383.5 45.8 382.7 45.6 366.6 45.6 366.1 45.6Z","M406.7 46 406.3 46.6 406.2 47.4 406.2 72.1 406.3 72.8 406.6 73.4 406.9 73.6 407.3 73.8 408.7 73.8 409.3 73.4 409.6 72.6 409.7 53.6 409.9 52.8 410.1 52.6 410.4 52.5 410.7 52.6 411.1 52.9 412.7 55.1 425.7 72.9 426.4 73.5 427.1 73.8 428.2 73.9 429 73.8 429.4 73.5 429.8 73 429.9 71.7 429.9 47.6 429.8 46.6 429.5 46.1 429.2 45.8 428.8 45.6 427.7 45.6 427 46 426.8 46.4 426.6 46.8 426.6 65.7 426.4 66.6 426.2 66.8 425.9 66.9 425.2 66.6 424.4 65.6 415.4 53.3 410.3 46.5 409.6 45.9 408.8 45.6 407.5 45.6Z","M450.5 45.7 449.9 46.2 449.7 46.6 449.6 47 449.6 47.5 449.8 48 450 48.3 450.4 48.5 451.2 48.7 457.2 48.7 458 49 458.5 49.7 458.6 50.6 458.6 72.6 458.9 73.3 459.4 73.7 460.2 73.9 461.1 73.7 461.5 73.5 461.7 73.2 461.9 71.9 461.9 51.5 461.8 50.5 462 49.6 462.3 49 463 48.7 469.5 48.7 470.1 48.6 470.5 48.4 470.8 47.9 470.9 47.1 470.8 46.4 470.6 46 470.3 45.8 469.7 45.6 451.3 45.6Z","M498.8 45.9 498.4 46.2 498.1 46.7 491.8 61.2 490.3 64.5 489.9 65.6 489.2 66.8 487.8 70.3 487.2 71.5 486.8 72.8 487 73.4 487.4 73.7 488.4 73.9 490.8 73.9 491.7 73.8 492.2 73.5 492.5 73.2 492.8 72.8 494.4 69.1 495 68.3 495.6 68 496.5 67.8 497.6 67.9 505.4 67.9 506.4 67.8 507.4 68 508.1 68.6 508.8 69.7 509.2 70.9 510.2 73 510.7 73.6 511.2 73.8 512.4 73.9 514.8 73.9 515.9 73.6 516.2 73.3 516.2 72.9 515.6 71.1 515.1 70.1 514.6 68.8 514 67.5 513.6 66.4 512.1 63.1 511.7 62 510.1 58.5 509.7 57.4 508 53.6 506.7 50.4 504.9 46.5 504.3 45.9 503.4 45.6 499.8 45.6ZM501.3 53.4 501.8 53.5 502.1 54 502.8 55.4 504.2 59 504.9 60.4 505.4 62.2 505.3 62.6 504.8 62.9 504 63 498.5 63 497.8 62.8 497.4 62.4 497.4 61.9 498 60.3 498.7 58.8 499.1 57.7 499.7 56.5 500.2 55.1 500.9 53.7Z","M535.6 45.8 535.1 46.3 535 47.1 535 72.3 535 72.9 535.2 73.3 535.7 73.7 536.6 73.9 550.8 73.9 551.9 73.8 552.3 73.6 552.6 73.3 552.8 72.9 552.9 72 552.9 70.5 552.7 69.4 552.5 69 552.1 68.8 551.3 68.6 542.3 68.6 541.6 68.4 541.1 67.9 541 67.5 540.9 67 540.9 47.7 540.8 46.6 540.4 45.9 539.7 45.6 536.2 45.6Z","M572.6 45.8 572.1 46.3 572 47.1 572 72.3 572 72.9 572.2 73.3 572.7 73.7 573.6 73.9 587.5 73.9 588.6 73.8 589.1 73.6 589.5 73.2 589.6 72.6 589.7 70.3 589.5 69.4 589.3 69 589 68.8 588.1 68.6 579.2 68.6 578.4 68.3 577.9 67.8 577.7 66.8 577.6 46.8 577.3 46 576.5 45.6 573.2 45.6Z","M606.3 45.8 606 46 605.8 46.4 605.9 46.8 606.1 47.4 607.8 50.3 608.4 51.7 610.8 55.9 615.2 64 615.4 64.9 615.6 66 615.6 72.4 615.8 73.2 616.3 73.7 617.3 73.9 619.7 73.9 621 73.6 621.5 73.2 621.7 72.4 621.7 65.1 622 63.7 630.8 47.5 631 46.8 630.9 46.1 630.6 45.8 630.1 45.6 627.3 45.6 626.3 45.7 625.6 46.1 625.1 46.7 619.6 56.4 619 57.2 618.5 57.4 618 57.2 617.5 56.5 612.7 48.1 611.5 46.2 610.9 45.8 610.2 45.6 607 45.6Z"]; // CONFIDENTALLY traced from img/logo.png (632×119 units)
const RAD = [54, 37, 20], DASH = 276 / 360; // the C's arcs as circles, 42° gap on the right, so their radius can grow
const DRAW = 'cubic-bezier(.65,0,.35,1)', OUT = 'cubic-bezier(.16,1,.3,1)', MOVE = 'cubic-bezier(.77,0,.175,1)', DROP = 'cubic-bezier(.7,0,.84,0)', IRIS = 'cubic-bezier(.86,0,.07,1)';
const MC = 59, MU = 114.3; // mark centre and size (120-unit box) inside the 632×119 logo

export function mountIntro(root) {
  const html = document.documentElement, d = document;
  ['logo-white', 'logo-full'].forEach((n) => { new Image().src = new URL(`../../${n}.png`, import.meta.url).href; }); // consumes the page's preloads
  const reveal = () => root.dispatchEvent(new Event('intro:reveal'));
  const exit = () => { html.dataset.intro = 'done'; root.dispatchEvent(new Event('intro:exit')); };
  let seen = false; try { seen = !!sessionStorage.getItem('cf-intro'); } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches || d.hidden) { reveal(); exit(); root.remove(); return; }
  try { sessionStorage.setItem('cf-intro', '1'); } catch (e) {}
  html.dataset.intro = 'active';

  const W = html.clientWidth || innerWidth, H = innerHeight, phone = W <= 600;
  const M = Math.round(phone ? W * .4 : Math.min(H * .34, W * .3));
  const L = phone ? W * .88 : Math.min(W * .64, 1240), u = L / 632;
  const lx = (W - L) / 2, ly = H / 2 - 59.5 * u;
  const dx = lx + MC * u - W / 2, dy = ly + MC * u - H / 2, ds = MU * u / M;
  const R = Math.hypot(W, H) / 2 + 40;
  const T = phone ? { rise: 18, hold: 1350, iris: 850 } : { rise: 26, hold: 1400, iris: 1000 };

  const el = d.createElement('div'); el.className = 'ib'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `--M:${M}px;--u:${u}px;--lx:${lx}px;--ly:${ly}px`;
  const grad = (i) => `<defs><linearGradient id="ibg${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="112" y2="0"><stop offset="0" stop-color="#1d56bc"/><stop offset=".55" stop-color="#2f86d8"/><stop offset="1" stop-color="#37a9e1"/></linearGradient></defs>`;
  el.innerHTML = `<div class="ib-f" style="--ib-x:${W / 2}px;--ib-y:${H / 2}px"></div><div class="ib-mk">${RAD.map((r, i) => `<svg class="ib-arc" viewBox="0 0 120 120" style="transform:rotate(${i % 2 ? -40 : 40}deg)">${grad(i)}<circle cx="60" cy="60" r="${r}" pathLength="1" transform="translate(0 120) scale(1 -1)" stroke="url(#ibg${i})" stroke-dashoffset="${-42 / 360}"/></svg>`).join('')}</div>
    <div class="ib-w"><svg viewBox="0 42 632 34" preserveAspectRatio="none">${GLYPHS.map((g) => `<path d="${g}"/>`).join('')}</svg></div>`;
  root.append(el);
  const field = el.querySelector('.ib-f'), mk = el.querySelector('.ib-mk'), arcs = [...el.querySelectorAll('.ib-arc')], paths = arcs.map((s) => s.firstElementChild.nextElementSibling), glyphs = [...el.querySelectorAll('.ib-w path')];
  const anims = [], timers = [];
  const A = (node, kf, o) => { const a = node.animate(kf, { fill: 'forwards', ...o }); anims.push(a); return a; };
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  let ended = false, revealed = false;
  const doReveal = () => { if (!revealed) { revealed = true; reveal(); } };

  const cleanup = () => { removeEventListener('keydown', onKey, true); timers.forEach(clearTimeout); el.remove(); root.remove(); };
  const finish = () => {
    if (ended) return; ended = true;
    timers.forEach(clearTimeout); el.style.pointerEvents = 'none';
    doReveal(); exit();
    el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' });
    setTimeout(() => { anims.forEach((a) => a.cancel()); cleanup(); }, 400);
  };
  const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } };

  const run = () => {
    el.classList.add('on');
    const lock = `translate(${dx}px,${dy}px) scale(${ds})`, cx = W / 2, cy = H / 2, h = T.hold, o = h + 200, ir = T.iris;
    // 1 · the three arcs draw outside-in, each unwinding from a counter-rotation
    paths.forEach((p, i) => A(p, [{ strokeDasharray: '0 1', opacity: 0 }, { opacity: 1, offset: .3 }, { strokeDasharray: `${DASH} ${1 - DASH}`, opacity: 1 }], { duration: 560, delay: i * 90, easing: DRAW }));
    arcs.forEach((s, i) => A(s, [{ transform: `rotate(${i % 2 ? -40 : 40}deg)` }, { transform: 'none' }], { duration: 900, delay: i * 90, easing: OUT, fill: 'both' }));
    // 2 · the mark tucks into the lockup while the name rises beside it
    A(mk, [{ transform: 'none' }, { transform: lock }], { duration: 560, delay: 480, easing: MOVE });
    A(field, [{ '--ib-x': `${cx}px`, '--ib-y': `${cy}px` }, { '--ib-x': `${cx + dx}px`, '--ib-y': `${cy + dy}px` }], { duration: 560, delay: 480, easing: MOVE });
    glyphs.forEach((g, i) => A(g, [{ transform: 'translateY(115%)' }, { transform: 'none' }], { duration: 560, delay: 600 + i * T.rise, easing: OUT }));
    // 3 · the name drops away, the mark returns to centre, and its core opens as an iris onto the hero
    glyphs.forEach((g, i) => A(g, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(115%)', opacity: 0 }], { duration: 220, delay: h + i * 8, easing: DROP }));
    A(mk, [{ transform: lock }, { transform: 'none' }], { duration: 420, delay: h + 120, easing: MOVE });
    A(field, [{ '--ib-x': `${cx + dx}px`, '--ib-y': `${cy + dy}px` }, { '--ib-x': `${cx}px`, '--ib-y': `${cy}px` }], { duration: 420, delay: h + 120, easing: MOVE });
    A(field, [{ '--ib-r': '-8px' }, { '--ib-r': `${R}px` }], { duration: ir, delay: o, easing: IRIS });
    // the arcs run ahead of the iris edge like aperture rings and leave the frame
    const far = R / (M / 120);
    [[1.62, 44], [1.4, 58], [1.2, 84]].forEach(([k, w], i) => {
      A(paths[i], [{ r: `${RAD[i]}px`, strokeWidth: 9.4 }, { r: `${far * k}px`, strokeWidth: w }], { duration: ir, delay: o, easing: IRIS });
      A(arcs[i], [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .5 }, { transform: `rotate(${i % 2 ? -18 : 18}deg)`, opacity: 0 }], { duration: ir, delay: o, easing: IRIS });
    });
    at(o, () => { doReveal(); el.classList.add('go'); });
    at(o + ir * .82, exit);
    at(o + ir + 60, () => { ended = true; cleanup(); });
  };

  el.addEventListener('click', finish);
  addEventListener('keydown', onKey, true);
  at(6000, finish);
  requestAnimationFrame(() => requestAnimationFrame(run));
}
