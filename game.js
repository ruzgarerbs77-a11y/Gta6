
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// =====================================
// İSTANBUL SOKAKLARI - GAME.JS
// =====================================

// Hata ekranı
function showError(message) {
  const panel = document.createElement("div");
  panel.style.cssText =
    "position:fixed;z-index:99999;top:10px;left:10px;right:10px;padding:16px;background:#761d1d;color:white;font:14px Arial;border-radius:10px;white-space:pre-wrap";
  panel.textContent = "OYUN HATASI:\n" + message;
  document.body.appendChild(panel);
}

window.addEventListener("error", e => showError(e.message));
window.addEventListener("unhandledrejection", e =>
  showError(String(e.reason))
);

// Sahne
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc2c7);
scene.fog = new THREE.Fog(0x9bc2c7, 100, 360);

const camera = new THREE.PerspectiveCamera(
  65,
  innerWidth / innerHeight,
  0.1,
  700
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.getElementById("game").appendChild(renderer.domElement);

// Işıklar
scene.add(new THREE.HemisphereLight(0xdceeff, 0x655443, 2));

const sun = new THREE.DirectionalLight(0xffe2b5, 3);
sun.position.set(-80, 120, 60);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -150;
sun.shadow.camera.right = 150;
sun.shadow.camera.top = 150;
sun.shadow.camera.bottom = -150;
scene.add(sun);

// Materyaller
function material(color, roughness = 0.85) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness
  });
}

const M = {
  road: material(0x454b4b),
  pavement: material(0xb4a58d),
  cream: material(0xd9c8a7),
  red: material(0x985744),
  blue: material(0x597d85),
  green: material(0x667b5c),
  dark: material(0x292d2d),
  skin: material(0xb97d5b),
  glass: material(0x8db8bd, 0.25),
  gold: material(0xd8b96f),
  water: material(0x246b7b, 0.22)
};

function addBox(parent, x, y, z, w, h, d, mat) {
  const obj = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mat
  );
  obj.position.set(x, y, z);
  obj.castShadow = true;
  obj.receiveShadow = true;
  parent.add(obj);
  return obj;
}

function addCylinder(parent, x, y, z, r1, r2, h, mat, sides = 16) {
  const obj = new THREE.Mesh(
    new THREE.CylinderGeometry(r1, r2, h, sides),
    mat
  );
  obj.position.set(x, y, z);
  obj.castShadow = true;
  obj.receiveShadow = true;
  parent.add(obj);
  return obj;
}

function addSphere(parent, x, y, z, r, mat) {
  const obj = new THREE.Mesh(
    new THREE.SphereGeometry(r, 16, 12),
    mat
  );
  obj.position.set(x, y, z);
  obj.castShadow = true;
  parent.add(obj);
  return obj;
}

// =====================================
// ŞEHİR VE YOLLAR
// =====================================

addBox(scene, 0, -1.2, 0, 520, 2, 520, material(0x96866e));

// Ana yol
addBox(scene, 0, -0.05, 0, 18, 0.3, 430, M.road);
addBox(scene, -10, 0, 0, 3, 0.35, 430, M.pavement);
addBox(scene, 10, 0, 0, 3, 0.35, 430, M.pavement);

// Sahil ve deniz
addBox(scene, 0, -0.7, 210, 520, 1.2, 150, M.water);
addBox(scene, 0, 0, 135, 520, 0.5, 8, M.pavement);
addBox(scene, 0, 0, 145, 520, 0.5, 8, material(0xc6b89d));

// Yol çizgileri
for (let z = -200; z < 180; z += 12) {
  addBox(scene, 0, 0.13, z, 0.18, 0.03, 5, material(0xe5d8b6));
}

// Mahalle binaları
const buildingColors = [
  M.cream, M.red, M.blue, M.green,
  material(0xc6a77f), material(0x958878)
];

for (const side of [-1, 1]) {
  for (let z = -190; z < 130; z += 17) {
    for (let row = 0; row < 2; row++) {
      const x = side * (19 + row * 15);
      const height = 8 + Math.abs(Math.floor(z + row * 7) % 7);
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      scene.add(group);

      const color = buildingColors[
        Math.abs(Math.floor(z / 17) + row * 2) %
        buildingColors.length
      ];

      addBox(group, 0, height / 2, 0, 12, height, 13, color);
      addBox(group, 0, height + 0.2, 0, 12.5, 0.4, 13.5, M.dark);

      // Pencereler
      for (let y = 2; y < height - 1; y += 2.8) {
        for (const wx of [-3.5, 0, 3.5]) {
          addBox(group, wx, y, 6.58, 1.5, 1.7, 0.12, M.dark);
          addBox(group, wx, y, 6.67, 1.2, 1.4, 0.08, M.glass);
          addBox(group, wx, y - 0.85, 6.7, 1.55, 0.12, 0.12, M.cream);
        }
      }

      // Kapı
      addBox(group, 0, 1.1, 6.7, 1.5, 2.2, 0.18, material(0x50382a));

      // Çatı
      if (height > 11) {
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(8, 2, 4),
          material(0x754b3c)
        );
        roof.position.y = height + 1;
        roof.rotation.y = Math.PI / 4;
        group.add(roof);
      }
    }
  }
}

// =====================================
// GALATA KULESİ VE YOKUŞ
// =====================================

const hill = addBox(
  scene, -38, 4, 20, 48, 9, 100,
  material(0x877761)
);
hill.rotation.z = -0.13;

const ramp = addBox(
  scene, -17, 3, 20, 16, 0.6, 110, M.road
);
ramp.rotation.z = -0.13;

const tower = new THREE.Group();
tower.position.set(-50, 0, 5);
scene.add(tower);

addCylinder(tower, 0, 15, 0, 8, 8, 30, material(0xb7a58b), 32);
addCylinder(tower, 0, 31, 0, 8.5, 8.5, 1, M.dark, 32);
addCylinder(tower, 0, 34, 0, 6.7, 6.7, 5, material(0xa39279), 32);
addCylinder(tower, 0, 37, 0, 5.8, 5.8, 1, M.dark, 32);

const towerRoof = new THREE.Mesh(
  new THREE.ConeGeometry(6, 7, 32),
  material(0x51473d)
);
towerRoof.position.y = 41;
tower.add(towerRoof);

// Kule pencereleri
for (let i = 0; i < 24; i++) {
  const a = i * Math.PI / 12;
  addBox(
    tower,
    Math.sin(a) * 8.1,
    12,
    Math.cos(a) * 8.1,
    0.4, 1.5, 0.25,
    M.dark
  );
}

// =====================================
// CAMİLER
// =====================================

function createMosque(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  scene.add(g);

  addBox(g, 0, 3, 0, 16, 6, 12, M.cream);
  addCylinder(g, 0, 7, 0, 5.5, 5.5, 1.3, M.gold);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    material(0x8d9993)
  );
  dome.position.y = 7.5;
  g.add(dome);

  for (const xPos of [-6, 6]) {
    addCylinder(g, xPos, 10, 0, 0.3, 0.5, 13, M.cream);
    addCylinder(g, xPos, 17, 0, 0.25, 0.3, 0.7, M.gold);
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 1.5, 8),
      M.gold
    );
    tip.position.set(xPos, 18, 0);
    g.add(tip);
  }
}

createMosque(12, -100, 1.2);
createMosque(60, 75, 0.85);

// Ağaçlar
for (let i = 0; i < 50; i++) {
  const x = i % 2 ? 14 : -14;
  const z = -180 + i * 6;

  addCylinder(scene, x, 1.5, z, 0.25, 0.35, 3, material(0x68482f));
  addSphere(scene, x, 3.7, z, 1.8, material(0x47704a));
}

// =====================================
// EKLEMLİ KARAKTER
// =====================================

function createLimb(parent, x, y, z, length, radius, mat) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);
  parent.add(pivot);

  const part = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.85, radius, length, 12),
    mat
  );
  part.position.y = -length / 2;
  part.castShadow = true;
  pivot.add(part);

  addSphere(pivot, 0, -length, 0, radius, mat);
  return pivot;
}

function createCharacter(shirtColor, pantsColor) {
  const root = new THREE.Group();
  const hips = new THREE.Group();
  root.add(hips);

  addBox(hips, 0, 1.1, 0, 0.7, 0.4, 0.4, pantsColor);

  const torso = new THREE.Group();
  torso.position.y = 1.3;
  hips.add(torso);

  addBox(torso, 0, 0.3, 0, 0.85, 0.95, 0.45, shirtColor);
  addSphere(torso, 0, 0.95, 0, 0.29, M.skin);
  addSphere(torso, 0, 1.1, -0.02, 0.3, material(0x30251e));

  const leftArm = createLimb(torso, -0.52, 0.65, 0, 0.7, 0.14, M.skin);
  const rightArm = createLimb(torso, 0.52, 0.65, 0, 0.7, 0.14, M.skin);

  const leftLeg = createLimb(hips, -0.22, 0.95, 0, 0.8, 0.17, pantsColor);
  const rightLeg = createLimb(hips, 0.22, 0.95, 0, 0.8, 0.17, pantsColor);

  return {
    root,
    torso,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    phase: 0
  };
}

const player = createCharacter(
  material(0x315e78),
  material(0x30383b)
);

player.root.position.set(0, 0, 25);
scene.add(player.root);

// =====================================
// NPC KARAKTERLER
// =====================================

const npcData = [
  [-3, -5, "Cemil", "Mahalleye hoş geldin!"],
  [4, 35, "Hasan", "Sahil bugün çok güzel."],
  [-5, 85, "Murat", "Galata yokuşuna çık bakalım!"],
  [5, -65, "Ayşe", "İstanbul'un her köşesi ayrı güzel."],
  [-2, 115, "Balıkçı", "Taze balık var!"]
];

const npcs = npcData.map((data, i) => {
  const npc = createCharacter(
    material([0x98543d, 0x637d4c, 0xb18b42, 0x80617a, 0x456c7c][i]),
    material(0x343434)
  );

  npc.root.position.set(data[0], 0, data[1]);
  npc.name = data[2];
  npc.dialogue = data[3];
  scene.add(npc.root);
  return npc;
});

// =====================================
// TOFAŞ MODELİ
// =====================================

function createCar(color) {
  const g = new THREE.Group();
  const body = material(color);

  addBox(g, 0, 0.8, 0, 2.2, 0.7, 4.1, body);
  addBox(g, 0, 1.35, -0.25, 1.85, 0.7, 2.35, body);

  addBox(g, 0, 1.38, 0.98, 1.7, 0.5, 0.08, M.glass);
  addBox(g, 0, 1.38, -1.48, 1.7, 0.5, 0.08, M.glass);

  for (const x of [-1.05, 1.05]) {
    for (const z of [-1.35, 1.35]) {
      const wheel = addCylinder(
        g, x, 0.48, z, 0.42, 0.42, 0.22, M.dark, 20
      );
      wheel.rotation.z = Math.PI / 2;
    }
  }

  addBox(g, 0, 0.85, 2.08, 1.7, 0.16, 0.08, M.dark);
  addBox(g, 0, 0.85, -2.08, 1.7, 0.16, 0.08, M.dark);

  for (const x of [-0.75, 0.75]) {
    addBox(g, x, 0.95, 2.13, 0.35, 0.2, 0.08, M.gold);
  }

  return g;
}

const car = createCar(0x9c3027);
car.position.set(5, 0, 55);
scene.add(car);

const car2 = createCar(0x243d59);
car2.position.set(-5, 0, -110);
car2.rotation.y = Math.PI;
scene.add(car2);

// =====================================
// CG MOTOSİKLET
// =====================================

function createBike() {
  const g = new THREE.Group();

  for (const z of [-0.8, 0.8]) {
    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.1, 10, 20),
      M.dark
    );
    wheel.position.set(0, 0.4, z);
    wheel.rotation.y = Math.PI / 2;
    g.add(wheel);
  }

  addBox(g, 0, 0.9, 0, 0.35, 0.6, 0.9, material(0x9d2425));
  addBox(g, 0, 1.3, -0.1, 0.8, 0.12, 0.3, M.dark);
  addBox(g, 0, 1.05, 0.5, 0.45, 0.2, 0.3, M.gold);

  return g;
}

const bike = createBike();
bike.position.set(-2, 0, 52);
scene.add(bike);

// =====================================
// KONTROLLER
// =====================================

const joy = { x: 0, y: 0 };
let joystickActive = false;

const stick = document.getElementById("stick");
const knob = document.getElementById("knob");

if (stick && knob) {
  function moveJoystick(e) {
    const rect = stick.getBoundingClientRect();

    let x = e.clientX - rect.left - rect.width / 2;
    let y = e.clientY - rect.top - rect.height / 2;

    const max = 32;
    const length = Math.hypot(x, y);

    if (length > max) {
      x = x / length * max;
      y = y / length * max;
    }

    joy.x = x / max;
    joy.y = y / max;
    knob.style.transform = `translate(${x}px, ${y}px)`;
  }

  stick.addEventListener("pointerdown", e => {
    joystickActive = true;
    stick.setPointerCapture(e.pointerId);
    moveJoystick(e);
  });

  stick.addEventListener("pointermove", e => {
    if (joystickActive) moveJoystick(e);
  });

  function releaseJoystick() {
    joystickActive = false;
    joy.x = 0;
    joy.y = 0;
    knob.style.transform = "translate(0,0)";
  }

  stick.addEventListener("pointerup", releaseJoystick);
  stick.addEventListener("pointercancel", releaseJoystick);
}

// Klavye
const keys = {};

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === "e") interact();
  if (e.key.toLowerCase() === "f") toggleVehicle();
  if (e.key.toLowerCase() === "j") punch();
  if (e.code === "Space") jump();
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

// =====================================
// OYUNCU HAREKETİ
// =====================================

let velocity = new THREE.Vector3();
let attackTimer = 0;
let jumpVelocity = 0;
let grounded = true;

let nearestNPC = null;
let inVehicle = false;
let activeVehicle = null;

function notify(message) {
  const el = document.getElementById("toast");
  if (!el) return;

  el.textContent = message;
  el.style.opacity = "1";

  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => {
    el.style.opacity = "0";
  }, 2500);
}

function interact() {
  if (nearestNPC) {
    notify(nearestNPC.name + ": " + nearestNPC.dialogue);
  } else {
    notify("Yakında konuşabileceğin biri yok.");
  }
}

function punch() {
  if (attackTimer > 0 || inVehicle) return;

  attackTimer = 0.55;

  let hit = false;

  for (const npc of npcs) {
    if (player.root.position.distanceTo(npc.root.position) < 2.4) {
      const direction = npc.root.position
        .clone()
        .sub(player.root.position)
        .normalize();

      npc.root.position.add(direction.multiplyScalar(1.5));
      notify(npc.name + " darbe aldı!");
      hit = true;
      break;
    }
  }

  if (!hit) notify("Yumruk savurdun.");
}

function jump() {
  if (grounded && !inVehicle) {
    jumpVelocity = 8;
    grounded = false;
  }
}

function toggleVehicle() {
  if (inVehicle) {
    inVehicle = false;
    player.root.visible = true;
    player.root.position.copy(activeVehicle.position);
    player.root.position.x += 2;
    activeVehicle = null;
    notify("Araçtan indin.");
    return;
  }

  let best = null;
  let bestDistance = 4;

  for (const vehicle of [car, car2, bike]) {
    const distance = player.root.position.distanceTo(vehicle.position);

    if (distance < bestDistance) {
      bestDistance = distance;
      best = vehicle;
    }
  }

  if (best) {
    activeVehicle = best;
    inVehicle = true;
    player.root.visible = false;
    notify("Araca bindin. Joystick ile sür!");
  } else {
    notify("Araca binmek için yakınına gel.");
  }
}

// Buton bağlantıları
document.getElementById("action").onclick = interact;
document.getElementById("punch").onclick = punch;
document.getElementById("jump").onclick = jump;
document.getElementById("vehicle").onclick = toggleVehicle;

// =====================================
// KAMERA VE OYUN DÖNGÜSÜ
// =====================================

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  let forward =
    (keys.w || keys.arrowup ? 1 : 0) -
    (keys.s || keys.arrowdown ? 1 : 0) -
    joy.y;

  let sideways =
    (keys.d || keys.arrowright ? 1 : 0) -
    (keys.a || keys.arrowleft ? 1 : 0) +
    joy.x;

  const inputLength = Math.hypot(forward, sideways);

  if (inputLength > 1) {
    forward /= inputLength;
    sideways /= inputLength;
  }

  // Kamera yönüne göre hareket
  const camForward = new THREE.Vector3();
  camera.getWorldDirection(camForward);
  camForward.y = 0;
  camForward.normalize();

  const camRight = new THREE.Vector3(
    camForward.z, 0, -camForward.x
  );

  const movement = camForward.clone()
    .multiplyScalar(forward)
    .add(camRight.multiplyScalar(sideways));

  if (movement.lengthSq() > 0) movement.normalize();

  const speed = inVehicle ? 13 : 6;

  const targetVelocity = movement.clone().multiplyScalar(speed);

  velocity.x = THREE.MathUtils.damp(
    velocity.x, targetVelocity.x,
    inputLength ? 9 : 7, dt
  );

  velocity.z = THREE.MathUtils.damp(
    velocity.z, targetVelocity.z,
    inputLength ? 9 : 7, dt
  );

  // Karakterin yüz yönü
  if (movement.lengthSq() > 0 && forward >= -0.15) {
    const yaw = Math.atan2(movement.x, movement.z);

    let difference = Math.atan2(
      Math.sin(yaw - player.root.rotation.y),
      Math.cos(yaw - player.root.rotation.y)
    );

    player.root.rotation.y += difference * Math.min(1, dt * 10);
  }

  // Hareket
  if (inVehicle && activeVehicle) {
    activeVehicle.position.x += velocity.x * dt;
    activeVehicle.position.z += velocity.z * dt;
    activeVehicle.rotation.y = player.root.rotation.y;
    player.root.position.copy(activeVehicle.position);
  } else {
    player.root.position.x += velocity.x * dt;
    player.root.position.z += velocity.z * dt;

    player.root.position.x = THREE.MathUtils.clamp(
      player.root.position.x, -110, 110
    );

    player.root.position.z = THREE.MathUtils.clamp(
      player.root.position.z, -210, 175
    );

    // Zıplama fiziği
    if (!grounded) {
      player.root.position.y += jumpVelocity * dt;
      jumpVelocity -= 22 * dt;

      if (player.root.position.y <= 0) {
        player.root.position.y = 0;
        jumpVelocity = 0;
        grounded = true;
      }
    }
  }

  // Yürüme animasyonu
  const moving = inputLength > 0.1;
  player.phase += dt * (moving ? 9 : 2);

  const gait = Math.sin(player.phase) * (moving ? 0.65 : 0);

  // İleri ve geri adım ayrımı
  const backward = forward < -0.15;

  player.leftLeg.rotation.x = backward ? -gait : gait;
  player.rightLeg.rotation.x = backward ? gait : -gait;

  player.leftArm.rotation.x = backward ? gait * 0.5 : -gait * 0.5;
  player.rightArm.rotation.x = backward ? -gait * 0.5 : gait * 0.5;

  player.torso.rotation.x = THREE.MathUtils.damp(
    player.torso.rotation.x,
    moving ? -0.08 : 0,
    5,
    dt
  );

  // Yumruk animasyonu
  if (attackTimer > 0) {
    attackTimer -= dt;

    const progress = 1 - attackTimer / 0.55;
    const punchMotion = Math.sin(progress * Math.PI);

    player.rightArm.rotation.x = -punchMotion * 2.4;
    player.rightArm.rotation.z = -punchMotion * 0.3;
  } else {
    player.rightArm.rotation.z = THREE.MathUtils.damp(
      player.rightArm.rotation.z, 0, 10, dt
    );
  }

  // En yakın NPC
  nearestNPC = null;
  let nearestDistance = 3.5;

  for (const npc of npcs) {
    const distance = player.root.position.distanceTo(npc.root.position);

    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestNPC = npc;
    }
  }

  // HUD
  const actionButton = document.getElementById("action");
  const vehicleButton = document.getElementById("vehicle");
  const speedText = document.getElementById("speed");

  if (actionButton) {
    actionButton.textContent = nearestNPC ? "KONUŞ" : "ETKİLEŞ";
  }

  if (vehicleButton) {
    vehicleButton.textContent = inVehicle ? "İN" : "ARACA BİN";
  }

  if (speedText) {
    speedText.textContent =
      Math.round(Math.hypot(velocity.x, velocity.z) * 3.6) +
      " KM/H";
  }

  // Kamera takibi
  const cameraTarget = new THREE.Vector3(
    player.root.position.x,
    player.root.position.y + 5.2,
    player.root.position.z - 9
  );

  camera.position.lerp(
    cameraTarget,
    1 - Math.pow(0.001, dt)
  );

  camera.lookAt(
    player.root.position.x,
    player.root.position.y + 1.2,
    player.root.position.z
  );

  renderer.render(scene, camera);
}

// İlk kamera konumu
camera.position.set(0, 7, 16);
camera.lookAt(0, 1, 25);

// Başlat
try {
  animate();
} catch (error) {
  showError(error.stack || error.message);
}

// Ekran boyutu değişimi
window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

notify("İstanbul Sokakları yükleniyor!");
