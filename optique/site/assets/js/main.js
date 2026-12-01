/* L'Optique des Planches — catalogue, filtres, essayage et animations (sans dépendance) */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const euro = (n) => n.toLocaleString('fr-FR') + ' €';
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* ---------- Catalogue (sélection indicative, à remplacer par le stock réel) ---------- */
  const T = 'tortoise', C = 'crystal';
  const PRODUCTS = [
    { id: 'p1', brand: 'Lafont', model: 'Pantos acétate', genre: 'femme', type: 'optique', shape: 'pantos', mat: 'acetate', price: 320, isNew: true, colors: [['Écaille', T], ['Rouge cerise', '#b3262e'], ['Vert sapin', '#2f5d4a']] },
    { id: 'p2', brand: 'Ray-Ban', model: 'Carrée iconique', genre: 'mixte', type: 'solaire', shape: 'square', mat: 'acetate', price: 165, colors: [['Noir', '#141414', 'g15'], ['Écaille', T, 'brown']] },
    { id: 'p3', brand: 'Persol', model: 'Pantos écaille', genre: 'homme', type: 'optique', shape: 'pantos', mat: 'acetate', price: 245, colors: [['Écaille miel', 'honey'], ['Noir', '#141414']] },
    { id: 'p4', brand: 'Face à Face', model: 'Papillon graphique', genre: 'femme', type: 'optique', shape: 'cateye', mat: 'acetate', price: 390, isNew: true, colors: [['Corail', '#e0693b'], ['Bleu Planches', '#2f6a80'], ['Noir', '#141414']] },
    { id: 'p5', brand: 'Anne et Valentin', model: 'Ronde métal fin', genre: 'mixte', type: 'optique', shape: 'round', mat: 'metal', price: 365, colors: [['Or', '#c9a45c'], ['Argent', '#a9aeb5'], ['Bronze', '#8a5a3c']] },
    { id: 'p6', brand: 'Tom Ford', model: 'Oversize solaire', genre: 'homme', type: 'solaire', shape: 'oversized', mat: 'acetate', price: 389, colors: [['Noir', '#141414', 'grey'], ['Écaille', T, 'brown']] },
    { id: 'p7', brand: 'Prada', model: 'Papillon solaire', genre: 'femme', type: 'solaire', shape: 'cateye', mat: 'acetate', price: 310, colors: [['Noir', '#141414', 'grey'], ['Sable', '#d8c3a5', 'brown']] },
    { id: 'p8', brand: 'Gucci', model: 'Oversize lumineuse', genre: 'femme', type: 'solaire', shape: 'oversized', mat: 'acetate', price: 355, isNew: true, colors: [['Écaille', T, 'brown'], ['Crème', '#efe6d6', 'grey']] },
    { id: 'p9', brand: 'Etnia Barcelona', model: 'Ronde colorée', genre: 'mixte', type: 'optique', shape: 'round', mat: 'acetate', price: 225, colors: [['Bleu Planches', '#2f6a80'], ['Jaune soleil', '#e2b23c'], ['Cristal', C]] },
    { id: 'p10', brand: 'Moscot', model: 'Pantos épaisse', genre: 'homme', type: 'optique', shape: 'pantos', mat: 'acetate', price: 335, colors: [['Noir', '#141414'], ['Écaille', T], ['Cristal', C]] },
    { id: 'p11', brand: 'Oliver Peoples', model: 'Ronde fine', genre: 'homme', type: 'optique', shape: 'round', mat: 'metal', price: 420, colors: [['Or', '#c9a45c'], ['Argent', '#a9aeb5']] },
    { id: 'p12', brand: 'Ray-Ban', model: 'Aviateur', genre: 'mixte', type: 'solaire', shape: 'aviator', mat: 'metal', price: 179, colors: [['Or', '#c9a45c', 'g15'], ['Argent', '#a9aeb5', 'grey']] },
    { id: 'p13', brand: 'Nano Vista', model: 'Ronde souple', genre: 'enfant', type: 'optique', shape: 'round', mat: 'acetate', price: 89, colors: [['Bleu ciel', '#6fb3d8'], ['Rose', '#e8869c'], ['Vert', '#66b27f']] },
    { id: 'p14', brand: 'Nano Vista', model: 'Rectangle junior', genre: 'enfant', type: 'optique', shape: 'rect', mat: 'acetate', price: 95, colors: [['Rouge', '#c8323a'], ['Marine', '#233a5c']] },
    { id: 'p15', brand: 'Ray-Ban', model: 'Junior solaire', genre: 'enfant', type: 'solaire', shape: 'square', mat: 'acetate', price: 79, colors: [['Bleu', '#2f6a80', 'grey'], ['Rose', '#e8869c', 'brown']] },
    { id: 'p16', brand: 'Lafont', model: 'Rectangle fin', genre: 'homme', type: 'optique', shape: 'rect', mat: 'acetate', price: 295, colors: [['Marine', '#233a5c'], ['Bordeaux', '#6b1f2a']] },
    { id: 'p17', brand: 'Face à Face', model: 'Carrée audacieuse', genre: 'mixte', type: 'optique', shape: 'square', mat: 'acetate', price: 370, colors: [['Noir', '#141414'], ['Vert d\'eau', '#7fb5a5']] },
    { id: 'p18', brand: 'Persol', model: 'Aviateur', genre: 'homme', type: 'solaire', shape: 'aviator', mat: 'metal', price: 265, colors: [['Argent', '#a9aeb5', 'blue'], ['Or', '#c9a45c', 'brown']] },
    { id: 'p19', brand: 'Etnia Barcelona', model: 'Papillon douce', genre: 'femme', type: 'optique', shape: 'cateye', mat: 'acetate', price: 239, colors: [['Rose poudré', '#c98a8a'], ['Écaille', T]] },
    { id: 'p20', brand: 'Prada', model: 'Rectangle élégante', genre: 'femme', type: 'optique', shape: 'rect', mat: 'acetate', price: 285, colors: [['Noir', '#141414'], ['Écaille', T]] },
    { id: 'p21', brand: 'Anne et Valentin', model: 'Pantos cristal', genre: 'femme', type: 'optique', shape: 'pantos', mat: 'acetate', price: 345, isNew: true, colors: [['Cristal', C], ['Lilas', '#b7a3c9']] },
    { id: 'p22', brand: 'Oakley', model: 'Sport carrée', genre: 'homme', type: 'solaire', shape: 'rect', mat: 'acetate', price: 159, colors: [['Noir mat', '#232323', 'grey'], ['Bleu', '#233a5c', 'blue']] },
    { id: 'p23', brand: 'Tom Ford', model: 'Pantos optique', genre: 'homme', type: 'optique', shape: 'pantos', mat: 'acetate', price: 330, colors: [['Noir', '#141414'], ['Écaille', T]] },
    { id: 'p24', brand: 'Gucci', model: 'Carrée optique', genre: 'femme', type: 'optique', shape: 'square', mat: 'acetate', price: 299, colors: [['Écaille', T], ['Vert', '#2f5d4a']] },
  ];
  const SHAPES = { round: 'Ronde', pantos: 'Pantos', square: 'Carrée', rect: 'Rectangle', cateye: 'Papillon', aviator: 'Aviateur', oversized: 'Oversize' };
  const GENRES = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant', mixte: 'Mixte' };
  const BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'fr'));
  const BG = ['#efe4d2', '#e3ebee', '#f1e1dc', '#e6ebe0', '#ece7f0', '#f3ead8'];

  /* ---------- Dessin vectoriel d'une monture (vue de face) ---------- */
  const DIM = { round: [80, 80, 2], pantos: [86, 76, 2.6], square: [90, 74, 4], rect: [98, 58, 4.5], cateye: [92, 68, 3], aviator: [92, 80, 2.4], oversized: [102, 88, 3.4] };
  const LENS = { g15: ['#2c3f34', '#5d7062'], brown: ['#3d2a1d', '#8f6b4a'], grey: ['#22272b', '#6b7378'], blue: ['#1e3550', '#6283a5'] };
  const lensPath = (shape, cx, cy, side) => {
    const [w, h, n] = DIM[shape];
    let d = '';
    for (let i = 0; i <= 72; i++) {
      const t = (i / 72) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      let x = Math.sign(c) * Math.abs(c) ** (2 / n) * w / 2;
      let y = Math.sign(s) * Math.abs(s) ** (2 / n) * h / 2;
      const out = Math.max(0, x * side) / (w / 2), top = Math.max(0, -y / (h / 2));
      if (shape === 'cateye') { y -= out ** 2 * top * 16; x += side * out ** 3 * top * 6; } // coin extérieur relevé
      if (shape === 'aviator') y = y > 0 ? y * (1 + 0.24 * (1 - out)) : y * 0.82; // goutte d'eau
      d += (i ? 'L' : 'M') + (cx + x).toFixed(1) + ' ' + (cy + y).toFixed(1);
    }
    return d + 'Z';
  };
  let uid = 0;
  const glassesSVG = (p, colorIndex = 0, opts = {}) => {
    const [, frame, lensTint] = p.colors[colorIndex];
    const id = 'g' + uid++;
    const [w, h] = DIM[p.shape];
    const cy = 62, L = 100, R = 220, metal = p.mat === 'metal';
    const sw = metal ? 3.4 : p.genre === 'enfant' ? 8 : 9;
    const paint = frame === T || frame === 'honey' ? `url(#${id}t)` : frame === C ? 'rgba(225,221,212,.8)' : frame;
    const lensFill = p.type === 'solaire' ? `url(#${id}l)` : `url(#${id}o)`;
    const [l1, l2] = LENS[lensTint] || LENS.grey;
    const pl = lensPath(p.shape, L, cy, -1), pr = lensPath(p.shape, R, cy, 1);
    const yb = cy - h * 0.3;
    const bridge = metal
      ? `<path d="M${L + w / 2 - 2} ${yb + 6}Q160 ${yb - 4} ${R - w / 2 + 2} ${yb + 6}" stroke="${paint}" stroke-width="3" fill="none"/>${p.shape === 'aviator' ? `<path d="M${L + w / 2 - 8} ${cy - h / 2 + 3}L${R - w / 2 + 8} ${cy - h / 2 + 3}" stroke="${paint}" stroke-width="2.6"/>` : ''}<ellipse cx="${L + w / 2 - 6}" cy="${cy + 8}" rx="3" ry="5" fill="rgba(255,255,255,.7)" stroke="#bbb" stroke-width=".8"/><ellipse cx="${R - w / 2 + 6}" cy="${cy + 8}" rx="3" ry="5" fill="rgba(255,255,255,.7)" stroke="#bbb" stroke-width=".8"/>`
      : `<path d="M${L + w / 2 - 6} ${yb}Q160 ${yb - 14} ${R - w / 2 + 6} ${yb}" stroke="${paint}" stroke-width="${sw * 0.85}" fill="none" stroke-linecap="round"/>`;
    const temples = `<path d="M${L - w / 2 + 2} ${yb}L${L - w / 2 - 14} ${yb - 4}M${R + w / 2 - 2} ${yb}L${R + w / 2 + 14} ${yb - 4}" stroke="${paint}" stroke-width="${metal ? 3 : sw * 0.8}" stroke-linecap="round"/>`;
    const shine = (cx) => `<path d="M${cx - w * 0.3} ${cy - h * 0.06}Q${cx - w * 0.16} ${cy - h * 0.34} ${cx + w * 0.08} ${cy - h * 0.32}" stroke="#fff" stroke-opacity="${p.type === 'solaire' ? 0.45 : 0.7}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const base = frame === 'honey' ? '#a8692f' : '#5e3519';
    return `<svg viewBox="0 0 320 130" class="${opts.cls || ''}" role="img" aria-label="${p.brand} ${p.model}, ${p.colors[colorIndex][0]}">
      <defs>
        <pattern id="${id}t" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="${base}"/><ellipse cx="8" cy="9" rx="7" ry="4" fill="#2b170a" opacity=".8"/><ellipse cx="25" cy="22" rx="8" ry="5" fill="#d29a55" opacity=".55"/><ellipse cx="26" cy="6" rx="4" ry="3" fill="#24130a" opacity=".7"/><ellipse cx="10" cy="27" rx="6" ry="3.5" fill="#3b210e" opacity=".8"/></pattern>
        <linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${l1}"/><stop offset="1" stop-color="${l2}"/></linearGradient>
        <linearGradient id="${id}o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#cfe0e8" stop-opacity=".35"/></linearGradient>
        <radialGradient id="${id}s"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="160" cy="${cy + h / 2 + 18}" rx="125" ry="7" fill="url(#${id}s)"/>
      <path d="${pl}" fill="${lensFill}"/><path d="${pr}" fill="${lensFill}"/>
      ${shine(L)}${shine(R)}
      ${temples}${bridge}
      <path d="${pl}" fill="none" stroke="${paint}" stroke-width="${sw}" stroke-linejoin="round"/>
      <path d="${pr}" fill="none" stroke="${paint}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${metal ? '' : `<g transform="translate(0 -1.6)" opacity=".28"><path d="${pl}" fill="none" stroke="#fff" stroke-width="${sw * 0.25}"/><path d="${pr}" fill="none" stroke="#fff" stroke-width="${sw * 0.25}"/></g>`}
    </svg>`;
  };
  const iconSVG = (shape) => {
    const p = { shape, mat: 'acetate', type: 'optique', genre: 'icon', colors: [['', 'currentColor']], brand: '', model: SHAPES[shape] };
    return glassesSVG(p, 0, { cls: 'icon' });
  };

  /* ---------- État des filtres ---------- */
  const state = { genre: 'all', type: 'all', shapes: new Set(), brands: new Set(), max: 450, q: '', sort: 'reco' };
  const grid = $('[data-grid]');
  const count = $('[data-count]');
  const empty = $('[data-empty]');
  const filtersN = $('[data-filters-n]');
  const see = $('[data-see]');

  // formes et marques : boutons générés
  $('[data-shapes]').innerHTML = Object.entries(SHAPES).map(([k, v]) => `<button type="button" class="shape" aria-pressed="false" data-shape="${k}">${iconSVG(k)}<span>${v}</span></button>`).join('');
  $('[data-brand-list]').innerHTML = BRANDS.map((b) => `<button type="button" class="chip chip--sm" aria-pressed="false" data-brand="${b}">${b}</button>`).join('');
  $('[data-brands]').innerHTML = '<div class="brands__run">' + [...BRANDS, ...BRANDS].map((b) => `<span>${b}</span>`).join('') + '</div>';

  const filtered = () => {
    const q = norm(state.q.trim());
    let list = PRODUCTS.filter((p) =>
      (state.genre === 'all' || p.genre === state.genre || (p.genre === 'mixte' && state.genre !== 'enfant')) &&
      (state.type === 'all' || p.type === state.type) &&
      (!state.shapes.size || state.shapes.has(p.shape)) &&
      (!state.brands.size || state.brands.has(p.brand)) &&
      p.price <= state.max &&
      (!q || norm(`${p.brand} ${p.model} ${SHAPES[p.shape]} ${p.colors.map((c) => c[0]).join(' ')} ${p.type}`).includes(q)));
    if (state.sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === 'new') list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    return list;
  };

  /* ---------- Essayage (5 montures max, mémorisé sur l'appareil) ---------- */
  const KEY = 'odp-essayage';
  let trial = [];
  try { trial = (JSON.parse(localStorage.getItem(KEY)) || []).filter((t) => PRODUCTS.some((p) => p.id === t.id)); } catch { trial = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(trial)); } catch { /* navigation privée */ } };
  const inTrial = (id) => trial.some((t) => t.id === id);
  const toggleTrial = (id, ci = 0) => {
    if (inTrial(id)) trial = trial.filter((t) => t.id !== id);
    else if (trial.length < 5) trial.push({ id, ci });
    else { toast('5 montures maximum dans votre essayage.'); return; }
    save();
    renderTrial();
    $$(`[data-trial="${id}"]`).forEach(trialBtn);
  };
  const trialBtn = (b) => {
    const on = inTrial(b.dataset.trial);
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('span').textContent = on ? 'Dans mon essayage' : 'Essayer en boutique';
  };

  const card = (p) => {
    const li = document.createElement('li');
    li.className = 'card';
    li.style.setProperty('--bg', BG[(+p.id.slice(1)) % BG.length]);
    li.style.viewTransitionName = 'c-' + p.id;
    li.innerHTML = `
      <button type="button" class="card__media" data-open="${p.id}" aria-label="Voir ${p.brand} ${p.model}">${glassesSVG(p)}${p.isNew ? '<span class="badge">Nouveau</span>' : ''}${p.type === 'solaire' ? '<span class="badge badge--sun">Solaire</span>' : ''}</button>
      <div class="card__body">
        <p class="card__brand">${p.brand}</p>
        <h3 class="card__model">${p.model}</h3>
        <div class="card__row">
          <div class="swatches" role="group" aria-label="Coloris">${p.colors.map((c, i) => `<button type="button" class="sw${i ? '' : ' is-on'}" style="--c:${c[1] === T ? '#6b3d1c' : c[1] === 'honey' ? '#a8692f' : c[1] === C ? '#e6e2da' : c[1]}" aria-label="${c[0]}" aria-pressed="${!i}" data-ci="${i}"></button>`).join('')}</div>
          <p class="card__price">${euro(p.price)}</p>
        </div>
        <button type="button" class="trial-btn" aria-pressed="false" data-trial="${p.id}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg><span></span></button>
      </div>`;
    trialBtn($('[data-trial]', li));
    $$('.sw', li).forEach((s) => s.addEventListener('click', () => {
      $$('.sw', li).forEach((x) => { x.classList.toggle('is-on', x === s); x.setAttribute('aria-pressed', String(x === s)); });
      $('.card__media svg', li).outerHTML = glassesSVG(p, +s.dataset.ci);
      li.dataset.ci = s.dataset.ci;
    }));
    return li;
  };

  const render = (animate = true) => {
    const list = filtered();
    const paint = () => {
      grid.replaceChildren(...list.map(card));
      empty.hidden = list.length > 0;
      count.textContent = `${list.length} monture${list.length > 1 ? 's' : ''}`;
      const n = (state.type !== 'all') + state.shapes.size + state.brands.size + (state.max < 450);
      filtersN.textContent = n ? `(${n})` : '';
      $('[data-reset-inline]').hidden = !(n || state.genre !== 'all' || state.q.trim());
      see.textContent = `Voir ${list.length} monture${list.length > 1 ? 's' : ''}`;
      $('[data-price-label]').textContent = euro(state.max);
    };
    // transition douce entre deux résultats quand le navigateur sait le faire
    // pas d'animation sous le panneau mobile : les cartes animées passeraient par-dessus
    if (animate && document.startViewTransition && !reduce && grid.children.length && !$('[data-filters].is-open')) {
      // une transition interrompue par un clic rapide n'est pas une erreur
      document.startViewTransition(paint).ready.catch(() => {});
    } else paint();
  };

  const press = (sel, attr, key) => $$(sel).forEach((b) => b.addEventListener('click', () => {
    state[key] = b.dataset[attr];
    $$(sel).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  }));
  press('[data-genre]', 'genre', 'genre');
  press('[data-type]', 'type', 'type');
  const multi = (sel, attr, set) => $$(sel).forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset[attr];
    set.has(v) ? set.delete(v) : set.add(v);
    b.setAttribute('aria-pressed', String(set.has(v)));
    render();
  }));
  multi('[data-shape]', 'shape', state.shapes);
  multi('[data-brand]', 'brand', state.brands);
  $('[data-price]').addEventListener('input', (e) => { state.max = +e.target.value; render(false); });
  $('[data-sort]').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
  let qTimer;
  $('[data-search]').addEventListener('input', (e) => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = e.target.value; render(false); }, 150); });
  const setGenre = (g) => { state.genre = g; $$('[data-genre]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.genre === g))); };
  const setType = (t) => { state.type = t; $$('[data-type]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.type === t))); };
  $$('[data-reset]').forEach((b) => b.addEventListener('click', () => {
    setGenre('all'); setType('all'); state.shapes.clear(); state.brands.clear(); state.max = 450; state.q = '';
    $('[data-price]').value = 450; $('[data-search]').value = '';
    $$('[data-shape], [data-brand]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
    render();
  }));
  // tuiles « Univers » : ouvrent le catalogue filtré
  $$('[data-go-genre]').forEach((a) => a.addEventListener('click', () => { setGenre(a.dataset.goGenre); setType('all'); render(); }));
  $$('[data-go-type]').forEach((a) => a.addEventListener('click', () => { setGenre('all'); setType(a.dataset.goType); render(); }));

  grid.addEventListener('click', (e) => {
    const t = e.target.closest('[data-trial]');
    if (t) { toggleTrial(t.dataset.trial, +(t.closest('.card').dataset.ci || 0)); return; }
    const o = e.target.closest('[data-open]');
    if (o) openQV(o.dataset.open, +(o.closest('.card').dataset.ci || 0));
  });

  /* ---------- Filtres sur mobile : panneau qui monte du bas ---------- */
  const panel = $('[data-filters]');
  const openBtn = $('[data-filters-open]');
  const setPanel = (open) => {
    panel.classList.toggle('is-open', open);
    document.body.classList.toggle('sheet-open', open);
    openBtn.setAttribute('aria-expanded', String(open));
    if (open) $('button', panel).focus();
    else if (document.activeElement && panel.contains(document.activeElement)) openBtn.focus();
  };
  openBtn.addEventListener('click', () => setPanel(true));
  $$('[data-filters-close]').forEach((b) => b.addEventListener('click', () => setPanel(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('is-open')) setPanel(false); });

  /* ---------- Fiche rapide ---------- */
  const qv = $('[data-qv]');
  let qvId = null;
  const openQV = (id, ci = 0) => {
    const p = PRODUCTS.find((x) => x.id === id);
    qvId = id;
    const draw = (i) => { $('[data-qv-media]', qv).innerHTML = glassesSVG(p, i, { cls: 'qv__svg' }); };
    draw(ci);
    $('[data-qv-brand]', qv).textContent = p.brand;
    $('[data-qv-model]', qv).textContent = p.model;
    $('[data-qv-specs]', qv).innerHTML = [['Forme', SHAPES[p.shape]], ['Matière', p.mat === 'metal' ? 'Métal' : 'Acétate'], ['Pour', GENRES[p.genre]], ['Verres', p.type === 'solaire' ? 'Solaires (possibles à votre vue)' : 'Optiques, à votre correction']]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('[data-qv-colors]', qv).innerHTML = p.colors.map((c, i) => `<button type="button" class="sw sw--lg${i === ci ? ' is-on' : ''}" style="--c:${c[1] === T ? '#6b3d1c' : c[1] === 'honey' ? '#a8692f' : c[1] === C ? '#e6e2da' : c[1]}" aria-pressed="${i === ci}" data-qci="${i}"><span class="sr-only">${c[0]}</span></button>`).join('') + `<span class="qv__cname">${p.colors[ci][0]}</span>`;
    $$('[data-qci]', qv).forEach((b) => b.addEventListener('click', () => {
      $$('[data-qci]', qv).forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      draw(+b.dataset.qci);
      $('.qv__cname', qv).textContent = p.colors[+b.dataset.qci][0];
    }));
    $('[data-qv-price]', qv).textContent = euro(p.price);
    const tb = $('[data-qv-trial]', qv);
    tb.textContent = inTrial(id) ? 'Retirer de mon essayage' : 'Essayer en boutique';
    qv.showModal();
  };
  $('[data-qv-trial]', qv).addEventListener('click', () => {
    const on = $('[data-qci].is-on', qv);
    toggleTrial(qvId, on ? +on.dataset.qci : 0);
    $('[data-qv-trial]', qv).textContent = inTrial(qvId) ? 'Retirer de mon essayage' : 'Essayer en boutique';
  });
  $('[data-qv-close]', qv).addEventListener('click', () => qv.close());
  qv.addEventListener('click', (e) => { if (e.target === qv) qv.close(); });

  /* ---------- Barre et liste d'essayage ---------- */
  const bar = $('[data-trialbar]');
  const renderTrial = () => {
    const items = trial.map((t) => [PRODUCTS.find((p) => p.id === t.id), t.ci]);
    $('[data-trial-count]').textContent = items.length;
    $('[data-trial-link]').classList.toggle('has-items', items.length > 0);
    $('[data-trial-link]').setAttribute('aria-label', `Mon essayage : ${items.length} monture${items.length > 1 ? 's' : ''}`);
    bar.hidden = !items.length;
    $('[data-trialbar-thumbs]').innerHTML = items.map(([p, ci]) => glassesSVG(p, ci, { cls: 'mini' })).join('');
    $('[data-trialbar-label]').textContent = `Réserver mon essayage · ${items.length}/5`;
    $('[data-trial-list]').innerHTML = items.map(([p, ci]) => `<li>${glassesSVG(p, ci, { cls: 'mini' })}<span><strong>${p.brand}</strong> ${p.model} · ${p.colors[ci][0]}</span><button type="button" aria-label="Retirer ${p.brand} ${p.model}" data-remove="${p.id}">×</button></li>`).join('');
    $('[data-trial-empty]').hidden = items.length > 0;
  };
  $('[data-trial-list]').addEventListener('click', (e) => { const r = e.target.closest('[data-remove]'); if (r) toggleTrial(r.dataset.remove); });

  const toast = (msg) => {
    const t = document.createElement('p');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.append(t);
    setTimeout(() => t.remove(), 2600);
  };

  /* ---------- Accueil : monture 3D (le module écoute ces événements) + dessin de secours ---------- */
  const hero = { id: 'hero', brand: "L'Optique des Planches", model: 'Pantos', genre: 'mixte', type: 'optique', shape: 'pantos', mat: 'acetate', colors: [['Écaille', T]] };
  const fallback = $('[data-fallback]');
  const drawHero = () => { fallback.outerHTML = glassesSVG(hero, 0, { cls: 'porthole__fallback' }).replace('<svg', '<svg data-fallback aria-hidden="true"'); };
  drawHero();
  $$('[data-frame]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-frame]').forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    hero.colors = [['', b.dataset.frame === 'crystal' ? C : b.dataset.frame]];
    $('[data-fallback]').outerHTML = glassesSVG(hero, 0, { cls: 'porthole__fallback' }).replace('<svg', '<svg data-fallback aria-hidden="true"');
    dispatchEvent(new CustomEvent('lunettes:frame', { detail: b.dataset.frame }));
  }));
  $$('[data-lens]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-lens]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    hero.type = b.dataset.lens;
    hero.colors[0][2] = 'grey';
    $('[data-fallback]').outerHTML = glassesSVG(hero, 0, { cls: 'porthole__fallback' }).replace('<svg', '<svg data-fallback aria-hidden="true"');
    dispatchEvent(new CustomEvent('lunettes:lens', { detail: b.dataset.lens }));
  }));

  /* ---------- Menu mobile, en-tête, apparitions ---------- */
  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 1081px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  const header = $('[data-header]');
  addEventListener('scroll', () => header.classList.toggle('is-scrolled', scrollY > 8), { passive: true });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach((el) => {
      el.style.transitionDelay = ([...el.parentElement.children].indexOf(el) % 4) * 80 + 'ms';
      io.observe(el);
    });
  } else $$('.reveal').forEach((el) => el.classList.add('is-in'));

  /* ---------- Formulaire de rendez-vous (démonstration : aucun envoi) ---------- */
  const form = $('[data-form]');
  const msg = $('[data-form-msg]');
  $('#f-date').min = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).filter((i) => !i.value.trim() || !i.checkValidity()
      || (i.type === 'tel' && !/^\+?\d{10,15}$/.test(i.value.replace(/[\s.\-()]/g, ''))));
    $$('input, textarea', form).forEach((i) => i.removeAttribute('aria-invalid'));
    bad.forEach((i) => i.setAttribute('aria-invalid', 'true'));
    if (bad.length) {
      msg.className = 'form-msg is-error';
      msg.textContent = 'Merci d\'indiquer votre nom, un numéro de téléphone valide et le jour souhaité.';
      bad[0].focus();
      return;
    }
    msg.className = 'form-msg';
    msg.textContent = `Merci ${form.nom.value.trim().split(' ')[0]} ! Votre demande est bien notée${trial.length ? `, avec ${trial.length} monture${trial.length > 1 ? 's' : ''} à essayer` : ''}. Laurène vous rappelle pour confirmer.`;
    form.reset();
  });

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  render();
  renderTrial();
})();
