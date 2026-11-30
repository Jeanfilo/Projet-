/* ÉCUME — interactions souris et tactiles (sans dépendance) */
(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Titre : mots qui montent un à un */
  $$('[data-split]').forEach((el) => {
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(w); return; }
            const outer = document.createElement('span');
            outer.className = 'word';
            const inner = document.createElement('span');
            inner.style.setProperty('--i', i++);
            inner.textContent = w;
            outer.append(inner);
            frag.append(outer);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim());
    wrap(el);
    $$('.word', el).forEach((w) => w.setAttribute('aria-hidden', 'true'));
  });

  /* Curseur personnalisé : point + anneau qui suit avec retard, libellés contextuels */
  const cursor = $('.cursor');
  if (cursor && fine && !reduce) {
    root.classList.add('has-cursor');
    const label = $('[data-cursor-label]', cursor);
    let x = -100, y = -100, rx = -100, ry = -100;
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      cursor.classList.add('is-active');
      const t = e.target.closest('[data-cursor-text]');
      cursor.classList.toggle('is-label', !!t);
      if (t) label.textContent = t.dataset.cursorText;
      cursor.classList.toggle('is-hover', !t && !!e.target.closest('a, button, input, textarea, label'));
      cursor.classList.toggle('is-dark', !!e.target.closest('.section--ink, .footer'));
    }, { passive: true });
    addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => { x = y = rx = ry = -100; });
    const loop = () => {
      rx = lerp(rx, x, 0.18); ry = lerp(ry, y, 0.18);
      cursor.style.setProperty('--x', x + 'px'); cursor.style.setProperty('--y', y + 'px');
      cursor.style.setProperty('--rx', rx + 'px'); cursor.style.setProperty('--ry', ry + 'px');
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* Boutons aimantés (souris) */
  if (fine && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.28;
        const dy = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* Onde au toucher / clic sur les boutons */
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn');
    if (!b || reduce) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'ripple';
    Object.assign(s.style, { width: size + 'px', height: size + 'px', left: e.clientX - r.left - size / 2 + 'px', top: e.clientY - r.top - size / 2 + 'px' });
    b.append(s);
    s.addEventListener('animationend', () => s.remove());
  });

  /* Cartes qui s'inclinent sous la souris ou le doigt, avec reflet */
  if (!reduce) {
    $$('[data-tilt]').forEach((el) => {
      const max = el.dataset.tilt === 'soft' ? 5 : 9;
      const img = $('img', el);
      const move = (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', (px - 0.5) * max * 2 + 'deg');
        el.style.setProperty('--rx', (0.5 - py) * max * 2 + 'deg');
        el.style.setProperty('--gx', px * 100 + '%');
        el.style.setProperty('--gy', py * 100 + '%');
        if (img && el.classList.contains('collection')) {
          el.style.setProperty('--ix', (0.5 - px) * 14 + 'px');
          el.style.setProperty('--iy', (0.5 - py) * 14 + 'px');
        }
      };
      const reset = () => {
        el.classList.remove('is-tilting');
        ['--rx', '--ry', '--ix', '--iy'].forEach((p) => el.style.removeProperty(p));
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerdown', move); // au doigt : réagit dès le toucher
      el.addEventListener('pointerleave', reset);
      el.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') reset(); });
      el.addEventListener('pointercancel', reset);
    });
  }

  /* Parallaxe : grand mot de l'accueil (souris) et image « L'esprit » (défilement + souris) */
  const bgWord = $('.hero__bgword');
  const esprit = $('[data-parallax] img');
  if (!reduce) {
    if (bgWord && fine) {
      addEventListener('pointermove', (e) => {
        bgWord.style.setProperty('--px', (e.clientX / innerWidth - 0.5) * -40 + 'px');
        bgWord.style.setProperty('--py', (e.clientY / innerHeight - 0.5) * -24 + 'px');
      }, { passive: true });
    }
    if (esprit) {
      let mx = 0;
      if (fine) esprit.parentElement.addEventListener('pointermove', (e) => { const r = esprit.parentElement.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - 0.5) * -24; });
      const update = () => {
        const r = esprit.parentElement.getBoundingClientRect();
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)); // borné à -1..1
        esprit.style.setProperty('--ey', p * -36 + 'px');
        esprit.style.setProperty('--ex', mx + 'px');
      };
      addEventListener('scroll', update, { passive: true });
      esprit.parentElement.addEventListener('pointermove', update);
      update();
    }
  }

  /* Bandeau défilant qui accélère avec la vitesse de défilement */
  const marquee = $('[data-marquee] .marquee__track');
  if (marquee && !reduce) {
    let pos = 0, lastY = scrollY, boost = 0;
    const tick = () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      boost = lerp(boost, Math.min(Math.abs(dy), 60), 0.1);
      pos -= 0.5 + boost * 0.35;
      const half = marquee.scrollWidth / 2;
      if (-pos >= half) pos += half;
      marquee.style.setProperty('--mx', pos + 'px');
      requestAnimationFrame(tick);
    };
    tick();
  }

  /* Galerie : glisser à la souris (au doigt, défilement natif) */
  $$('[data-drag-scroll]').forEach((g) => {
    let start = null, vel = 0, raf = 0;
    g.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      start = { x: e.clientX, left: g.scrollLeft, moved: false };
      cancelAnimationFrame(raf);
      g.setPointerCapture(e.pointerId);
    });
    g.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 4) { start.moved = true; g.classList.add('is-dragging'); }
      vel = start.left - dx - g.scrollLeft; // déplacement de cette image, réutilisé pour l'élan
      g.scrollLeft = start.left - dx;
    });
    const end = () => {
      if (!start) return;
      start = null;
      const glide = () => { // élan après le lâcher, dans le sens du geste
        if (Math.abs(vel) < 0.5) { g.classList.remove('is-dragging'); return; }
        g.scrollLeft += vel; vel *= 0.92; raf = requestAnimationFrame(glide);
      };
      glide();
    };
    g.addEventListener('pointerup', end);
    g.addEventListener('pointercancel', end);
    g.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); g.scrollBy({ left: d * g.clientWidth * 0.6, behavior: 'smooth' }); }
    });
    // léger zoom des photos selon leur position dans la galerie
    if (!reduce) {
      const shots = $$('.shot img', g);
      const zoom = () => {
        const c = innerWidth / 2;
        shots.forEach((img) => {
          const r = img.getBoundingClientRect();
          const d = Math.min(1, Math.abs(r.left + r.width / 2 - c) / innerWidth);
          img.style.setProperty('--s', (1.04 - d * 0.1).toFixed(3));
        });
      };
      g.addEventListener('scroll', zoom, { passive: true });
      addEventListener('resize', zoom);
      zoom();
    }
  });

  /* Configurateur : nom du tissu et des pieds (la 3D écoute les mêmes boutons) */
  const fabricName = $('[data-fabric-name]');
  const current = { fabric: 'Velours vert sauge', wood: 'chêne' };
  const pick = (attr) => $$(`[data-${attr}]`).forEach((b) => b.addEventListener('click', () => {
    $$(`[data-${attr}]`).forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    current[attr] = b.dataset.name;
    fabricName.textContent = `${current.fabric} · pieds ${current.wood}`;
  }));
  pick('fabric');
  pick('wood');

  /* Ma sélection (cœurs) : mémorisée sur cet appareil */
  const KEY = 'ecume-selection';
  let wish = [];
  try { wish = JSON.parse(localStorage.getItem(KEY)) || []; } catch { wish = []; }
  const wishLink = $('[data-wish-link]');
  const wishCount = $('[data-wish-count]');
  const formWish = $('[data-form-wish]');
  const renderWish = () => {
    $$('[data-wish]').forEach((h) => h.setAttribute('aria-pressed', String(wish.includes(h.dataset.wish))));
    wishCount.textContent = wish.length;
    wishLink.classList.toggle('has-items', wish.length > 0);
    wishLink.setAttribute('aria-label', `Ma sélection : ${wish.length} pièce${wish.length > 1 ? 's' : ''}`);
    const names = $$('[data-wish]').filter((h) => wish.includes(h.dataset.wish)).map((h) => $('.product__name', h.parentElement).textContent);
    formWish.hidden = !names.length;
    formWish.textContent = names.length ? `Votre sélection sera préparée pour votre visite : ${names.join(', ')}.` : '';
  };
  $$('[data-wish]').forEach((h) => h.addEventListener('click', () => {
    const id = h.dataset.wish;
    wish = wish.includes(id) ? wish.filter((w) => w !== id) : [...wish, id];
    try { localStorage.setItem(KEY, JSON.stringify(wish)); } catch { /* navigation privée */ }
    renderWish();
    if (!reduce && wish.includes(id)) {
      h.classList.remove('is-pop'); void h.offsetWidth; h.classList.add('is-pop');
      const burst = document.createElement('span');
      burst.className = 'burst';
      h.append(burst);
      burst.addEventListener('animationend', () => burst.remove());
      wishLink.classList.remove('is-pop'); void wishLink.offsetWidth; wishLink.classList.add('is-pop');
    }
  }));
  renderWish();

  /* Menu mobile */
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

  /* En-tête, lien actif, apparitions */
  const header = $('[data-header]');
  addEventListener('scroll', () => header.classList.toggle('is-scrolled', scrollY > 8), { passive: true });
  if ('IntersectionObserver' in window) {
    const links = $$('.nav__list a');
    const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + en.target.id)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const s = $(a.hash); if (s) spy.observe(s); });
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    $$('.reveal').forEach((el) => {
      const i = [...el.parentElement.children].filter((c) => c.classList.contains('reveal')).indexOf(el);
      el.style.transitionDelay = (i % 4) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    $$('.reveal').forEach((el) => el.classList.add('is-in'));
  }

  /* Formulaire de rendez-vous (démonstration : aucun envoi) */
  const form = $('[data-form]');
  const msg = $('[data-form-msg]');
  const date = $('#f-date');
  if (date) date.min = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).filter((i) => !i.value.trim() || !i.checkValidity());
    $$('input, textarea', form).forEach((i) => i.removeAttribute('aria-invalid'));
    bad.forEach((i) => i.setAttribute('aria-invalid', 'true'));
    if (bad.length) {
      msg.className = 'form-msg is-error';
      msg.textContent = 'Merci de compléter les champs indiqués (nom, e-mail valide et date).';
      bad[0].focus();
      return;
    }
    msg.className = 'form-msg';
    msg.textContent = `Merci ${form.nom.value.trim().split(' ')[0]} ! Votre demande de rendez-vous est bien notée, nous revenons vers vous rapidement.`;
    form.reset();
  });

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
