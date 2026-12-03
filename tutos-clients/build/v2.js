/* Vidéo 2 — Achète ton nom de domaine sur OVHcloud */
(() => {
const css = `
:root { --acc:#4d8dff; --acc2:#2b5cff; --accDeep:#1b3aa8; --accSoft:rgba(77,141,255,.18); --btn:#0050d7; --btnInk:#fff;
  --glowA:rgba(77,141,255,.24); --floorLine:rgba(77,141,255,.24); }
.bignum .nb { color:#1b3aa8; text-shadow:0 6px 0 #1b3aa8,0 12px 0 #183395,0 18px 0 #142a7c,0 24px 0 #102266,0 30px 0 #0c1a52,0 40px 40px rgba(0,0,0,.55); }
.bignum .n { background:linear-gradient(180deg,#eef4ff 0%,#8fb6ff 35%,var(--acc) 60%,var(--acc2) 100%); -webkit-background-clip:text; background-clip:text; }
.field.focus { border-color:#0050d7; box-shadow:0 0 0 5px rgba(0,80,215,.16); }
.ovh-logo { display:flex; align-items:center; gap:12px; font:800 38px "Mont"; color:#000e9c; letter-spacing:-1px; }
.ovh-logo .mk { width:44px; height:30px; position:relative; }
.ovh-logo .mk i { position:absolute; bottom:0; width:16px; height:30px; background:#000e9c; transform:skewX(-24deg); border-radius:3px; }
.o-head { height:104px; display:flex; align-items:center; gap:30px; padding:0 34px; border-bottom:2px solid #e6eaf2; }
.o-nav { display:flex; gap:22px; flex:1; align-items:center; }
.o-nav span { font:600 25px "Inter"; color:#16213e; padding:10px 12px; border-radius:10px; white-space:nowrap; }
.o-cart { position:relative; }
.o-cart b { position:absolute; right:-10px; top:-12px; width:34px; height:34px; border-radius:50%; background:#ff4d6d; color:#fff; font:800 20px "Inter"; display:grid; place-items:center; }
.o-hero { margin:0; height:300px; background:linear-gradient(120deg,#000e9c,#0050d7 60%,#4d8dff); padding:50px 50px; display:flex; flex-direction:column; gap:20px; }
.o-hero .bar-s { background:rgba(255,255,255,.35); } .o-hero .bar-d { background:#fff; }
.srch { margin:40px 50px 0; display:flex; gap:16px; }
.srch .field { flex:1; height:90px; font-size:32px; }
.srch .btn { height:90px; font-size:30px; }
.res { margin:0 50px; display:flex; flex-direction:column; gap:14px; }
.res .r { height:96px; border:2px solid #e3e8ee; border-radius:16px; display:flex; align-items:center; gap:18px; padding:0 18px 0 26px; font:700 30px "Inter"; color:#16213e; background:#fff; }
.res .r .nm { flex:1; } .res .r .ok { font:700 22px "Inter"; color:#0f9d58; background:#e6f7ee; padding:8px 14px; border-radius:10px; }
.res .r .btn { height:62px; padding:0 22px; font-size:24px; }
.opt-c { margin:0 50px 16px; padding:22px 26px; border:2px solid #e3e8ee; border-radius:18px; display:flex; align-items:center; gap:22px; background:#fff; position:relative; }
.opt-c .t { font:700 30px "Inter"; color:#16213e; flex:1; display:flex; flex-direction:column; gap:12px; }
.sw { width:86px; height:48px; border-radius:24px; background:#cfd6e2; position:relative; flex:none; }
.sw i { position:absolute; left:5px; top:5px; width:38px; height:38px; border-radius:50%; background:#fff; box-shadow:0 2px 6px rgba(0,0,0,.25); }
.sel { height:76px; border:2px solid #cdd6df; border-radius:12px; display:flex; align-items:center; justify-content:space-between; padding:0 24px; font:600 30px "Inter"; color:#16213e; background:#fff; }
.frm { margin:28px 60px 0; display:grid; grid-template-columns:1fr 1fr; gap:14px 20px; }
.frm .full { grid-column:1 / span 2; }
.frm .lbl { margin-bottom:6px; font-size:23px; }
.frm .field { height:68px; font-size:26px; }
.recap { margin:30px 60px 0; border:2px solid #e3e8ee; border-radius:20px; padding:28px; display:flex; flex-direction:column; gap:20px; }
.recap .ln { display:flex; align-items:center; gap:18px; font:700 30px "Inter"; color:#16213e; }
.cb { width:40px; height:40px; border-radius:9px; border:3px solid #8a96a8; display:grid; place-items:center; flex:none; background:#fff; }
.cb.on { background:#0050d7; border-color:#0050d7; }
.pay { margin:22px 60px 0; display:flex; flex-direction:column; gap:12px; }
.pay .p { height:78px; border:2px solid #dbe1ea; border-radius:14px; display:flex; align-items:center; gap:18px; padding:0 22px; font:600 28px "Inter"; color:#16213e; }
.pay .p .rd { width:30px; height:30px; border-radius:50%; border:3px solid #8a96a8; flex:none; }
.pay .p.on { border-color:#0050d7; background:#f1f6ff; } .pay .p.on .rd { border-color:#0050d7; background:radial-gradient(circle,#0050d7 45%,transparent 50%); }
.mg-top { height:96px; background:#000e9c; display:flex; align-items:center; padding:0 26px; gap:24px; }
.mg-top .ovh-logo { color:#fff; } .mg-top .ovh-logo .mk i { background:#fff; }
.mg-user { display:flex; align-items:center; gap:12px; padding:8px 14px; border-radius:12px; color:#fff; font:600 24px "Inter"; }
.mg-user .av { width:50px; height:50px; border-radius:50%; background:#4d8dff; display:grid; place-items:center; font:800 20px "Inter"; }
.dd { position:absolute; right:20px; top:100px; width:420px; background:#fff; border-radius:16px; box-shadow:0 20px 60px rgba(0,0,0,.25); padding:16px; display:flex; flex-direction:column; gap:6px; z-index:6; }
.dd .it { height:64px; border-radius:10px; display:flex; align-items:center; gap:14px; padding:0 16px; font:600 25px "Inter"; color:#16213e; }
.tbl { margin:0 34px; border:2px solid #e3e8ee; border-radius:16px; overflow:visible; }
.tbl .tr { display:grid; grid-template-columns:2.1fr 1.7fr 70px; align-items:center; height:92px; padding:0 18px; gap:14px; border-bottom:2px solid #eef1f6; font:600 25px "Inter"; color:#16213e; position:relative; }
.tbl .th { height:66px; font:700 21px "Inter"; color:#5b6a80; background:#f6f8fb; border-radius:14px 14px 0 0; }
.tbl .dots { width:58px; height:58px; border-radius:12px; display:grid; place-items:center; border:2px solid #dbe1ea; }
.ctx { position:absolute; right:30px; top:80px; width:400px; background:#fff; border-radius:14px; box-shadow:0 16px 50px rgba(0,0,0,.25); padding:12px; z-index:8; }
.ctx .it { height:62px; border-radius:10px; display:flex; align-items:center; padding:0 16px; font:600 25px "Inter"; color:#16213e; }
.modal { position:absolute; left:60px; right:60px; top:60px; background:#fff; border-radius:22px; box-shadow:0 30px 80px rgba(0,0,0,.3); padding:34px 36px; display:flex; flex-direction:column; gap:12px; z-index:9; }
.modal h4 { font:700 38px "Inter"; color:#16213e; margin-bottom:10px; }
.modal .field.dis { background:#f3f5f8; color:#8794a6; }
.modal .chk { display:flex; gap:18px; align-items:flex-start; font:500 24px/1.35 "Inter"; color:#16213e; margin-top:12px; }
.ovh-mail .mrow { display:flex; align-items:center; gap:18px; padding:20px 26px; border-bottom:1px solid #e6eaf0; background:#f4f6fa; }
.ovh-mail .av { width:62px; height:62px; border-radius:50%; background:#d5dce5; flex:none; display:grid; place-items:center; }
.ovh-mail .tx { flex:1; display:flex; flex-direction:column; gap:10px; }
.ovh-mail b { font:700 26px "Inter"; color:#0e1e25; } .ovh-mail span { font:500 23px "Inter"; color:#3d4a57; }
.intro-title { position:absolute; left:0; right:0; top:470px; text-align:center; font:900 128px/1.02 "Mont"; text-transform:uppercase; letter-spacing:-3px; }
.intro-title .a { background:linear-gradient(180deg,#eef4ff,var(--acc) 55%,var(--acc2)); -webkit-background-clip:text; background-clip:text; color:transparent; filter:drop-shadow(0 0 40px rgba(77,141,255,.6)); }
.pill { position:absolute; left:50%; transform:translateX(-50%); padding:14px 34px; border-radius:40px; font:900 38px "Mont"; letter-spacing:3px; white-space:nowrap; }
.bigurl { position:absolute; left:90px; right:90px; top:700px; height:150px; border-radius:75px; display:flex; align-items:center; gap:26px; padding:0 46px; font:800 70px "Inter"; color:#fff; letter-spacing:-1px; }
.ovh-big { position:absolute; left:0; right:0; top:560px; display:flex; justify-content:center; align-items:center; gap:30px; font:800 140px "Mont"; color:#fff; letter-spacing:-5px; }
.ovh-big .mk { width:150px; height:100px; position:relative; }
.ovh-big .mk i { position:absolute; bottom:0; width:54px; height:100px; background:linear-gradient(180deg,#8fb6ff,#4d8dff); transform:skewX(-24deg); border-radius:8px; box-shadow:0 0 30px rgba(77,141,255,.7); }
.flag { display:inline-flex; width:66px; height:46px; border-radius:6px; overflow:hidden; flex:none; }
.flag i { flex:1; }
.row5 { position:absolute; left:0; right:0; top:1110px; display:flex; justify-content:center; gap:26px; }
.row5 b { width:96px; height:96px; border-radius:50%; display:grid; place-items:center; font:900 48px "Mont"; color:#fff; background:radial-gradient(circle at 35% 30%,#cfe0ff,var(--acc) 45%,var(--acc2)); box-shadow:0 0 26px rgba(77,141,255,.6); }
.badge { position:absolute; padding:18px 34px; border-radius:26px; display:flex; align-items:center; gap:16px; font:900 44px "Mont"; white-space:nowrap; }
.big-badge { position:absolute; left:120px; right:120px; top:520px; padding:50px 40px; display:flex; flex-direction:column; align-items:center; gap:26px; text-align:center; z-index:80; background:linear-gradient(180deg,#1d2450,#11163a) !important; }
.big-badge .circ { width:180px; height:180px; border-radius:50%; display:grid; place-items:center; background:radial-gradient(circle at 35% 30%,#7dffcf,#22d39a 55%,#0e9e70); box-shadow:0 0 70px rgba(34,211,154,.7); }
.big-badge .t { font:900 60px/1.08 "Mont"; text-transform:uppercase; }
.big-badge .s { font:800 36px "Mont"; color:var(--yellow); }
.node { position:absolute; width:330px; padding:30px 20px; display:flex; flex-direction:column; align-items:center; gap:18px; text-align:center; font:900 32px/1.1 "Mont"; white-space:nowrap; }
.node .ic { width:130px; height:130px; border-radius:34px; display:grid; place-items:center; }
.chipx { position:absolute; left:130px; right:130px; padding:24px 30px; border-radius:28px; display:flex; align-items:center; gap:22px; font:800 40px "Mont"; }
.chipx i { width:72px; height:72px; border-radius:50%; display:grid; place-items:center; flex:none; }
.nic { position:absolute; left:70px; right:70px; top:1110px; padding:22px 20px; border-radius:30px; display:flex; justify-content:center; gap:14px; z-index:85; background:linear-gradient(180deg,#1d2450,#11163a); border:2px solid rgba(255,255,255,.16); box-shadow:0 30px 70px rgba(0,0,0,.5); }
.nic .seg { display:flex; flex-direction:column; align-items:center; gap:12px; }
.nic .seg b { padding:16px 26px; border-radius:18px; font:800 64px "Inter"; color:#fff; }
.nic .seg span { font:900 26px "Mont"; color:#d7def5; text-transform:uppercase; letter-spacing:1px; }
.title3d { position:absolute; left:0; right:0; text-align:center; font:900 150px/1 "Mont"; color:var(--yellow); letter-spacing:-2px;
  text-shadow:0 5px 0 #e0a800,0 10px 0 #c98f00,0 15px 0 #a87400,0 22px 30px rgba(0,0,0,.5),0 0 70px rgba(255,212,59,.55); }
.check-list { position:absolute; left:120px; right:120px; top:560px; padding:40px 44px; display:flex; flex-direction:column; gap:28px; }
.check-list .it { display:flex; align-items:center; gap:24px; font:800 42px "Mont"; }
.check-list .it i { width:70px; height:70px; border-radius:50%; background:var(--green); display:grid; place-items:center; flex:none; box-shadow:0 0 24px rgba(34,211,154,.6); }
.sendc { position:absolute; left:120px; right:120px; top:1000px; padding:30px 36px; display:flex; align-items:center; gap:26px; border-color:rgba(255,212,59,.7) !important; }
.sendc .ic { width:100px; height:100px; border-radius:28px; background:linear-gradient(135deg,#ffd43b,#ff9f1c); display:grid; place-items:center; flex:none; }
.sendc small { display:block; font:800 28px "Mont"; color:#b8c2e0; } .sendc b { font:900 46px "Mont"; color:var(--yellow); }
.live { position:absolute; left:110px; width:860px; top:520px; height:640px; border-radius:34px; overflow:hidden; background:#fff; box-shadow:0 40px 100px rgba(0,0,0,.55),0 0 80px rgba(34,211,154,.3); }
.live .bar { height:90px; background:#151b33; display:flex; align-items:center; gap:18px; padding:0 26px; }
.live .u { flex:1; height:58px; border-radius:29px; background:#0b1024; display:flex; align-items:center; gap:14px; padding:0 24px; font:600 32px "Inter"; color:#e6ecff; }
`;
const style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

const OVH = (s = 38, c) => `<div class="ovh-logo" style="font-size:${s}px;${c ? `color:${c}` : ''}"><span class="mk"><i style="left:4px"></i><i style="left:24px;height:22px"></i></span>OVHcloud</div>`;
const bars = (n, w = [80, 60, 70, 45], cls = 'bar-s', gap = 16) => `<div style="display:flex;flex-direction:column;gap:${gap}px;width:100%">${Array.from({ length: n }, (_, i) => `<div class="${cls}" style="width:${w[i % w.length]}%"></div>`).join('')}</div>`;
const FLAG = '<span class="flag"><i style="background:#1f4bd6"></i><i style="background:#fff"></i><i style="background:#ef3b45"></i></span>';

window.VIDEO = {
  captions: [
    [['ta-boutique', 'point', 'f', 'r'], 'TA-BOUTIQUE.FR'],
    [['ovh', 'cloud', 'point', 'com'], 'OVHCLOUD.COM'],
    [['ovh', 'cloud'], 'OVHCLOUD'],
    [['point', 'f', 'r'], '.FR'],
    [['point', 'com'], '.COM'],
    [['tiret', 'o', 'v', 'h'], '« -OVH »'],
    [['dns', 'anycast'], 'DNS ANYCAST'],
  ],
  build() {
    const c = n => T.cues[n];
    const wt = (n, k = 0) => T.words[T.cueIdx[n] + k].s;
    const stage = $('#stage');

    // ============================================================ INTRO
    const pill = h(`<div class="pill glass" style="top:300px;color:var(--yellow)">TUTO 2/2</div>`, stage);
    const title = h(`<div class="intro-title">Achète ton<br>nom de<br><span class="a">domaine</span></div>`, stage);
    tl.fromTo(title, { scale: 1 }, { scale: 1.04, duration: 1.5, ease: 'sine.inOut' }, 0);
    tl.to([pill, title], { autoAlpha: 0, y: -80, duration: .4, ease: 'power2.in' }, c('addr') - .2);
    sfx(0.05, 'shine', .6);
    const url = h(`<div class="bigurl glass hid">${ICON.lock('#8fb6ff', 64)}<span class="v"></span><i class="caret" style="background:#fff;height:80px;width:5px"></i></div>`, stage);
    const urlLbl = h(`<div class="pill hid" style="top:560px;background:var(--yellow);color:#1a1300">TON NOM DE DOMAINE</div>`, stage);
    const addrTxt = 'ta-boutique.fr', tA = wt('example', 2) - .05;
    popIn(url, c('addr') + .1, { y: 60, scale: .85, sfx: 'whoosh' });
    popIn(urlLbl, c('domain'), { y: -30 });
    dyn.push(t => {
      const n = t < tA ? 0 : Math.min(addrTxt.length, Math.floor((t - tA) * 14) + 1);
      const s = addrTxt.slice(0, n); const v = $('.v', url); if (v.textContent !== s) v.textContent = s;
      $('.caret', url).style.opacity = (t < tA + 1.4 && Math.floor(t * 2.4) % 2 === 0) || (t >= tA && t < tA + 1) ? 1 : 0;
    });
    for (let i = 0; i < addrTxt.length; i++) sfx(tA + i / 14, 'key', .5);
    tl.to([url, urlLbl], { y: -300, duration: .6, ease: 'power3.inOut' }, c('ovh') - .3);
    tl.to(urlLbl, { autoAlpha: 0, duration: .3 }, c('ovh') - .3);
    const logo = h(`<div class="ovh-big hid"><span class="mk"><i style="left:10px"></i><i style="left:84px;height:70px"></i></span>OVHcloud</div>`, stage);
    tl.fromTo(logo, { autoAlpha: 0, scale: .6, filter: 'blur(20px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: .7, ease: 'back.out(1.6)', immediateRender: false }, wt('ovh', 5) - .1);
    sfx(wt('ovh', 5) - .1, 'shine', 1); sfx(wt('ovh', 5) - .1, 'whoosh', .6);
    const fr = h(`<div class="badge glass hid" style="left:50%;top:820px;transform:translateX(-50%)">${FLAG}<span>Hébergeur français</span></div>`, stage);
    tl.fromTo(fr, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .45, ease: 'back.out(2)', immediateRender: false }, c('fr'));
    sfx(c('fr'), 'pop', .6);
    const r5 = h(`<div class="row5">${[1, 2, 3, 4, 5].map(i => `<b class="hid">${i}</b>`).join('')}</div>`, stage);
    [...r5.children].forEach((b, i) => popIn(b, wt('follow', 1) + i * .14, { gain: .35 }));
    const introEls = [url, logo, fr, r5];

    // ============================================================ ÉTAPE 1
    const win = new Device('win', { url: '' });
    win.page('newtab', `<div style="display:flex;flex-direction:column;align-items:center;gap:40px;padding-top:240px">
      <div style="width:620px;height:84px;border-radius:42px;border:2px solid #dde3ea;display:flex;align-items:center;gap:16px;padding:0 30px;font:500 30px Inter;color:#9aa6b2">${ICON.search('#9aa6b2', 36)}Rechercher sur le web</div>
      <div style="display:flex;gap:40px">${'<i style="width:96px;height:96px;border-radius:24px;background:#eef1f5;display:block"></i>'.repeat(4)}</div></div>`);
    const home = win.page('home', `<div class="o-head">${OVH(34)}<div class="o-nav"><span class="nd">Noms de domaine</span><span style="opacity:.0">.</span>${bars(1, [70], 'bar-s')}</div><span class="o-cart">${ICON.cart('#16213e', 46)}</span></div>
      <div class="o-hero">${bars(2, [80, 56], 'bar-d', 22)}${bars(2, [70, 50])}</div><div style="padding:40px 50px;display:grid;grid-template-columns:1fr 1fr;gap:24px">${'<div style="height:200px;border-radius:20px;background:#eef2f8"></div>'.repeat(4)}</div>`);
    const dom = win.page('domains', `<div class="o-head">${OVH(34)}<div class="o-nav">${bars(1, [60], 'bar-s')}</div><span class="o-cart cart1">${ICON.cart('#16213e', 46)}<b class="hid">1</b></span></div>
      <div style="padding:50px 50px 0">${bars(2, [75, 50], 'bar-d', 20)}</div>
      <div class="srch"><div class="field f-q"><span class="ph">ex : ma-boutique</span><span class="v"></span></div><div class="btn f-s">${ICON.search('#fff', 34)}Rechercher</div></div>
      <div class="res hid" style="margin-top:34px">${[['ta-boutique.fr', 1], ['ta-boutique.com', 1], ['ta-boutique.net', 0], ['ta-boutique.eu', 0]].map(([n, k], i) => `<div class="r r${i}"><span class="nm">${n}</span><span class="ok">Disponible</span><span class="btn add">${ICON.cart('#fff', 30)}Ajouter</span></div>`).join('')}</div>`);
    stepIntro(1, 'Trouve ton nom', 'TROUVE TON NOM', introEls);
    win.show(c('s1_url') - .15, 'newtab');
    const urlBox = $('.url', win.el);
    const typeT = wt('s1_url', 2) - .1, addr = 'ovhcloud.com';
    for (let i = 0; i < addr.length; i++) { win.urls.push([typeT + i / 14, addr.slice(0, i + 1) + '|']); sfx(typeT + i / 14, 'key', .55); }
    const enterT = typeT + addr.length / 14 + .2;
    win.urls.push([enterT, 'ovhcloud.com/fr']); sfx(enterT, 'enter', .8);
    win.go('home', enterT + .05);
    const nd = $('.nd', home);
    win.zoom(nd, 1.6, c('s1_menu') - .1, .7);
    win.pointer(c('s1_menu') + .1, 500, 420);
    win.ring(nd, c('s1_menu') + .3, wt('s1_menu', 3) + .5, { tag: 'NOMS DE DOMAINE', side: 'down', radius: 12, pad: 8 });
    win.click(nd, wt('s1_menu', 3) + .25, { move: .6 });
    win.zoom(null, 1, wt('s1_menu', 3) + .5, .5);
    win.go('domains', wt('s1_menu', 3) + .55, 'ovhcloud.com/fr/domains');
    const fq = $('.f-q', dom), fs = $('.f-s', dom), res = $('.res', dom);
    win.zoom($('.srch', dom), 1.08, c('s1_type') - .1, .7);
    win.ring(fq, c('s1_type') + .2, c('s1_search') - .1, { tag: 'TAPE TON NOM', side: 'down', pad: 8 });
    win.click(fq, c('s1_type') + .7, { noPress: true, move: .5 });
    win.type(fq, 'ta-boutique', wt('s1_type', 6) - .1, { cps: 12, until: c('s1_search') + .5 });
    win.ring(fs, c('s1_search') + .1, wt('s1_search', 3) + .4, { tag: 'RECHERCHER', side: 'down', pad: 8 });
    const tS = win.click(fs, wt('s1_search', 3) + .15, { move: .5 });
    win.zoom($('.res', dom), 1.12, tS + .25, .7);
    tl.fromTo(res, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out', immediateRender: false }, tS + .3);
    sfx(tS + .3, 'page', .5);
    const rows = [...res.querySelectorAll('.r')];
    rows.forEach((r, i) => popIn($('.ok', r), c('s1_result') + .1 + i * .12, { scale: .4, sfx: i === 0 ? 'success' : false, gain: .6 }));
    win.ring(rows[0], wt('s1_ext', 1) - .05, c('s1_cart') + .2, { tag: 'LE .FR', side: 'up', pad: 6, radius: 18 });
    win.ring(rows[1], wt('s1_ext', 5) - .1, c('s1_cart') - .1, { tag: 'OU LE .COM', side: 'down', pad: 6, radius: 18 });
    const add0 = $('.add', rows[0]);
    win.click(add0, wt('s1_cart', 1) + .1, { move: .6 });
    const addedAt = wt('s1_cart', 1) + .15;
    dyn.push(t => { const on = t >= addedAt; add0.style.background = on ? '#0f9d58' : ''; add0.innerHTML = on ? `${ICON.check('#fff', 30)}Ajouté` : `${ICON.cart('#fff', 30)}Ajouter`; });
    const badge1 = $('.cart1 b', dom);
    popIn(badge1, addedAt + .25, { scale: .2, sfx: 'pop', gain: .8 });

    // ============================================================ ÉTAPE 2
    const opt = win.page('options', `<div class="o-head">${OVH(34)}<div class="o-nav">${bars(1, [50], 'bar-s')}</div><span class="o-cart">${ICON.cart('#16213e', 46)}<b>1</b></span></div>
      <div style="padding:34px 50px 24px">${bars(1, [55], 'bar-d')}</div>
      ${[['Hébergement web', 'home'], ['Adresses e-mail', 'mail'], ['DNS Anycast', 'globe']].map(([n, ic], i) => `<div class="opt-c o${i} hid"><span style="width:70px;height:70px;border-radius:16px;background:#eef3ff;display:grid;place-items:center;flex:none">${ICON[ic]('#0050d7', 40)}</span><div class="t">${n}${bars(1, [70], 'bar-s')}</div><span class="sw"><i></i></span><span class="xx hid" style="position:absolute;right:130px">${ICON.x('#ff4d6d', 58)}</span></div>`).join('')}
      <div class="g-dur" style="margin:22px 50px 0;display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:end">
        <div><div class="lbl">Durée</div><div class="sel s-dur"><span>1 an</span><span style="font-size:24px">▾</span></div></div>
        <div class="opt-c o-renew" style="margin:0;padding:12px 18px"><div class="t" style="font-size:24px">Renouvellement automatique</div><span class="sw sw-r"><i></i></span></div></div>`);
    stepIntro(2, 'Aucune option', 'AUCUNE OPTION', []);
    tl.to(win.el, { autoAlpha: 0, scale: .92, y: 40, duration: .35, ease: 'power2.in' }, c('s2') - 1.15);
    tl.set(win.cam, { scale: 1, x: 0, y: 0 }, c('s2') - .6);
    win.hidePointer(c('s2') - 1.15);
    tl.set(dom, { autoAlpha: 0 }, c('s2') - .6);
    win.cur = null;
    win.urls.push([c('s2') - .6, 'ovhcloud.com/fr/commande']);
    win.show(c('s2_opts') - .1, 'options');
    const ocs = [0, 1, 2].map(i => $(`.o${i}`, opt));
    [wt('s2_list', 0), wt('s2_list', 1) + .05, wt('s2_list', 3)].forEach((tt, i) => tl.fromTo(ocs[i], { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: .35, ease: 'back.out(1.6)', immediateRender: false }, tt - .1));
    ocs.forEach((o, i) => { tl.to(o, { opacity: .45, duration: .25 }, c('s2_no') + .1 + i * .15); popIn($('.xx', o), c('s2_no') + .1 + i * .15, { sfx: i === 0 ? 'nope' : false }); });
    stamp('PAS BESOIN', c('s2_no') + .6, c('s2_dur') - .3, { x: 540, y: 700, rot: -8 });
    callout({ t0: c('s2_netlify'), t1: c('s2_none') - .1, icon: 'spark', html: 'Ton site est déjà<br>chez <b>Netlify</b>', y: 1130 });
    callout({ t0: c('s2_none'), t1: c('s2_dur') - .2, icon: 'x', color: '#ff4d6d', html: 'Tu ne rajoutes <b>rien</b>', y: 1150 });
    const sDur = $('.s-dur', opt), swR = $('.sw-r', opt);
    win.zoom($('.g-dur', opt), 1.15, c('s2_dur') - .1, .8);
    win.pointer(c('s2_dur') + .2, 300, 600);
    win.ring(sDur, c('s2_dur') + .4, c('s2_renew') + .1, { tag: '1 AN', side: 'up', pad: 8 });
    win.click(sDur, wt('s2_dur', 4) + .1, { move: .5 });
    win.ring(swR, c('s2_renew') + .2, c('s2_keep') + .8, { tag: 'ACTIVÉ', side: 'up', pad: 8, radius: 30 });
    const tR = win.click(swR, wt('s2_renew', 2) + .2, { move: .5 });
    tl.to($('i', swR), { x: 38, duration: .25, ease: 'back.out(2)' }, tR - .15);
    tl.to(swR, { backgroundColor: '#0f9d58', duration: .25 }, tR - .15);
    callout({ t0: c('s2_keep'), icon: 'shield', color: '#22d39a', html: 'Tu ne perds <b>jamais</b> ton adresse', y: 1150 });
    const keepCall = $('#stage').lastElementChild;

    // ============================================================ ÉTAPE 3
    const win3 = new Device('win', { url: 'ovhcloud.com/fr/commande' });
    const acc = win3.page('account', `<div class="o-head">${OVH(34)}<div class="o-nav"></div></div>
      <div style="padding:30px 60px 0">${bars(1, [50], 'bar-d')}</div>
      <div class="frm"><div class="full"><div class="lbl">Adresse e-mail</div><div class="field a-mail"><span class="ph"></span><span class="v"></span></div></div>
      <div class="full"><div class="lbl">Mot de passe</div><div class="field a-pwd"><span class="ph"></span><span class="v" style="letter-spacing:4px"></span></div></div>
      <div><div class="lbl">Prénom</div><div class="field a-fn"><span class="v"></span></div></div><div><div class="lbl">Nom</div><div class="field a-ln"><span class="v"></span></div></div>
      <div class="full"><div class="lbl">Adresse</div><div class="field a-ad"><span class="v"></span></div></div>
      <div><div class="lbl">Téléphone</div><div class="field a-ph"><span class="v"></span></div></div><div><div class="lbl">Pays</div><div class="field">France</div></div></div>`);
    stepIntro(3, 'Crée ton compte', 'TON COMPTE OVH', [win, keepCall]);
    win3.show(c('s3_account') - .1, 'account');
    const q = s => $(s, acc);
    win3.pointer(c('s3_account') + .5, 600, 700);
    win3.click(q('.a-mail'), wt('s3_fields', 1) - .1, { noPress: true, move: .45 });
    win3.type(q('.a-mail'), 'toi@exemple.fr', wt('s3_fields', 1) + .1, { cps: 18, until: wt('s3_fields', 3) });
    win3.click(q('.a-pwd'), wt('s3_fields', 3) - .1, { noPress: true, move: .3 });
    win3.type(q('.a-pwd'), 'xxxxxxxxxx', wt('s3_fields', 3) + .1, { cps: 18, mask: true, until: wt('s3_fields', 7) });
    let tt = wt('s3_fields', 7);
    [['.a-fn', 'Camille'], ['.a-ln', 'Martin'], ['.a-ad', '12 rue des Lilas, Caen'], ['.a-ph', '06 12 34 56 78']].forEach(([s, v]) => {
      win3.click(q(s), tt - .04, { noPress: true, move: .18, gain: .5 });
      tt = win3.type(q(s), v, tt + .08, { cps: 40, until: tt + .08 + v.length / 40 + .15 }) + .1;
    });
    callout({ t0: c('s3_warn'), t1: c('s3_owner') - .1, icon: 'warn', color: '#ff9f1c', html: 'Tes <b>VRAIES</b> infos<small>Nom, adresse, téléphone</small>', y: 1130 });
    const own = h(`<div class="big-badge glass hid" style="top:520px"><div class="circ" style="background:radial-gradient(circle at 35% 30%,#fff4b8,#ffd43b 55%,#e0a800);box-shadow:0 0 70px rgba(255,212,59,.7)">${ICON.key('#5a3d00', 104)}</div><div class="t">Propriétaire :<br><span style="color:var(--yellow)">toi</span></div></div>`, stage);
    tl.to(win3.el, { opacity: .3, scale: .94, duration: .35 }, c('s3_owner') - .1);
    popIn(own, c('s3_owner') + .05, { scale: .4, sfx: 'success', gain: .8 });
    const ch1 = h(`<div class="chipx glass hid" style="top:1010px;z-index:85"><i style="background:var(--green)">${ICON.user('#fff', 40)}</i>À ton nom</div>`, stage);
    const ch2 = h(`<div class="chipx glass hid" style="top:1140px;z-index:85"><i style="background:var(--acc)">${ICON.home('#fff', 40)}</i>Ou ton entreprise</div>`, stage);
    popIn(ch1, wt('s3_name', 4), { y: 40, scale: .8 }); popIn(ch2, wt('s3_name', 7), { y: 40, scale: .8 });

    // ============================================================ ÉTAPE 4
    const win4 = new Device('win', { url: 'ovhcloud.com/fr/commande' });
    const rc = win4.page('recap', `<div class="o-head">${OVH(34)}<div class="o-nav"></div></div>
      <div style="padding:30px 60px 0;font:700 40px Inter;color:#16213e">Récapitulatif</div>
      <div class="recap"><div class="ln">${ICON.globe('#0050d7', 46)}<span style="flex:1">ta-boutique.fr</span><span class="k1 hid">${ICON.check('#0f9d58', 44)}</span></div>
        <div class="ln" style="font-weight:600;color:#5b6a80">${ICON.clock('#5b6a80', 46)}<span style="flex:1">Durée : 1 an</span><span class="k2 hid">${ICON.check('#0f9d58', 44)}</span></div></div>
      <div class="recap" style="flex-direction:row;align-items:center;gap:20px;padding:22px 28px"><span class="cb c-terms"></span><span style="font:600 28px Inter;color:#16213e">J’accepte les conditions</span></div>
      <div class="pay"><div class="p p-card"><span class="rd"></span>${ICON.card('#16213e', 40)}Carte bancaire</div><div class="p"><span class="rd"></span>${bars(1, [40])}</div><div class="p"><span class="rd"></span>${bars(1, [55])}</div></div>
      <div style="margin:24px 60px 0"><div class="btn b-val" style="width:100%;height:84px">Valider</div></div>`);
    stepIntro(4, 'Valide et paie', 'VALIDE ET PAIE', [win3, own, ch1, ch2]);
    win4.show(c('s4_recap') - .1, 'recap');
    popIn($('.k1', rc), wt('s4_recap', 3) + .1, { sfx: 'tick' }); popIn($('.k2', rc), wt('s4_recap', 7) + .05, { sfx: 'tick' });
    const cT = $('.c-terms', rc), pC = $('.p-card', rc), bV = $('.b-val', rc);
    win4.pointer(c('s4_recap') + 1, 700, 700);
    const tT = win4.click(cT, wt('s4_terms', 1) + .05, { move: .5 }) - .2;
    dyn.push(t => { const on = t >= tT; cT.classList.toggle('on', on); cT.innerHTML = on ? ICON.check('#fff', 30) : ''; });
    const tP = win4.click(pC, wt('s4_pay', 3) - .1, { move: .5 }) - .2;
    dyn.push(t => pC.classList.toggle('on', t >= tP));
    win4.ring(bV, c('s4_validate') - .1, c('s4_validate') + .9, { tag: 'VALIDE', side: 'up', pad: 8 });
    win4.click(bV, wt('s4_validate', 1) + .05, { move: .45 });
    const conf = h(`<div class="badge glass hid" style="left:90px;right:90px;top:1130px;font-size:34px;z-index:90;background:linear-gradient(180deg,#1d2450,#11163a)">${ICON.mail('#ffd43b', 56)}<div>E-mail de confirmation<div style="font:700 26px Mont;color:#b8c2e0">OVHcloud · commande validée</div></div></div>`, stage);
    tl.fromTo(conf, { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'back.out(1.6)', immediateRender: false }, c('s4_mail'));
    sfx(c('s4_mail'), 'notif', 1);
    win4.hidePointer(c('s4_mail') - .1);
    const yours = h(`<div class="big-badge glass hid" style="top:560px"><div class="circ">${ICON.check('#fff', 110)}</div><div class="t" style="text-transform:none">ta-boutique.fr</div><div class="s">EST À TOI !</div></div>`, stage);
    tl.to(win4.el, { opacity: .3, scale: .94, duration: .35 }, c('s4_yours') - .1);
    popIn(yours, c('s4_yours'), { scale: .4, sfx: 'success' });
    confetti(c('s4_yours') + .1, 540, 700, 90, 13);

    // ============================================================ ÉTAPE 5
    const s5out = phraseEnd('s5') ; // « Étape cinq, »
    let iEnd = T.cueIdx.s5; while (!/[.!?]/.test(T.words[iEnd].punct)) iEnd++;
    stepIntro(5, 'La plus importante', 'CONTACT TECHNIQUE', [win4, conf, yours], { tOut: T.words[iEnd].e + .15 });
    // schéma : domaine <-> moi <-> site
    const nA = h(`<div class="node glass hid" style="left:70px;top:430px"><div class="ic" style="background:linear-gradient(135deg,#4d8dff,#2b5cff)">${ICON.globe('#fff', 80)}</div>ta-boutique.fr</div>`, stage);
    const nB = h(`<div class="node glass hid" style="right:70px;top:430px"><div class="ic" style="background:linear-gradient(135deg,#2ee6d6,#0b8f8b)">${ICON.spark('#fff', 76)}</div>Ton site<br><span style="font-size:28px;color:#9fb0d8">Netlify</span></div>`, stage);
    const ln = h(`<div class="hid" style="position:absolute;left:400px;width:280px;top:560px;height:12px;border-radius:6px;background:repeating-linear-gradient(90deg,#ffd43b 0 26px,transparent 26px 40px);transform-origin:0 50%"></div>`, stage);
    const me = h(`<div class="hid" style="position:absolute;left:480px;top:500px;width:120px;height:120px;border-radius:50%;background:linear-gradient(135deg,#ffd43b,#ff9f1c);display:grid;place-items:center;box-shadow:0 0 40px rgba(255,212,59,.7)">${ICON.wrench('#3a2a00', 64)}</div>`, stage);
    const t5 = c('s5_why');
    popIn(nA, t5, { x: -60, scale: .8, sfx: 'whoosh' }); popIn(nB, t5 + .25, { x: 60, scale: .8, sfx: false });
    tl.fromTo(ln, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: .6, ease: 'power2.inOut', immediateRender: false }, wt('s5_why', 4));
    sfx(wt('s5_why', 4), 'swoosh_up', .7);
    popIn(me, wt('s5_why', 4) + .5, { scale: .2, sfx: 'pop' });
    const tech = h(`<div class="chipx hid" style="top:820px;background:var(--yellow);color:#1a1300;font-size:44px;justify-content:center"><i style="background:#1a1300">${ICON.wrench('#ffd43b', 40)}</i>Contact technique = moi</div>`, stage);
    popIn(tech, wt('s5_tech', 4), { y: 40, scale: .7, sfx: 'stamp', gain: .5 });
    const sf1 = h(`<div class="chipx glass hid" style="top:980px"><i style="background:var(--green)">${ICON.shield('#fff', 42)}</i>Tu restes propriétaire</div>`, stage);
    const sf2 = h(`<div class="chipx glass hid" style="top:1120px"><i style="background:var(--green)">${ICON.lock('#fff', 40)}</i>Aucun mot de passe à donner</div>`, stage);
    popIn(sf1, c('s5_safe'), { y: 40, scale: .8, sfx: 'tick' }); popIn(sf2, c('s5_nopwd') + .3, { y: 40, scale: .8, sfx: 'tick' });
    const diag = [nA, nB, ln, me, tech, sf1, sf2];
    tl.to(diag, { autoAlpha: 0, y: -30, duration: .3, ease: 'power2.in' }, c('s5_manager') - .4);
    // espace client
    const mg = new Device('win', { url: 'ovh.com/manager' });
    const mp = mg.page('mgr', `<div class="mg-top">${OVH(32)}<div style="flex:1;display:flex;gap:26px">${'<i style="display:block;width:120px;height:16px;border-radius:8px;background:rgba(255,255,255,.3)"></i>'.repeat(2)}</div>
      <div class="mg-user"><span class="av">CM</span>Camille M. <span style="font-size:20px">▾</span></div></div>
      <div style="display:flex;height:814px"><div style="width:220px;background:#f3f5f9;padding:30px 22px">${bars(6, [90, 70, 80, 60, 85, 65], 'bar-s', 30)}</div>
      <div style="flex:1;padding:40px 36px;display:flex;flex-direction:column;gap:24px">${bars(1, [60], 'bar-d')}${'<div style="height:170px;border-radius:18px;background:#eef2f8"></div>'.repeat(3)}</div></div>`);
    const dd = h(`<div class="dd hid">${bars(1, [55], 'bar-s')}<div style="height:6px"></div>
      <div class="it">${ICON.user('#5b6a80', 32)}${bars(1, [60], 'bar-s')}</div><div class="it">${ICON.card('#5b6a80', 32)}${bars(1, [50], 'bar-s')}</div>
      <div class="it i-ct">${ICON.user('#0050d7', 32)}Gestion des contacts</div><div class="it">${ICON.mail('#5b6a80', 32)}${bars(1, [45], 'bar-s')}</div></div>`, mp);
    const ct = mg.page('contacts', `<div class="mg-top">${OVH(32)}<div style="flex:1"></div><div class="mg-user"><span class="av">CM</span>Camille M.</div></div>
      <div style="padding:34px 36px 24px;font:700 40px Inter;color:#16213e">Gestion des contacts</div>
      <div class="tbl"><div class="tr th"><span>Service</span><span>Contact technique</span><span></span></div>
      <div class="tr t-row"><span style="display:flex;gap:12px;align-items:center">${ICON.globe('#0050d7', 34)}ta-boutique.fr</span><span style="color:#5b6a80">cm12345-ovh</span><span class="dots d1">${ICON.dots('#16213e', 34)}</span></div>
      <div class="tr"><span>${bars(1, [70], 'bar-s')}</span><span>${bars(1, [60], 'bar-s')}</span><span class="dots">${ICON.dots('#b6c0ce', 34)}</span></div>
      <div class="tr" style="border:0"><span>${bars(1, [55], 'bar-s')}</span><span>${bars(1, [60], 'bar-s')}</span><span class="dots">${ICON.dots('#b6c0ce', 34)}</span></div></div>`);
    const cx = h(`<div class="ctx hid"><div class="it" style="color:#8794a6">${bars(1, [60], 'bar-s')}</div><div class="it i-mod">Modifier les contacts</div></div>`, $('.t-row', ct));
    const md = mg.page('modify', `<div class="mg-top">${OVH(32)}<div style="flex:1"></div></div><div style="position:absolute;inset:96px 0 0;background:rgba(10,20,50,.35)"></div>
      <div class="modal"><h4>Modifier les contacts</h4>
      <div class="lbl">Contact administrateur</div><div class="field dis">cm12345-ovh</div>
      <div class="lbl" style="margin-top:8px">Contact technique</div><div class="field m-tech"><span class="ph" style="color:#16213e">cm12345-ovh</span><span class="v" style="font-weight:700"></span></div>
      <div class="lbl" style="margin-top:8px">Contact facturation</div><div class="field dis">cm12345-ovh</div>
      <div class="chk"><span class="cb on m-dns">${ICON.check('#fff', 30)}</span><span>Répliquer cette modification de contact sur le service DNS associé</span></div>
      <div class="btn m-ok" style="margin-top:16px;height:80px">Valider</div></div>`);
    mg.show(c('s5_manager') - .1, 'mgr');
    const user = $('.mg-user', mp);
    mg.zoom(user, 1.6, c('s5_name') - .2, .7);
    mg.pointer(c('s5_name'), 500, 300);
    mg.ring(user, c('s5_name') + .2, wt('s5_name', 3) + .4, { tag: 'TON NOM', side: 'down', pad: 6, radius: 14 });
    const tU = mg.click(user, wt('s5_name', 3) + .15, { move: .55 });
    tl.fromTo(dd, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'power2.out', immediateRender: false }, tU);
    sfx(tU, 'page', .5);
    const iCt = $('.i-ct', dd);
    mg.zoom(iCt, 1.45, tU + .2, .6);
    mg.ring(iCt, c('s5_contacts') - .1, wt('s5_contacts', 2) + .4, { tag: 'GESTION DES CONTACTS', side: 'down', pad: 4, radius: 12 });
    const tC = mg.click(iCt, wt('s5_contacts', 2) + .2, { move: .5 });
    mg.zoom(null, 1, tC + .2, .4);
    mg.go('contacts', tC + .25, 'ovh.com/manager/#/contacts');
    const tRow = $('.t-row', ct), d1 = $('.d1', ct);
    mg.zoom($('.tbl', ct), 1.08, tC + .7, .6);
    mg.ring(tRow, c('s5_row') + .1, c('s5_dots') + .2, { tag: 'TON NOM DE DOMAINE', side: 'down', pad: 4, radius: 10 });
    mg.ring(d1, wt('s5_dots', 3) - .2, wt('s5_dots', 3) + .6, { tag: '•••', side: 'up', pad: 6 });
    const tD = mg.click(d1, wt('s5_dots', 3) + .15, { move: .55 });
    tl.fromTo(cx, { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: .25, immediateRender: false }, tD);
    const iMod = $('.i-mod', cx);
    mg.ring(iMod, wt('s5_modify', 2) - .3, wt('s5_modify', 2) + .5, { pad: 2, radius: 10 });
    const tM = mg.click(iMod, wt('s5_modify', 2) + .15, { move: .45 });
    mg.zoom(null, 1, tM + .2, .3);
    mg.go('modify', tM + .25);
    const mTech = $('.m-tech', md), mDns = $('.m-dns', md), mOk = $('.m-ok', md);
    mg.zoom($('.modal', md), 1.12, c('s5_field') - .1, .7);
    mg.ring(mTech, c('s5_field') + .3, c('s5_format') + .2, { tag: 'CONTACT TECHNIQUE', side: 'up', pad: 8 });
    mg.click(mTech, c('s5_paste') - .3, { noPress: true, move: .45 });
    tl.fromTo($('.ph', mTech), { backgroundColor: 'rgba(0,80,215,0)' }, { backgroundColor: 'rgba(0,80,215,.25)', duration: .15, immediateRender: false }, c('s5_paste') - .1);
    mg.paste(mTech, 'ab12345-ovh', c('s5_paste') + .25);
    const nic = h(`<div class="nic hid">
      <div class="seg hid"><b style="background:#7c5cff">ab</b><span>2 lettres</span></div>
      <div class="seg hid"><b style="background:#2b5cff">12345</b><span>des chiffres</span></div>
      <div class="seg hid"><b style="background:#ff4d9d">-ovh</b><span>tiret OVH</span></div></div>`, stage);
    const segs = [...nic.children];
    popIn(nic, wt('s5_format', 4) - .25, { scale: .9, y: 40, sfx: false });
    popIn(segs[0], wt('s5_format', 4) - .05, { y: 40, scale: .6 }); popIn(segs[1], wt('s5_format', 6) - .05, { y: 40, scale: .6 }); popIn(segs[2], wt('s5_format', 9) - .05, { y: 40, scale: .6 });
    tl.to(nic, { autoAlpha: 0, duration: .3 }, c('s5_dns') - .1);
    mg.ring($('.chk', md), c('s5_dns') + .2, c('s5_ok') - .1, { tag: 'LAISSE COCHÉ', side: 'up', pad: 10, radius: 14 });
    const tOk = mg.click(mOk, wt('s5_ok', 1) + .1, { move: .5 });
    const sent = h(`<div class="badge hid" style="left:50%;top:760px;transform:translateX(-50%);background:var(--green);color:#04281b;z-index:90">${ICON.check('#04281b', 46)}Demande envoyée</div>`, stage);
    tl.fromTo(sent, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'back.out(2)', immediateRender: false }, tOk + .05);
    sfx(tOk + .05, 'success', .7);
    tl.to(mg.el, { opacity: .35, duration: .3 }, tOk + .05);
    tl.to(sent, { autoAlpha: 0, duration: .3 }, c('s5_mail') - .2);
    mg.hide(c('s5_mail') - .2);
    // e-mail de validation
    const ph = new Device('phone');
    const ib = ph.page('inbox', `<div class="sb"><span>9:41</span><span>●●●</span></div>
      <div style="padding:6px 28px 18px;font:800 44px Inter;color:#0e1e25">Boîte de réception</div>
      <div class="ovh-mail rows" style="position:relative">${Array.from({ length: 6 }, (_, i) => `<div class="mrow"><div class="av" style="background:${['#c9d3de', '#d8c9de', '#c9dece', '#ded6c9', '#c9d0de', '#dec9cf'][i]}"></div><div class="tx">${bars(2, [50, 85], 'bar-s', 12)}</div></div>`).join('')}</div>`, 'ovh-mail');
    const nr = h(`<div class="mrow hid" style="position:absolute;left:0;right:0;top:182px;background:#fff;z-index:3;border-left:8px solid #2f6bff">
      <div class="av" style="background:#000e9c">${ICON.mail('#fff', 32)}</div><div class="tx"><b>OVHcloud</b><span>Changement de contact</span></div><i style="width:18px;height:18px;border-radius:50%;background:#2f6bff;display:block"></i></div>`, ib);
    const mv = ph.page('mail', `<div class="sb"><span>9:41</span><span>●●●</span></div>
      <div style="padding:10px 28px 22px;border-bottom:1px solid #e3e8ee;display:flex;gap:16px;align-items:center"><div style="width:62px;height:62px;border-radius:50%;background:#000e9c;display:grid;place-items:center">${ICON.mail('#fff', 32)}</div><div><b style="font:700 27px Inter">OVHcloud</b><div style="font:500 22px Inter;color:#66737f">Changement de contact</div></div></div>
      <div style="background:#fff;margin:24px;border-radius:22px;padding:40px 30px;display:flex;flex-direction:column;align-items:center;gap:26px">${OVH(34)}${bars(4, [90, 100, 80, 60])}
      <div class="btn m-acc" style="height:78px;width:100%;margin-top:10px;background:#0f9d58">${ICON.check('#fff', 34)}Accepter</div>${bars(2, [80, 50])}</div>`);
    ph.show(c('s5_mail') + .05, 'inbox');
    tl.to($('.rows', ib), { y: 112, duration: .4, ease: 'power2.out' }, wt('s5_mail', 4) - .1);
    tl.fromTo(nr, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: .45, ease: 'back.out(1.6)', immediateRender: false }, wt('s5_mail', 4));
    sfx(wt('s5_mail', 4), 'notif', .9);
    ph.ring(nr, wt('s5_mail', 4) + .5, c('s5_accept') + .1, { tag: 'DE OVHCLOUD', side: 'down', pad: 4, radius: 8 });
    ph.pointer(wt('s5_mail', 4) + 1, 300, 760);
    ph.click(nr, c('s5_accept') + .05, { move: .6 });
    ph.go('mail', c('s5_accept') + .3);
    const bAcc = $('.m-acc', mv);
    ph.ring(bAcc, wt('s5_accept', 2) - .3, wt('s5_accept', 2) + .8, { tag: 'ACCEPTE', side: 'up' });
    ph.click(bAcc, wt('s5_accept', 2) + .2, { move: .45 });
    sfx(wt('s5_accept', 2) + .35, 'success', .7);
    callout({ t0: c('s5_must'), icon: 'warn', color: '#ff4d6d', html: 'Sans ça,<br><b>rien ne bouge</b>', y: 1130 });
    const mustCall = $('#stage').lastElementChild;

    // ============================================================ FIN
    const endT = c('voila');
    [ph, mustCall].forEach(e => (e.hide ? e.hide(endT - .4) : fadeOut(e, endT - .4)));
    tl.to('#hud', { autoAlpha: 0, y: -40, duration: .35 }, endT - .4);
    const v = h(`<div class="title3d hid" style="top:330px">ET VOILÀ !</div>`, stage);
    tl.fromTo(v, { autoAlpha: 0, scale: 3.2 }, { autoAlpha: 1, scale: 1, duration: .38, ease: 'power4.in', immediateRender: false }, endT - .15);
    sfx(endT - .6, 'riser', .7); sfx(endT + .22, 'boom', 1);
    confetti(endT + .25, 540, 520, 170, 5);
    tl.to(v, { scale: 1.05, duration: 1.2, yoyo: true, repeat: 7, ease: 'sine.inOut' }, endT + .3);
    const cl = h(`<div class="check-list glass hid">${['Nom de domaine acheté', 'Contact technique ajouté', 'E-mail accepté'].map(s => `<div class="it hid"><i>${ICON.check('#fff', 42)}</i>${s}</div>`).join('')}</div>`, stage);
    popIn(cl, endT + .3, { y: 60, scale: .9, sfx: 'whoosh' });
    [...cl.children].forEach((it, i) => popIn(it, endT + .6 + i * .35, { x: -40, scale: 1, sfx: 'tick', gain: .8 }));
    const sc = h(`<div class="sendc glass hid"><div class="ic">${ICON.chat('#3a2a00', 56)}</div><div><small>ENVOIE-MOI</small><b>ton nom de domaine</b></div></div>`, stage);
    popIn(sc, c('send') + .1, { y: 70, scale: .9, sfx: 'send', gain: .8 });
    tl.to([cl, sc], { autoAlpha: 0, y: -40, duration: .35, ease: 'power2.in' }, c('me') - .3);
    // je relie tout
    const nA2 = h(`<div class="node glass hid" style="left:70px;top:560px"><div class="ic" style="background:linear-gradient(135deg,#4d8dff,#2b5cff)">${ICON.globe('#fff', 80)}</div>ta-boutique.fr</div>`, stage);
    const nB2 = h(`<div class="node glass hid" style="right:70px;top:560px"><div class="ic" style="background:linear-gradient(135deg,#2ee6d6,#0b8f8b)">${ICON.spark('#fff', 76)}</div>Ton site</div>`, stage);
    const ln2 = h(`<div class="hid" style="position:absolute;left:400px;width:280px;top:690px;height:14px;border-radius:7px;background:linear-gradient(90deg,#4d8dff,#2ee6d6);box-shadow:0 0 24px rgba(46,230,214,.8);transform-origin:0 50%"></div>`, stage);
    const lk = h(`<div class="hid" style="position:absolute;left:480px;top:636px;width:120px;height:120px;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 0 40px rgba(255,255,255,.6)">${ICON.link('#2b5cff', 66)}</div>`, stage);
    popIn(nA2, c('me') - .05, { x: -60, scale: .8, sfx: 'whoosh' }); popIn(nB2, c('me') + .15, { x: 60, scale: .8, sfx: false });
    tl.fromTo(ln2, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power2.inOut', immediateRender: false }, wt('me', 2) - .1);
    popIn(lk, wt('me', 2) + .3, { scale: .2, sfx: 'tick' });
    tl.to([nA2, nB2, ln2, lk], { autoAlpha: 0, scale: .9, duration: .3 }, c('online') - .2);
    // en ligne avec le cadenas
    const live = h(`<div class="live hid"><div class="bar"><span class="lck" style="display:grid;place-items:center;width:58px;height:58px;border-radius:50%">${ICON.lock('#22d39a', 40)}</span><div class="u">https://ta-boutique.fr</div></div>
      <div style="height:250px;background:linear-gradient(120deg,#7c5cff,#ff4d9d 55%,#ff9f1c);display:grid;place-items:center;font:900 70px Mont;color:#fff">TA BOUTIQUE</div>
      <div style="padding:40px 50px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px">${'<div style="height:200px;border-radius:20px;background:#eef1f6"></div>'.repeat(3)}</div></div>`, stage);
    popIn(live, c('online') + .05, { y: 80, scale: .85, sfx: 'whoosh' });
    const on = h(`<div class="badge hid" style="left:50%;top:1190px;transform:translateX(-50%);background:var(--green);color:#04281b">${ICON.check('#04281b', 46)}En ligne</div>`, stage);
    tl.fromTo(on, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'back.out(2)', immediateRender: false }, wt('online', 7));
    sfx(wt('online', 7), 'success', .8);
    const lck = $('.lck', live);
    tl.fromTo(lck, { scale: 1, backgroundColor: 'rgba(34,211,154,0)' }, { scale: 1.5, backgroundColor: 'rgba(34,211,154,.25)', duration: .35, yoyo: true, repeat: 3, ease: 'sine.inOut', immediateRender: false }, wt('lock', 3) - .1);
    sfx(wt('lock', 3) - .1, 'shine', .8);
    const gg = h(`<div class="title3d hid" style="top:1170px;font-size:96px">T’AS GÉRÉ !</div>`, stage);
    tl.to(on, { autoAlpha: 0, duration: .2 }, c('bravo') - .1);
    tl.fromTo(gg, { autoAlpha: 0, scale: 2.4 }, { autoAlpha: 1, scale: 1, duration: .35, ease: 'power4.in', immediateRender: false }, wt('bravo', 1) - .2);
    sfx(wt('bravo', 1) + .1, 'boom', .8);
    confetti(wt('bravo', 1) + .1, 540, 1100, 180, 21);
    tl.to('#stage, #bg', { opacity: 0, duration: .6 }, T.duration - .6);
  },
};
})();
