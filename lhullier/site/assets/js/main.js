/* LHULLIER CONSTRUCTION — interactions du site (aucune dépendance) */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* En-tête, barre mobile */
  const header = $('[data-header]');
  const hero = $('.hero');
  const mobileBar = $('[data-mobile-bar]');
  const quote = $('#devis');
  let quoteInView = false; // inutile d'afficher « Demander un devis » sur le formulaire lui-même
  const onScroll = () => {
    header.classList.toggle('is-scrolled', scrollY > 10);
    if (mobileBar) mobileBar.classList.toggle('is-visible', scrollY > hero.offsetHeight * 0.6 && !quoteInView);
  };
  if (quote && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { quoteInView = en.isIntersecting; onScroll(); }, { rootMargin: '-20% 0px -20% 0px' }).observe(quote);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.style.setProperty('--nav-top', header.getBoundingClientRect().bottom + 'px');
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  matchMedia('(min-width: 1021px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* Lien actif dans le menu + apparitions au défilement */
  if ('IntersectionObserver' in window) {
    const links = $$('.nav__list a');
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + en.target.id)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((a) => { const s = $(a.hash); if (s) spy.observe(s); });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach((el) => {
      const i = [...el.parentElement.children].filter((c) => c.classList.contains('reveal')).indexOf(el);
      el.style.transitionDelay = (i % 4) * 80 + 'ms';
      io.observe(el);
    });
  } else {
    $$('.reveal').forEach((el) => el.classList.add('is-in'));
  }

  /* Réalisations : filtres */
  const list = $('[data-projects]');
  const projects = $$('.project', list);
  const filters = $$('[data-filter]');
  filters.forEach((btn) => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    list.classList.toggle('is-filtered', f !== 'all');
    projects.forEach((p) => { p.hidden = f !== 'all' && p.dataset.cat !== f; });
  }));

  /* Réalisations : agrandissement */
  const dlg = $('[data-lightbox]');
  if (dlg && typeof dlg.showModal === 'function') {
    projects.forEach((p) => $('.project__btn', p).addEventListener('click', () => {
      const img = $('img', p);
      const big = $('[data-lightbox-img]', dlg);
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      $('[data-lightbox-info]', dlg).innerHTML = $('.project__info', p).innerHTML;
      dlg.showModal();
    }));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  /* Comparateur avant / après */
  const ba = $('[data-compare]');
  if (ba) {
    const range = $('[data-ba-range]', ba);
    const before = $('[data-ba-before]', ba);
    const after = $('[data-ba-after]', ba);
    const set = (v) => {
      v = Math.max(0, Math.min(100, v));
      ba.style.setProperty('--pos', v + '%');
      range.value = String(Math.round(v));
    };
    const posFrom = (e) => { const r = ba.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
    let drag = null; // { x, y, active }

    ba.addEventListener('pointerdown', (e) => {
      drag = { x: e.clientX, y: e.clientY, active: e.pointerType === 'mouse' };
      ba.setPointerCapture(e.pointerId);
      if (drag.active) { ba.classList.add('is-dragging'); set(posFrom(e)); }
    });
    ba.addEventListener('pointermove', (e) => {
      if (!drag) return;
      // Au doigt, on attend un geste horizontal pour ne pas gêner le défilement vertical
      if (!drag.active && Math.abs(e.clientX - drag.x) > 6 && Math.abs(e.clientX - drag.x) > Math.abs(e.clientY - drag.y)) {
        drag.active = true;
        ba.classList.add('is-dragging');
      }
      if (drag.active) set(posFrom(e));
    });
    const end = (e) => {
      if (drag && !drag.active && e.type === 'pointerup') set(posFrom(e)); // simple toucher : place le curseur
      drag = null;
      ba.classList.remove('is-dragging');
    };
    ba.addEventListener('pointerup', end);
    ba.addEventListener('pointercancel', end);
    range.addEventListener('input', () => set(Number(range.value)));

    const tabs = $$('[data-ba]');
    const select = async (t) => {
      tabs.forEach((x) => { x.setAttribute('aria-selected', String(x === t)); x.tabIndex = x === t ? 0 : -1; });
      const imgs = [t.dataset.before, t.dataset.after].map((src) => { const i = new Image(); i.src = src; return i; });
      await Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
      if (t.getAttribute('aria-selected') !== 'true') return; // un autre onglet a été choisi entre-temps
      before.src = imgs[0].src; before.alt = t.dataset.altBefore;
      after.src = imgs[1].src; after.alt = t.dataset.altAfter;
      set(50);
    };
    tabs.forEach((t, i) => {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        const n = tabs[(i + d + tabs.length) % tabs.length];
        n.focus();
        select(n);
      });
    });
  }

  /* Formulaire de devis en 4 étapes */
  const form = $('[data-quote]');
  if (form) {
    const steps = $$('[data-step]', form);
    const prev = $('[data-prev]', form);
    const next = $('[data-next]', form);
    const submit = $('[data-submit]', form);
    const status = $('[data-status]', form);
    const bar = $('[data-progress]', form);
    const barText = $('[data-progress-text]', form);
    const MAX_PHOTOS = 3;
    const MAX_BYTES = 7.5 * 1024 * 1024; // Netlify Forms accepte 8 Mo par envoi
    let current = 0;
    let photos = [];

    const messages = {
      type: 'Choisissez un type de travaux.',
      commune: 'Indiquez la commune du projet.',
      surface: 'Choisissez une surface approximative.',
      delai: 'Choisissez un délai souhaité.',
      description: 'Décrivez votre projet en quelques mots (20 caractères minimum).',
      nom: 'Indiquez votre nom et prénom.',
      telephone: 'Indiquez un numéro de téléphone valide.',
      email: 'Indiquez une adresse e-mail valide.',
      consentement: 'Votre accord est nécessaire pour traiter votre demande.',
    };

    $$('[data-error-for]', form).forEach((el) => {
      el.id = 'err-' + el.dataset.errorFor;
      $$(`[name="${el.dataset.errorFor}"]`, form).forEach((i) => i.setAttribute('aria-describedby', el.id));
    });
    $$('legend', form).forEach((l) => { l.tabIndex = -1; });

    const showError = (name, msg) => {
      const el = $(`[data-error-for="${name}"]`, form);
      if (el) el.textContent = msg || '';
      $$(`[name="${name}"]`, form).forEach((i) => (msg ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')));
    };

    const isValid = (name) => {
      const inputs = $$(`[name="${name}"]`, form);
      const i = inputs[0];
      const v = (i.value || '').trim();
      if (i.type === 'radio') return inputs.some((r) => r.checked);
      if (i.type === 'checkbox') return i.checked;
      if (name === 'telephone') return /^\+?\d{10,15}$/.test(v.replace(/[\s.\-()]/g, ''));
      if (name === 'email') return v !== '' && i.checkValidity();
      if (name === 'description') return v.length >= 20;
      return v !== '';
    };
    const check = (name) => { const ok = isValid(name); showError(name, ok ? '' : messages[name]); return ok; };

    const validateStep = (idx) => {
      const names = [...new Set($$('[required]', steps[idx]).map((i) => i.name))];
      const bad = names.filter((n) => !check(n));
      if (bad.length) $(`[name="${bad[0]}"]`, form).focus();
      return bad.length === 0;
    };

    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target.name); });
    form.addEventListener('change', (e) => { if (e.target.name && messages[e.target.name] && $(`[data-error-for="${e.target.name}"]`, form).textContent) check(e.target.name); });

    const go = (idx) => {
      steps[current].hidden = true;
      current = idx;
      steps[current].hidden = false;
      prev.hidden = current === 0;
      next.hidden = current === steps.length - 1;
      submit.hidden = !next.hidden;
      bar.style.width = ((current + 1) / steps.length) * 100 + '%';
      barText.textContent = `Étape ${current + 1} sur ${steps.length}`;
      status.textContent = '';
      $('legend', steps[current]).focus({ preventScroll: true });
      const top = form.getBoundingClientRect().top;
      if (top < 0) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    next.addEventListener('click', () => { if (validateStep(current)) go(current + 1); });
    prev.addEventListener('click', () => go(current - 1));

    /* Photos : réduites dans le navigateur pour rester sous la limite d'envoi */
    const picker = $('[data-photo-picker]', form);
    const thumbs = $('[data-thumbs]', form);
    const drop = $('.drop', form);

    const shrink = async (file) => {
      try {
        const bmp = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
        const c = document.createElement('canvas');
        c.width = Math.round(bmp.width * scale);
        c.height = Math.round(bmp.height * scale);
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
        return blob ? new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
      } catch {
        return file; // format non décodable : on garde l'original
      }
    };

    const renderThumbs = () => {
      thumbs.replaceChildren(...photos.map((f, i) => {
        const li = document.createElement('li');
        const img = new Image();
        img.src = URL.createObjectURL(f);
        img.onload = () => URL.revokeObjectURL(img.src);
        img.alt = `Photo ${i + 1} : ${f.name}`;
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = '×';
        del.setAttribute('aria-label', `Retirer la photo ${i + 1}`);
        del.addEventListener('click', () => { photos.splice(i, 1); renderThumbs(); showError('photos', ''); });
        li.append(img, del);
        return li;
      }));
    };

    const addFiles = async (fileList) => {
      showError('photos', '');
      const files = [...fileList].filter((f) => f.type.startsWith('image/'));
      for (const f of files) {
        if (photos.length >= MAX_PHOTOS) { showError('photos', `${MAX_PHOTOS} photos maximum.`); break; }
        const small = await shrink(f);
        const total = photos.reduce((s, p) => s + p.size, 0) + small.size;
        if (total > MAX_BYTES) { showError('photos', 'Photos trop lourdes : retirez-en une ou choisissez des images plus légères.'); break; }
        photos.push(small);
      }
      renderThumbs();
    };
    picker.addEventListener('change', () => { addFiles(picker.files); picker.value = ''; });
    ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('is-over')));
    drop.addEventListener('drop', (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); });

    /* Confirmation */
    const showSuccess = (demo) => {
      const box = document.createElement('div');
      box.className = 'success';
      box.tabIndex = -1;
      box.innerHTML =
        '<span class="success__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg></span>' +
        '<h3>Merci, votre demande a bien été envoyée.</h3>' +
        "<p>Elle sera étudiée par l'entreprise, qui reviendra vers vous pour un premier échange sur votre projet.</p>" +
        (demo ? '<p class="form-status is-demo">Mode maquette : aucune demande n\'a été envoyée. Ce message est un aperçu ; le formulaire sera actif une fois le site publié et la réception configurée.</p>' : '') +
        '<button type="button" class="btn btn--ghost">Faire une nouvelle demande</button>';
      [...form.children].forEach((c) => { if (!c.matches('input[type=hidden], .hp')) c.hidden = true; });
      form.append(box);
      box.focus();
      $('button', box).addEventListener('click', () => {
        box.remove();
        form.reset();
        photos = [];
        renderThumbs();
        [...form.children].forEach((c) => { if (!c.matches('[data-step]')) c.hidden = false; });
        go(0);
      });
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (current < steps.length - 1) { if (validateStep(current)) go(current + 1); return; } // touche Entrée
      if (!validateStep(current)) return;
      if (form.elements['bot-field'].value) return; // robot

      const data = new FormData(form);
      ['photo1', 'photo2', 'photo3'].forEach((n, i) => {
        data.delete(n);
        if (photos[i]) data.append(n, photos[i], photos[i].name);
      });

      const endpoint = (form.dataset.endpoint || '').trim();
      const local = location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
      if (form.dataset.demo === 'true' || (!endpoint && local)) { showSuccess(true); return; }

      submit.disabled = true;
      submit.textContent = 'Envoi en cours…';
      try {
        const res = await fetch(endpoint || '/', { method: 'POST', body: data, headers: endpoint ? { Accept: 'application/json' } : {} });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        showSuccess(false);
      } catch {
        status.className = 'form-status is-error';
        status.textContent = "L'envoi n'a pas abouti. Vérifiez votre connexion et réessayez, ou contactez l'entreprise par téléphone.";
      } finally {
        submit.disabled = false;
        submit.textContent = 'Envoyer ma demande';
      }
    });

    /* Les liens « Demander un devis » des prestations présélectionnent le type de travaux */
    $$('[data-type]').forEach((a) => a.addEventListener('click', () => {
      const r = $(`input[name="type"][value="${a.dataset.type}"]`, form);
      if (r) { r.checked = true; showError('type', ''); }
    }));
  }

  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
