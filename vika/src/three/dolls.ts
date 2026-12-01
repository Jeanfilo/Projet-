/*
 * Chez Vika — poupées gigognes en 3D (Three.js).
 * Six matriochkas laquées, peintes en code, emboîtées : au défilement, chacune s'ouvre et révèle la suivante.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DOLLS, SHRINK, STAGES, focusAt, openAt, smooth } from '../lib/timeline';

type Pal = { body: string; scarf: string; petal: string; petal2: string; leaf: string };
const PALETTES: Pal[] = [
  { body: '#9C3D2E', scarf: '#7F2F23', petal: '#40342B', petal2: '#73765B', leaf: '#5c5f47' }, // Chez Vika
  { body: '#73765B', scarf: '#5c5f47', petal: '#9C3D2E', petal2: '#C9704F', leaf: '#40342B' }, // salé
  { body: '#B4654B', scarf: '#94503a', petal: '#7F2F23', petal2: '#E2B37A', leaf: '#5c5f47' }, // sucré
  { body: '#40342B', scarf: '#2f2620', petal: '#9C3D2E', petal2: '#C9A45C', leaf: '#73765B' }, // fromages
  { body: '#4E5B45', scarf: '#3d4836', petal: '#9C3D2E', petal2: '#E2B37A', leaf: '#2f2620' }, // conserves
  { body: '#B28B45', scarf: '#957237', petal: '#9C3D2E', petal2: '#40342B', leaf: '#4E5B45' }, // boissons
];
const GOLD = '#C9A45C';
const CREAM = '#F5EDE0';
const H = 2; // hauteur d'une poupée (unités 3D)
const SPLIT = 0.98; // hauteur de la coupe
const T = 0.035; // épaisseur du bois

/* ---------- Silhouette ---------- */
const PROFILE = new THREE.SplineCurve(
  ([[0, 0], [0.5, 0], [0.64, 0.05], [0.73, 0.28], [0.75, 0.55], [0.7, 0.85], [0.58, 1.1], [0.49, 1.24], [0.5, 1.42], [0.485, 1.62], [0.4, 1.82], [0.22, 1.96], [0, 2]] as const)
    .map(([r, y]) => new THREE.Vector2(r, y)),
).getPoints(140).map((p) => new THREE.Vector2(Math.max(0, p.x), Math.min(H, Math.max(0, p.y))));

function rAt(y: number) {
  for (let i = PROFILE.length - 1; i > 0; i--) {
    const a = PROFILE[i - 1], b = PROFILE[i];
    if ((a.y <= y && y <= b.y) || (b.y <= y && y <= a.y)) return a.x + ((y - a.y) / (b.y - a.y || 1)) * (b.x - a.x);
  }
  return 0;
}
const cut = (lower: boolean) => {
  const pts = PROFILE.filter((p) => (lower ? p.y < SPLIT : p.y > SPLIT)).map((p) => p.clone());
  const s = new THREE.Vector2(rAt(SPLIT), SPLIT);
  if (lower) pts.push(s); else pts.unshift(s);
  return pts;
};

/** Révolution du profil ; uv.y = hauteur, pour que la peinture tombe au même endroit sur les deux moitiés. */
function lathe(pts: THREE.Vector2[]) {
  const g = new THREE.LatheGeometry(pts, 112, Math.PI, Math.PI * 2); // u = 0,5 face à la caméra
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / H);
  return g;
}

/* ---------- Peinture de la poupée (texture dessinée sur un canvas) ---------- */
const TW = 1024, TH = 1024;
type G = CanvasRenderingContext2D;
/** Dessine à la position (u, y) du corps, avec 1 unité = 1 unité 3D (y vers le bas). */
function at(g: G, u: number, y: number, r: number, draw: () => void) {
  g.save();
  g.translate(u * TW, TH - (TH / H) * y);
  g.scale(TW / (2 * Math.PI * Math.max(r, 0.05)), TH / H);
  draw();
  g.restore();
}
const ell = (g: G, x: number, y: number, rx: number, ry: number, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
function flower(g: G, x: number, y: number, size: number, petals: number, c1: string, c2: string) {
  g.fillStyle = c1;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ell(g, x + Math.cos(a) * size * 0.55, y + Math.sin(a) * size * 0.55, size * 0.36, size * 0.62, a + Math.PI / 2);
    g.fill();
  }
  g.fillStyle = c2; ell(g, x, y, size * 0.36, size * 0.36); g.fill();
  g.fillStyle = GOLD; ell(g, x, y, size * 0.16, size * 0.16); g.fill();
}
function leaf(g: G, x: number, y: number, len: number, rot: number, c: string) {
  g.fillStyle = c; ell(g, x, y, len * 0.28, len, rot); g.fill();
}

function paint(p: Pal, small: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = TW; c.height = TH;
  const g = c.getContext('2d')!;
  const Y = (y: number) => TH - (TH / H) * y;

  // corps et foulard
  g.fillStyle = p.body; g.fillRect(0, 0, TW, TH);
  g.fillStyle = p.scarf; g.fillRect(0, 0, TW, Y(1.14));
  const shade = g.createLinearGradient(0, 0, 0, TH);
  shade.addColorStop(0, 'rgba(255,255,255,.05)'); shade.addColorStop(1, 'rgba(0,0,0,.14)');
  g.fillStyle = shade; g.fillRect(0, 0, TW, TH);

  // ourlet doré du foulard (festons)
  g.fillStyle = GOLD;
  for (let x = 0; x <= TW; x += 22) { g.beginPath(); g.arc(x, Y(1.14), 9, 0, Math.PI); g.fill(); }
  g.fillRect(0, Y(1.14) - 2, TW, 3);

  // motifs du dos : petites fleurs dorées sur le corps, pois sur le foulard
  for (let y = 0.2; y < 1.05; y += 0.17) {
    for (let u = 0; u < 1; u += 1 / 16) {
      const uu = (u + (Math.round(y * 10) % 2) / 32) % 1;
      if (Math.abs(uu - 0.5) < 0.25) continue;
      at(g, uu, y, rAt(y), () => { g.globalAlpha = 0.9; flower(g, 0, 0, 0.035, 4, GOLD, p.body); g.globalAlpha = 1; });
    }
  }
  for (let y = 1.26; y < 1.92; y += 0.12) {
    for (let u = 0; u < 1; u += 1 / 22) {
      if (Math.abs(u - 0.5) < 0.2) continue;
      at(g, (u + (Math.round(y * 10) % 2) / 44) % 1, y, rAt(y), () => { g.fillStyle = GOLD; ell(g, 0, 0, 0.009, 0.009); g.fill(); });
    }
  }

  // bandeaux dorés : coupe et base
  const band = (y: number, h: number) => { g.fillStyle = GOLD; g.fillRect(0, Y(y + h / 2), TW, (TH / H) * h); };
  band(SPLIT + 0.022, 0.016); band(SPLIT - 0.022, 0.016); band(0.08, 0.02);
  g.fillStyle = 'rgba(30,18,10,.55)'; g.fillRect(0, Y(SPLIT) - 1.5, TW, 3); // la jointure

  // tablier fleuri
  at(g, 0.5, 0.55, 0.735, () => {
    g.fillStyle = CREAM; ell(g, 0, 0, 0.44, 0.42); g.fill();
    g.strokeStyle = GOLD; g.lineWidth = 0.014; ell(g, 0, 0, 0.44, 0.42); g.stroke();
    g.lineWidth = 0.006; ell(g, 0, 0, 0.405, 0.385); g.stroke();
    if (small) { flower(g, 0, 0.02, 0.17, 6, p.petal, p.petal2); return; }
    g.strokeStyle = p.leaf; g.lineWidth = 0.012;
    for (const [x, y] of [[-0.21, 0.12], [0.21, 0.12], [0, -0.2]]) { g.beginPath(); g.moveTo(0, 0.25); g.quadraticCurveTo(x * 0.3, 0.05, x, y); g.stroke(); }
    for (const [x, y, r] of [[-0.11, 0.2, -0.7], [0.11, 0.2, 0.7], [-0.27, -0.02, -1.2], [0.27, -0.02, 1.2], [-0.12, -0.2, -2.4], [0.12, -0.2, 2.4]]) leaf(g, x, y, 0.07, r, p.leaf);
    flower(g, 0, 0.02, 0.15, 8, p.petal, p.petal2);
    flower(g, -0.21, 0.12, 0.085, 6, p.petal2, p.petal);
    flower(g, 0.21, 0.12, 0.085, 6, p.petal2, p.petal);
    flower(g, 0, -0.22, 0.07, 5, p.petal2, p.petal);
    g.fillStyle = p.petal;
    for (const [x, y] of [[-0.31, 0.16], [0.31, 0.16], [-0.06, 0.3], [0.06, 0.3], [-0.2, -0.26], [0.2, -0.26]]) { ell(g, x, y, 0.018, 0.018); g.fill(); }
  });

  // visage
  at(g, 0.5, 1.53, 0.5, () => {
    g.strokeStyle = GOLD; g.lineWidth = 0.012; ell(g, 0, 0.005, 0.305, 0.325); g.stroke();
    const skin = g.createRadialGradient(0, 0.02, 0.02, 0, 0.02, 0.3);
    skin.addColorStop(0, '#FBEFE2'); skin.addColorStop(1, '#F0DCC7');
    g.fillStyle = skin; ell(g, 0, 0.01, 0.272, 0.292); g.fill();
    g.save(); ell(g, 0, 0.01, 0.272, 0.292); g.clip(); // cheveux, raie au milieu
    g.fillStyle = '#5a3b28'; g.beginPath(); g.moveTo(-0.3, -0.02);
    g.quadraticCurveTo(-0.16, -0.25, 0, -0.205); g.quadraticCurveTo(0.16, -0.25, 0.3, -0.02); g.lineTo(0.3, -0.4); g.lineTo(-0.3, -0.4); g.closePath(); g.fill();
    g.restore();
    g.strokeStyle = '#5a3b28'; g.lineWidth = 0.009; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 0.045, -0.035); g.quadraticCurveTo(s * 0.09, -0.06, s * 0.135, -0.035); g.stroke(); // sourcils
      g.fillStyle = '#2f2620'; ell(g, s * 0.09, 0.02, 0.024, 0.017); g.fill(); // yeux
      g.fillStyle = '#ffffff'; ell(g, s * 0.084, 0.014, 0.006, 0.006); g.fill();
      const cheek = g.createRadialGradient(s * 0.15, 0.115, 0, s * 0.15, 0.115, 0.07);
      cheek.addColorStop(0, 'rgba(201,95,72,.55)'); cheek.addColorStop(1, 'rgba(201,95,72,0)');
      g.fillStyle = cheek; ell(g, s * 0.15, 0.115, 0.07, 0.07); g.fill(); // joues
    }
    g.fillStyle = '#B2402F'; // bouche en cœur
    g.beginPath(); g.moveTo(0, 0.175); g.quadraticCurveTo(-0.04, 0.165, -0.035, 0.15); g.quadraticCurveTo(-0.018, 0.138, 0, 0.152);
    g.quadraticCurveTo(0.018, 0.138, 0.035, 0.15); g.quadraticCurveTo(0.04, 0.165, 0, 0.175); g.fill();
    g.strokeStyle = '#c99a7e'; g.lineWidth = 0.006; g.beginPath(); g.moveTo(-0.008, 0.085); g.quadraticCurveTo(0, 0.095, 0.008, 0.085); g.stroke();
  });
  // nœud du foulard sous le menton
  at(g, 0.5, 1.2, 0.5, () => { leaf(g, -0.05, 0, 0.06, 1.1, p.scarf); leaf(g, 0.05, 0, 0.06, -1.1, p.scarf); g.fillStyle = GOLD; ell(g, 0, 0, 0.022, 0.022); g.fill(); });
  return c;
}

/* ---------- Construction ---------- */
type Doll = { group: THREE.Group; top?: THREE.Group; bottom?: THREE.Group; lacquer: THREE.MeshPhysicalMaterial[] };

function makeDoll(i: number, wood: THREE.Material, rim: THREE.Material, maxAniso: number): Doll {
  const solid = i === DOLLS - 1;
  const tex = new THREE.CanvasTexture(paint(PALETTES[i], solid));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  const lacquer = () => new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 0.75, transparent: true });
  const group = new THREE.Group();
  group.scale.setScalar(SHRINK ** i);
  if (solid) {
    const m = lacquer();
    group.add(new THREE.Mesh(lathe(PROFILE), m));
    return { group, lacquer: [m] };
  }
  const rs = rAt(SPLIT);
  const ring = new THREE.RingGeometry(rs - T, rs, 112).rotateX(-Math.PI / 2);
  const shell = (lower: boolean) => {
    const pts = cut(lower);
    const inner = pts.map((p) => new THREE.Vector2(Math.max(0, p.x - T), lower ? Math.max(p.y, T) : Math.min(p.y, H - T)));
    const m = lacquer();
    const part = new THREE.Group();
    const geos = [lathe(pts), new THREE.LatheGeometry(inner, 112), ring.clone().translate(0, SPLIT, 0)];
    if (!lower) geos.forEach((g) => g.translate(0, -SPLIT, 0)); // pivot du haut à la coupe
    part.add(new THREE.Mesh(geos[0], m), new THREE.Mesh(geos[1], wood), new THREE.Mesh(geos[2], rim));
    if (!lower) part.position.y = SPLIT;
    return { part, m };
  };
  const b = shell(true), t = shell(false);
  group.add(b.part, t.part);
  return { group, top: t.part, bottom: b.part, lacquer: [b.m, t.m] };
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(64,52,43,.45)'); grd.addColorStop(0.55, 'rgba(64,52,43,.14)'); grd.addColorStop(1, 'rgba(64,52,43,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* ---------- Scène ---------- */
export function mountStory(canvas: HTMLCanvasElement, getT: () => number): () => void {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const mobile = matchMedia('(max-width: 1023px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const key = new THREE.DirectionalLight(0xfff1dd, 2.3); key.position.set(-3, 5, 4);
  const back = new THREE.DirectionalLight(0xffffff, 1.3); back.position.set(3, 3, -4);
  scene.add(key, back, new THREE.HemisphereLight(0xfff8ee, 0xd9c7ad, 0.6));

  const wood = new THREE.MeshStandardMaterial({ color: 0xe6cfab, roughness: 0.78, side: THREE.BackSide });
  const rim = new THREE.MeshStandardMaterial({ color: 0xf1e2c8, roughness: 0.7, side: THREE.DoubleSide });
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const stack = new THREE.Group();
  const dolls = Array.from({ length: DOLLS }, (_, i) => makeDoll(i, wood, rim, aniso));
  dolls.forEach((d) => stack.add(d.group));
  scene.add(stack);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 80);
  let w = 1, h = 1;
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);

  // souris : la poupée suit le regard ; glisser (souris ou doigt) pour la faire tourner ; toucher pour la faire balancer
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let spin = 0, spinVel = 0, wobble = 0, wobbleVel = 0, finale = 0;
  let drag: { x: number; y: number; last: number; on: boolean; moved: number } | null = null;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') { look.tx = (e.clientX / innerWidth - 0.5) * 2; look.ty = (e.clientY / innerHeight - 0.5) * 2; }
  };
  const onDown = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, last: e.clientX, on: e.pointerType === 'mouse', moved: 0 }; };
  const onDrag = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.on && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) drag.on = true; // au doigt : geste horizontal seulement
    if (!drag.on) return;
    const d = e.clientX - drag.last;
    drag.last = e.clientX;
    drag.moved += Math.abs(d);
    spin += d * 0.008;
    spinVel = d * 0.008;
  };
  const onUp = () => { if (drag && drag.moved < 4) wobbleVel += 5.5; drag = null; };
  addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onDrag);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onUp);

  const clock = new THREE.Clock();
  const start = performance.now();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    const time = clock.elapsedTime;
    const t = getT();
    const f = focusAt(t);
    const s = SHRINK ** f;

    // ouverture des poupées
    dolls.forEach((d, k) => {
      if (!d.top || !d.bottom) return;
      const a = openAt(t, k);
      d.group.visible = a < 0.999;
      d.top.position.set(a * 0.55, SPLIT + a * 2.4, -a * 0.6);
      d.top.rotation.set(-a * 0.35, a * 0.9, a * 0.42);
      d.bottom.position.set(-a * 0.25, -a * 1.7, a * 0.15);
      d.bottom.rotation.set(a * 0.18, -a * 0.5, -a * 0.12);
      const op = 1 - smooth(a, 0.5, 0.92);
      d.lacquer.forEach((m) => { m.opacity = op; m.depthWrite = op > 0.98; });
      // la poupée suivante se soulève un instant en sortant
      dolls[k + 1].group.position.y = Math.sin(Math.min(1, a * 1.15) * Math.PI) * 0.22 * SHRINK ** (k + 1);
    });

    // rotation : flottement, regard qui suit la souris, élan après un glisser, petit tour final
    if (!drag) { spin += spinVel; spinVel *= 0.93; }
    wobbleVel += (-wobble * 60 - wobbleVel * 7) * dt;
    wobble += wobbleVel * dt;
    look.x += (look.tx - look.x) * Math.min(1, dt * 3);
    look.y += (look.ty - look.y) * Math.min(1, dt * 3);
    finale += dt * 0.6 * smooth(f, STAGES - 0.15, STAGES); // dernière poupée : lent tour sur elle-même
    stack.rotation.y = Math.sin(time * 0.45) * 0.28 + look.x * 0.45 + spin + finale;
    stack.rotation.z = Math.sin(wobble) * 0.18;
    stack.rotation.x = look.y * 0.06;

    // arrivée de la grande poupée au chargement (chute amortie)
    const intro = Math.min(1, (performance.now() - start) / 1300);
    stack.position.y = Math.abs(Math.cos(intro * 7.5)) * (1 - intro) ** 2 * 1.6;
    shadow.scale.setScalar(s * (0.92 + intro * 0.08));
    (shadow.material as THREE.MeshBasicMaterial).opacity = 0.5 + intro * 0.5;

    // caméra : se rapproche à chaque poupée pour garder la même taille à l'écran
    const portrait = w / h < 1;
    const dist = (portrait ? 9.8 : 6.6) * s;
    camera.position.set(look.x * 0.35 * s, s * 1.32 - look.y * 0.12 * s, dist);
    camera.lookAt(0, s * 1.0, 0);
    // sur mobile : la poupée descend sous le titre à l'accueil, puis remonte au-dessus du texte
    const offY = portrait ? (-0.08 + 0.19 * smooth(f, 0, 0.6)) * h : 0;
    const offX = portrait ? 0 : -0.13 * w * (1 - smooth(f, 0, 0.6));
    camera.setViewOffset(w, h, offX, offY, w, h);
    renderer.render(scene, camera);
  });

  return () => {
    renderer.setAnimationLoop(null);
    ro.disconnect(); io.disconnect();
    removeEventListener('pointermove', onMove);
    removeEventListener('pointerup', onUp);
    removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onDrag);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material & { map?: THREE.Texture | null }) => { m.map?.dispose(); m.dispose(); });
      }
    });
    pmrem.dispose();
    renderer.dispose();
  };
}
