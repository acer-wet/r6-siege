// game.js - 3D Tactical Engine, Movement, Stairs, Breaching, Weapons & AI

const WEAPONS = {
  "R4-C":   { name: "R4-C",   dmg: 36, rpm: 860, mag: 30, reserve: 150, auto: true,  spread: 0.012, pellets: 1, recoil: 0.016, adsFov: 52 },
  "MP5":    { name: "MP5",    dmg: 28, rpm: 800, mag: 30, reserve: 150, auto: true,  spread: 0.009, pellets: 1, recoil: 0.011, adsFov: 50 },
  "M590A1": { name: "M590A1", dmg: 22, rpm: 95,  mag: 7,  reserve: 35,  auto: false, spread: 0.075, pellets: 8, recoil: 0.055, adsFov: 62 },
  "P226":   { name: "P226",   dmg: 45, rpm: 450, mag: 15, reserve: 75,  auto: false, spread: 0.014, pellets: 1, recoil: 0.022, adsFov: 60 },
  "SMG-11": { name: "SMG-11", dmg: 32, rpm: 1100,mag: 16, reserve: 80,  auto: true,  spread: 0.024, pellets: 1, recoil: 0.028, adsFov: 58 }
};

let config = { side: "attacker", map: "oregon", primary: "R4-C", secondary: "P226" };
let scene, camera, renderer, clock;
let colliders = [], breachMeshes = [], enemies = [], bullets = [], particles = [];
let player = {
  pos: new THREE.Vector3(), vel: new THREE.Vector3(),
  yaw: 0, pitch: 0, hp: 100, onGround: false, crouching: false, ads: false,
  slot: 0, weapons: [], lastShot: 0, reloading: false, gadgets: 2, alive: false
};
let keys = {}, mouseDown = false, isLocked = false, gunGroup;

// MENU UI WIRING
document.querySelectorAll(".btn-group").forEach(group => {
  group.addEventListener("click", e => {
    const btn = e.target.closest(".opt-btn");
    if (!btn) return;
    group.querySelectorAll(".opt-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    if (group.id === "side-group") config.side = btn.dataset.val;
    if (group.id === "map-group") config.map = btn.dataset.val;
    if (group.id === "primary-group") config.primary = btn.dataset.val;
    if (group.id === "secondary-group") config.secondary = btn.dataset.val;
  });
});

document.getElementById("deploy-btn").addEventListener("click", () => {
  startMatch();
  document.body.requestPointerLock();
});

document.addEventListener("pointerlockchange", () => {
  isLocked = document.pointerLockElement === document.body;
  document.getElementById("menu").style.display = isLocked ? "none" : "flex";
  document.getElementById("hud").style.display = isLocked ? "block" : "none";
});

// INIT THREE.JS
function initEngine() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f172a);
  scene.fog = new THREE.Fog(0x0f172a, 18, 65);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 150);
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, 0.75);
  dir.position.set(20, 35, 15);
  dir.castShadow = true;
  scene.add(dir);

  buildViewmodel();
  clock = new THREE.Clock();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  animate();
}

function buildViewmodel() {
  gunGroup = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.48), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
  const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.25), new THREE.MeshStandardMaterial({ color: 0x090d16 }));
  barrel.position.set(0, 0.02, -0.32);
  const sight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.08), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
  sight.position.set(0, 0.075, -0.05);
  gunGroup.add(body, barrel, sight);
  gunGroup.position.set(0.24, -0.22, -0.45);
  camera.add(gunGroup);
  scene.add(camera);
}

// BUILD SELECTED MAP
function buildMap(mapKey) {
  colliders.forEach(c => scene.remove(c.mesh));
  breachMeshes.forEach(b => scene.remove(b.mesh));
  enemies.forEach(e => scene.remove(e.group));
  colliders = []; breachMeshes = []; enemies = [];

  const data = MAPS[mapKey];

  // Solid Walls & Floors
  data.solids.forEach(([x, y, z, w, h, d, color]) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.8 })
    );
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    scene.add(mesh);
    colliders.push({ mesh, minX: x - w/2, maxX: x + w/2, minY: y - h/2, maxY: y + h/2, minZ: z - d/2, maxZ: z + d/2 });
  });

  // Staircases (walkable steps between 1F and 2F)
  data.stairs.forEach(st => {
    const stepDepth = Math.abs(st.zEnd - st.zStart) / st.steps;
    const stepHeight = (st.yEnd - st.yStart) / st.steps;
    const dirZ = Math.sign(st.zEnd - st.zStart);
    for (let i = 0; i < st.steps; i++) {
      const h = stepHeight * (i + 1);
      const z = st.zStart + dirZ * (stepDepth * i + stepDepth / 2);
      const y = st.yStart + h / 2;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(st.width, h, stepDepth + 0.05),
        new THREE.MeshStandardMaterial({ color: 0x475569 })
      );
      mesh.position.set(st.x, y, z);
      scene.add(mesh);
      colliders.push({ mesh, minX: st.x - st.width/2, maxX: st.x + st.width/2, minY: 0, maxY: y + h/2, minZ: z - stepDepth/2, maxZ: z + stepDepth/2 });
    }
  });

  // Breachable / Reinforceable Walls & Hatches
  data.breachables.forEach(b => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 })
    );
    mesh.position.set(b.x, b.y, b.z);
    scene.add(mesh);
    const col = { mesh, minX: b.x - b.w/2, maxX: b.x + b.w/2, minY: b.y - b.h/2, maxY: b.y + b.h/2, minZ: b.z - b.d/2, maxZ: b.z + b.d/2 };
    colliders.push(col);
    breachMeshes.push({ ...b, mesh, col, intact: true, reinforced: false, hp: 120 });
  });

  // Spawn Enemy Bots
  const enemySide = config.side === "attacker" ? "defender" : "attacker";
  const spawns = data.aiSpawns[enemySide];
  spawns.forEach((sp, idx) => spawnEnemy(sp, enemySide, idx));
}

function spawnEnemy(sp, side, idx) {
  const group = new THREE.Group();
  const armorColor = side === "defender" ? 0x0284c7 : 0xea580c;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.0, 0.38), new THREE.MeshStandardMaterial({ color: armorColor }));
  torso.position.y = 0.9;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }));
  head.position.y = 1.62;
  group.add(torso, head);
  group.position.set(sp.x, sp.y - 1.7, sp.z);
  scene.add(group);
  enemies.push({ group, torso, head, hp: 100, alive: true, fireCooldown: 1 + idx * 0.4, patrolDir: idx % 2 === 0 ? 1 : -1 });
}

function startMatch() {
  if (!scene) initEngine();
  buildMap(config.map);
  const data = MAPS[config.map];
  const sp = config.side === "attacker" ? data.attackerSpawn : data.defenderSpawn;

  player.pos.set(sp.x, sp.y, sp.z);
  player.vel.set(0, 0, 0);
  player.yaw = config.side === "attacker" ? 0 : Math.PI;
  player.pitch = 0;
  player.hp = 100;
  player.alive = true;
  player.slot = 0;
  player.gadgets = 2;
  player.weapons = [
    { ...WEAPONS[config.primary], ammo: WEAPONS[config.primary].mag, curReserve: WEAPONS[config.primary].reserve },
    { ...WEAPONS[config.secondary], ammo: WEAPONS[config.secondary].mag, curReserve: WEAPONS[config.secondary].reserve }
  ];
  updateHUD();
}

// INPUT LISTENERS
document.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (!isLocked || !player.alive) return;
  if (e.code === "Digit1") switchWeapon(0);
  if (e.code === "Digit2") switchWeapon(1);
  if (e.code === "KeyR") reloadWeapon();
  if (e.code === "KeyC") player.crouching = !player.crouching;
  if (e.code === "KeyF") interactBreach();
  if (e.code === "KeyG") useGadget();
});
document.addEventListener("keyup", e => { keys[e.code] = false; });

document.addEventListener("mousemove", e => {
  if (!isLocked || !player.alive) return;
  const sens = player.ads ? 0.0012 : 0.0022;
  player.yaw -= e.movementX * sens;
  player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch - e.movementY * sens));
});

document.addEventListener("mousedown", e => {
  if (!isLocked || !player.alive) return;
  if (e.button === 0) { mouseDown = true; tryFire(); }
  if (e.button === 2) player.ads = true;
});
document.addEventListener("mouseup", e => {
  if (e.button === 0) mouseDown = false;
  if (e.button === 2) player.ads = false;
});
document.addEventListener("contextmenu", e => e.preventDefault());

function switchWeapon(slot) {
  if (player.slot === slot || player.reloading) return;
  player.slot = slot;
  updateHUD();
}

function reloadWeapon() {
  const w = player.weapons[player.slot];
  if (player.reloading || w.ammo === w.mag || w.curReserve <= 0) return;
  player.reloading = true;
  document.getElementById("hud-weapon-name").textContent = w.name + " (RELOADING...)";
  setTimeout(() => {
    const need = w.mag - w.ammo;
    const take = Math.min(need, w.curReserve);
    w.ammo += take;
    w.curReserve -= take;
    player.reloading = false;
    updateHUD();
  }, 1100);
}

// BREACH (ATTACKER) OR REINFORCE (DEFENDER)
function getLookedBreachable() {
  const ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  for (const b of breachMeshes) {
    if (!b.intact) continue;
    const hits = ray.intersectObject(b.mesh);
    if (hits.length > 0 && hits[0].distance < 3.6) return b;
  }
  return null;
}

function interactBreach() {
  const target = getLookedBreachable();
  if (!target) return;
  if (config.side === "attacker" && !target.reinforced) {
    destroyBreachable(target);
  } else if (config.side === "defender" && !target.reinforced && player.gadgets > 0) {
    target.reinforced = true;
    target.hp = 9999;
ayer.gadgets--;
updateHUD();
}
}
function useGadget() {
if (player.gadgets <= 0) return;
if (config.side === "attacker") {
const target = getLookedBreachable();
if (target) {
destroyBreachable(target);
player.gadgets--;
updateHUD();
}
} else {
// Defender Stim / Armor Plate heal
player.hp = Math.min(125, player.hp + 35);
player.gadgets--;
updateHUD();
}
}
function destroyBreachable(b) {
b.intact = false;
scene.remove(b.mesh);
const idx = colliders.indexOf(b.col);
if (idx !== -1) colliders.splice(idx, 1);
spawnDebris(b.mesh.position, 0x92400e, 18);
}
function spawnDebris(pos, color, count) {
for (let i = 0; i < count; i++) {
const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), new THREE.MeshBasicMaterial({ color }));
p.position.copy(pos);
scene.add(p);
particles.push({
mesh: p,
vel: new THREE.Vector3((Math.random() - 0.5) * 6, Math.random() * 5, (Math.random() - 0.5) * 6),
life: 0.9
});
}
}
// SHOOTING & HIT DETECTION
function tryFire() {
const w = player.weapons[player.slot];
const now = performance.now();
const delay = 60000 / w.rpm;
if (player.reloading || now - player.lastShot < delay) return;
if (w.ammo <= 0) { reloadWeapon(); return; }
w.ammo--;
player.lastShot = now;
player.pitch = Math.min(1.45, player.pitch + w.recoil * (player.ads ? 0.65 : 1));
gunGroup.position.z += 0.04;
updateHUD();
for (let p = 0; p < w.pellets; p++) {
const spread = w.spread * (player.ads ? 0.35 : 1);
const dir = new THREE.Vector3(
(Math.random() - 0.5) * spread,
(Math.random() - 0.5) * spread,
-1
).normalize().applyQuaternion(camera.quaternion);
const ray = new THREE.Raycaster(camera.position, dir, 0.1, 90);
let closestDist = 90;
let hitEnemy = null;
let isHeadshot = false;
// Check walls
const wallHits = ray.intersectObjects(colliders.map(c => c.mesh));
if (wallHits.length > 0) {
closestDist = wallHits[0].distance;
spawnDebris(wallHits[0].point, 0xfbbf24, 2);
const bHit = breachMeshes.find(b => b.intact && !b.reinforced && b.mesh === wallHits[0].object);
if (bHit) {
bHit.hp -= w.dmg;
if (bHit.hp <= 0) destroyBreachable(bHit);
}
}
// Check enemies
enemies.forEach(en => {
if (!en.alive) return;
const headHit = ray.intersectObject(en.head);
if (headHit.length > 0 && headHit[0].distance < closestDist) {
closestDist = headHit[0].distance;
hitEnemy = en;
isHeadshot = true;
}
const bodyHit = ray.intersectObject(en.torso);
if (bodyHit.length > 0 && bodyHit[0].distance < closestDist) {
closestDist = bodyHit[0].distance;
hitEnemy = en;
isHeadshot = false;
}
});
if (hitEnemy) {
hitEnemy.hp -= isHeadshot ? w.dmg * 3.5 : w.dmg;
spawnDebris(hitEnemy.group.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xef4444, 5);
if (hitEnemy.hp <= 0) {
hitEnemy.alive = false;
scene.remove(hitEnemy.group);
updateHUD();
}
}
}
}
// PHYSICS & COLLISION (SUPPORTS STAIRS & 2 FLOORS)
function updatePlayer(dt) {
if (!player.alive) return;
if (mouseDown && player.weapons[player.slot].auto) tryFire();
const eyeHeight = player.crouching ? 1.05 : 1.7;
const speed = player.crouching ? 3.2 : (keys["ShiftLeft"] ? 7.4 : 5.0);
const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
const move = new THREE.Vector3();
if (keys["KeyW"]) move.add(forward);
if (keys["KeyS"]) move.sub(forward);
if (keys["KeyD"]) move.add(right);
if (keys["KeyA"]) move.sub(right);
if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed);
player.vel.x = move.x;
player.vel.z = move.z;
if (keys["Space"] && player.onGround) {
player.vel.y = 6.2;
player.onGround = false;
}
player.vel.y -= 18 * dt;
// Move X & Z with step-up support for stairs
const r = 0.38;
player.pos.x += player.vel.x * dt;
resolveHorizontal(r, eyeHeight);
player.pos.z += player.vel.z * dt;
resolveHorizontal(r, eyeHeight);
// Move Y
player.pos.y += player.vel.y * dt;
player.onGround = false;
const feetY = player.pos.y - eyeHeight;
for (const c of colliders) {
if (player.pos.x + r > c.minX && player.pos.x - r < c.maxX && player.pos.z + r > c.minZ && player.pos.z - r < c.maxZ) {
if (feetY <= c.maxY && feetY >= c.maxY - 0.55 && player.vel.y <= 0) {
player.pos.y = c.maxY + eyeHeight;
player.vel.y = 0;
player.onGround = true;
} else if (player.pos.y + 0.15 >= c.minY && feetY < c.minY && player.vel.y > 0) {
player.pos.y = c.minY - 0.15;
player.vel.y = 0;
}
}
}
// Camera & ADS Smoothness
camera.position.copy(player.pos);
camera.rotation.order = "YXZ";
camera.rotation.y = player.yaw;
camera.rotation.x = player.pitch;
const targetFov = player.ads ? player.weapons[player.slot].adsFov : 75;
camera.fov += (targetFov - camera.fov) * 14 * dt;
camera.updateProjectionMatrix();
const targetGunX = player.ads ? 0 : 0.24;
const targetGunY = player.ads ? -0.145 : -0.22;
const targetGunZ = player.ads ? -0.34 : -0.45;
gunGroup.position.x += (targetGunX - gunGroup.position.x) * 15 * dt;
gunGroup.position.y += (targetGunY - gunGroup.position.y) * 15 * dt;
gunGroup.position.z += (targetGunZ - gunGroup.position.z) * 15 * dt;
document.getElementById("crosshair").className = player.ads ? "ads" : "";
document.getElementById("hud-floor").textContent = player.pos.y > 3.8 ? "FLOOR: 2F" : "FLOOR: 1F";
// Breach Prompt
const b = getLookedBreachable();
const prompt = document.getElementById("prompt");
if (b) {
prompt.style.display = "block";
if (config.side === "attacker") {
prompt.textContent = b.reinforced ? "REINFORCED WALL (HARD BREACH REQUIRED)" : "[F] BREACH SURFACE";
} else {
prompt.textContent = b.reinforced ? "SURFACE REINFORCED" : [F] REINFORCE SURFACE (${player.gadgets} LEFT);
}
} else {
prompt.style.display = "none";
}
}
function resolveHorizontal(r, eyeHeight) {
const feetY = player.pos.y - eyeHeight;
for (const c of colliders) {
if (player.pos.x + r > c.minX && player.pos.x - r < c.maxX && player.pos.z + r > c.minZ && player.pos.z - r < c.maxZ) {
if (player.pos.y > c.minY + 0.1 && feetY < c.maxY - 0.05) {
// Auto step-up for stairs (height <= 0.45)
if (c.maxY - feetY <= 0.45) {
player.pos.y = c.maxY + eyeHeight;
player.onGround = true;
continue;
}
const overlapX1 = (player.pos.x + r) - c.minX;
const overlapX2 = c.maxX - (player.pos.x - r);
const overlapZ1 = (player.pos.z + r) - c.minZ;
const overlapZ2 = c.maxZ - (player.pos.z - r);
const minOverlap = Math.min(overlapX1, overlapX2, overlapZ1, overlapZ2);
if (minOverlap === overlapX1) player.pos.x = c.minX - r;
else if (minOverlap === overlapX2) player.pos.x = c.maxX + r;
else if (minOverlap === overlapZ1) player.pos.z = c.minZ - r;
else player.pos.z = c.maxZ + r;
}
}
}
}
// ENEMY AI LOOP
function updateEnemies(dt) {
let aliveCount = 0;
enemies.forEach(en => {
if (!en.alive) return;
aliveCount++;
// Subtle tactical strafe
en.group.position.x += en.patrolDir * 1.1 * dt;
if (Math.abs(en.group.position.x) > 12) en.patrolDir *= -1;
en.group.lookAt(player.pos.x, en.group.position.y, player.pos.z);
// Line-of-Sight Check
const eyePos = en.group.position.clone().add(new THREE.Vector3(0, 1.5, 0));
const toPlayer = player.pos.clone().sub(eyePos);
const dist = toPlayer.length();
if (dist < 28 && player.alive) {
const ray = new THREE.Raycaster(eyePos, toPlayer.clone().normalize(), 0.2, dist);
const blocked = ray.intersectObjects(colliders.map(c => c.mesh)).length > 0;
if (!blocked) {
en.fireCooldown -= dt;
if (en.fireCooldown <= 0) {
en.fireCooldown = 1.1 + Math.random() * 0.7;
if (Math.random() < 0.48) {
player.hp = Math.max(0, player.hp - 14);
updateHUD();
if (player.hp <= 0) {
player.alive = false;
document.exitPointerLock();
alert("OPERATOR KIA — CLICK DEPLOY TO RETRY");
}
}
}
}
}
});
if (aliveCount === 0 && player.alive) {
player.alive = false;
document.exitPointerLock();
alert("ROUND WON — ALL HOSTILES ELIMINATED!");
}
}
function updateParticles(dt) {
for (let i = particles.length - 1; i >= 0; i--) {
const p = particles[i];
p.life -= dt;
p.vel.y -= 12 * dt;
p.mesh.position.addScaledVector(p.vel, dt);
if (p.life <= 0) {
scene.remove(p.mesh);
particles.splice(i, 1);
}
}
}
function updateHUD() {
const w = player.weapons[player.slot];
document.getElementById("hud-side").textContent = config.side.toUpperCase();
document.getElementById("hud-side").style.color = config.side === "attacker" ? "#fb923c" : "#38bdf8";
document.getElementById("hud-map").textContent = MAPS[config.map].name;
document.getElementById("hud-enemies").textContent = "HOSTILES: " + enemies.filter(e => e.alive).length;
document.getElementById("hud-hp").textContent = player.hp;
document.getElementById("hud-weapon-name").textContent = w.name;
document.getElementById("hud-ammo").textContent = w.ammo;
document.getElementById("hud-reserve").textContent = w.curReserve;
const gName = config.side === "attacker" ? "BREACH CHARGE" : "REINFORCEMENT / STIM";
document.getElementById("hud-gadget").textContent = GADGET: ${gName} (${player.gadgets});
}
function animate() {
requestAnimationFrame(animate);
const dt = Math.min(0.05, clock.getDelta());
if (isLocked && player.alive) {
updatePlayer(dt);
updateEnemies(dt);
}
updateParticles(dt);
renderer.render(scene, camera);
}
