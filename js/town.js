// ------------------------------------------------------------
// Raj's Cloud Town: a hand-made looking island floating on clouds.
// Every building is a project. Everything is built from primitives
// with a felt bump texture, so there are no model or image files.
// ------------------------------------------------------------
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const C = {
  grass: 0x8fd16a, soil: 0xc98a5a, soil2: 0xa86c45, rock: 0x9c8f8a,
  cream: 0xfff1dc, sand: 0xf3d9a4, sand2: 0xe7c587, stone: 0xc9ccd6,
  red: 0xff6b5b, yellow: 0xffc94a, mint: 0x45c7a5, blue: 0x5aa9ff, sky: 0xb8c9ee,
  navy: 0x2b3466, dark: 0x3b4060, wood: 0xb5835a, box: 0xd9a86c, tape: 0xf6e7c6,
  leaf1: 0x6fbf55, leaf2: 0x58a845, leaf3: 0x9bd66e, pine: 0x3f9a5a, white: 0xffffff,
};

// ---------- felt texture used as a bump map on every surface ----------
function feltTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 80;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  g.lineWidth = 1;
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * size, y = Math.random() * size, a = Math.random() * TAU, l = 2 + Math.random() * 7;
    g.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.3)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export function createTown(canvas, layer, opts = {}) {
  const { lowPower = false, reduced = false, onSelect = () => {}, onBit = () => {}, onHover = () => {} } = opts;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfe9ff, 55, 120);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 300);

  const felt = feltTexture();
  const mats = new Map();
  const mat = (color, extra = {}) => {
    const key = color + JSON.stringify(extra);
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, bumpMap: felt, bumpScale: 0.7, ...extra }));
    return mats.get(key);
  };
  const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false });

  const rbox = (w, h, d, r = 0.1) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
  const cyl = (rt, rb, h, s = 28) => new THREE.CylinderGeometry(rt, rb, h, s);
  const cone = (r, h, s = 28) => new THREE.ConeGeometry(r, h, s);
  const sph = (r, s = 24) => new THREE.SphereGeometry(r, s, Math.round(s * 0.75));
  const mesh = (geo, material, shadow = true) => {
    const m = new THREE.Mesh(geo, typeof material === 'number' ? mat(material) : material);
    m.castShadow = shadow;
    m.receiveShadow = shadow;
    return m;
  };
  const at = (obj, x, y, z) => {
    obj.position.set(x, y, z);
    return obj;
  };

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight(0xe3f3ff, 0xf3d2a8, 1.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
  sun.position.set(14, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun);

  const world = new THREE.Group();
  scene.add(world);

  // ---------- shared effects: confetti, night lights, intro growth ----------
  const PALETTE = [C.red, C.yellow, C.mint, C.blue, 0xff9fb2];
  let live = false; // ignore the state changes of the very first frame
  const emit = (type) => live && opts.onEvent && opts.onEvent(type);
  const tmpV = new THREE.Vector3();
  let beamMat = null;
  let mastScreen = null;
  const lineMat = new THREE.LineBasicMaterial({ color: C.mint, transparent: true, opacity: 0.2 });
  // windows: dark by day, warm and glowing at night
  const winMat = new THREE.MeshStandardMaterial({ color: 0x3b4060, emissive: 0xffc56b, emissiveIntensity: 0, roughness: 0.5 });
  const haloTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const packetHalo = new THREE.SpriteMaterial({ map: haloTex, color: C.mint, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const haloMat = new THREE.SpriteMaterial({ map: haloTex, color: 0xffcf7a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xf6ead0, toneMapped: false });
  const BULB_DAY = new THREE.Color(0xf6ead0);
  const BULB_NIGHT = new THREE.Color(0xffe3a0);

  // confetti: one instanced mesh, recycled
  const CONF = 96;
  const conf = new THREE.InstancedMesh(new RoundedBoxGeometry(0.2, 0.2, 0.06, 1, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.9, bumpMap: felt, bumpScale: 0.4 }), CONF);
  conf.frustumCulled = false;
  const confColor = new THREE.Color();
  const zeroM = new THREE.Matrix4().makeScale(0, 0, 0);
  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion();
  const s4 = new THREE.Vector3();
  const parts = Array.from({ length: CONF }, (_, i) => {
    conf.setMatrixAt(i, zeroM);
    conf.setColorAt(i, confColor.set(0xffffff));
    return { life: 1, max: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3() };
  });
  world.add(conf);
  let confNext = 0;
  let confBusy = false;
  function burst(pos, n = 14, colors = PALETTE, power = 1, life = 1.3) {
    if (reduced) return;
    for (let k = 0; k < n; k++) {
      const i = confNext;
      confNext = (confNext + 1) % CONF;
      const pt = parts[i];
      pt.life = 0;
      pt.max = life * (0.75 + Math.random() * 0.5);
      pt.p.copy(pos);
      const a = Math.random() * TAU;
      const sp = (0.8 + Math.random() * 2.2) * power;
      pt.v.set(Math.cos(a) * sp, (2.4 + Math.random() * 3) * power, Math.sin(a) * sp);
      pt.r.set(Math.random() * TAU, Math.random() * TAU, 0);
      pt.w.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 0);
      conf.setColorAt(i, confColor.set(colors[(Math.random() * colors.length) | 0]));
    }
    conf.instanceColor.needsUpdate = true;
    confBusy = true;
  }
  function stepConfetti(dt) {
    if (!confBusy) return;
    let any = false;
    const drag = Math.pow(0.45, dt);
    for (let i = 0; i < CONF; i++) {
      const pt = parts[i];
      if (pt.life >= pt.max) continue;
      pt.life += dt;
      if (pt.life >= pt.max) {
        conf.setMatrixAt(i, zeroM);
        continue;
      }
      any = true;
      pt.v.y -= 7 * dt;
      pt.v.multiplyScalar(drag);
      pt.p.addScaledVector(pt.v, dt);
      // pieces that fall onto the island settle on the grass
      if (pt.p.y < 0.06 && Math.hypot(pt.p.x, pt.p.z) < R - 0.4) {
        pt.p.y = 0.06;
        pt.v.set(0, 0, 0);
        pt.w.multiplyScalar(0.3);
      }
      pt.r.x += pt.w.x * dt;
      pt.r.y += pt.w.y * dt;
      const k = pt.life / pt.max;
      s4.setScalar(k < 0.08 ? k / 0.08 : k > 0.7 ? Math.max(0.001, 1 - (k - 0.7) / 0.3) : 1);
      m4.compose(pt.p, q4.setFromEuler(pt.r), s4);
      conf.setMatrixAt(i, m4);
    }
    conf.instanceMatrix.needsUpdate = true;
    if (!any) confBusy = false;
  }

  // intro: everything grows out of the ground with a bounce
  const growers = [];
  let introAt = -1;
  let introDone = true;
  const spring = (k) => (k <= 0 ? 0 : k >= 1.7 ? 1 : 1 - Math.exp(-5.5 * k) * Math.cos(10 * k));

  // ---------- island ----------
  const R = 11;
  const shapeAt = (radius) => {
    const pts = [];
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * TAU;
      const r = radius * (1 + 0.06 * Math.sin(3 * a + 0.7) + 0.04 * Math.sin(5 * a + 2.1) + 0.025 * Math.sin(8 * a));
      pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    }
    const s = new THREE.Shape();
    s.moveTo(pts[0].x, pts[0].y);
    s.splineThru([...pts.slice(1), pts[0]]);
    return s;
  };
  const slab = (radius, depth, bevel, top) => {
    const g = new THREE.ExtrudeGeometry(shapeAt(radius), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 1.2, bevelSegments: 5, curveSegments: 90 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, top - (depth + bevel), 0);
    return g;
  };

  // Layout of the town (x, z). Paths run from the centre to each building.
  // eight buildings evenly around the ring, radius 7.25
  const SPOTS = {
    buckets: [7.0, 1.88],
    control: [3.63, 6.28],
    farm: [-1.88, 7.0],
    observatory: [-6.28, 3.63],
    tower: [-7.0, -1.88],
    fort: [-3.63, -6.28],
    mast: [1.88, -7.0],
    radar: [6.28, -3.63],
  };

  // Grass top with dirt paths painted on
  const top = document.createElement('canvas');
  top.width = top.height = 1024;
  {
    const g = top.getContext('2d');
    const px = (x) => ((x + R * 1.25) / (R * 2.5)) * 1024;
    const pz = (z) => ((z + R * 1.25) / (R * 2.5)) * 1024;
    g.fillStyle = '#8fd16a';
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(120,190,90,0.5)' : 'rgba(165,222,120,0.45)';
      g.beginPath();
      g.arc(Math.random() * 1024, Math.random() * 1024, 8 + Math.random() * 34, 0, TAU);
      g.fill();
    }
    g.strokeStyle = '#f0d6a2';
    g.lineCap = 'round';
    g.lineWidth = 34;
    Object.values(SPOTS).forEach(([x, z]) => {
      g.beginPath();
      g.moveTo(px(0), pz(0));
      g.quadraticCurveTo(px(x * 0.5 + z * 0.12), pz(z * 0.5 - x * 0.12), px(x), pz(z));
      g.stroke();
    });
    g.lineWidth = 70;
    g.beginPath();
    g.arc(px(0), pz(0), (2.6 / (R * 2.5)) * 1024, 0, TAU);
    g.stroke();
  }
  const topTex = new THREE.CanvasTexture(top);
  topTex.colorSpace = THREE.SRGBColorSpace;
  // Extrude cap UVs are the shape's own x/y, so map [-1.25R, 1.25R] onto the texture.
  topTex.repeat.set(1 / (R * 2.5), 1 / (R * 2.5));
  topTex.offset.set(0.5, 0.5);
  const grassTop = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.95, bumpMap: felt, bumpScale: 0.9 });
  const island = new THREE.Group();
  const grass = mesh(slab(R, 0.6, 0.35, 0), [grassTop, mat(C.leaf1)]);
  island.add(grass);
  island.add(mesh(slab(R * 0.975, 1.3, 0.3, -1.05), C.soil));
  island.add(mesh(slab(R * 0.92, 1.2, 0.3, -2.65), C.soil2));
  {
    const prof = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      prof.push(new THREE.Vector2(Math.max(0.15, R * 0.9 * Math.pow(1 - t, 1.35) + Math.sin(i * 2.3) * 0.35), -t * 9));
    }
    // Lathe faces point outwards when the profile runs bottom to top
    prof.reverse();
    const lg = new THREE.LatheGeometry(prof, 22);
    const p = lg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + Math.sin(p.getX(i) * 1.3 + p.getY(i)) * 0.06 + Math.cos(p.getZ(i) * 1.7) * 0.05;
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    lg.computeVertexNormals();
    const rock = mesh(lg, mat(C.rock, { flatShading: true }));
    rock.position.y = -4.1;
    island.add(rock);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.4;
      const r = mesh(new THREE.DodecahedronGeometry(0.4 + Math.random() * 0.5, 0), mat(C.rock, { flatShading: true }));
      at(r, Math.cos(a) * (8 + Math.random() * 4), -6 - Math.random() * 5, Math.sin(a) * (8 + Math.random() * 4));
      r.userData.float = Math.random() * TAU;
      island.add(r);
    }
  }
  world.add(island);

  // ---------- nature ----------
  const blocked = [];
  Object.values(SPOTS).forEach(([x, z], i) => {
    const len = Math.hypot(x, z);
    const side = i % 2 ? 1 : -1;
    const px = 0.5 * x + 0.06 * z + (-z / len) * 0.85 * side;
    const pz = 0.5 * z - 0.06 * x + (x / len) * 0.85 * side;
    const post = new THREE.Group();
    post.add(at(mesh(cyl(0.05, 0.07, 1.4, 8), C.dark), 0, 0.7, 0));
    post.add(at(mesh(cyl(0.17, 0.1, 0.12, 10), C.dark), 0, 1.47, 0));
    post.add(at(new THREE.Mesh(sph(0.12, 12), bulbMat), 0, 1.36, 0));
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(1.8);
    halo.position.y = 1.36;
    post.add(halo);
    post.position.set(px, 0, pz);
    world.add(post);
    blocked.push([px, pz]);
    growers.push({ obj: post, delay: 1.9 + i * 0.08, s: 1 });
  });
  const isFree = (x, z, pad) => {
    if (Math.hypot(x, z) > R - 1.6) return false;
    if (Math.hypot(x, z) < 4.4) return false;
    for (const [bx, bz] of Object.values(SPOTS)) {
      if (Math.hypot(x - bx, z - bz) < 2.9 + pad) return false;
      // keep paths clear
      const t = Math.max(0, Math.min(1, (x * bx + z * bz) / (bx * bx + bz * bz)));
      if (Math.hypot(x - bx * t, z - bz * t) < 1.0) return false;
    }
    for (const [ox, oz] of blocked) if (Math.hypot(x - ox, z - oz) < 1.3 + pad) return false;
    return true;
  };
  const tree = (x, z) => {
    const g = new THREE.Group();
    const h = 0.7 + Math.random() * 0.6;
    if (Math.random() < 0.35) {
      g.add(at(mesh(cyl(0.1, 0.14, 0.5, 8), C.wood), 0, 0.25, 0));
      [1.0, 0.75, 0.5].forEach((s, i) => g.add(at(mesh(cone(0.75 * s * 1.1, 1.0 * s + 0.4, 10), C.pine), 0, 0.75 + i * 0.6 * h, 0)));
    } else {
      g.add(at(mesh(cyl(0.11, 0.15, h, 8), C.wood), 0, h / 2, 0));
      const c = mesh(sph(0.55 + Math.random() * 0.35, 16), [C.leaf1, C.leaf2, C.leaf3][Math.floor(Math.random() * 3)]);
      c.scale.y = 0.9;
      g.add(at(c, 0, h + 0.4, 0));
    }
    g.position.set(x, 0, z);
    g.rotation.y = Math.random() * TAU;
    world.add(g);
    blocked.push([x, z]);
    growers.push({ obj: g, delay: 0.2 + Math.random() * 1.0, s: 1 });
  };
  for (let n = 0, tries = 0; n < 26 && tries < 900; tries++) {
    const a = Math.random() * TAU;
    const r = 4.5 + Math.random() * (R - 5);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (isFree(x, z, 0)) {
      tree(x, z);
      n++;
    }
  }
  // flowers and pebbles, instanced
  {
    const flower = new THREE.InstancedMesh(sph(0.09, 8), mat(C.white), 160);
    const colors = [0xff9fb2, 0xffc94a, 0xffffff, 0xff6b5b, 0xa8c8ff];
    const m4 = new THREE.Matrix4();
    let n = 0;
    for (let tries = 0; n < 160 && tries < 3000; tries++) {
      const a = Math.random() * TAU, r = 3.8 + Math.random() * (R - 4.6);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!isFree(x, z, -1.1)) continue;
      m4.makeTranslation(x, 0.07, z);
      flower.setMatrixAt(n, m4);
      flower.setColorAt(n, new THREE.Color(colors[n % colors.length]));
      n++;
    }
    flower.count = n;
    flower.castShadow = true;
    world.add(flower);
  }

  // ---------- buildings ----------
  const updaters = [];
  const B = {};

  function tower() {
    const g = new THREE.Group();
    g.add(at(mesh(cyl(1.25, 1.4, 0.6), C.stone), 0, 0.3, 0));
    g.add(at(mesh(cyl(0.75, 0.95, 3.6), C.cream), 0, 2.4, 0));
    g.add(at(mesh(cyl(0.99, 0.99, 0.35), C.red), 0, 1.6, 0));
    g.add(at(mesh(cyl(0.86, 0.86, 0.3), C.red), 0, 3.4, 0));
    g.add(at(mesh(cyl(1.25, 1.25, 0.3), C.wood), 0, 4.35, 0));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      g.add(at(mesh(cyl(0.05, 0.05, 0.6, 6), C.wood), Math.cos(a) * 1.12, 4.8, Math.sin(a) * 1.12));
    }
    g.add(at(mesh(cone(1.5, 1.3), C.red), 0, 5.75, 0));
    g.add(at(mesh(sph(0.14, 12), C.yellow), 0, 6.45, 0));
    // windows that light up at night
    [[0, 2.3], [Math.PI / 2, 3.0], [Math.PI, 2.3], [Math.PI * 1.5, 3.0]].forEach(([a, y]) => {
      const r = 0.95 - ((y - 0.6) / 3.6) * 0.2;
      const win = mesh(rbox(0.24, 0.34, 0.1, 0.05), winMat);
      win.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      win.rotation.y = a;
      g.add(win);
    });
    const lamp = new THREE.Group();
    lamp.position.y = 4.85;
    lamp.add(at(mesh(rbox(0.5, 0.36, 0.36, 0.08), C.dark), 0.25, 0, 0));
    const lens = at(mesh(cyl(0.16, 0.16, 0.05, 16), glow(0xfff2b0)), 0.52, 0, 0);
    lens.rotation.z = Math.PI / 2;
    lamp.add(lens);
    // the beam tilts down so it sweeps the grass around the tower
    const beamGeo = new THREE.ConeGeometry(1.1, 5.6, 28, 1, true);
    beamGeo.translate(0, -2.8, 0);
    beamGeo.rotateZ(Math.PI / 2 - 0.9);
    beamMat = new THREE.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.x = 0.55;
    lamp.add(beam);
    g.add(lamp);
    updaters.push((t) => (lamp.rotation.y = t * 0.8));
    return { g, h: 7 };
  }

  function fort() {
    const g = new THREE.Group();
    const W = 3.4;
    g.add(at(mesh(rbox(W, 1.2, 0.4), C.sand), 0, 0.6, W / 2));
    g.add(at(mesh(rbox(W, 1.2, 0.4), C.sand), 0, 0.6, -W / 2));
    g.add(at(mesh(rbox(0.4, 1.2, W), C.sand), W / 2, 0.6, 0));
    g.add(at(mesh(rbox(0.4, 1.2, W), C.sand), -W / 2, 0.6, 0));
    for (let i = 0; i < 4; i++) {
      g.add(at(mesh(rbox(0.32, 0.3, 0.42), C.sand), -1 + i * 0.66, 1.33, W / 2));
      g.add(at(mesh(rbox(0.32, 0.3, 0.42), C.sand), -1 + i * 0.66, 1.33, -W / 2));
    }
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => {
      g.add(at(mesh(cyl(0.5, 0.56, 2), C.sand2), (sx * W) / 2, 1, (sz * W) / 2));
      g.add(at(mesh(cone(0.68, 0.85), C.blue), (sx * W) / 2, 2.42, (sz * W) / 2));
    });
    g.add(at(mesh(rbox(1.6, 2.4, 1.6), C.cream), 0, 1.2, 0));
    const roof = at(mesh(cone(1.3, 1.1, 4), C.blue), 0, 2.95, 0);
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    g.add(at(mesh(rbox(0.85, 0.9, 0.46, 0.2), C.dark), 0, 0.45, W / 2 + 0.02));
    [-1, 1].forEach((sx) => g.add(at(mesh(rbox(0.1, 0.36, 0.26, 0.04), winMat), sx * 0.81, 1.75, 0)));
    const s = new THREE.Shape();
    s.moveTo(0, 0.6);
    s.lineTo(0.5, 0.45);
    s.lineTo(0.48, 0);
    s.quadraticCurveTo(0.42, -0.45, 0, -0.66);
    s.quadraticCurveTo(-0.42, -0.45, -0.48, 0);
    s.lineTo(-0.5, 0.45);
    s.closePath();
    const shield = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), C.yellow);
    shield.scale.setScalar(0.75);
    at(shield, 0, 1.55, 0.82);
    g.add(shield);
    g.add(at(mesh(cyl(0.035, 0.035, 1.4, 6), C.dark), 0, 4.0, 0));
    const flag = new THREE.Group();
    flag.position.set(0, 4.45, 0);
    const cloth = mesh(rbox(0.9, 0.5, 0.04, 0.02), C.red);
    cloth.position.x = 0.46;
    flag.add(cloth);
    g.add(flag);
    updaters.push((t) => (flag.rotation.y = Math.sin(t * 2.2) * 0.35));
    return { g, h: 5 };
  }

  function buckets() {
    const g = new THREE.Group();
    g.add(at(mesh(rbox(4.6, 0.3, 2.3, 0.12), C.stone), 0, 0.15, 0));
    const prof = [[0, 0], [0.55, 0], [0.7, 1.1], [0.78, 1.16], [0.74, 1.2]].map(([r, y]) => new THREE.Vector2(r, y));
    const items = [C.red, C.yellow, C.blue].map((col, i) => {
      const b = new THREE.Group();
      const x = -1.45 + i * 1.45;
      b.position.set(x, 0.3, 0);
      b.add(mesh(new THREE.LatheGeometry(prof, 28), mat(col, { side: THREE.DoubleSide })));
      const handle = mesh(new THREE.TorusGeometry(0.74, 0.04, 6, 28, Math.PI), C.dark);
      handle.position.y = 1.15;
      handle.rotation.y = 0.5;
      b.add(handle);
      // the lid is hinged at the back edge, like a bin
      const lid = new THREE.Group();
      lid.add(at(mesh(cyl(0.82, 0.82, 0.12), C.cream), 0, 0, 0.8));
      lid.add(at(mesh(sph(0.11, 10), C.dark), 0, 0.1, 0.8));
      lid.position.set(0, 1.26, -0.8);
      b.add(lid);
      const lightMat = glow(C.mint);
      b.add(at(new THREE.Mesh(sph(0.11, 10), lightMat), 0.62, 0.6, 0.62));
      g.add(b);
      return { b, x, lid, lightMat, was: false };
    });

    // The Lambda: a little yellow drone that slams shut every bucket that goes public
    const drone = new THREE.Group();
    const l1 = mesh(rbox(0.17, 0.82, 0.17, 0.06), C.yellow);
    l1.rotation.z = 0.5;
    drone.add(l1);
    const l2 = at(mesh(rbox(0.16, 0.44, 0.16, 0.06), C.yellow), -0.14, -0.18, 0);
    l2.rotation.z = -0.55;
    drone.add(l2);
    drone.add(at(mesh(cyl(0.035, 0.035, 0.32, 6), C.dark), 0, 0.5, 0));
    const rotor = new THREE.Group();
    rotor.position.y = 0.68;
    [0, Math.PI / 2].forEach((a) => {
      const blade = mesh(rbox(0.95, 0.04, 0.13, 0.02), C.white);
      blade.rotation.y = a;
      rotor.add(blade);
    });
    drone.add(rotor);
    const home = new THREE.Vector3(0.2, 3.5, -0.9);
    drone.position.copy(home);
    g.add(drone);
    const goal = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    const red = new THREE.Color(0xff4d3d);
    const mint = new THREE.Color(C.mint);
    let lastT = null;
    updaters.push((t) => {
      const dt = lastT === null ? 0.016 : Math.min(0.05, Math.max(0, t - lastT));
      lastT = t;
      let active = -1;
      let au = 0;
      items.forEach((it, i) => {
        // each bucket goes public once every 6 s, two seconds apart
        const u = (((t - i * 2) % 6) + 6) % 6;
        let open = 0;
        if (u < 0.25) open = u / 0.25;
        else if (u < 1.2) open = 1;
        else if (u < 1.45) open = 1 - (u - 1.2) / 0.25;
        it.lid.rotation.x = -open * 1.85;
        it.lightMat.color.copy(open > 0.05 ? red : mint);
        if (u < 1.9) {
          active = i;
          au = u;
        }
        const isOpen = open > 0.5;
        if (it.was && !isOpen && live) {
          emit('lock');
          it.b.localToWorld(tmp.set(0, 1.5, 0));
          world.worldToLocal(tmp);
          burst(tmp, 8, [C.mint, 0xffffff, C.yellow], 0.6, 1);
        }
        it.was = isOpen;
      });
      // fly to the open bucket, dip onto its lid, then hover back home
      if (active >= 0 && au > 0.3 && au < 1.55) goal.set(items[active].x, au > 0.95 ? 2.05 : 2.9, 0.1);
      else goal.copy(home);
      const k = 1 - Math.pow(0.002, dt);
      const vx = (goal.x - drone.position.x) * k;
      drone.position.lerp(goal, k);
      drone.position.y += Math.sin(t * 3.2) * 0.004;
      drone.rotation.z += (-vx * 2.2 - drone.rotation.z) * 0.2;
      rotor.rotation.y += dt * 28;
    });
    return { g, h: 3.4 };
  }

  function control() {
    const g = new THREE.Group();
    g.add(at(mesh(rbox(3.2, 2.3, 2.3, 0.18), C.blue), 0, 1.15, 0));
    g.add(at(mesh(rbox(3.45, 0.28, 2.55, 0.1), C.navy), 0, 2.4, 0));
    g.add(at(mesh(rbox(1.0, 0.5, 0.9, 0.1), C.cream), -0.8, 2.78, -0.4));
    [-1, 1].forEach((sx) => [-0.5, 0.5].forEach((z) => g.add(at(mesh(rbox(0.08, 0.42, 0.42, 0.04), winMat), sx * 1.61, 1.45, z))));
    const palette = [0x45c7a5, 0xffc94a, 0x9fd8ff, 0xff6b5b];
    const screens = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const m = glow(palette[(r + c) % 3]);
        const s = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.46), m);
        s.position.set(-0.95 + c * 0.95, 0.85 + r * 0.66, 1.16);
        g.add(s);
        screens.push(m);
      }
    }
    g.add(at(mesh(cyl(0.04, 0.04, 1.5, 6), C.dark), 1.0, 3.25, -0.5));
    const tip = glow(0xff4d3d);
    g.add(at(new THREE.Mesh(sph(0.11, 10), tip), 1.0, 4.05, -0.5));
    updaters.push((t) => {
      const k = Math.floor(t * 1.6);
      screens.forEach((m, i) => m.color.setHex(palette[(k + i * 7) % 11 === 0 ? 3 : (k + i) % 3]));
      tip.color.setHex(Math.floor(t * 2) % 2 ? 0xff4d3d : 0x5a2020);
    });
    return { g, h: 4.4 };
  }

  function observatory() {
    const g = new THREE.Group();
    g.add(at(mesh(cyl(1.3, 1.42, 1.6), C.cream), 0, 0.8, 0));
    g.add(at(mesh(cyl(1.36, 1.36, 0.2), C.red), 0, 1.5, 0));
    g.add(at(mesh(new THREE.SphereGeometry(1.26, 32, 16, 0, TAU, 0, Math.PI / 2), C.sky), 0, 1.6, 0));
    const slit = at(mesh(rbox(0.4, 1.1, 0.3, 0.1), C.dark), 0, 2.25, 0.95);
    slit.rotation.x = -0.55;
    slit.material = winMat;
    g.add(slit);
    const gc = document.createElement('canvas');
    gc.width = 512;
    gc.height = 256;
    const x = gc.getContext('2d');
    x.fillStyle = '#5aa9ff';
    x.fillRect(0, 0, 512, 256);
    x.fillStyle = '#8fd16a';
    [[80, 80, 60, 40], [150, 160, 40, 55], [270, 70, 70, 35], [300, 150, 45, 50], [410, 90, 60, 45], [440, 190, 35, 25]].forEach(([cx, cy, rx, ry]) => {
      x.beginPath();
      x.ellipse(cx, cy, rx, ry, 0.3, 0, TAU);
      x.fill();
    });
    x.fillStyle = '#ff6b5b';
    for (let i = 0; i < 14; i++) {
      x.beginPath();
      x.arc(Math.random() * 512, 40 + Math.random() * 176, 5, 0, TAU);
      x.fill();
    }
    const gt = new THREE.CanvasTexture(gc);
    gt.colorSpace = THREE.SRGBColorSpace;
    const globe = at(mesh(sph(0.78, 32), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.8, bumpMap: felt, bumpScale: 0.5 })), 0, 3.75, 0);
    g.add(globe);
    const ring = at(mesh(new THREE.TorusGeometry(1.08, 0.035, 8, 48), C.yellow), 0, 3.75, 0);
    ring.rotation.x = 1.2;
    g.add(ring);
    const sat = mesh(rbox(0.22, 0.14, 0.14, 0.04), C.white);
    g.add(sat);
    updaters.push((t) => {
      globe.rotation.y = t * 0.5;
      const a = t * 1.2;
      sat.position.set(Math.cos(a) * 1.08, 3.75 + Math.sin(a) * 1.08 * Math.cos(1.2), Math.sin(a) * 1.08 * Math.sin(1.2) * -1);
    });
    return { g, h: 5 };
  }

  function radar() {
    const g = new THREE.Group();
    g.add(at(mesh(rbox(1.9, 0.5, 1.9, 0.14), C.stone), 0, 0.25, 0));
    g.add(at(mesh(cyl(0.24, 0.32, 1.9), C.cream), 0, 1.4, 0));
    const head = new THREE.Group();
    head.position.y = 2.45;
    const dish = mesh(new THREE.SphereGeometry(1.15, 32, 10, 0, TAU, 0, 0.95), mat(C.white, { side: THREE.DoubleSide }));
    dish.rotation.x = 2.07;
    head.add(dish);
    const armGeo = cyl(0.04, 0.04, 1.0, 6);
    armGeo.rotateX(-1.07);
    const arm = mesh(armGeo, C.dark);
    arm.position.set(0, 0.48 * 0.5, -0.88 * 0.5);
    head.add(arm);
    head.add(at(mesh(sph(0.12, 10), C.red), 0, 0.48, -0.88));
    g.add(head);
    const rings = [0, 1].map(() => {
      const m = new THREE.MeshBasicMaterial({ color: C.mint, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
      const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), m);
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.04;
      g.add(r);
      return r;
    });
    // little hosts on the grass light up as the ping ring sweeps past them
    const hosts = [-1.45, -1.0, -0.55, 0.55, 1.0, 1.45].map((phi, i) => {
      const d = 1.9 + (i % 3) * 0.7 + Math.random() * 0.25;
      const hg = new THREE.Group();
      hg.position.set(Math.sin(phi) * d, 0, -Math.cos(phi) * d);
      hg.rotation.y = Math.random() * TAU;
      hg.add(at(mesh(rbox(0.34, 0.24, 0.26, 0.05), C.dark), 0, 0.12, 0));
      const m = glow(0x2f4f4a);
      hg.add(at(new THREE.Mesh(sph(0.07, 8), m), 0, 0.3, 0));
      g.add(hg);
      return { d, m, lit: 0 };
    });
    const dim = new THREE.Color(0x2f4f4a);
    const bright = new THREE.Color(0x7ff5d6);
    const lastP = [0, 0];
    let lastR = null;
    updaters.push((t) => {
      const dt = lastR === null ? 0.016 : Math.min(0.05, Math.max(0, t - lastR));
      lastR = t;
      head.rotation.y = t * 0.6;
      rings.forEach((r, i) => {
        const p = (t * 0.45 + i * 0.5) % 1;
        r.scale.setScalar(1 + p * 3.2);
        r.material.opacity = 0.55 * (1 - p);
        if (p < lastP[i]) emit('scan');
        lastP[i] = p;
        const radius = 0.96 * (1 + p * 3.2);
        hosts.forEach((h) => {
          if (Math.abs(radius - h.d) < 0.25) h.lit = 1;
        });
      });
      hosts.forEach((h) => {
        h.lit = Math.max(0, h.lit - dt * 1.4);
        h.m.color.copy(dim).lerp(bright, h.lit);
      });
    });
    return { g, h: 4 };
  }

  function farm() {
    const g = new THREE.Group();
    const sprouts = [];
    // three rows of crops in front of the barn
    for (let r = 0; r < 3; r++) {
      const z = 0.55 + r * 0.5;
      g.add(at(mesh(rbox(2.6, 0.14, 0.42, 0.06), C.soil2), 0, 0.07, z));
      for (let c = 0; c < 6; c++) {
        const x = -1.05 + c * 0.42;
        if ((r + c) % 3 === 0) {
          const pumpkin = at(mesh(sph(0.15, 12), 0xff9a3c), x, 0.25, z);
          pumpkin.scale.y = 0.8;
          g.add(pumpkin);
        } else {
          const sprout = at(mesh(cone(0.11, 0.34, 6), C.leaf1), x, 0.31, z);
          sprouts.push(sprout);
          g.add(sprout);
        }
      }
    }
    // the barn
    const barn = new THREE.Group();
    barn.position.set(-0.35, 0, -0.75);
    barn.add(at(mesh(rbox(1.7, 1.3, 1.4, 0.1), 0xd9534a), 0, 0.65, 0));
    const tri = new THREE.Shape();
    tri.moveTo(-1.0, 0);
    tri.lineTo(0, 0.78);
    tri.lineTo(1.0, 0);
    tri.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: 1.55, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    roofGeo.translate(0, 0, -0.775);
    barn.add(at(mesh(roofGeo, C.cream), 0, 1.28, 0));
    barn.add(at(mesh(rbox(0.72, 0.82, 0.06, 0.03), C.cream), 0, 0.45, 0.71));
    [0.72, -0.72].forEach((rz) => {
      const bar = at(mesh(rbox(0.08, 0.98, 0.04, 0.02), 0xd9534a), 0, 0.45, 0.75);
      bar.rotation.z = rz;
      barn.add(bar);
    });
    barn.add(at(mesh(rbox(0.32, 0.32, 0.06, 0.04), winMat), 0, 1.52, 0.74));
    g.add(barn);
    // a windmill that never stops
    const mill = new THREE.Group();
    mill.position.set(1.25, 0, -0.7);
    mill.add(at(mesh(cyl(0.06, 0.1, 2.4, 8), C.cream), 0, 1.2, 0));
    const hub = new THREE.Group();
    hub.position.set(0, 2.4, 0.12);
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      arm.add(at(mesh(rbox(0.17, 0.9, 0.04, 0.03), C.white), 0, 0.48, 0));
      hub.add(arm);
    }
    hub.add(mesh(sph(0.09, 10), C.red));
    mill.add(hub);
    g.add(mill);
    // a crate of produce, ready to ship
    g.add(at(mesh(rbox(0.5, 0.32, 0.4, 0.05), C.wood), 1.15, 0.16, 0.25));
    [[0.99, 0.4, 0.2, C.red], [1.15, 0.42, 0.32, 0xff9a3c], [1.31, 0.4, 0.2, C.leaf3]].forEach(([x, y, z, c]) => g.add(at(mesh(sph(0.1, 10), c), x, y, z)));
    updaters.push((t) => {
      hub.rotation.z = -t * 1.4;
      sprouts.forEach((sp, i) => (sp.rotation.z = Math.sin(t * 2 + i) * 0.12));
    });
    return { g, h: 3.3 };
  }

  function mast() {
    const g = new THREE.Group();
    g.add(at(mesh(rbox(1.5, 0.3, 1.5, 0.12), C.stone), 0, 0.15, 0));
    // red and white banded mast
    for (let i = 0; i < 5; i++) {
      const r0 = 0.24 - i * 0.03;
      const r1 = 0.24 - (i + 1) * 0.03;
      g.add(at(mesh(cyl(r1, r0, 0.9, 12), i % 2 ? C.white : C.red), 0, 0.75 + i * 0.9, 0));
    }
    [[-1, 2.2], [1, 3.1]].forEach(([sx, y]) => {
      const dish = mesh(new THREE.SphereGeometry(0.32, 16, 8, 0, TAU, 0, 1.1), mat(C.white, { side: THREE.DoubleSide }));
      dish.position.set(sx * 0.3, y, 0);
      dish.rotation.z = (sx * Math.PI) / 2;
      g.add(dish);
    });
    const rings = [0, 1, 2].map(() => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 32), new THREE.MeshBasicMaterial({ color: C.mint, transparent: true, opacity: 0.8, toneMapped: false }));
      r.rotation.x = Math.PI / 2;
      r.position.y = 4.85;
      g.add(r);
      return r;
    });
    const tip = glow(0xff4d3d);
    g.add(at(new THREE.Mesh(sph(0.12, 10), tip), 0, 4.95, 0));
    // the monitoring hut with its status screen
    const hut = new THREE.Group();
    hut.position.set(0.95, 0, 0.55);
    hut.add(at(mesh(rbox(0.9, 0.75, 0.8, 0.1), C.blue), 0, 0.37, 0));
    hut.add(at(mesh(rbox(1.0, 0.12, 0.9, 0.05), C.navy), 0, 0.8, 0));
    mastScreen = glow(C.mint);
    hut.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.3), mastScreen), 0, 0.42, 0.41));
    g.add(hut);
    updaters.push((t) => {
      rings.forEach((r, i) => {
        const p = (t * 0.6 + i / 3) % 1;
        r.scale.setScalar(1 + p * 4);
        r.material.opacity = 0.8 * (1 - p);
      });
      tip.color.setHex(Math.floor(t * 1.5) % 2 ? 0xff4d3d : 0x5a2020);
    });
    return { g, h: 5.3 };
  }

  const MAKERS = { tower, fort, buckets, control, observatory, radar, farm, mast };
  const pickables = [];
  let order = 0;
  Object.entries(SPOTS).forEach(([key, [x, z]]) => {
    const { g, h } = MAKERS[key]();
    growers.push({ b: key, delay: 0.95 + order++ * 0.2 });
    const holder = new THREE.Group();
    holder.position.set(x, 0, z);
    // front faces outwards, towards where the camera stands when it visits
    holder.rotation.y = Math.atan2(-x, -z) + Math.PI;
    holder.add(g);
    const hit = new THREE.Mesh(cyl(2.2, 2.2, h + 0.5, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = h / 2;
    hit.userData.key = key;
    holder.add(hit);
    pickables.push(hit);
    world.add(holder);
    B[key] = { holder, h, scale: 1, target: 1 };
  });

  // ---------- network pings: packets fly from the mast to every building ----------
  {
    world.updateMatrixWorld(true);
    const from = B.mast.holder.localToWorld(new THREE.Vector3(0, 4.95, 0));
    world.worldToLocal(from);
    const net = [];
    Object.entries(B).forEach(([key, b]) => {
      if (key === 'mast') return;
      const to = b.holder.localToWorld(new THREE.Vector3(0, b.h * 0.8, 0));
      world.worldToLocal(to);
      const mid = from.clone().lerp(to, 0.5);
      mid.y += 2.4 + from.distanceTo(to) * 0.12;
      const curve = new THREE.QuadraticBezierCurve3(from.clone(), mid, to);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(28)), lineMat);
      world.add(line);
      const m = new THREE.MeshBasicMaterial({ color: C.mint, toneMapped: false });
      const dot = new THREE.Mesh(sph(0.11, 10), m);
      const halo = new THREE.Sprite(packetHalo);
      halo.scale.setScalar(0.9);
      dot.add(halo);
      world.add(dot);
      net.push({ curve, line, dot, m, key, off: net.length / 7 });
    });
    const RED = new THREE.Color(0xff5a4a);
    const MINT = new THREE.Color(C.mint);
    updaters.push((t) => {
      let anyDown = false;
      net.forEach((n, i) => {
        const cyc = t * 0.42 + n.off;
        const u = cyc % 1;
        const lap = Math.floor(cyc);
        // out to the building and back, with a short pause at the far end
        const p = u < 0.45 ? u / 0.45 : u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45;
        n.curve.getPoint(p, n.dot.position);
        // now and then a host "goes down" and its packet comes back red
        const down = (lap + i * 3) % 11 === 0;
        n.m.color.copy(down ? RED : MINT);
        if (down && u > 0.45) anyDown = true;
        if (n.lap !== undefined && lap !== n.lap) emit('ping');
        n.lap = lap;
        const show = (B[n.key].gy ?? 1) > 0.9;
        n.dot.visible = show;
        n.line.visible = show;
      });
      if (mastScreen) mastScreen.color.setHex(anyDown && Math.floor(t * 6) % 2 ? 0xff5a4a : C.mint);
    });
  }

  // ---------- CI/CD conveyor in the middle ----------
  const ringR = 2.6;
  const belt = new THREE.TorusGeometry(ringR, 0.34, 10, 80);
  belt.rotateX(Math.PI / 2);
  belt.scale(1, 0.4, 1);
  world.add(at(mesh(belt, C.dark), 0, 0.2, 0));
  const onRing = (a, y = 0) => new THREE.Vector3(Math.cos(a) * ringR, y, Math.sin(a) * ringR);
  const A0 = 0.15, A_TEST = 2.2, A_PAD = 4.35;
  // build hut
  {
    const hut = new THREE.Group();
    hut.add(at(mesh(rbox(1.5, 1.2, 1.4, 0.14), C.yellow), 0, 0.6, 0));
    hut.add(at(mesh(rbox(1.7, 0.25, 1.6, 0.08), C.red), 0, 1.3, 0));
    hut.add(at(mesh(rbox(0.6, 0.5, 1.45, 0.1), C.dark), 0, 0.3, 0));
    hut.add(at(mesh(cyl(0.16, 0.2, 0.9), C.stone), 0.45, 1.75, -0.4));
    hut.position.copy(onRing(A0));
    hut.rotation.y = -A0;
    world.add(hut);
    growers.push({ obj: hut, delay: 0.7, s: 1 });
    const chimney = hut.localToWorld(new THREE.Vector3(0.45, 2.2, -0.4));
    const puffs = [0, 1, 2, 3, 4].map((i) => {
      const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, bumpMap: felt, bumpScale: 0.5 });
      const p = new THREE.Mesh(sph(0.3, 12), m);
      world.add(p);
      return { p, i };
    });
    hut.updateMatrixWorld();
    updaters.push((t) => {
      puffs.forEach(({ p, i }) => {
        const k = (t * 0.45 + i / 5) % 1;
        p.position.set(chimney.x + Math.sin(k * 4 + i) * 0.2, chimney.y + k * 2.4, chimney.z);
        p.scale.setScalar(0.5 + k * 1.1);
        p.material.opacity = 0.9 * (1 - k);
      });
    });
  }
  // test gate
  const gateLight = glow(C.mint);
  {
    const gate = new THREE.Group();
    gate.add(at(mesh(cyl(0.09, 0.09, 1.4, 8), C.cream), 0.62, 0.7, 0));
    gate.add(at(mesh(cyl(0.09, 0.09, 1.4, 8), C.cream), -0.62, 0.7, 0));
    gate.add(at(mesh(rbox(1.5, 0.22, 0.26, 0.08), C.blue), 0, 1.45, 0));
    gate.add(at(new THREE.Mesh(sph(0.13, 10), gateLight), 0, 1.68, 0));
    gate.position.copy(onRing(A_TEST));
    gate.rotation.y = -A_TEST;
    world.add(gate);
    growers.push({ obj: gate, delay: 0.8, s: 1 });
  }
  // launch pad
  {
    const pad = onRing(A_PAD);
    world.add(at(mesh(cyl(0.72, 0.8, 0.22), C.red), pad.x, 0.11, pad.z));
    world.add(at(mesh(cyl(0.45, 0.45, 0.24), C.cream), pad.x, 0.13, pad.z));
  }
  // centre tree
  {
    world.add(at(mesh(cyl(0.16, 0.22, 1.2, 10), C.wood), 0, 0.6, 0));
    const c = at(mesh(sph(1.05, 20), C.leaf2), 0, 1.75, 0);
    c.scale.y = 0.85;
    world.add(c);
    world.add(at(mesh(sph(0.6, 16), C.leaf3), 0.55, 2.2, 0.35));
  }

  // ---------- the AWS cloud above town ----------
  const cloudMat = mat(C.white, { roughness: 1 });
  const makeCloud = (shadow) => {
    const g = new THREE.Group();
    [[0, 0, 0, 1.2], [1.15, -0.15, 0.2, 0.92], [-1.15, -0.2, 0.1, 0.95], [0.5, 0.5, -0.25, 0.85], [-0.45, 0.45, 0.3, 0.8], [1.9, -0.35, 0, 0.6], [-1.9, -0.35, 0.1, 0.62]].forEach(([x, y, z, r]) => {
      g.add(at(mesh(sph(r, 18), cloudMat, shadow), x, y, z));
    });
    return g;
  };
  const awsCloud = makeCloud(true);
  awsCloud.scale.setScalar(1.45);
  awsCloud.position.set(0.5, 10.5, -1.5);
  world.add(awsCloud);
  {
    const lam = new THREE.Group();
    const long = mesh(rbox(0.22, 1.3, 0.22, 0.08), C.yellow);
    long.rotation.z = 0.5;
    lam.add(long);
    const short = at(mesh(rbox(0.2, 0.7, 0.2, 0.08), C.yellow), -0.22, -0.28, 0);
    short.rotation.z = -0.55;
    lam.add(short);
    lam.position.set(0.5, 10.3, 0.4);
    world.add(lam);
    updaters.push((t) => (lam.rotation.y = Math.sin(t * 0.8) * 0.5));
  }
  const cloudHit = new THREE.Mesh(sph(3.4, 10), new THREE.MeshBasicMaterial({ visible: false }));
  cloudHit.position.copy(awsCloud.position);
  cloudHit.userData.key = 'cloud';
  world.add(cloudHit);
  pickables.push(cloudHit);
  B.cloud = { holder: awsCloud, h: 2.4, scale: 1.45, target: 1.45, base: 1.45 };
  growers.push({ b: 'cloud', delay: 0.45 });

  // deploy boxes
  {
    const SPEED = 0.45;
    const beltTime = (A_PAD - A0) / SPEED;
    const flyTime = 1.8;
    const cycle = beltTime + flyTime;
    const N = 7;
    const dest = awsCloud.position.clone().add(new THREE.Vector3(0, -0.6, 0.5));
    const boxes = Array.from({ length: N }, (_, i) => {
      const g = new THREE.Group();
      g.add(mesh(rbox(0.46, 0.42, 0.46, 0.06), C.box));
      g.add(at(mesh(rbox(0.48, 0.06, 0.14, 0.02), C.tape), 0, 0.21, 0));
      const flame = new THREE.Mesh(cone(0.16, 0.5, 10), glow(0xffa64a));
      flame.rotation.x = Math.PI;
      flame.position.y = -0.45;
      g.add(flame);
      world.add(g);
      return { g, flame, off: (i / N) * cycle };
    });
    updaters.push((t) => {
      let near = false;
      boxes.forEach((b) => {
        const k = (t + b.off) % cycle;
        const lap = Math.floor((t + b.off) / cycle);
        if (b.lap !== undefined && lap !== b.lap && live) {
          emit('deploy');
          burst(dest, 5, [C.yellow, 0xffffff, C.mint], 0.5, 0.9);
        }
        b.lap = lap;
        if (k < beltTime) {
          const a = A0 + k * SPEED;
          const p = onRing(a, 0.5);
          b.g.position.copy(p);
          b.g.rotation.set(0, -a, 0);
          b.g.scale.setScalar(k < 0.4 ? k / 0.4 : 1);
          b.flame.visible = false;
          if (Math.abs(a - A_TEST) < 0.18) near = true;
        } else {
          const f = (k - beltTime) / flyTime;
          const e = f * f;
          const start = onRing(A_PAD, 0.5);
          b.g.position.lerpVectors(start, dest, e);
          b.g.position.y += Math.sin(f * Math.PI) * 0.8;
          b.g.rotation.y += 0.05;
          b.g.scale.setScalar(1 - f * 0.7);
          b.flame.visible = true;
          b.flame.scale.y = 0.8 + Math.random() * 0.5;
        }
      });
      gateLight.color.setHex(near ? 0xffffff : C.mint);
    });
  }

  // ---------- drifting clouds around the island ----------
  const drifters = [];
  for (let i = 0; i < 10; i++) {
    const c = makeCloud(false);
    const a = (i / 10) * TAU + Math.random() * 0.4;
    const r = 16 + Math.random() * 9;
    const y = -7 + Math.random() * 11;
    c.scale.setScalar(0.9 + Math.random() * 1.2);
    world.add(c);
    drifters.push({ c, a, r, y, s: 0.01 + Math.random() * 0.02 });
  }

  // ---------- night: fireflies, lamps and lit windows ----------
  const FF = lowPower ? 40 : 70;
  const ffPos = new Float32Array(FF * 3);
  const ffBase = Array.from({ length: FF }, () => {
    const a = Math.random() * TAU;
    const r = 2 + Math.random() * (R - 3);
    return [Math.cos(a) * r, 0.5 + Math.random() * 2.2, Math.sin(a) * r, Math.random() * TAU];
  });
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({ map: haloTex, color: 0xe6ff8a, size: 0.45, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const fireflies = new THREE.Points(ffGeo, ffMat);
  fireflies.frustumCulled = false;
  world.add(fireflies);
  function stepFireflies(t) {
    for (let i = 0; i < FF; i++) {
      const [x, y, z, ph] = ffBase[i];
      ffPos[i * 3] = x + Math.sin(t * 0.7 + ph) * 0.6;
      ffPos[i * 3 + 1] = y + Math.sin(t * 1.3 + ph * 2) * 0.3;
      ffPos[i * 3 + 2] = z + Math.cos(t * 0.6 + ph) * 0.6;
    }
    ffGeo.attributes.position.needsUpdate = true;
  }
  const DAYC = { sky: new THREE.Color(0xe3f3ff), ground: new THREE.Color(0xf3d2a8), sun: new THREE.Color(0xfff0d8), fog: new THREE.Color(0xcfe9ff) };
  const NIGHTC = { sky: new THREE.Color(0x5d6bb0), ground: new THREE.Color(0x2a2f55), sun: new THREE.Color(0xa9bcff), fog: new THREE.Color(0x1f2758) };
  let nightTarget = 0;
  let nt = -1; // -1 forces the first apply
  function applyNight(n) {
    hemi.color.copy(DAYC.sky).lerp(NIGHTC.sky, n);
    hemi.groundColor.copy(DAYC.ground).lerp(NIGHTC.ground, n);
    hemi.intensity = 1.25 - n * 0.65;
    sun.color.copy(DAYC.sun).lerp(NIGHTC.sun, n);
    sun.intensity = 2.4 - n * 1.55;
    scene.fog.color.copy(DAYC.fog).lerp(NIGHTC.fog, n);
    winMat.emissiveIntensity = n * 1.8;
    haloMat.opacity = n * 0.85;
    bulbMat.color.copy(BULB_DAY).lerp(BULB_NIGHT, n);
    ffMat.opacity = n;
    if (beamMat) beamMat.opacity = 0.16 + n * 0.3;
    packetHalo.opacity = 0.4 + n * 0.5;
    lineMat.opacity = 0.2 + n * 0.25;
    renderer.toneMappingExposure = 1.05 - n * 0.08;
  }
  function finishGrow(g) {
    if (g.b) B[g.b].gx = B[g.b].gy = 1;
    else g.obj.scale.setScalar(g.s);
  }
  function stepIntro(t) {
    if (introDone) return;
    const k0 = t - introAt;
    if (k0 > 4.6) {
      growers.forEach(finishGrow);
      introDone = true;
      return;
    }
    growers.forEach((g) => {
      const k = k0 - g.delay;
      const sy = spring(k);
      const sx = spring(k * 1.25);
      if (g.b) {
        const b = B[g.b];
        b.gx = sx;
        b.gy = sy;
        if (!g.landed && k > 0.28) {
          // a puff of dust where the building lands
          g.landed = true;
          b.holder.getWorldPosition(tmpV);
          world.worldToLocal(tmpV);
          if (g.b !== 'cloud') {
            tmpV.y = 0.15;
            burst(tmpV, 10, [0xffffff, C.sand, C.cream], 0.55, 0.9);
          }
        }
      } else {
        g.obj.scale.set(Math.max(0.0001, sx * g.s), Math.max(0.0001, sy * g.s), Math.max(0.0001, sx * g.s));
      }
    });
  }
  function celebrate(key) {
    const b = B[key];
    if (!b || reduced) return;
    b.jellyAt = clock.elapsedTime;
    b.holder.getWorldPosition(tmpV);
    world.worldToLocal(tmpV);
    if (key !== 'cloud') tmpV.y += b.h * 0.8;
    burst(tmpV, 22, PALETTE, 1.1, 1.6);
  }

  // ---------- Bit the robot ----------
  const bit = new THREE.Group();
  const bitBody = new THREE.Group();
  bit.add(bitBody);
  {
    const shell = mat(0xf5f6fb, { roughness: 0.55, bumpScale: 0.2 });
    const body = mesh(sph(0.62, 28), shell);
    body.scale.y = 1.05;
    bitBody.add(body);
    const visor = at(mesh(sph(0.46, 24), mat(C.navy, { roughness: 0.4, bumpScale: 0.1 })), 0, 0.04, 0.4);
    visor.scale.set(1, 0.62, 0.7);
    bitBody.add(visor);
    const eyeGeo = new THREE.CapsuleGeometry(0.055, 0.12, 4, 8);
    const eyeMat = glow(0x7ff5d6);
    bit.userData.eyes = [-0.15, 0.15].map((x) => {
      const e = at(new THREE.Mesh(eyeGeo, eyeMat), x, 0.05, 0.7);
      bitBody.add(e);
      return e;
    });
    [-1, 1].forEach((s) => {
      const ear = at(mesh(cyl(0.16, 0.16, 0.1, 16), C.yellow), s * 0.62, 0.02, 0);
      ear.rotation.z = Math.PI / 2;
      bitBody.add(ear);
    });
    bitBody.add(at(mesh(cyl(0.025, 0.025, 0.36, 6), C.dark), 0, 0.78, 0));
    bitBody.add(at(mesh(sph(0.09, 10), C.red), 0, 0.98, 0));
    const jet = new THREE.Mesh(cone(0.18, 0.45, 12), glow(0xffb36b, 0.85));
    jet.rotation.x = Math.PI;
    jet.position.y = -0.78;
    bitBody.add(jet);
    bit.userData.jet = jet;
  }
  bit.position.set(5, 7, 5);
  world.add(bit);
  growers.push({ obj: bit, delay: 2.2, s: 1 });
  const bitHit = new THREE.Mesh(sph(1, 8), new THREE.MeshBasicMaterial({ visible: false }));
  bit.add(bitHit);
  bitHit.userData.key = 'bit';
  pickables.push(bitHit);
  let bitSpin = 0;

  // ---------- HTML labels ----------
  const labels = {};
  const label = (key, text) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tag tag-' + key;
    b.textContent = text;
    b.dataset.key = key;
    layer.append(b);
    labels[key] = b;
  };
  opts.labels.forEach(([key, text]) => label(key, text));
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.setAttribute('role', 'status');
  // the bubble may sit on a higher layer than the tags, so it is never hidden by page text
  (opts.bubbleLayer || layer).append(bubble);

  // ---------- camera rig ----------
  const HOME = { az: 0.55, pol: 1.02, rad: 40, tx: 0, ty: 2.5, tz: 0 };
  // reduced motion: pose everything once and leave it still
  updaters.forEach((u) => u(3));
  const cur = { ...HOME };
  const goal = { ...HOME };
  const shift = { x: 0, y: 0, gx: 0, gy: 0 };
  let focused = null;
  let idle = 0;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  function place() {
    const s = Math.sin(cur.pol);
    camera.position.set(cur.tx + cur.rad * s * Math.sin(cur.az), cur.ty + cur.rad * Math.cos(cur.pol), cur.tz + cur.rad * s * Math.cos(cur.az));
    camera.lookAt(cur.tx, cur.ty, cur.tz);
  }

  function focus(key) {
    const b = B[key];
    if (!b) return;
    focused = key;
    celebrate(key);
    const p = new THREE.Vector3();
    b.holder.getWorldPosition(p);
    const az = key === 'cloud' ? cur.az : Math.atan2(p.x, p.z);
    goal.az = cur.az + wrap(az - cur.az);
    goal.pol = key === 'cloud' ? 1.15 : 1.05;
    // portrait screens show the building above a bottom sheet, so stand further back
    goal.rad = (key === 'cloud' ? 20 : 17) * (camera.aspect < 0.8 ? 1.55 : 1);
    goal.tx = p.x;
    goal.ty = key === 'cloud' ? p.y - 1 : b.h * 0.45;
    goal.tz = p.z;
    if (reduced) Object.assign(cur, goal);
  }
  function unfocus() {
    focused = null;
    goal.pol = HOME.pol;
    goal.rad = HOME.rad;
    goal.tx = HOME.tx;
    goal.ty = HOME.ty;
    goal.tz = HOME.tz;
    if (reduced) Object.assign(cur, goal);
  }

  // ---------- pointer ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const mouse = { x: 0, y: 0 };
  let hovered = null;
  let drag = null;
  const pick = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables, false);
    // Bit is small and often in front of the big cloud: he wins any tie
    if (hits.some((h) => h.object.userData.key === 'bit')) return 'bit';
    return hits.length ? hits[0].object.userData.key : null;
  };
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId };
    idle = 0;
  });
  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.x = e.clientX;
      drag.y = e.clientY;
      goal.az -= dx * 0.006;
      if (e.pointerType === 'mouse') goal.pol = Math.min(1.3, Math.max(0.55, goal.pol - dy * 0.004));
      idle = 0;
      if (drag.moved > 6) canvas.classList.add('is-dragging');
      return;
    }
    if (e.pointerType !== 'mouse' || e.target !== canvas) {
      if (hovered) setHover(null);
      return;
    }
    setHover(pick(e.clientX, e.clientY));
  });
  const endDrag = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const wasClick = drag.moved < 8;
    drag = null;
    canvas.classList.remove('is-dragging');
    if (!wasClick || e.type === 'pointercancel') return;
    const key = pick(e.clientX, e.clientY);
    if (key === 'bit') pokeBit();
    else if (key) onSelect(key);
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  function setHover(key) {
    if (key === hovered) return;
    if (hovered && B[hovered]) B[hovered].target = B[hovered].base || 1;
    hovered = key;
    if (key && B[key]) B[key].target = (B[key].base || 1) * 1.07;
    canvas.style.cursor = key ? 'pointer' : '';
    Object.entries(labels).forEach(([k, el]) => el.classList.toggle('is-hot', k === key));
    onHover(key);
  }

  let lineIdx = -1;
  let bubbleTimer = 0;
  let bubbleH = 0;
  let bubbleW = 0;
  function say(text, ms = 3600) {
    bubble.textContent = text;
    bubbleH = bubble.offsetHeight;
    bubbleW = bubble.offsetWidth;
    bubble.classList.add('is-on');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove('is-on'), ms);
  }
  function pokeBit() {
    bitSpin += TAU;
    lineIdx = (lineIdx + 1) % opts.bitLines.length;
    say(opts.bitLines[lineIdx]);
    onBit();
  }

  // ---------- loop ----------
  const clock = new THREE.Clock();
  let running = false;
  let raf = 0;
  let w = 1, h = 1;
  const v3 = new THREE.Vector3();
  let spin = 0;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 46 : 36;
    camera.updateProjectionMatrix();
    // pull back far enough for the whole island to fit the narrower side
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const fit = camera.aspect < 0.8 ? 12.5 : 15.5;
    HOME.rad = Math.max(38, fit / (half * Math.min(1.25, camera.aspect)));
    if (!focused) goal.rad = HOME.rad;
    scene.fog.near = HOME.rad + 12;
    scene.fog.far = HOME.rad + 85;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, clock.getDelta());
    const t = reduced ? 3 : clock.elapsedTime;
    idle += dt;
    if (!reduced && !focused && !drag && idle > 2.5) goal.az += dt * 0.07;
    // frame-rate independent easing, so slow phones settle as fast as fast ones
    const ease = (k) => (reduced ? 1 : 1 - Math.pow(1 - k, dt * 60));
    const kc = ease(0.055);
    for (const k of Object.keys(cur)) cur[k] += (goal[k] - cur[k]) * kc;
    shift.x += (shift.gx - shift.x) * ease(0.06);
    shift.y += (shift.gy - shift.y) * ease(0.06);
    camera.setViewOffset(w, h, shift.x * w, shift.y * h, w, h);
    place();

    // day and night
    if (nt < 0 || nt !== nightTarget) {
      nt = nt < 0 || reduced ? nightTarget : nt + (nightTarget - nt) * ease(0.035);
      if (Math.abs(nightTarget - nt) < 0.002) nt = nightTarget;
      applyNight(nt);
    }

    if (!reduced) {
      world.position.y = Math.sin(t * 0.6) * 0.18;
      updaters.forEach((u) => u(t));
      live = true;
      stepIntro(t);
      stepConfetti(dt);
      if (nt > 0.01) stepFireflies(t);
      island.children.forEach((c) => {
        if (c.userData.float !== undefined) c.position.y += Math.sin(t + c.userData.float) * 0.004;
      });
      drifters.forEach((d) => {
        d.a += d.s * dt;
        d.c.position.set(Math.cos(d.a) * d.r, d.y + Math.sin(t * 0.3 + d.a) * 0.4, Math.sin(d.a) * d.r);
      });
      // Bit floats and watches the pointer
      // Bit patrols slowly above the rooftops
      const ba = t * 0.12 + 0.8;
      bit.position.set(Math.sin(ba) * 7.2, 7 + Math.sin(t * 2) * 0.25, Math.cos(ba) * 7.2);
      const face = Math.atan2(camera.position.x - bit.position.x, camera.position.z - bit.position.z);
      spin += (bitSpin - spin) * ease(0.08);
      bitBody.rotation.y = face + mouse.x * 0.6 + spin;
      bitBody.rotation.x = -mouse.y * 0.3;
      const blink = t % 4.2 < 0.12 ? 0.15 : 1;
      bit.userData.eyes.forEach((e) => (e.scale.y = blink));
      bit.userData.jet.scale.y = 0.8 + Math.sin(t * 30) * 0.15;
    }
    const tt = clock.elapsedTime;
    Object.values(B).forEach((b) => {
      b.scale += (b.target - b.scale) * ease(0.15);
      // a jelly wobble after the building is picked
      let jx = 1;
      let jy = 1;
      if (!reduced && b.jellyAt !== undefined && tt - b.jellyAt < 1.4) {
        const k = tt - b.jellyAt;
        const wv = Math.sin(k * 17) * Math.exp(-k * 4.2);
        jy = 1 + wv * 0.17;
        jx = 1 - wv * 0.1;
      }
      const gx = Math.max(0.0001, b.gx ?? 1);
      const gy = Math.max(0.0001, b.gy ?? 1);
      b.holder.scale.set(b.scale * gx * jx, b.scale * gy * jy, b.scale * gx * jx);
    });

    renderer.render(scene, camera);

    // labels follow their buildings
    Object.entries(labels).forEach(([key, el]) => {
      const b = B[key];
      b.holder.getWorldPosition(v3);
      // the cloud's tag sits on the cloud itself so it never hides behind the nav
      v3.y += key === 'cloud' ? 0.6 : b.h + 0.8;
      v3.project(camera);
      const hidden = v3.z > 1 || (focused && focused !== key) || (b.gy ?? 1) < 0.6;
      el.style.transform = `translate(-50%, -100%) translate(${((v3.x * 0.5 + 0.5) * w).toFixed(1)}px, ${((-v3.y * 0.5 + 0.5) * h).toFixed(1)}px)`;
      el.classList.toggle('is-hidden', !!hidden);
    });
    bit.getWorldPosition(v3);
    v3.y += 1.3;
    v3.project(camera);
    // keep the whole bubble on screen and below the floating nav
    const top = (opts.safeTop ? opts.safeTop() : 0) + bubbleH + 8;
    const bx = Math.min(w - bubbleW / 2 - 8, Math.max(bubbleW / 2 + 8, (v3.x * 0.5 + 0.5) * w));
    bubble.style.transform = `translate(-50%, -100%) translate(${bx.toFixed(1)}px, ${Math.max(top, (-v3.y * 0.5 + 0.5) * h).toFixed(1)}px)`;
  }

  window.addEventListener('resize', resize);
  resize();
  place();
  renderer.render(scene, camera);

  return {
    start() {
      if (running) return;
      running = true;
      clock.getDelta();
      frame();
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    // fly in from far away the first time the town appears
    intro() {
      if (reduced) return;
      introAt = clock.elapsedTime;
      introDone = false;
      stepIntro(introAt);
      cur.rad = HOME.rad * 1.9;
      cur.az = HOME.az - 1.3;
      cur.pol = 0.55;
      cur.ty = 8;
    },
    focus,
    unfocus,
    celebrate,
    setNight(on) {
      nightTarget = on ? 1 : 0;
    },
    say,
    pokeBit,
    turn(dir) {
      goal.az += dir * 0.8;
      idle = 0;
    },
    setShift(x, y) {
      shift.gx = x;
      shift.gy = y;
      if (reduced) {
        shift.x = x;
        shift.y = y;
      }
    },
    resize,
  };
}
