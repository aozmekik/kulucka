/* projeler.js: the project directory, on the projects page and on the home page (the same markup, tools/projeler.py).
   - three groups by stage; search over a card's own words (Turkish lower-casing), a field select, stage buttons;
     a group with nothing left to show goes away, its count follows.
   - the address can ask for a field: projeler.html?alan=Medya (the eight fields on the home page link so).
   - two cards are not projects: the chain (only while nothing is filtered) and the open place, which moves to the
     end of what is shown and takes the chosen field's name, so a new project in that field is one click away.
   A project's window is pencere.js. No dependency. */
const tr = s => (s || '').toLocaleLowerCase('tr').normalize('NFC');
const box = document.querySelector('[data-pkler]');
if (box) {
  const cards = [...box.querySelectorAll('.pk:not([data-ek])')];
  const groups = [...box.querySelectorAll('[data-kume]')].map(el => ({ el, grid: el.querySelector('.pkler'), say: el.querySelector('[data-kume-say]') }));
  const chain = box.querySelector('[data-ek="zincir"]'), fresh = box.querySelector('[data-ek="yeni"]'), home = fresh && fresh.parentElement;
  const words = new Map(cards.map(c => [c, tr(c.textContent + ' ' + c.dataset.etiket + ' ' + c.dataset.alan)]));
  const q = document.getElementById('pa-ara'), field = document.getElementById('pa-alan');
  const stages = [...document.querySelectorAll('.suz[data-durum]')], count = document.querySelector('[data-pa-say]'), none = document.querySelector('[data-pa-bos]');
  const part = k => fresh.querySelector(`[data-ek-${k}]`);
  const plain = fresh && { alan: part('alan').textContent, bag: part('bag').textContent, soz: part('soz').textContent };
  const apply = f => 'kulucka.html' + (f ? '?alan=' + encodeURIComponent(f) : '') + '#basvur';
  let stage = '';
  const show = () => {
    const terms = tr(q.value).split(/\s+/).filter(Boolean), f = field.value, all = !stage && !f && !terms.length;
    let n = 0, last = null;
    for (const c of cards) {
      const ok = (!stage || c.dataset.durum === stage) && (!f || c.dataset.alan === f) && terms.every(t => words.get(c).includes(t));
      c.hidden = !ok;
      if (ok) n++;
    }
    for (const g of groups) {
      const k = cards.filter(c => g.grid.contains(c) && !c.hidden).length;      // a published card sits in its numbered frame (.pkn)
      g.el.hidden = k === 0;
      g.say.textContent = `${k} proje`;
      if (k) last = g;
    }
    if (chain) chain.hidden = !all;
    if (fresh) {
      const to = all || !last ? home : last.grid;
      if (to.lastElementChild !== fresh) to.append(fresh);
      part('alan').textContent = f || plain.alan;
      part('bag').textContent = f ? `${f} alanında proje getir` : plain.bag;
      part('soz').textContent = plain.soz;
      part('bag').href = apply(f);
    }
    count.textContent = n === cards.length ? `${n} proje` : `${cards.length} projeden ${n} tanesi`;
    none.hidden = n > 0;
    const to = none.querySelector('[data-pa-yeni]');
    if (to) { to.href = apply(f); to.textContent = f ? `${f} alanında ilk projeyi getir` : 'Projeni getir'; }
  };
  q.addEventListener('input', show);
  field.addEventListener('change', show);
  for (const b of stages) b.addEventListener('click', () => {
    stage = b.dataset.durum;
    for (const o of stages) { const on = o === b; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', String(on)); }
    show();
  });
  const clear = document.querySelector('[data-pa-temizle]');
  if (clear) clear.addEventListener('click', () => { q.value = ''; field.value = ''; stages[0].click(); q.focus(); });

  const asked = tr(new URLSearchParams(location.search).get('alan'));
  const match = asked && [...field.options].find(o => o.value && tr(o.value) === asked);
  if (match) { field.value = match.value; show(); }

  if (location.hash === '#harita') location.replace('blokzincir.html');      // the chain map has a page of its own now
}
