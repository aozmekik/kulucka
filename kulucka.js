/* kulucka.js: the traces of the hero's drawing (index.html, .kk).
   The drawing (the Congress's knot, whole) and the project chips are laid out by CSS; this draws what goes in and what
   comes out, at the frame's real size, and again when it changes. In: lines from the frame's edge enter by three of the
   knot's four gates. Out: one line leaves by the fourth and a rail hands it to every visible chip.
   The light on the traces is CSS (site.css, kk-ak); the button holds it. The log line under the drawing names the
   project the light has just reached. No dependency. */
const NS = 'http://www.w3.org/2000/svg';
for (const kk of document.querySelectorAll('.kk')) {
  const svg = kk.querySelector('.kk__ag'), star = kk.querySelector('.kk__yildiz'), list = kk.querySelector('.kk__cikis');
  if (!svg || !star || !list) continue;
  const el = (tag, cls, at) => { const e = document.createElementNS(NS, tag); e.setAttribute('class', cls); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const n1 = v => v.toFixed(1);
  const draw = () => {
    const o = kk.getBoundingClientRect(), s = star.getBoundingClientRect();
    if (!o.width || !s.width) return;
    const chips = [...list.children].filter(li => li.offsetParent !== null);
    // the drawing's own units: its box is 202 wide; a gate (the outer corner where two bands cross) is 63.3 from the middle
    const u = s.width / 202, cx = s.left - o.left + s.width / 2, cy = s.top - o.top + s.height / 2, k = 66.5 * u;
    const pin = Math.max(1.6, 1.5 * u), full = u >= 1.25;
    const ends = chips.map(li => { const c = li.getBoundingClientRect(); return [c.left - o.left - 5, c.top - o.top + c.height / 2, c.height]; });
    const top = s.top - o.top, bottom = s.bottom - o.top, under = ends.length > 0 && Math.min(...ends.map(e => e[1])) > bottom;
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
    // an arrowhead on a trace, pointing the way it runs (dx, dy: a unit step)
    const ok = (x, y, dx, dy, cls) => el('path', cls, { d: `M${n1(x - 4 * dx - 4 * dy)} ${n1(y - 4 * dy - 4 * dx)}L${n1(x)} ${n1(y)}L${n1(x - 4 * dx + 4 * dy)} ${n1(y - 4 * dy + 4 * dx)}` });
    // in: three of the four gates take what comes. A line runs straight in from the frame's edge to the gate that faces
    // it; the gates that face the legend and the log are reached round the knot's corner, along its outline's own angle
    const c = 12, r = 9, x0 = 0, x9 = o.width;
    const in_ = { W: [`M${n1(x0)} ${n1(cy)}H${n1(cx - k)}`, cx - k, cy, 1, 0],
                  N: [`M${n1(x0)} ${n1(top - r)}H${n1(cx - c)}L${n1(cx)} ${n1(top - r + c)}V${n1(cy - k)}`, cx, cy - k, 0, 1],
                  S: [`M${n1(x0)} ${n1(bottom + r)}H${n1(cx - c)}L${n1(cx)} ${n1(bottom + r - c)}V${n1(cy + k)}`, cx, cy + k, 0, -1],
                  E: [`M${n1(x9)} ${n1(cy)}H${n1(cx + k)}`, cx + k, cy, -1, 0] };
    const giris = (full ? (under ? ['W', 'N', 'E'] : ['W', 'N', 'S']) : ['W']).map(g => in_[g]);
    svg.append(el('path', 'kk__hat kk__hat--giris', { d: giris.map(g => g[0]).join('') }));
    giris.forEach(([d, x, y, dx, dy], i) => {
      const light = el('path', 'kk__isik kk__isik--giris', { d, pathLength: 100 });
      light.style.setProperty('--n', i * 4);
      svg.append(light, el('circle', 'kk__ugrak', { cx: n1(x), cy: n1(y), r: n1(pin) }));
      if (full) svg.append(ok(x - 9 * u * dx, y - 9 * u * dy, dx, dy, 'kk__ok'));
    });
    // out: one line from a gate to a rail, a short branch to each chip. Beside the drawing the east gate serves and the
    // rail stands between the two; under the drawing the south gate serves and each column of the index has its own rail
    if (ends.length) {
      const ys = ends.map(e => e[1]), xE = cx + k;
      let base, way, gate, arrow = null;
      if (!under) {
        const left = Math.min(...ends.map(e => e[0])), right = s.right - o.left;
        const bx = Math.max(xE + 8, Math.min(left - 6, (right + left) / 2));
        gate = [xE, cy];
        base = `M${n1(xE)} ${n1(cy)}H${n1(bx)}M${n1(bx)} ${n1(Math.min(cy, ...ys))}V${n1(Math.max(cy, ...ys))}` + ends.map(([x, y]) => `M${n1(bx)} ${n1(y)}H${n1(x)}`).join('');
        way = ([x, y]) => `M${n1(xE)} ${n1(cy)}H${n1(bx)}V${n1(y)}H${n1(x)}`;
        if (full && bx - xE > 30) arrow = ok((xE + bx) / 2 + 2, cy, 1, 0, 'kk__ok kk__ok--cikis');
      } else {
        const yS = cy + k, ry = (bottom + Math.min(...ys) - ends[0][2] / 2) / 2;
        const cols = [...new Set(ends.map(e => Math.round(e[0] - 9)))].sort((a, b) => a - b);
        gate = [cx, yS];
        base = `M${n1(cx)} ${n1(yS)}V${n1(ry)}M${n1(Math.min(cx, cols[0]))} ${n1(ry)}H${n1(Math.max(cx, cols[cols.length - 1]))}`
          + cols.map(x => `M${x} ${n1(ry)}V${n1(Math.max(...ends.filter(e => Math.round(e[0] - 9) === x).map(e => e[1])))}`).join('')
          + ends.map(([x, y]) => `M${Math.round(x - 9)} ${n1(y)}H${n1(x)}`).join('');
        way = ([x, y]) => `M${n1(cx)} ${n1(yS)}V${n1(ry)}H${Math.round(x - 9)}V${n1(y)}H${n1(x)}`;
      }
      svg.append(el('path', 'kk__hat kk__hat--cikis', { d: base }));
      ends.forEach((e, i) => {
        const light = el('path', 'kk__isik', { d: way(e), pathLength: 100 });
        light.style.setProperty('--n', i);
        chips[i].style.setProperty('--n', i + 1.2);
        const dot = el('circle', 'kk__pin', { cx: n1(e[0]), cy: n1(e[1]), r: 2.5 });
        dot.style.setProperty('--n', i + 1.2);
        svg.append(light, dot);
      });
      svg.append(el('circle', 'kk__ugrak kk__ugrak--cikis', { cx: n1(gate[0]), cy: n1(gate[1]), r: n1(pin) }));
      if (arrow) svg.append(arrow);
    }
    kk.classList.add('is-hazir');
    lights = [...svg.querySelectorAll('.kk__isik:not(.kk__isik--giris)')];
    names = chips.map(li => li.lastChild.textContent.trim());
  };
  // the log line: which project the light has just reached (read from the CSS animation's own clock, so the pause holds it too)
  let lights = [], names = [];
  const no = kk.querySelector('[data-kk-no]'), ad = kk.querySelector('[data-kk-ad]');
  if (no && ad) setInterval(() => {
    const a = lights[0] && lights[0].getAnimations ? lights[0].getAnimations()[0] : null;
    if (!a || a.currentTime == null || document.hidden) return;
    const n = lights.length, i = Math.floor((((a.currentTime - 1650) % 3600) + 3600) % 3600 / 300);
    if (i >= n) return;
    const txt = String(i + 1).padStart(2, '0') + '/' + String(n).padStart(2, '0');
    if (no.textContent !== txt) { no.textContent = txt; ad.textContent = names[i]; }
  }, 120);
  new ResizeObserver(draw).observe(kk);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  const btn = kk.parentElement.querySelector('[data-kk-dur]');
  if (btn) btn.addEventListener('click', () => {
    const held = kk.classList.toggle('is-durdu');
    btn.setAttribute('aria-pressed', String(held));
    btn.setAttribute('aria-label', held ? 'Hareketi başlat' : 'Hareketi durdur');
  });
}
