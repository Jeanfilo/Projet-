/* Moteur de motion design rendu image par image.
   Tout est piloté par seek(t) : la timeline GSAP (pausée) + des fonctions dyn(t) pures.
   Les bruitages sont posés dans SFX au moment où l'animation est construite. */
const W = 1080, H = 1920;
let tl, T;
const dyn = [];
const SFX = [];
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function h(html, parent) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  const el = t.content.firstElementChild;
  (parent || document.body).appendChild(el);
  return el;
}
function sfx(t, name, gain = 1) { SFX.push({ t: +t.toFixed(3), name, gain }); }

// générateur pseudo-aléatoire déterministe
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------------------------------------------------------------- icônes
const ICON = {
  lock: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
  mail: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>`,
  check: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`,
  x: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  warn: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4.5M12 17.5v.2"/></svg>`,
  user: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`,
  key: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4.5"/><path d="m11.5 11.5 8-8M16.5 6.5l2.5 2.5M14 9l2 2"/></svg>`,
  globe: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>`,
  cart: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.5l2.2 11h10.5l2-8H7"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>`,
  shield: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6L12 3z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>`,
  hand: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V13M17 9.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L3.6 15.5a1.6 1.6 0 0 1 2.5-2L8 15.5"/></svg>`,
  chat: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4V5z"/></svg>`,
  link: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>`,
  menu: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  spark: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z"/></svg>`,
  home: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3V11z"/></svg>`,
  clock: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>`,
  wrench: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 0 0 5 5L13 18l-3 3-4-4 3-3 6.5-6.5a4 4 0 0 1-1-1z" transform="translate(-1 -1)"/></svg>`,
  card: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6 15h4"/></svg>`,
  copy: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>`,
  dots: (c = '#334', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${c}"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>`,
  search: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>`,
  arrow: (c = '#fff', s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
};
const CURSOR_SVG = `<svg class="cursor" viewBox="0 0 32 32"><path d="M5 3l20 11.5-8.6 1.9 5 9.2-3.6 1.9-5-9.3L5 24.5z" fill="#fff" stroke="#0b0f1c" stroke-width="2" stroke-linejoin="round"/></svg>`;

// ---------------------------------------------------------------- position (sans transformations)
function posIn(el, anc) {
  let x = 0, y = 0, e = el;
  while (e && e !== anc) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}
// valeur « en escalier » : [[t, valeur], ...]
function stepper(list) { list.sort((a, b) => a[0] - b[0]); return t => { let v = list[0][1]; for (const [tt, vv] of list) if (t >= tt) v = vv; return v; }; }

// ---------------------------------------------------------------- appareils (navigateur / téléphone)
class Device {
  constructor(kind, opts = {}) {
    this.kind = kind;
    if (kind === 'win') {
      this.el = h(`<div class="win hid"><div class="bar"><div class="lights"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div>
        <div class="url">${ICON.lock('#8fa3c8', 26)}<span class="u"></span></div></div><div class="load"></div><div class="vp"><div class="cam"></div></div></div>`, $('#stage'));
      this.urlEl = $('.u', this.el);
      this.urls = [[0, opts.url || '']];
      dyn.push(t => { const u = stepper(this.urls)(t); if (this.urlEl.textContent !== u) this.urlEl.textContent = u; });
      this.vw = 936; this.vh = 910;
    } else {
      this.el = h(`<div class="phone hid"><div class="island"></div><div class="scr"><div class="cam"></div></div></div>`, $('#stage'));
      this.vw = 462; this.vh = 962;
    }
    if (opts.style) Object.assign(this.el.style, opts.style);
    this.cam = $('.cam', this.el);
    if (kind === 'phone') { this.cam.style.width = this.vw + 'px'; this.cam.style.height = this.vh + 'px'; }
    this.pages = {}; this.cur = null; this.ptr = null; this.p = { x: this.vw * .6, y: this.vh * .8 };
  }
  page(name, html, cls = '') { const p = h(`<div class="page hid ${cls}">${html}</div>`, this.cam); this.pages[name] = p; return p; }
  show(t, page, from = 'up') {
    const fr = { up: { y: 120, scale: .9 }, pop: { scale: .6 }, left: { x: -200 }, right: { x: 200 } }[from];
    tl.fromTo(this.el, { autoAlpha: 0, ...fr }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: .55, ease: 'back.out(1.4)', immediateRender: false }, t);
    sfx(t, 'whoosh', .8);
    if (page) { tl.set(this.pages[page], { autoAlpha: 1 }, t); this.cur = page; }
    return this;
  }
  hide(t) { tl.to(this.el, { autoAlpha: 0, scale: .92, y: 40, duration: .35, ease: 'power2.in' }, t); return this; }
  go(page, t, url) {
    const a = this.pages[this.cur], b = this.pages[page];
    if (a) tl.to(a, { autoAlpha: 0, duration: .2 }, t);
    tl.fromTo(b, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out', immediateRender: false }, t + .12);
    if (this.kind === 'win') {
      const ld = $('.load', this.el);
      tl.fromTo(ld, { width: 0, opacity: 1 }, { width: 936, duration: .45, ease: 'power2.out', immediateRender: false }, t);
      tl.to(ld, { opacity: 0, duration: .2 }, t + .45);
      if (url) this.urls.push([t, url]);
    }
    sfx(t, 'page', .5);
    this.cur = page;
    return t + .45;
  }
  pointer(t, x, y) {
    if (!this.ptr) {
      this.ptr = this.kind === 'win' ? h(CURSOR_SVG, this.cam) : h('<div class="touch"></div>', this.cam);
      gsap.set(this.ptr, { autoAlpha: 0 });
    }
    if (x !== undefined) this.p = { x, y };
    tl.fromTo(this.ptr, { autoAlpha: 0, x: this.p.x, y: this.p.y, scale: 1.4 }, { autoAlpha: 1, scale: 1, duration: .3, immediateRender: false }, t);
    return this;
  }
  hidePointer(t) { if (this.ptr) tl.to(this.ptr, { autoAlpha: 0, duration: .25 }, t); }
  moveTo(t, x, y, dur = .6) {
    tl.to(this.ptr, { x, y, duration: dur, ease: 'power2.inOut' }, t);
    this.p = { x, y };
  }
  // déplace le pointeur puis clique sur el à l'instant t
  click(el, t, opts = {}) {
    const p = posIn(el, this.cam);
    const x = p.cx + (opts.dx || 0), y = p.cy + (opts.dy || 0);
    const move = opts.move ?? .55;
    const ox = this.kind === 'win' ? 8 : 0, oy = this.kind === 'win' ? 6 : 0;
    tl.to(this.ptr, { x: x - ox, y: y - oy, duration: move, ease: 'power2.inOut' }, t - move - .06);
    this.p = { x: x - ox, y: y - oy };
    tl.to(this.ptr, { scale: .82, duration: .07, yoyo: true, repeat: 1 }, t);
    const r = h('<div class="ripple"></div>', this.cam);
    gsap.set(r, { left: x, top: y });
    tl.fromTo(r, { scale: .3, opacity: 1 }, { scale: 1.5, opacity: 0, duration: .55, ease: 'power2.out', immediateRender: false }, t);
    if (!opts.noPress) tl.to(el, { scale: .94, duration: .08, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, t);
    sfx(t, this.kind === 'win' ? 'click' : 'tap', opts.gain || 1);
    return t + .2;
  }
  // zoom caméra centré sur un élément (ou retour à 1 si el = null)
  zoom(el, s, t, dur = .8) {
    let x = 0, y = 0;
    if (el) {
      const p = posIn(el, this.cam);
      x = clamp(this.vw / 2 - p.cx * s, this.vw - this.vw * s, 0);
      y = clamp(this.vh / 2 - p.cy * s, this.vh - this.vh * s, 0);
    }
    tl.to(this.cam, { scale: el ? s : 1, x, y, duration: dur, ease: 'power3.inOut' }, t);
    if (el) sfx(t, 'zoom', .5);
  }
  // saisie lettre par lettre dans un champ .field (span .v + span .ph)
  type(field, text, t, opts = {}) {
    const cps = opts.cps || 15, v = $('.v', field), ph = $('.ph', field), mask = opts.mask;
    let caret = $('.caret', field);
    if (!caret) { caret = document.createElement('i'); caret.className = 'caret'; v.after(caret); }
    const end = t + text.length / cps, until = opts.until ?? end + .6;
    dyn.push(tt => {
      const n = tt < t ? 0 : Math.min(text.length, Math.floor((tt - t) * cps) + 1);
      const s = mask ? '•'.repeat(n) : text.slice(0, n);
      if (v.textContent !== s) v.textContent = s;
      if (ph) ph.style.display = (tt >= t || opts.keepPh === false) ? 'none' : '';
      const on = tt >= t - .4 && tt < until;
      caret.style.opacity = on && (Math.floor(tt * 2.4) % 2 === 0 || tt < end) ? 1 : 0;
      field.classList.toggle('focus', tt >= t - .4 && tt < until);
    });
    for (let i = 0; i < text.length; i++) if (text[i] !== ' ' || i % 2) sfx(t + i / cps, 'key', .55);
    return end;
  }
  // texte collé d'un coup
  paste(field, text, t) {
    const v = $('.v', field), ph = $('.ph', field);
    dyn.push(tt => {
      const s = tt >= t ? text : '';
      if (v.textContent !== s) v.textContent = s;
      if (ph) ph.style.display = tt >= t ? 'none' : '';
    });
    tl.fromTo(field, { backgroundColor: '#fff6c7' }, { backgroundColor: '#ffffff', duration: .8, immediateRender: false }, t);
    sfx(t, 'paste', .8);
    return t + .3;
  }
  // cadre jaune pulsé + étiquette
  ring(el, t0, t1, opts = {}) {
    const p = posIn(el, this.cam), pad = opts.pad ?? 12;
    const r = h(`<div class="ring hid"></div>`, this.cam);
    Object.assign(r.style, { left: p.x - pad + 'px', top: p.y - pad + 'px', width: p.w + pad * 2 + 'px', height: p.h + pad * 2 + 'px', borderRadius: (opts.radius ?? 20) + 'px' });
    const els = [r];
    tl.fromTo(r, { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: .35, ease: 'back.out(2.2)', immediateRender: false }, t0);
    if (opts.tag) {
      const side = opts.side || 'down';
      const g = h(`<div class="tag hid ${side === 'down' ? 'up' : 'down'}">${opts.tag}</div>`, this.cam);
      const gw = g.offsetWidth, gh = g.offsetHeight;
      const gx = clamp(p.cx - gw / 2 + (opts.tagDx || 0), 14, this.vw - gw - 14);
      const gy = side === 'down' ? p.y + p.h + pad + 30 : p.y - pad - gh - 30;
      Object.assign(g.style, { left: gx + 'px', top: gy + 'px' });
      g.style.setProperty('--ax', (p.cx - gx) + 'px');
      tl.fromTo(g, { autoAlpha: 0, y: side === 'down' ? 30 : -30 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'back.out(2)', immediateRender: false }, t0 + .1);
      els.push(g);
    }
    tl.to(els, { autoAlpha: 0, duration: .25 }, t1);
    dyn.push(tt => { const s = (Math.sin(tt * Math.PI * 3.2) + 1) / 2; r.style.boxShadow = `0 0 0 ${6 + 5 * s}px rgba(255,212,59,${.22 + .18 * s}), 0 0 ${36 + 26 * s}px rgba(255,212,59,.6)`; });
    sfx(t0, 'pop', .45);
    return r;
  }
}

// ---------------------------------------------------------------- éléments de scène
function callout({ t0, t1, y = 1120, icon = 'check', color, html, from = 'up' }) {
  const el = h(`<div class="callout hid" style="top:${y}px;${color ? `--cc:${color}` : ''}"><div class="ico">${ICON[icon]('#fff', 56)}</div><div class="txt">${html}</div></div>`, $('#stage'));
  tl.fromTo(el, { autoAlpha: 0, y: from === 'up' ? 70 : -70, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .5, ease: 'back.out(1.8)', immediateRender: false }, t0);
  if (t1) tl.to(el, { autoAlpha: 0, y: 30, duration: .3, ease: 'power2.in' }, t1);
  sfx(t0, 'pop', .7);
  return el;
}
function stamp(text, t0, t1, { x = 540, y = 800, rot = -8, color, parent } = {}) {
  const el = h(`<div class="stamp hid" style="${color ? `border-color:${color};color:${color}` : ''}">${text}</div>`, parent || $('#stage'));
  el.style.left = (x - el.offsetWidth / 2) + 'px'; el.style.top = (y - el.offsetHeight / 2) + 'px';
  tl.fromTo(el, { autoAlpha: 0, scale: 2.4, rotation: rot + 10 }, { autoAlpha: 1, scale: 1, rotation: rot, duration: .3, ease: 'power4.in', immediateRender: false }, t0);
  sfx(t0 + .28, 'stamp', .9);
  if (t1) tl.to(el, { autoAlpha: 0, duration: .25 }, t1);
  return el;
}
function popIn(el, t, opts = {}) {
  tl.fromTo(el, { autoAlpha: 0, scale: opts.scale ?? .5, y: opts.y ?? 0, x: opts.x ?? 0 }, { autoAlpha: 1, scale: 1, y: 0, x: 0, duration: opts.dur ?? .45, ease: opts.ease || 'back.out(2)', immediateRender: false }, t);
  if (opts.sfx !== false) sfx(t, opts.sfx || 'pop', opts.gain ?? .6);
}
function fadeOut(el, t, d = .3) { tl.to(el, { autoAlpha: 0, duration: d }, t); }

// ---------------------------------------------------------------- transitions d'étape
let chipList = [[0, ['', '']]];
let stepCount = 5;
function stepIntro(n, title, chipTitle, hideEls = [], opts = {}) {
  const tc = T.cues['s' + n];
  const tIn = tc - 1.0;
  const tOut = opts.tOut ?? phraseEnd('s' + n) + .2;
  hideEls.forEach(d => (d.hide ? d.hide(tIn - .15) : fadeOut(d, tIn - .15)));
  const b = h(`<div class="bignum hid"><div class="k">ÉTAPE</div><div class="nwrap"><div class="nb">${n}</div><div class="n">${n}</div></div><div class="sub">${title}</div></div>`, $('#fx'));
  const nw = $('.nwrap', b), k = $('.k', b), sub = $('.sub', b);
  tl.set(b, { autoAlpha: 1 }, tIn);
  tl.fromTo(nw, { scale: .15, rotationX: -80, y: 300, opacity: 0, transformPerspective: 900 }, { scale: 1, rotationX: 0, y: 0, opacity: 1, duration: .65, ease: 'back.out(1.6)', immediateRender: false }, tIn);
  tl.fromTo(k, { y: -50, opacity: 0, letterSpacing: '40px' }, { y: 0, opacity: 1, letterSpacing: '14px', duration: .5, ease: 'power3.out', immediateRender: false }, tIn + .15);
  tl.fromTo(sub, { y: 70, opacity: 0, scale: .7 }, { y: 0, opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)', immediateRender: false }, tIn + .35);
  tl.to(nw, { y: -14, duration: Math.max(.3, tOut - tIn - .7), ease: 'sine.inOut' }, tIn + .65);
  sfx(tIn - .05, 'whoosh_big', 1); sfx(tIn + .45, 'boom', .9); sfx(tIn + .4, 'pop', .5);
  tl.to([k, sub], { opacity: 0, y: -40, duration: .25, ease: 'power2.in' }, tOut);
  tl.to(nw, { scale: .12, x: -330, y: -640, opacity: 0, duration: .5, ease: 'power3.in' }, tOut);
  tl.set(b, { autoAlpha: 0 }, tOut + .55);
  chipList.push([tOut + .42, [String(n), chipTitle || title]]);
  if (n === 1) tl.fromTo('#hud', { autoAlpha: 0, y: -60 }, { autoAlpha: 1, y: 0, duration: .45, ease: 'back.out(2)', immediateRender: false }, tOut + .35);
  else tl.fromTo('#chip', { scale: .8 }, { scale: 1, duration: .45, ease: 'back.out(3)', immediateRender: false }, tOut + .42);
  sfx(tOut + .38, 'pop', .8);
  return tOut + .5;
}
function phraseEnd(cueName) {
  let i = T.cueIdx[cueName];
  while (i < T.words.length - 1 && !/[.,!?:;]/.test(T.words[i].punct)) i++;
  return T.words[i].e;
}

// ---------------------------------------------------------------- sous-titres karaoké
function buildCaptions(rules) {
  const W_ = T.words.map(w => ({ ...w }));
  const norm = s => s.toLowerCase().replace(/[.,!?:;]/g, '');
  const toks = [];
  for (let i = 0; i < W_.length;) {
    let hit = null;
    for (const [seq, text] of rules) {
      if (seq.every((s, k) => W_[i + k] && norm(W_[i + k].w) === s.toLowerCase())) { hit = [seq.length, text]; break; }
    }
    if (hit) {
      const last = W_[i + hit[0] - 1];
      toks.push({ text: hit[1], s: W_[i].s, e: last.e, punct: last.punct, big: true }); i += hit[0];
    } else { toks.push({ text: W_[i].w, s: W_[i].s, e: W_[i].e, punct: W_[i].punct }); i++; }
  }
  const chunks = [];
  let cur = null;
  toks.forEach((tk, i) => {
    const len = cur ? cur.toks.reduce((a, b) => a + b.text.length + 1, 0) : 0;
    const prev = cur && cur.toks[cur.toks.length - 1];
    if (!cur || cur.toks.length >= 3 || len + tk.text.length > 17 || /[.,!?:;]/.test(prev.punct) || tk.s - prev.e > .3 || tk.big || prev.big) {
      cur = { toks: [], s: tk.s }; chunks.push(cur);
    }
    cur.toks.push(tk); cur.e = tk.e;
  });
  const box = $('#caps');
  let shown = -2;
  dyn.push(t => {
    let ci = -1;
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i], next = chunks[i + 1];
      const end = Math.min(c.e + .55, next ? next.s : 1e9);
      if (t >= c.s - .04 && t < end) { ci = i; break; }
    }
    if (ci !== shown) {
      box.innerHTML = ci < 0 ? '' : `<div class="line">${chunks[ci].toks.map(k => `<span class="w">${k.text.replace(/^(.)/, m => m)}</span>`).join('')}</div>`;
      shown = ci;
    }
    if (ci < 0) return;
    const c = chunks[ci], line = box.firstChild;
    const p = clamp((t - c.s + .04) / .16, 0, 1);
    const ease = 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
    line.style.transform = `scale(${.75 + .25 * ease})`;
    [...line.children].forEach((sp, k) => {
      const tk = c.toks[k];
      const on = t >= tk.s - .03 && (k === c.toks.length - 1 || t < c.toks[k + 1].s - .03);
      sp.classList.toggle('on', on);
      sp.style.transform = on ? 'scale(1.06)' : '';
    });
  });
  return chunks;
}

// ---------------------------------------------------------------- fond animé + confettis
function buildBackground() {
  const cv = $('#stars'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'), r = rng(7);
  const stars = Array.from({ length: 110 }, () => ({ x: r() * W, y: r() * H, s: .6 + r() * 2.2, ph: r() * 6.28, sp: .4 + r() * 1.4, v: 4 + r() * 10 }));
  const grid = $('#grid'), floor = $('#floor');
  dyn.push(t => {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const y = ((s.y - t * s.v) % H + H) % H;
      const a = .25 + .55 * (Math.sin(t * s.sp + s.ph) + 1) / 2;
      ctx.globalAlpha = a; ctx.fillStyle = '#cfe0ff';
      ctx.beginPath(); ctx.arc(s.x, y, s.s, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    grid.style.backgroundPosition = `0 ${(t * 14) % 90}px`;
    floor.style.backgroundPosition = `0 ${(t * 40) % 120}px`;
  });
}
const bursts = [];
function confetti(t0, x = 540, y = 700, n = 140, seed = 3) {
  const r = rng(seed), cols = ['#ffd43b', '#2ee6d6', '#ff4d9d', '#7c5cff', '#22d39a', '#ff9f1c', '#ffffff'];
  bursts.push({ t0, parts: Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (r() - .5) * 2.6, v = 900 + r() * 1300;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: cols[Math.floor(r() * cols.length)], w: 12 + r() * 14, hgt: 8 + r() * 10, rot: r() * 6, vr: (r() - .5) * 18, ph: r() * 6 };
  }) });
  sfx(t0, 'confetti', .9);
}
function buildConfetti() {
  const cv = $('#confetti'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  dyn.push(t => {
    ctx.clearRect(0, 0, W, H);
    for (const b of bursts) {
      const d = t - b.t0;
      if (d < 0 || d > 4) continue;
      for (const p of b.parts) {
        const drag = 1.9, k = (1 - Math.exp(-drag * d)) / drag;
        const x = p.x + p.vx * k + Math.sin(d * 3 + p.ph) * 30;
        const y = p.y + p.vy * k + 900 * d * d * .5 * .6;
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + p.vr * d);
        ctx.globalAlpha = clamp(1.6 - d * .45, 0, 1);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.hgt / 2 * Math.abs(Math.cos(d * 5 + p.ph)), p.w, p.hgt * Math.abs(Math.cos(d * 5 + p.ph)) + 2);
        ctx.restore();
      }
    }
  });
}

// ---------------------------------------------------------------- démarrage
function buildHud() {
  const num = $('#chip .num'), ttl = $('#chip .ttl'), dots = [...document.querySelectorAll('#dots i')];
  const getChip = stepper(chipList);
  dyn.push(t => {
    const [n, title] = getChip(t);
    if (num.textContent !== n) num.textContent = n;
    if (ttl.textContent !== title) ttl.textContent = title;
    const k = +n || 0;
    dots.forEach((d, i) => {
      const st = i + 1 < k ? 'done' : i + 1 === k ? 'on' : '';
      if (d.dataset.st !== st) {
        d.dataset.st = st;
        d.style.background = st === 'on' ? 'var(--acc)' : st === 'done' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.18)';
        d.style.width = st === 'on' ? '64px' : '22px';
        d.style.boxShadow = st === 'on' ? '0 0 16px var(--acc)' : 'none';
      }
    });
  });
}

window.start = async function (timing) {
  T = timing;
  T.cueIdx = {};
  for (const [n, s] of Object.entries(T.cues)) T.cueIdx[n] = T.words.findIndex(w => Math.abs(w.s - s) < 1e-6);
  await document.fonts.ready;
  tl = gsap.timeline({ paused: true });
  buildBackground();
  window.VIDEO.build();
  buildHud();
  buildConfetti();
  buildCaptions(window.VIDEO.captions || []);
  tl.set({}, {}, T.duration);
  window.SFX_LIST = SFX.sort((a, b) => a.t - b.t);
  return { duration: T.duration, sfx: SFX.length };
};
window.seek = function (t) { tl.seek(t, true); for (const f of dyn) f(t); };
