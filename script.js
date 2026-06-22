import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ─────────────────────────────────────────
// SCENE SETUP
// ─────────────────────────────────────────
const canvas = document.getElementById('scene');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 28, 70);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

// ─────────────────────────────────────────
// CONTROLS
// ─────────────────────────────────────────
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.04;
controls.minDistance = 10;
controls.maxDistance = 300;
controls.enableZoom = false;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.15;

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────
function makeTexture(size, drawFn) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  drawFn(c.getContext('2d'), size);
  return new THREE.CanvasTexture(c);
}

function noise(x, y, scale = 1) {
  return (Math.sin(x * scale * 12.9898 + y * scale * 78.233) * 43758.5453) % 1;
}

// ─────────────────────────────────────────
// STARFIELD BACKGROUND
// ─────────────────────────────────────────
(function buildStarfield() {
  const count = 12000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 600 + Math.random() * 400;
    pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);
    const t = Math.random();
    col[i * 3]     = 0.7 + t * 0.3;
    col[i * 3 + 1] = 0.7 + t * 0.2;
    col[i * 3 + 2] = 0.85 + t * 0.15;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // FIX 1: increased size to 1.2 and opacity to 1.0 so stars never vanish
  const mat = new THREE.PointsMaterial({ size: 1.2, vertexColors: true, transparent: true, opacity: 1.0, sizeAttenuation: true });
  const stars = new THREE.Points(geo, mat);
  stars.frustumCulled = false;
  scene.add(stars);
})();

// ─────────────────────────────────────────
// NEBULA CLOUD PARTICLES
// ─────────────────────────────────────────
(function buildNebula() {
  const count = 3000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const colors = [
    [0.3, 0.1, 0.6],
    [0.1, 0.2, 0.7],
    [0.5, 0.1, 0.4],
    [0.1, 0.4, 0.6],
  ];
  for (let i = 0; i < count; i++) {
    pos[i * 3]     = (Math.random() - 0.5) * 900;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 300;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 900;
    const c = colors[Math.floor(Math.random() * colors.length)];
    const v = 0.4 + Math.random() * 0.4;
    col[i * 3]     = c[0] * v;
    col[i * 3 + 1] = c[1] * v;
    col[i * 3 + 2] = c[2] * v;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 1.2, vertexColors: true, transparent: true, opacity: 0.25, sizeAttenuation: true });
  const nebula = new THREE.Points(geo, mat);
  nebula.frustumCulled = false;
  scene.add(nebula);
})();

// ─────────────────────────────────────────
// TEXTURES
// ─────────────────────────────────────────
const sunTex = makeTexture(512, (ctx, s) => {
  const grd = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
  grd.addColorStop(0, '#fff7e0');
  grd.addColorStop(0.2, '#ffdd44');
  grd.addColorStop(0.55, '#ff8800');
  grd.addColorStop(0.8, '#cc4400');
  grd.addColorStop(1, '#550000');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * s, y = Math.random() * s;
    const d = Math.hypot(x - s/2, y - s/2) / (s/2);
    if (d > 1) continue;
    const a = (Math.random() * 0.18) * (1 - d);
    ctx.fillStyle = `rgba(255,${120 + Math.random() * 80|0},0,${a})`;
    ctx.fillRect(x, y, 2, 2);
  }
});

const coronaTex = makeTexture(256, (ctx, s) => {
  const grd = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
  grd.addColorStop(0, 'rgba(255,200,80,0.9)');
  grd.addColorStop(0.3, 'rgba(255,120,20,0.4)');
  grd.addColorStop(0.7, 'rgba(255,60,0,0.1)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
});

const mercuryTex = makeTexture(256, (ctx, s) => {
  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 1 + Math.random() * 6;
    const dark = Math.random() > 0.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = dark ? `rgba(30,30,30,${0.4 + Math.random() * 0.4})` : `rgba(100,100,100,${0.3 + Math.random() * 0.3})`;
    ctx.fill();
  }
});

const venusTex = makeTexture(256, (ctx, s) => {
  const grd = ctx.createLinearGradient(0, 0, s, s);
  grd.addColorStop(0, '#c8a44a');
  grd.addColorStop(0.4, '#e8c060');
  grd.addColorStop(0.7, '#b08030');
  grd.addColorStop(1, '#c8a44a');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 12; i++) {
    const y = (i / 12) * s;
    ctx.fillStyle = `rgba(${180 + (i%3)*20},${130 + (i%2)*20},40,0.25)`;
    ctx.fillRect(0, y, s, s / 14);
  }
});

const earthTex = makeTexture(512, (ctx, s) => {
  ctx.fillStyle = '#1a4a8a';
  ctx.fillRect(0, 0, s, s);
  const continents = [
    { x: 0.55, y: 0.3, w: 0.18, h: 0.25 },
    { x: 0.42, y: 0.35, w: 0.08, h: 0.2 },
    { x: 0.62, y: 0.55, w: 0.12, h: 0.2 },
    { x: 0.2, y: 0.28, w: 0.22, h: 0.28 },
    { x: 0.15, y: 0.58, w: 0.12, h: 0.22 },
    { x: 0.72, y: 0.28, w: 0.14, h: 0.15 },
    { x: 0.8, y: 0.6, w: 0.1, h: 0.15 },
  ];
  ctx.fillStyle = '#4a9a4a';
  continents.forEach(c => {
    ctx.beginPath();
    ctx.ellipse(c.x * s, c.y * s, c.w * s * 0.5, c.h * s * 0.5, Math.random(), 0, Math.PI * 2);
    ctx.fill();
  });
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * s, y = Math.random() * s;
    ctx.fillStyle = `rgba(255,255,255,${0.08 + Math.random() * 0.12})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 15 + Math.random() * 30, 5 + Math.random() * 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 200; i++) {
    ctx.fillStyle = `rgba(255,240,180,${0.3 + Math.random() * 0.5})`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 1, 1);
  }
});

const moonTex = makeTexture(256, (ctx, s) => {
  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * s, y = Math.random() * s, r = 1 + Math.random() * 8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(50,50,50,${0.2 + Math.random() * 0.5})`;
    ctx.fill();
  }
});

const marsTex = makeTexture(256, (ctx, s) => {
  ctx.fillStyle = '#c1440e';
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * s, y = Math.random() * s;
    ctx.fillStyle = `rgba(${160 + Math.random()*40|0},${50 + Math.random()*30|0},10,${0.1 + Math.random() * 0.3})`;
    ctx.fillRect(x, y, 3, 3);
  }
  const capGrd = ctx.createRadialGradient(s/2, 0, 0, s/2, 0, s * 0.18);
  capGrd.addColorStop(0, 'rgba(240,240,255,0.85)');
  capGrd.addColorStop(1, 'rgba(240,240,255,0)');
  ctx.fillStyle = capGrd;
  ctx.fillRect(0, 0, s, s * 0.18);
});

const jupiterTex = makeTexture(512, (ctx, s) => {
  const bands = ['#c88b3a','#e8b870','#c0703a','#e8c890','#b06030','#d8a060','#c88040','#e8b870'];
  const bh = s / bands.length;
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, i * bh, s, bh);
  });
  ctx.save();
  ctx.translate(s * 0.6, s * 0.55);
  const grs = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.09);
  grs.addColorStop(0, 'rgba(180,60,30,0.95)');
  grs.addColorStop(0.6, 'rgba(200,80,40,0.6)');
  grs.addColorStop(1, 'rgba(200,80,40,0)');
  ctx.fillStyle = grs;
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.09, s * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 20; i++) {
    const y = Math.random() * s;
    ctx.fillStyle = `rgba(${100 + Math.random()*80|0},${50 + Math.random()*40|0},20,0.2)`;
    ctx.fillRect(0, y, s, 2);
  }
});

const saturnTex = makeTexture(256, (ctx, s) => {
  const grd = ctx.createLinearGradient(0, 0, 0, s);
  grd.addColorStop(0, '#c8a050');
  grd.addColorStop(0.3, '#e0b860');
  grd.addColorStop(0.6, '#c89040');
  grd.addColorStop(1, '#b07030');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 10; i++) {
    const y = (i / 10) * s;
    ctx.fillStyle = `rgba(180,130,40,0.2)`;
    ctx.fillRect(0, y, s, s / 12);
  }
});

const saturnRingTex = makeTexture(256, (ctx, s) => {
  const grd = ctx.createLinearGradient(0, 0, s, 0);
  grd.addColorStop(0, 'rgba(0,0,0,0)');
  grd.addColorStop(0.05, 'rgba(200,170,110,0.6)');
  grd.addColorStop(0.2, 'rgba(220,190,130,0.8)');
  grd.addColorStop(0.4, 'rgba(180,150,90,0.5)');
  grd.addColorStop(0.6, 'rgba(210,180,120,0.7)');
  grd.addColorStop(0.8, 'rgba(190,160,100,0.4)');
  grd.addColorStop(0.95, 'rgba(170,140,80,0.2)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
});

const uranusTex = makeTexture(256, (ctx, s) => {
  const grd = ctx.createRadialGradient(s*0.4, s*0.4, 0, s/2, s/2, s/2);
  grd.addColorStop(0, '#b0f0f0');
  grd.addColorStop(0.5, '#60c8c0');
  grd.addColorStop(1, '#308888');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
});

const neptuneTex = makeTexture(256, (ctx, s) => {
  const grd = ctx.createRadialGradient(s*0.4, s*0.4, 0, s/2, s/2, s/2);
  grd.addColorStop(0, '#6080ff');
  grd.addColorStop(0.4, '#2040c0');
  grd.addColorStop(1, '#102080');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 5; i++) {
    const y = (0.2 + i * 0.15) * s;
    ctx.fillStyle = `rgba(100,140,255,0.3)`;
    ctx.fillRect(0, y, s, s * 0.04);
  }
});

// ─────────────────────────────────────────
// LIGHTING
// ─────────────────────────────────────────
const ambient = new THREE.AmbientLight(0x111122, 0.4);
scene.add(ambient);

const sunLight = new THREE.PointLight(0xfff4cc, 3.5, 800);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

const sunLight2 = new THREE.PointLight(0xff8800, 1.5, 400);
sunLight2.position.set(0, 0, 0);
scene.add(sunLight2);

const rimLight = new THREE.DirectionalLight(0x4466ff, 0.3);
rimLight.position.set(-100, 50, -100);
scene.add(rimLight);

// ─────────────────────────────────────────
// SUN
// ─────────────────────────────────────────
const sunGeo = new THREE.SphereGeometry(5, 64, 64);
const sunMat = new THREE.MeshBasicMaterial({ map: sunTex });
const sun = new THREE.Mesh(sunGeo, sunMat);
scene.add(sun);

// Corona sprite
const coronaMat = new THREE.SpriteMaterial({ map: coronaTex, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.9 });
const corona = new THREE.Sprite(coronaMat);
corona.scale.set(28, 28, 1);
scene.add(corona);

// Outer glow sprite
const glowTex = makeTexture(128, (ctx, s) => {
  const grd = ctx.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
  grd.addColorStop(0, 'rgba(255,200,80,0.5)');
  grd.addColorStop(0.5, 'rgba(255,100,20,0.15)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, s, s);
});
const outerGlowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.7 });
const outerGlow = new THREE.Sprite(outerGlowMat);
outerGlow.scale.set(60, 60, 1);
scene.add(outerGlow);

// Solar flare arcs
const flares = [];
function makeFlareTex() {
  return makeTexture(64, (ctx, s) => {
    const grd = ctx.createLinearGradient(0, 0, s, 0);
    grd.addColorStop(0, 'rgba(255,200,60,0)');
    grd.addColorStop(0.3, 'rgba(255,160,40,0.8)');
    grd.addColorStop(0.7, 'rgba(255,100,20,0.5)');
    grd.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, s, s);
  });
}
for (let i = 0; i < 6; i++) {
  const flareMat = new THREE.SpriteMaterial({ map: makeFlareTex(), transparent: true, blending: THREE.AdditiveBlending, opacity: 0.6 });
  const flare = new THREE.Sprite(flareMat);
  const angle = (i / 6) * Math.PI * 2;
  flare.position.set(Math.cos(angle) * 6, Math.sin(angle) * 6, 0);
  flare.scale.set(4 + Math.random() * 3, 1.5, 1);
  flare.userData.baseAngle = angle;
  flare.userData.speed = 0.3 + Math.random() * 0.4;
  scene.add(flare);
  flares.push(flare);
}

// ─────────────────────────────────────────
// PLANET FACTORY
// ─────────────────────────────────────────
const planetMeshes = [];
const orbitLines = [];

function makeAtmosphere(radius, color, opacity = 0.25) {
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius * 1.08, 32, 32), mat);
}

function makeOrbitLine(radius) {
  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  // FIX 2: added depthWrite: false so orbit lines never get clipped
  const mat = new THREE.LineBasicMaterial({ color: 0x334466, transparent: true, opacity: 0.3, depthWrite: false });
  const line = new THREE.Line(geo, mat);
  scene.add(line);
  orbitLines.push(line);
  return line;
}

function makePlanet({ name, radius, orbitRadius, orbitSpeed, tilt = 0, texture, atmosphereColor, atmosphereOpacity = 0.25, extra }) {
  const geo = new THREE.SphereGeometry(radius, 48, 48);
  // FIX 3: pre-initialize emissive so hover never causes a black flash
  const mat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7, metalness: 0.1, emissive: new THREE.Color(0x000000), emissiveIntensity: 0 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.z = tilt;
  mesh.userData = { name, orbitRadius, orbitSpeed, angle: Math.random() * Math.PI * 2 };

  const pivot = new THREE.Object3D();
  pivot.add(mesh);
  scene.add(pivot);

  makeOrbitLine(orbitRadius);

  if (atmosphereColor) {
    const atmo = makeAtmosphere(radius, atmosphereColor, atmosphereOpacity);
    mesh.add(atmo);
  }

  if (extra) extra(mesh, pivot);

  planetMeshes.push({ mesh, pivot, name });
  return { mesh, pivot };
}

// ─────────────────────────────────────────
// PLANETS
// ─────────────────────────────────────────

// Mercury
makePlanet({ name: 'Mercury', radius: 0.55, orbitRadius: 9, orbitSpeed: 1.607, tilt: 0.03, texture: mercuryTex });

// Venus
makePlanet({ name: 'Venus', radius: 0.9, orbitRadius: 13, orbitSpeed: 1.174, tilt: 0.05, texture: venusTex, atmosphereColor: 0xffcc44, atmosphereOpacity: 0.3 });

// Earth
const { mesh: earthMesh } = makePlanet({
  name: 'Earth', radius: 1.0, orbitRadius: 18, orbitSpeed: 1.0, tilt: 0.41, texture: earthTex,
  atmosphereColor: 0x4499ff, atmosphereOpacity: 0.2,
  extra: (mesh) => {
    const moonGeo = new THREE.SphereGeometry(0.27, 32, 32);
    const moonMat = new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.9 });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.userData.isMoon = true;
    moon.userData.orbitRadius = 2.2;
    moon.userData.orbitSpeed = 13.37;
    moon.userData.angle = 0;
    mesh.add(moon);
  }
});

// Mars
makePlanet({ name: 'Mars', radius: 0.7, orbitRadius: 24, orbitSpeed: 0.802, tilt: 0.44, texture: marsTex, atmosphereColor: 0xff5522, atmosphereOpacity: 0.15 });

// Jupiter
makePlanet({ name: 'Jupiter', radius: 3.2, orbitRadius: 42, orbitSpeed: 0.434, tilt: 0.05, texture: jupiterTex, atmosphereColor: 0xffaa66, atmosphereOpacity: 0.12 });

// Saturn
makePlanet({
  name: 'Saturn', radius: 2.7, orbitRadius: 58, orbitSpeed: 0.323, tilt: 0.47, texture: saturnTex,
  atmosphereColor: 0xffe090, atmosphereOpacity: 0.12,
  extra: (mesh) => {
    const ringGeo = new THREE.RingGeometry(3.8, 7.5, 80);
    const pos = ringGeo.attributes.position;
    const uv = ringGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(pos, i);
      const d = v.length();
      uv.setXY(i, (d - 3.8) / (7.5 - 3.8), 0.5);
    }
    const ringMat = new THREE.MeshBasicMaterial({ map: saturnRingTex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.2;
    mesh.add(ring);
  }
});

// Uranus
makePlanet({
  name: 'Uranus', radius: 1.8, orbitRadius: 76, orbitSpeed: 0.228, tilt: 1.71, texture: uranusTex,
  atmosphereColor: 0x80ffee, atmosphereOpacity: 0.2,
  extra: (mesh) => {
    const ringGeo = new THREE.RingGeometry(2.4, 3.2, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x88cccc, side: THREE.DoubleSide, transparent: true, opacity: 0.3 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    mesh.add(ring);
  }
});

// Neptune
makePlanet({ name: 'Neptune', radius: 1.75, orbitRadius: 96, orbitSpeed: 0.182, tilt: 0.49, texture: neptuneTex, atmosphereColor: 0x3366ff, atmosphereOpacity: 0.25 });

// ─────────────────────────────────────────
// ASTEROID BELT
// ─────────────────────────────────────────
const asteroids = [];
(function buildAsteroidBelt() {
  const count = 700;
  for (let i = 0; i < count; i++) {
    const r = 29 + Math.random() * 10;
    const angle = Math.random() * Math.PI * 2;
    const size = 0.05 + Math.random() * 0.2;
    const geo = new THREE.DodecahedronGeometry(size, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0.3 + Math.random() * 0.2, 0.28 + Math.random() * 0.15, 0.25 + Math.random() * 0.1),
      roughness: 0.9,
      metalness: 0.3
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(Math.cos(angle) * r, (Math.random() - 0.5) * 1.5, Math.sin(angle) * r);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    mesh.userData.orbitRadius = r;
    mesh.userData.orbitSpeed = 0.6 + Math.random() * 0.4;
    mesh.userData.angle = angle;
    mesh.userData.rotSpeed = (Math.random() - 0.5) * 0.05;
    scene.add(mesh);
    asteroids.push(mesh);
  }
})();

// ─────────────────────────────────────────
// COSMIC DUST
// ─────────────────────────────────────────
(function buildCosmicDust() {
  const count = 2000;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3]     = (Math.random() - 0.5) * 220;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 220;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0x8899cc, size: 0.08, transparent: true, opacity: 0.35, sizeAttenuation: true });
  scene.add(new THREE.Points(geo, mat));
})();

// ─────────────────────────────────────────
// HOVER / RAYCASTING
// ─────────────────────────────────────────
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2(9999, 9999);
let hoveredPlanet = null;

const label = document.createElement('div');
label.style.cssText = `
  position: fixed;
  pointer-events: none;
  background: rgba(10,10,20,0.82);
  color: #e8eaff;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 5px 12px;
  border-radius: 4px;
  border: 1px solid rgba(100,120,255,0.35);
  display: none;
  z-index: 100;
  backdrop-filter: blur(4px);
`;
document.body.appendChild(label);

window.addEventListener('mousemove', (e) => {
  mouse.x =  (e.clientX / window.innerWidth)  * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  label.style.left = (e.clientX + 16) + 'px';
  label.style.top  = (e.clientY - 10) + 'px';
});

// ─────────────────────────────────────────
// RESIZE
// ─────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ─────────────────────────────────────────
// SHOOTING STARS
// ─────────────────────────────────────────
const shootingStars = [];

function spawnShootingStar() {
  const points = [];
  const count = 12;

  const startX = (Math.random() - 0.5) * 400;
  const startY = 40 + Math.random() * 80;
  const startZ = (Math.random() - 0.5) * 400;

  const dirX = (Math.random() > 0.5 ? 1 : -1) * (1.5 + Math.random() * 1.5);
  const dirY = (Math.random() - 0.5) * 0.1;
  const dirZ = (Math.random() - 0.5) * 0.3;

  for (let i = 0; i < count; i++) {
    points.push(new THREE.Vector3(
      startX + dirX * i * 2.5,
      startY + dirY * i * 2.5,
      startZ + dirZ * i * 2.5
    ));
  }

  const geo = new THREE.BufferGeometry().setFromPoints(points);

  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = i / count;
    colors[i * 3]     = 1.0 - t * 0.3;
    colors[i * 3 + 1] = 1.0 - t * 0.6;
    colors[i * 3 + 2] = 0.9 - t * 0.9;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 1.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const line = new THREE.Line(geo, mat);
  scene.add(line);

  shootingStars.push({ line, mat, life: 0, maxLife: 55 + Math.random() * 30, velX: dirX * 1.8, velY: dirY * 1.8, velZ: dirZ * 1.8 });
}

let lastSpawn = 0;
const spawnInterval = 1.2;

function updateShootingStars(elapsed) {
  if (elapsed - lastSpawn > spawnInterval + Math.random() * 0.8) {
    spawnShootingStar();
    lastSpawn = elapsed;
  }
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const s = shootingStars[i];
    s.life++;
    s.line.position.x += s.velX;
    s.line.position.y += s.velY;
    s.line.position.z += s.velZ;
    s.mat.opacity = 1.0 - (s.life / s.maxLife);
    if (s.life >= s.maxLife) {
      scene.remove(s.line);
      s.line.geometry.dispose();
      s.mat.dispose();
      shootingStars.splice(i, 1);
    }
  }
}

// ─────────────────────────────────────────
// ANIMATION LOOP
// ─────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();
  const delta = clock.getDelta ? 0.016 : 0.016;

  // Sun pulse
  const pulse = 1 + Math.sin(elapsed * 1.8) * 0.04;
  sun.scale.setScalar(pulse);
  corona.scale.set(28 * pulse, 28 * pulse, 1);
  sunLight.intensity = 3.2 + Math.sin(elapsed * 2.1) * 0.4;

  // Sun surface rotation
  sun.rotation.y = elapsed * 0.05;

  // Solar flares
  flares.forEach((f, i) => {
    const a = f.userData.baseAngle + elapsed * f.userData.speed;
    const dist = 5.5 + Math.sin(elapsed * 1.2 + i) * 0.8;
    f.position.set(Math.cos(a) * dist, Math.sin(a) * dist, Math.sin(elapsed * 0.5 + i) * 2);
    f.material.opacity = 0.3 + Math.abs(Math.sin(elapsed * 0.8 + i * 1.3)) * 0.5;
    f.scale.set((3 + Math.sin(elapsed + i) * 1.5), (1 + Math.sin(elapsed * 1.5 + i) * 0.5), 1);
  });

  // Orbit planets
  planetMeshes.forEach(({ mesh, pivot }) => {
    const d = mesh.userData;
    d.angle += d.orbitSpeed * 0.003;
    mesh.position.set(Math.cos(d.angle) * d.orbitRadius, 0, Math.sin(d.angle) * d.orbitRadius);
    mesh.rotation.y = elapsed * 0.5;

    // Moon
    mesh.children.forEach(child => {
      if (child.userData.isMoon) {
        child.userData.angle = (child.userData.angle || 0) + child.userData.orbitSpeed * 0.003;
        const ma = child.userData.angle;
        const mr = child.userData.orbitRadius;
        child.position.set(Math.cos(ma) * mr, 0, Math.sin(ma) * mr);
        child.rotation.y = elapsed * 0.3;
      }
    });
  });

  // Asteroids
  asteroids.forEach(a => {
    a.userData.angle += a.userData.orbitSpeed * 0.0008;
    a.position.x = Math.cos(a.userData.angle) * a.userData.orbitRadius;
    a.position.z = Math.sin(a.userData.angle) * a.userData.orbitRadius;
    a.rotation.x += a.userData.rotSpeed;
    a.rotation.y += a.userData.rotSpeed * 0.7;
  });

  // Shooting stars
  updateShootingStars(elapsed);

  // Raycasting for hover
  raycaster.setFromCamera(mouse, camera);
  const meshList = planetMeshes.map(p => p.mesh);
  const hits = raycaster.intersectObjects(meshList);

  if (hits.length > 0) {
    const hit = hits[0].object;
    if (hoveredPlanet !== hit) {
      if (hoveredPlanet) hoveredPlanet.material.emissiveIntensity = 0;
      hoveredPlanet = hit;
      hit.material.emissive = new THREE.Color(0x3344ff);
      hit.material.emissiveIntensity = 0.25;
      label.textContent = hit.userData.name;
      label.style.display = 'block';
    }
  } else {
    if (hoveredPlanet) {
      hoveredPlanet.material.emissiveIntensity = 0;
      hoveredPlanet = null;
    }
    label.style.display = 'none';
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

// ─────────────────────────────────────────
// HAMBURGER MENU TOGGLE
// ─────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navMenu.classList.toggle('open');
});

navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
  });
});