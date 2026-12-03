/* Vidéo 1 — Crée ton compte Netlify */
(() => {
const css = `
.nl-logo { display:flex; align-items:center; gap:10px; font:800 40px "Mont"; color:#0e1e25; letter-spacing:-1px; }
.nl-head { height:110px; display:flex; align-items:center; justify-content:space-between; padding:0 40px; border-bottom:2px solid #eef1f4; }
.nl-head .r { display:flex; gap:18px; align-items:center; }
.nl-head .login { font:600 30px "Inter"; color:#0e1e25; padding:0 10px; }
.nl-btn { background:#32e6e2; color:#062b30; }
.hero { padding:60px 70px; display:flex; flex-direction:column; align-items:center; gap:22px; }
.su { width:640px; margin:50px auto 0; display:flex; flex-direction:column; gap:18px; }
.su-t { font:700 52px "Inter"; color:#0e1e25; text-align:center; margin-bottom:18px; letter-spacing:-1px; }
.su-b { height:82px; border:2px solid #cfd8e1; border-radius:14px; display:flex; align-items:center; gap:22px; padding:0 26px; font:600 31px "Inter"; color:#0e1e25; background:#fff; position:relative; }
.su-b .ic { width:46px; height:46px; border-radius:12px; display:grid; place-items:center; color:#fff; font:800 24px "Inter"; font-style:normal; }
.su-b.em { background:#32e6e2; border-color:#32e6e2; color:#062b30; justify-content:center; font-weight:700; margin-top:14px; }
.su-b .xx { position:absolute; right:20px; top:50%; margin-top:-24px; }
.su .field { width:100%; }
.su .btn { width:100%; margin-top:16px; height:82px; }
.mrow { display:flex; align-items:center; gap:18px; padding:20px 26px; border-bottom:1px solid #e6eaf0; background:#f4f6fa; }
.mrow .av { width:62px; height:62px; border-radius:50%; background:#d5dce5; flex:none; display:grid; place-items:center; font:800 28px "Inter"; color:#fff; }
.mrow .tx { flex:1; display:flex; flex-direction:column; gap:10px; }
.mrow b { font:700 26px "Inter"; color:#0e1e25; }
.mrow span { font:500 23px "Inter"; color:#3d4a57; }
.chat-h { height:150px; display:flex; align-items:flex-end; gap:16px; padding:0 24px 18px; background:#fff; border-bottom:1px solid #e3e8ee; }
.chat-h .av { width:64px; height:64px; border-radius:50%; background:linear-gradient(135deg,#2ee6d6,#7c5cff); display:grid; place-items:center; }
.chat-h b { font:700 27px "Inter"; display:block; }
.chat-h small { font:500 21px "Inter"; color:#22a06b; }
.bub { position:absolute; right:22px; max-width:380px; padding:18px 22px; border-radius:26px 26px 6px 26px; background:#2f6bff; color:#fff; font:600 25px/1.35 "Inter"; box-shadow:0 6px 16px rgba(47,107,255,.25); }
.bub.in { right:auto; left:22px; border-radius:26px 26px 26px 6px; background:#fff; color:#0e1e25; box-shadow:0 6px 16px rgba(0,0,0,.08); }
.chat-in { position:absolute; left:18px; right:18px; bottom:26px; display:flex; gap:12px; align-items:center; }
.chat-in .field { flex:1; height:70px; border-radius:35px; font-size:25px; padding:0 22px; }
.chat-in .send { width:70px; height:70px; border-radius:50%; background:#2f6bff; display:grid; place-items:center; flex:none; }
.qcard { margin:0 60px 22px; padding:24px 28px; border:2px solid #e3e8ee; border-radius:18px; display:flex; flex-direction:column; gap:16px; }
.qcard .q { display:flex; gap:16px; align-items:center; }
.qcard .q i { width:44px; height:44px; border-radius:50%; background:#e7fbfa; color:#0b8f8b; display:grid; place-items:center; font:800 26px "Inter"; font-style:normal; }
.qcard .opts { display:flex; gap:14px; }
.qcard .opt { flex:1; height:62px; border:2px solid #cfd8e1; border-radius:12px; display:flex; align-items:center; padding:0 18px; gap:12px; }
.qcard .opt .dot { width:28px; height:28px; border-radius:50%; border:3px solid #9aa6b2; flex:none; }
.qcard .opt.sel { border-color:#05bdba; background:#effdfc; }
.qcard .opt.sel .dot { border-color:#05bdba; background:radial-gradient(circle,#05bdba 45%,transparent 50%); }
.dcard { margin:0 60px 20px; height:170px; border:2px solid #e3e8ee; border-radius:18px; display:flex; align-items:center; gap:26px; padding:0 30px; }
.dcard .ic { width:90px; height:90px; border-radius:20px; background:#eef6f7; flex:none; }
.big-badge { position:absolute; left:140px; right:140px; top:560px; padding:50px 40px; background:linear-gradient(180deg,#1d2450,#11163a) !important; display:flex; flex-direction:column; align-items:center; gap:26px; text-align:center; z-index:80; }
.big-badge .circ { width:190px; height:190px; border-radius:50%; display:grid; place-items:center; background:radial-gradient(circle at 35% 30%,#7dffcf,#22d39a 55%,#0e9e70); box-shadow:0 0 70px rgba(34,211,154,.7); }
.big-badge .t { font:900 64px/1.05 "Mont"; text-transform:uppercase; }
.big-badge .s { font:800 34px "Mont"; color:#b8c2e0; }
.logo-big { position:absolute; left:0; right:0; top:560px; display:flex; justify-content:center; align-items:center; gap:24px; font:800 150px "Mont"; letter-spacing:-5px; color:#fff; z-index:5; }
.logo-big .ln { width:70px; height:10px; border-radius:5px; background:var(--acc); box-shadow:0 0 24px var(--acc); }
.intro-title { position:absolute; left:0; right:0; top:470px; text-align:center; font:900 132px/1.02 "Mont"; text-transform:uppercase; letter-spacing:-3px; }
.intro-title .a { background:linear-gradient(180deg,#e9fffd,var(--acc) 55%,var(--acc2)); -webkit-background-clip:text; background-clip:text; color:transparent; filter:drop-shadow(0 0 40px rgba(46,230,214,.55)); }
.pill { position:absolute; left:50%; transform:translateX(-50%); padding:14px 34px; border-radius:40px; font:900 38px "Mont"; letter-spacing:3px; white-space:nowrap; }
.sitecard { position:absolute; left:160px; width:760px; top:560px; height:520px; border-radius:34px; overflow:hidden; background:#fff; box-shadow:0 40px 100px rgba(0,0,0,.5); }
.sitecard .hd { height:200px; background:linear-gradient(120deg,#7c5cff,#ff4d9d 55%,#ff9f1c); }
.prog { position:absolute; left:60px; right:60px; bottom:60px; height:30px; border-radius:15px; background:#e9edf2; overflow:hidden; }
.prog i { display:block; height:100%; width:0; border-radius:15px; background:linear-gradient(90deg,#22d39a,#2ee6d6); }
.row5 { position:absolute; left:0; right:0; top:1090px; display:flex; justify-content:center; gap:26px; }
.row5 b { width:96px; height:96px; border-radius:50%; display:grid; place-items:center; font:900 48px "Mont"; color:#04121a; background:radial-gradient(circle at 35% 30%,#fff,var(--acc) 45%,var(--acc2)); box-shadow:0 0 26px rgba(46,230,214,.6); }
.badge { position:absolute; top:1230px; padding:18px 34px; border-radius:26px; display:flex; align-items:center; gap:16px; font:900 44px "Mont"; }
.acc-card { position:absolute; left:250px; right:250px; top:850px; padding:26px 34px; display:flex; align-items:center; gap:24px; }
.acc-card .av { width:90px; height:90px; border-radius:50%; background:linear-gradient(135deg,var(--acc),#7c5cff); display:grid; place-items:center; }
.acc-card b { font:900 46px "Mont"; }
.plan { position:absolute; left:110px; right:110px; top:420px; padding:44px 46px; display:flex; flex-direction:column; gap:30px; z-index:20; }
.plan h3 { font:900 44px "Mont"; display:flex; align-items:center; gap:18px; }
.plan .u { display:flex; align-items:center; gap:24px; padding:24px 26px; border-radius:24px; background:rgba(255,255,255,.07); font:800 38px "Mont"; position:relative; }
.plan .u .av { width:80px; height:80px; border-radius:50%; display:grid; place-items:center; flex:none; }
.plan .u.no { border:3px dashed rgba(255,255,255,.3); color:#9aa6c8; background:transparent; }
.check-list { position:absolute; left:120px; right:120px; top:640px; padding:40px 44px; display:flex; flex-direction:column; gap:28px; }
.check-list .it { display:flex; align-items:center; gap:24px; font:800 44px "Mont"; }
.check-list .it i { width:70px; height:70px; border-radius:50%; background:var(--green); display:grid; place-items:center; flex:none; box-shadow:0 0 24px rgba(34,211,154,.6); }
.next { position:absolute; left:120px; right:120px; top:1090px; padding:30px 40px; display:flex; align-items:center; gap:28px; border-color:rgba(255,212,59,.6) !important; }
.next .ic { width:110px; height:110px; border-radius:30px; background:linear-gradient(135deg,#3d7bff,#7c5cff); display:grid; place-items:center; flex:none; }
.next small { display:block; font:800 28px "Mont"; color:var(--yellow); letter-spacing:2px; }
.next b { font:900 50px "Mont"; }
`;
const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

const NL = (s = 40, c = '#0e1e25') => `<div class="nl-logo" style="font-size:${s}px;color:${c}">${ICON.spark('#05bdba', s * .9)}netlify</div>`;
const bars = (n, w = [80, 60, 70, 45], cls = 'bar-s', gap = 16) => `<div style="display:flex;flex-direction:column;gap:${gap}px;width:100%">${Array.from({ length: n }, (_, i) => `<div class="${cls}" style="width:${w[i % w.length]}%"></div>`).join('')}</div>`;

window.VIDEO = {
  captions: [
    [['netlify', 'point', 'com'], 'NETLIFY.COM'],
    [['cent', 'pour', 'cent'], '100 %'],
    [['sign', 'up', 'with', 'email'], 'SIGN UP WITH EMAIL'],
    [['sign', 'up'], 'SIGN UP'],
    [['forgot', 'password'], 'FORGOT PASSWORD'],
  ],
  build() {
    const c = n => T.cues[n];
    const wt = (n, k = 0) => T.words[T.cueIdx[n] + k].s;
    const stage = $('#stage');

    // ============================================================ INTRO
    const pill = h(`<div class="pill glass" style="top:300px;color:var(--yellow)">TUTO 1/2</div>`, stage);
    const title = h(`<div class="intro-title">Crée ton<br>compte<br><span class="a">Netlify</span></div>`, stage);
    tl.fromTo(title, { scale: 1 }, { scale: 1.04, duration: 1.6, ease: 'sine.inOut' }, 0);
    tl.to([pill, title], { autoAlpha: 0, y: -80, duration: .4, ease: 'power2.in' }, c('intro2') - .2);
    sfx(0.05, 'shine', .6);

    const site = h(`<div class="sitecard hid"><div class="hd"></div><div style="padding:40px 60px">${bars(3, [70, 90, 55], 'bar-s', 22)}</div><div class="prog"><i></i></div></div>`, stage);
    const siteLbl = h(`<div class="pill hid" style="top:1120px;background:rgba(34,211,154,.15);border:2px solid var(--green);color:var(--green)">PRESQUE PRÊT</div>`, stage);
    popIn(site, c('intro2'), { y: 80, scale: .85, sfx: 'whoosh' });
    tl.to($('.prog i', site), { width: '92%', duration: 1.6, ease: 'power2.out' }, c('intro2') + .3);
    popIn(siteLbl, c('intro2') + .9);
    // il lui faut un hébergeur
    tl.to(site, { scale: .55, x: -230, y: -60, duration: .6, ease: 'power3.inOut' }, c('host') - .1);
    fadeOut(siteLbl, c('host') - .1, .2);
    const house = h(`<div class="glass hid" style="position:absolute;left:600px;top:560px;width:330px;height:330px;display:grid;place-items:center">${ICON.home('#2ee6d6', 190)}</div>`, stage);
    const arrow = h(`<div class="hid" style="position:absolute;left:470px;top:660px">${ICON.arrow('#ffd43b', 130)}</div>`, stage);
    const houseLbl = h(`<div class="pill hid" style="top:960px;background:var(--yellow);color:#1a1300">UN HÉBERGEUR</div>`, stage);
    popIn(house, c('host') + .5, { sfx: 'pop' });
    popIn(arrow, c('host') + .8, { x: -40, scale: 1, sfx: 'whoosh', gain: .5 });
    popIn(houseLbl, wt('host', 7) - .1);
    // Netlify
    tl.to([site, house, arrow, houseLbl], { autoAlpha: 0, scale: .8, duration: .3, ease: 'power2.in' }, c('netlify') - .3);
    const logo = h(`<div class="logo-big hid"><span class="ln"></span>${ICON.spark('#2ee6d6', 120)}netlify<span class="ln"></span></div>`, stage);
    tl.fromTo(logo, { autoAlpha: 0, scale: .6, filter: 'blur(20px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: .7, ease: 'back.out(1.6)', immediateRender: false }, c('netlify'));
    sfx(c('netlify'), 'shine', 1); sfx(c('netlify'), 'whoosh', .6);
    tl.to(logo, { y: -120, scale: .8, duration: .6, ease: 'power3.inOut' }, c('together') - .1);
    const acc = h(`<div class="acc-card glass hid"><div class="av">${ICON.user('#fff', 54)}</div><div><b>Ton compte</b><div style="font:700 28px Mont;color:#9fb0d8">Netlify · gratuit</div></div></div>`, stage);
    popIn(acc, c('together') + .3, { y: 60, scale: .8 });
    const r5 = h(`<div class="row5">${[1, 2, 3, 4, 5].map(i => `<b class="hid">${i}</b>`).join('')}</div>`, stage);
    [...r5.children].forEach((b, i) => popIn(b, c('steps') + i * .14, { gain: .35 }));
    const free = h(`<div class="badge hid" style="left:150px;background:rgba(34,211,154,.16);border:3px solid var(--green);color:var(--green)">${ICON.check('#22d39a', 46)}GRATUIT</div>`, stage);
    const five = h(`<div class="badge hid" style="right:150px;background:rgba(255,212,59,.14);border:3px solid var(--yellow);color:var(--yellow)">${ICON.clock('#ffd43b', 46)}5 MIN</div>`, stage);
    popIn(free, c('free'), { y: 40 }); popIn(five, wt('free', 3), { y: 40 });
    const introEls = [logo, acc, r5, free, five];

    // ============================================================ ÉTAPE 1
    const win = new Device('win', { url: '' });
    win.page('newtab', `<div style="display:flex;flex-direction:column;align-items:center;gap:40px;padding-top:240px">
      <div style="width:620px;height:84px;border-radius:42px;border:2px solid #dde3ea;display:flex;align-items:center;gap:16px;padding:0 30px;font:500 30px Inter;color:#9aa6b2">${ICON.search('#9aa6b2', 36)}Rechercher sur le web</div>
      <div style="display:flex;gap:40px">${'<i style="width:96px;height:96px;border-radius:24px;background:#eef1f5;display:block"></i>'.repeat(4)}</div></div>`);
    const home = win.page('home', `<div class="nl-head">${NL(40)}<div class="r"><span class="login">Log in</span><span class="btn nl-btn s1-sign" style="height:66px">Sign up</span></div></div>
      <div class="hero">${bars(2, [86, 64], 'bar-d', 22)}<div style="height:10px"></div>${bars(3, [74, 90, 58])}<div class="btn nl-btn" style="width:280px;margin-top:16px;opacity:.35"></div>
      <div style="width:100%;height:300px;border-radius:26px;margin-top:20px;background:linear-gradient(135deg,#0e3b45,#127d84 60%,#32e6e2)"></div></div>`);
    const s1t = stepIntro(1, 'Ouvre Netlify', 'OUVRE NETLIFY', introEls);
    win.show(c('s1_browser') - .1, 'newtab');
    const urlBox = $('.url', win.el);
    // saisie de l'adresse
    const typeT = wt('s1_type', 2) - .05, addr = 'netlify.com';
    const urlRing = h('<div class="ring hid" style="left:-6px;top:-6px;right:-6px;bottom:-6px;border-radius:34px"></div>', urlBox);
    urlBox.style.position = 'relative';
    tl.fromTo(urlRing, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, immediateRender: false }, c('s1_browser') + .9);
    for (let i = 0; i < addr.length; i++) { win.urls.push([typeT + i / 13, addr.slice(0, i + 1) + '|']); sfx(typeT + i / 13, 'key', .55); }
    const enterT = typeT + addr.length / 13 + .25;
    win.urls.push([enterT, 'netlify.com']); sfx(enterT, 'enter', .8);
    tl.to(urlRing, { autoAlpha: 0, duration: .2 }, enterT);
    win.go('home', enterT + .05);
    // en haut à droite : Sign up
    const sBtn = $('.s1-sign', home);
    win.zoom(sBtn, 1.7, c('s1_page') - .1, .8);
    win.pointer(c('s1_page') + .2, 470, 380);
    win.ring(sBtn, c('s1_page') + .5, c('s1_mean') + 1.4, { tag: 'CLIQUE ICI', side: 'down', tagDx: -60 });
    win.click(sBtn, wt('s1_tap', 2) + .1, { move: .7 });
    callout({ t0: c('s1_mean'), t1: c('s1_mobile') - .2, icon: 'chat', html: '<b>Sign up</b> = s’inscrire', y: 1150 });
    win.zoom(null, 1, c('s1_mobile') - .4, .5);
    win.hidePointer(c('s1_mobile') - .3);
    win.hide(c('s1_mobile') - .2);
    // sur téléphone
    const ph = new Device('phone');
    const mob = ph.page('m', `<div class="sb"><span>9:41</span><span>●●●</span></div>
      <div style="height:96px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;border-bottom:2px solid #eef1f4">${NL(32)}<span class="burg" style="width:66px;height:66px;border-radius:14px;display:grid;place-items:center">${ICON.menu('#0e1e25', 44)}</span></div>
      <div style="padding:40px 32px;display:flex;flex-direction:column;gap:20px">${bars(2, [90, 70], 'bar-d', 18)}${bars(3, [95, 80, 60])}<div style="height:300px;border-radius:22px;background:linear-gradient(135deg,#0e3b45,#127d84 60%,#32e6e2);margin-top:14px"></div></div>`);
    const menu = h(`<div class="hid" style="position:absolute;left:0;right:0;top:180px;bottom:0;background:#fff;padding:36px 30px;display:flex;flex-direction:column;gap:26px;z-index:4">
      ${bars(4, [60, 50, 66, 44], 'bar-s', 34)}<div style="height:20px"></div><div class="btn ghost" style="height:76px">Log in</div><div class="btn nl-btn m-sign" style="height:76px">Sign up</div></div>`, mob);
    ph.show(c('s1_mobile') + .05, 'm', 'up');
    const burg = $('.burg', mob);
    ph.ring(burg, c('s1_mobile') + .9, c('s1_burger') + .3, { tag: 'LE MENU', side: 'down', tagDx: -70, radius: 16 });
    ph.pointer(c('s1_mobile') + 1.2, 260, 600);
    ph.click(burg, wt('s1_burger', 2) - .1, { move: .8 });
    tl.fromTo(menu, { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out', immediateRender: false }, wt('s1_burger', 2) + .1);
    sfx(wt('s1_burger', 2) + .1, 'page', .5);
    ph.ring($('.m-sign', menu), wt('s1_burger', 2) + .5, c('s2') - 1.2, { tag: 'SIGN UP EST ICI', side: 'down' });

    // ============================================================ ÉTAPE 2
    const su = win.page('signup', `<div class="nl-head" style="justify-content:center">${NL(40)}</div><div class="su">
      <div class="su-t">Sign up</div>
      ${[['GitHub', '#24292f', 'G'], ['GitLab', '#fc6d26', 'G'], ['Bitbucket', '#2684ff', 'B'], ['Azure DevOps', '#0078d4', 'A']].map(([n, col, l]) => `<div class="su-b alt"><i class="ic" style="background:${col}">${l}</i>${n}<span class="xx hid">${ICON.x('#ff4d6d', 48)}</span></div>`).join('')}
      <div class="su-b em">${ICON.mail('#062b30', 38)}Sign up with email</div></div>`);
    const em = win.page('email', `<div class="nl-head" style="justify-content:center">${NL(40)}</div><div class="su" style="gap:12px">
      <div class="su-t">Sign up with email</div>
      <div class="lbl">Email</div><div class="field f-mail"><span class="ph">you@example.com</span><span class="v"></span></div>
      <div class="lbl" style="margin-top:14px">Password</div><div class="field f-pwd"><span class="ph">Password</span><span class="v" style="letter-spacing:4px"></span></div>
      <div class="btn nl-btn f-go">Sign up</div></div>`);
    const sent = win.page('sent', `<div class="nl-head" style="justify-content:center">${NL(40)}</div><div style="display:flex;flex-direction:column;align-items:center;gap:34px;padding:110px 120px 0">
      <div style="width:200px;height:200px;border-radius:50%;background:#e7fbfa;display:grid;place-items:center">${ICON.mail('#05bdba', 110)}</div>${bars(1, [70], 'bar-d')}${bars(2, [100, 76])}</div>`);
    stepIntro(2, 'Inscris-toi', 'INSCRIS-TOI', [ph]);
    // la fenêtre revient sur la page d'inscription
    tl.set(win.pages.home, { autoAlpha: 0 }, c('s2_list') - .3);
    tl.set(win.cam, { scale: 1, x: 0, y: 0 }, c('s2_list') - .3);
    win.cur = null;
    win.urls.push([c('s2_list') - .3, 'app.netlify.com/signup']);
    win.show(c('s2_list') - .1, 'signup');
    win.zoom($('.su', su), 1.25, c('s2_list') - .05, .01);
    const alts = [...su.querySelectorAll('.su-b.alt')];
    alts.forEach((b, i) => tl.fromTo(b, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'power2.out', immediateRender: false }, c('s2_list') + .4 + i * .12));
    const emB = $('.su-b.em', su);
    tl.fromTo(emB, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: .3, ease: 'power2.out', immediateRender: false }, c('s2_list') + .9);
    alts.forEach((b, i) => {
      tl.to(b, { opacity: .32, duration: .25 }, c('s2_ignore') + .1 + i * .1);
      popIn($('.xx', b), c('s2_ignore') + .1 + i * .1, { sfx: i === 0 ? 'nope' : false, gain: .6 });
    });
    stamp('NON MERCI', c('s2_ignore') + .7, c('s2_tap') + .2, { x: 540, y: 760, rot: -9 });
    win.ring(emB, c('s2_tap'), wt('s2_tap', 2) + .3, { tag: 'CHOISIS ÇA', side: 'up' });
    win.pointer(c('s2_tap') - .2, 700, 860);
    const tEm = win.click(emB, wt('s2_tap', 2) + .15);
    win.go('email', tEm + .25, 'app.netlify.com/signup/email');
    win.zoom($('.su', em), 1.3, tEm + .3, .6);
    const fMail = $('.f-mail', em), fPwd = $('.f-pwd', em), fGo = $('.f-go', em);
    win.click(fMail, c('s2_email') - .05, { noPress: true, move: .5 });
    const eEnd = win.type(fMail, 'toi@exemple.fr', c('s2_email') + .25, { cps: 13, until: c('s2_pwd') - .2 });
    callout({ t0: c('s2_daily'), t1: c('s2_unique') - .2, icon: 'mail', html: 'Ton e-mail <b>de tous les jours</b>', y: 1150 });
    win.click(fPwd, c('s2_pwd') - .05, { noPress: true, move: .45 });
    win.type(fPwd, 'xxxxxxxxxxxx', c('s2_pwd') + .3, { cps: 11, mask: true, until: c('s2_submit') - .2 });
    callout({ t0: c('s2_unique'), t1: c('s2_later') - .15, icon: 'lock', color: '#ff9f1c', html: 'Mot de passe <b>UNIQUE</b><small>Utilisé nulle part ailleurs</small>', y: 1130 });
    callout({ t0: c('s2_later'), t1: c('s2_submit') - .1, icon: 'chat', color: '#7c5cff', html: 'Pourquoi ? <b>Réponse à l’étape 5</b>', y: 1150 });
    win.ring(fGo, c('s2_submit'), wt('s2_submit', 3) + .3, { tag: 'CLIQUE', side: 'down' });
    const tGo = win.click(fGo, wt('s2_submit', 3) + .2, { move: .5 });
    win.hidePointer(tGo + .3);
    win.go('sent', tGo + .35);
    win.zoom(null, 1, tGo + .35, .5);

    // ============================================================ ÉTAPE 3
    const mail = new Device('phone');
    const inbox = mail.page('inbox', `<div class="sb"><span>9:41</span><span>●●●</span></div>
      <div style="padding:6px 28px 18px;font:800 44px Inter;color:#0e1e25">Boîte de réception</div>
      <div style="margin:0 24px 14px;height:60px;border-radius:16px;background:#e6eaf0"></div>
      <div class="rows" style="position:relative">${Array.from({ length: 6 }, (_, i) => `<div class="mrow"><div class="av" style="background:${['#c9d3de', '#d8c9de', '#c9dece', '#ded6c9', '#c9d0de', '#dec9cf'][i]}"></div><div class="tx">${bars(2, [50, 85], 'bar-s', 12)}</div></div>`).join('')}</div>`);
    const newRow = h(`<div class="mrow hid" style="position:absolute;left:0;right:0;top:254px;background:#fff;z-index:3;border-left:8px solid #2f6bff">
      <div class="av" style="background:#05bdba">${ICON.spark('#fff', 34)}</div><div class="tx"><b>Netlify</b><span>Verify your email</span></div><i style="width:18px;height:18px;border-radius:50%;background:#2f6bff;display:block"></i></div>`, inbox);
    const mview = mail.page('mail', `<div class="sb"><span>9:41</span><span>●●●</span></div>
      <div style="padding:10px 28px 22px;border-bottom:1px solid #e3e8ee;display:flex;gap:16px;align-items:center"><div class="av" style="width:62px;height:62px;border-radius:50%;background:#05bdba;display:grid;place-items:center">${ICON.spark('#fff', 34)}</div><div><b style="font:700 27px Inter">Netlify</b><div style="font:500 22px Inter;color:#66737f">Verify your email</div></div></div>
      <div style="background:#fff;margin:24px;border-radius:22px;padding:40px 30px;display:flex;flex-direction:column;align-items:center;gap:26px">${NL(40)}${bars(3, [90, 100, 70])}
      <div class="btn nl-btn m-verify" style="height:78px;width:100%;margin-top:10px">Verify email</div>${bars(2, [80, 50])}</div>`);
    stepIntro(3, 'Confirme ton e-mail', 'CONFIRME TON E-MAIL', [win]);
    mail.show(c('s3_inbox') - .1, 'inbox');
    tl.to($('.rows', inbox), { y: 112, duration: .4, ease: 'power2.out' }, c('s3_mail') - .1);
    tl.fromTo(newRow, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: .45, ease: 'back.out(1.6)', immediateRender: false }, c('s3_mail'));
    sfx(c('s3_mail'), 'notif', .9);
    mail.ring(newRow, c('s3_mail') + .5, c('s3_open') + .1, { tag: 'DE NETLIFY', side: 'down', pad: 4, radius: 8 });
    mail.pointer(c('s3_mail') + 1, 300, 760);
    mail.click(newRow, c('s3_open') + .05, { move: .6 });
    mail.go('mail', c('s3_open') + .3);
    const vBtn = $('.m-verify', mview);
    mail.ring(vBtn, c('s3_tap') + .1, wt('s3_tap', 3) + .5, { tag: 'VERIFY', side: 'up' });
    mail.click(vBtn, wt('s3_tap', 3) + .15, { move: .6 });
    const okB = h(`<div class="big-badge glass hid"><div class="circ">${ICON.check('#fff', 120)}</div><div class="t">E-mail<br>confirmé</div></div>`, stage);
    tl.to(mail.el, { scale: .9, opacity: .35, duration: .4 }, c('s3_me') - .1);
    popIn(okB, c('s3_me') + .1, { scale: .4, sfx: 'success', gain: .9 });
    tl.to(okB, { autoAlpha: 0, scale: .9, duration: .3 }, c('s3_spam') - .3);
    tl.to(mail.el, { scale: 1, opacity: 1, duration: .4 }, c('s3_spam') - .2);
    callout({ t0: c('s3_spam'), icon: 'warn', color: '#ff9f1c', html: 'Rien reçu ?<br>Regarde dans tes <b>SPAMS</b>', y: 1120 });
    const spamCall = $('#stage').lastElementChild;

    // ============================================================ ÉTAPE 4
    const win4 = new Device('win', { url: 'app.netlify.com' });
    const wel = win4.page('welcome', `<div class="nl-head">${NL(36)}${bars(1, [30], 'bar-s')}</div>
      <div style="padding:44px 60px 26px">${bars(1, [70], 'bar-d')}</div>
      ${[0, 1, 2].map(i => `<div class="qcard q${i}"><div class="q"><i>?</i>${bars(1, [[70, 55, 62][i]], 'bar-s')}</div><div class="opts">${[0, 1, 2].map(k => `<div class="opt o${k}"><span class="dot"></span>${bars(1, [70])}</div>`).join('')}</div></div>`).join('')}`);
    const team = win4.page('team', `<div class="nl-head">${NL(36)}</div><div class="su" style="margin-top:110px;gap:14px">
      ${bars(1, [80], 'bar-d')}<div style="height:30px"></div><div class="lbl">Team name</div><div class="field f-team"><span class="ph">My team</span><span class="v"></span></div>
      <div class="btn nl-btn" style="height:80px;margin-top:20px;opacity:.5"></div></div>`);
    const dep = win4.page('deploy', `<div class="nl-head">${NL(36)}</div><div style="padding:46px 60px 30px">${bars(2, [80, 50], 'bar-d', 20)}</div>
      ${[0, 1, 2].map(() => `<div class="dcard"><div class="ic"></div>${bars(2, [70, 90])}</div>`).join('')}`);
    stepIntro(4, 'Fais connaissance', 'LES QUESTIONS', [mail, spamCall]);
    win4.show(c('s4_q') - .2, 'welcome');
    const qc = [...wel.querySelectorAll('.qcard')];
    qc.forEach((q, i) => tl.fromTo(q, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'back.out(1.6)', immediateRender: false }, c('s4_q') + .5 + i * .35));
    win4.pointer(c('s4_relax'), 700, 820);
    [[0, 1], [1, 0], [2, 2]].forEach(([q, o], i) => {
      const opt = $(`.o${o}`, qc[q]);
      const tt = c('s4_relax') + .7 + i * .95;
      win4.click(opt, tt, { move: .5, gain: .8 });
      dyn.push(t => opt.classList.toggle('sel', t >= tt));
    });
    callout({ t0: c('s4_relax') + .2, t1: c('s4_team') - .2, icon: 'check', color: '#22d39a', html: 'Réponds <b>simplement</b><small>Ça ne change rien pour ton site</small>', y: 1150 });
    win4.go('team', c('s4_team') - .1);
    const fTeam = $('.f-team', team);
    win4.zoom(fTeam, 1.2, c('s4_team') - .05, .7);
    win4.ring(fTeam, c('s4_team') + .4, c('s4_teamtype') + .3, { tag: 'NOM D’ÉQUIPE', side: 'up' });
    win4.click(fTeam, c('s4_team') + .9, { noPress: true, move: .5 });
    win4.type(fTeam, 'Mon Entreprise', c('s4_teamtype') + .3, { cps: 12, until: c('s4_deploy') - .2 });
    callout({ t0: c('s4_teamtype') + .2, t1: c('s4_deploy') - .2, icon: 'user', html: 'Le nom de <b>ton entreprise</b>', y: 1150 });
    win4.hidePointer(c('s4_deploy') - .3);
    win4.go('deploy', c('s4_deploy') - .1);
    win4.zoom(null, 1, c('s4_deploy') - .1, .5);
    const dim = h('<div class="hid" style="position:absolute;inset:0;background:rgba(10,12,29,.55);z-index:30"></div>', win4.cam);
    tl.to(dim, { autoAlpha: 1, duration: .3 }, c('s4_stop') - .1);
    const stopB = h(`<div class="hid" style="position:absolute;left:0;right:0;top:470px;display:flex;justify-content:center;z-index:72"><div style="width:220px;height:220px;border-radius:50%;background:#ff4d6d;display:grid;place-items:center;box-shadow:0 0 70px rgba(255,77,109,.8)">${ICON.hand('#fff', 130)}</div></div>`, stage);
    popIn(stopB, c('s4_stop') - .05, { scale: .3, sfx: false });
    stamp('NE TOUCHE À RIEN', c('s4_stop') + .2, null, { x: 540, y: 790, rot: -6 });
    const stampEl = $('#stage').lastElementChild;
    callout({ t0: c('s4_mine'), icon: 'wrench', html: 'Ça, c’est <b>mon travail</b>', y: 1150 });
    const mineCall = $('#stage').lastElementChild;

    // ============================================================ ÉTAPE 5
    const ready = h(`<div class="big-badge glass hid" style="top:470px"><div class="circ">${ICON.check('#fff', 120)}</div><div class="t">Compte<br>prêt !</div></div>`, stage);
    const chat = new Device('phone');
    const cp = chat.page('chat', `<div class="chat-h"><div class="av">${ICON.user('#fff', 36)}</div><div><b>Ton webdesigner</b><small>● message privé</small></div></div>
      <div class="chat-in"><div class="field c-in"><span class="ph">Message</span><span class="v"></span></div><div class="send">${ICON.arrow('#fff', 38)}</div></div>`);
    const b1 = h(`<div class="bub hid" style="top:200px">E-mail :<br><b>toi@exemple.fr</b></div>`, cp);
    const b2 = h(`<div class="bub hid" style="top:330px">Mot de passe :<br><b style="letter-spacing:3px">••••••••••••</b></div>`, cp);
    const b3 = h(`<div class="bub in hid" style="top:470px">Ton site est en ligne ! ${ICON.check('#22d39a', 26)}<br>Tu peux changer ton mot de passe</div>`, cp);
    stepIntro(5, 'Envoie-moi tes accès', 'TES ACCÈS', [win4, stopB, stampEl, mineCall]);
    popIn(ready, c('s5_ready') - .1, { scale: .4, sfx: 'success' });
    tl.to(ready, { autoAlpha: 0, scale: .9, duration: .3 }, c('s5_send') - .3);
    chat.show(c('s5_send'), 'chat');
    const cin = $('.c-in', cp), sendB = $('.send', cp);
    chat.pointer(c('s5_send') + .5, 230, 900);
    chat.click(cin, c('s5_what') - .3, { noPress: true, move: .4 });
    const typed = chat.type(cin, 'toi@exemple.fr', c('s5_what'), { cps: 14, until: c('s5_what') + 1.25 });
    chat.click(sendB, typed + .1, { move: .3 });
    popIn(b1, typed + .2, { y: 40, scale: .8, sfx: 'send', gain: .8 });
    dyn.push(t => { if (t >= typed + .15) { $('.v', cin).textContent = ''; $('.ph', cin).style.display = ''; } });
    popIn(b2, typed + .6, { y: 40, scale: .8, sfx: 'send', gain: .8 });
    const lockB = h(`<div class="hid" style="position:absolute;left:24px;top:350px">${ICON.lock('#ff9f1c', 44)}</div>`, cp);
    // pourquoi : version gratuite = 1 seul utilisateur
    chat.hide(c('s5_why') - .2);
    const plan = h(`<div class="plan glass hid"><h3>${ICON.spark('#2ee6d6', 52)}Netlify · version gratuite</h3>
      <div class="u"><div class="av" style="background:linear-gradient(135deg,#2ee6d6,#7c5cff)">${ICON.user('#fff', 46)}</div>Toi, le propriétaire</div>
      <div class="u no"><div class="av" style="border:3px dashed rgba(255,255,255,.35)">${ICON.user('#9aa6c8', 46)}</div>+ Inviter quelqu’un<span class="xx" style="position:absolute;right:26px">${ICON.lock('#ff4d6d', 54)}</span></div></div>`, stage);
    popIn(plan, c('s5_why'), { y: 60, scale: .9, sfx: 'whoosh' });
    stamp('IMPOSSIBLE', wt('s5_why', 8) + .1, c('s5_need') - .2, { x: 560, y: 790, rot: -7 });
    callout({ t0: c('s5_need'), t1: c('s5_unique') - .15, icon: 'key', html: 'J’ai besoin de <b>tes accès</b>', y: 1150 });
    callout({ t0: c('s5_unique'), t1: c('s5_after') - .2, icon: 'lock', color: '#ff9f1c', html: 'D’où le mot de passe <b>UNIQUE</b>', y: 1150 });
    tl.to(plan, { autoAlpha: 0, scale: .9, duration: .3 }, c('s5_after') - .3);
    // je te préviens
    tl.to(chat.el, { autoAlpha: 1, scale: 1, y: 0, duration: .45, ease: 'back.out(1.4)' }, c('s5_after') - .1);
    tl.set([b1, b2], { autoAlpha: .45 }, c('s5_after') - .1);
    popIn(b3, wt('s5_after', 7), { y: 40, scale: .8, sfx: 'notif', gain: .9 });
    // changer le mot de passe
    const win5 = new Device('win', { url: 'app.netlify.com/login' });
    const lg = win5.page('login', `<div class="nl-head" style="justify-content:center">${NL(40)}</div><div class="su" style="gap:12px;margin-top:40px">
      <div class="su-t">Log in</div><div class="lbl">Email</div><div class="field"><span class="v">toi@exemple.fr</span></div>
      <div class="lbl" style="margin-top:12px">Password</div><div class="field"><span class="ph">Password</span></div>
      <div style="text-align:right;margin-top:6px"><span class="fp" style="font:600 30px Inter;color:#0b8f8b;text-decoration:underline;padding:6px">Forgot password?</span></div>
      <div class="btn nl-btn" style="margin-top:10px">Log in</div></div>`);
    const np = win5.page('newpwd', `<div class="nl-head" style="justify-content:center">${NL(40)}</div><div class="su" style="margin-top:120px;gap:22px;align-items:center">
      <div style="width:170px;height:170px;border-radius:50%;background:#fff4e0;display:grid;place-items:center">${ICON.lock('#ff9f1c', 96)}</div>
      <div class="field f-np" style="margin-top:20px"><span class="ph">••••••••</span><span class="v" style="letter-spacing:4px"></span></div>
      <div class="btn nl-btn" style="width:100%">${ICON.check('#062b30', 40)}</div></div>`);
    chat.hide(c('s5_forgot') - .25);
    win5.show(c('s5_forgot') - .05, 'login');
    const fp = $('.fp', lg);
    win5.pointer(c('s5_forgot') + .4, 300, 700);
    win5.zoom($('.su', lg), 1.3, c('s5_forgot') + .3, .7);
    win5.ring(fp, wt('s5_forgot', 8) - .2, wt('s5_forgot', 8) + .55, { tag: 'ICI', side: 'down', radius: 12 });
    win5.click(fp, wt('s5_forgot', 8) + .35, { move: .6 });
    callout({ t0: c('s5_login'), t1: c('s5_yours') + .1, icon: 'key', color: '#ff9f1c', html: 'Choisis un <b>nouveau</b> mot de passe', y: 1150 });
    win5.go('newpwd', wt('s5_forgot', 8) + .8);
    win5.zoom($('.su', np), 1.3, wt('s5_forgot', 8) + .8, .01);
    win5.type($('.f-np', np), 'xxxxxxxxxx', c('s5_login') + .3, { cps: 9, mask: true });
    const yours = h(`<div class="big-badge glass hid" style="top:500px"><div class="circ" style="background:radial-gradient(circle at 35% 30%,#fff4b8,#ffd43b 55%,#e0a800);box-shadow:0 0 70px rgba(255,212,59,.7)">${ICON.shield('#5a3d00', 120)}</div><div class="t">100 % à toi</div></div>`, stage);
    tl.to(win5.el, { opacity: .3, scale: .92, duration: .35 }, c('s5_yours') + .2);
    popIn(yours, c('s5_yours') + .35, { scale: .4, sfx: 'success' });
    confetti(c('s5_yours') + .45, 540, 720, 90, 11);

    // ============================================================ FIN
    const endT = c('voila');
    [win5, yours].forEach(e => (e.hide ? e.hide(endT - .4) : fadeOut(e, endT - .4)));
    tl.to('#hud', { autoAlpha: 0, y: -40, duration: .35 }, endT - .4);
    const v = h(`<div class="title3d hid" style="top:330px">ET VOILÀ !</div>`, stage);
    tl.fromTo(v, { autoAlpha: 0, scale: 3.2 }, { autoAlpha: 1, scale: 1, duration: .38, ease: 'power4.in', immediateRender: false }, endT - .15);
    sfx(endT - .6, 'riser', .7); sfx(endT + .22, 'boom', 1);
    confetti(endT + .25, 540, 520, 170, 5);
    tl.to(v, { scale: 1.05, duration: 1.2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, endT + .3);
    const cl = h(`<div class="check-list glass hid">${['Compte Netlify créé', 'E-mail confirmé', 'Accès envoyés en privé'].map(s => `<div class="it hid"><i>${ICON.check('#fff', 42)}</i>${s}</div>`).join('')}</div>`, stage);
    popIn(cl, c('done') - .1, { y: 60, scale: .9, sfx: 'whoosh' });
    [...cl.children].forEach((it, i) => popIn(it, c('done') + .3 + i * .45, { x: -40, scale: 1, sfx: 'tick', gain: .8 }));
    const nx = h(`<div class="next glass hid"><div class="ic">${ICON.globe('#fff', 66)}</div><div style="flex:1"><small>VIDÉO 2/2</small><b>Ton nom de domaine</b></div>${ICON.arrow('#ffd43b', 70)}</div>`, stage);
    popIn(nx, c('next'), { y: 80, scale: .9, sfx: 'whoosh' });
    tl.to($('svg:last-child', nx), { x: 16, duration: .35, yoyo: true, repeat: 7, ease: 'sine.inOut' }, c('see'));
    tl.to('#stage, #bg', { opacity: .0, duration: .6 }, T.duration - .6);
  },
};
})();
