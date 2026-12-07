import * as THREE from 'three';
import { createPersonaje, createPerrito, createPiedra, FALLING_OBJECTS } from './models/index.js';
import { detectDevice, createInputController } from './device.js';
import { createSoundEngine } from './audio.js';

// Constantes del escenario y balance del juego
const INITIAL_SCORE = 100;
const PLAYFIELD_HALF_WIDTH = 4.5;
const PLAYER_LIMIT_X = 4.05;
const SPAWN_X_LIMIT = 3.85;
const SPAWN_Y = 11.8;
const SACK_PLANE_Z = 0.5;
const BASE_FALL_SPEED = 3.2;
const DOG_PENALTY = 10;
const DOG_TRACK_Z = 0.08;
const DOG_LIMIT_X = PLAYFIELD_HALF_WIDTH + 2.2;
const STORAGE_BEST_KEY = 'granrat_best_caught_v1';

// Referencias DOM
const canvas = document.getElementById('game-canvas');
const scoreCardEl = document.getElementById('score-card');
const scoreValueEl = document.getElementById('score-value');
const scoreBarFillEl = document.getElementById('score-bar-fill');
const caughtValueEl = document.getElementById('caught-value');
const speedValueEl = document.getElementById('speed-value');
const streakValueEl = document.getElementById('streak-value');
const hudDeviceBadgeEl = document.getElementById('hud-device-badge');
const floatingLayerEl = document.getElementById('floating-layer');

const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnMute = document.getElementById('btn-mute');
const btnPause = document.getElementById('btn-pause');

const overlayStart = document.getElementById('overlay-start');
const overlayPause = document.getElementById('overlay-pause');
const overlayGameOver = document.getElementById('overlay-gameover');

const startDeviceLabelEl = document.getElementById('start-device-label');
const startControlsDescEl = document.getElementById('start-controls-desc');
const objectsLegendEl = document.getElementById('objects-legend');

const btnStart = document.getElementById('btn-start');
const btnResume = document.getElementById('btn-resume');
const btnRestartPause = document.getElementById('btn-restart-pause');
const btnRestart = document.getElementById('btn-restart');

const finalCaughtEl = document.getElementById('final-caught');
const finalSpeedEl = document.getElementById('final-speed');
const finalStreakEl = document.getElementById('final-streak');
const finalRecordEl = document.getElementById('final-record');

// Audio y controles
const sound = createSoundEngine();
let gameState = 'idle'; // 'idle' | 'playing' | 'paused' | 'gameover'

const input = createInputController({
  leftBtn: btnLeft,
  rightBtn: btnRight,
  onPause: () => {
    if (gameState === 'playing') pauseGame();
    else if (gameState === 'paused') resumeGame();
  },
  onConfirm: () => {
    if (gameState === 'idle') startGame();
    else if (gameState === 'paused') resumeGame();
    else if (gameState === 'gameover') startGame();
  },
});

// =========================================================
// ESCENA, CÁMARA Y RENDERER
// =========================================================
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdce9f7, 22, 54);

// Cielo degradado procedural en textura de fondo
function createSkyTexture() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#1e3c6e');
  grad.addColorStop(0.45, '#4b86c4');
  grad.addColorStop(0.78, '#a9d0ee');
  grad.addColorStop(1.0, '#f3d9b8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
scene.background = createSkyTexture();

const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
const baseCamTarget = new THREE.Vector3(0, 3.6, 0);
const baseCamPos = new THREE.Vector3(0, 5.2, 11.8);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

// Iluminación
const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x4b433b, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff1dd, 2.2);
sunLight.position.set(6, 14, 8);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 36;
sunLight.shadow.camera.left = -8;
sunLight.shadow.camera.right = 8;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -4;
sunLight.shadow.bias = -0.0008;
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight(0x7ec4ff, 0.65);
rimLight.position.set(-7, 6, -6);
scene.add(rimLight);

// =========================================================
// ENTORNO 3D (CALLE, ACERA, EDIFICIOS Y NUBES)
// =========================================================
function buildEnvironment() {
  const envGroup = new THREE.Group();

  // Suelo amplio tipo plaza/calle
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x3b424c,
    roughness: 0.92,
    metalness: 0.04,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  envGroup.add(ground);

  // Franja de juego delimitada (carril)
  const laneMat = new THREE.MeshStandardMaterial({
    color: 0x4c5563,
    roughness: 0.85,
  });
  const lane = new THREE.Mesh(
    new THREE.BoxGeometry(PLAYFIELD_HALF_WIDTH * 2 + 0.5, 0.04, 3.2),
    laneMat
  );
  lane.position.set(0, 0.02, 0.2);
  lane.receiveShadow = true;
  envGroup.add(lane);

  // Líneas discontinuas sutiles en el suelo
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe3b34c, roughness: 0.8 });
  for (let x = -4; x <= 4; x += 1.6) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.01, 0.14), stripeMat);
    stripe.position.set(x, 0.045, 0.5);
    stripe.receiveShadow = true;
    envGroup.add(stripe);
  }

  // Bordillos / postes laterales que marcan los límites del jugador
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x737d8c, roughness: 0.8 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0xd97757, roughness: 0.55 });
  for (const side of [-1, 1]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 3.4), curbMat);
    curb.position.set(side * (PLAYFIELD_HALF_WIDTH + 0.35), 0.08, 0.2);
    curb.castShadow = true;
    curb.receiveShadow = true;
    envGroup.add(curb);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.9, 12), postMat);
    post.position.set(side * (PLAYFIELD_HALF_WIDTH + 0.35), 0.5, 0.5);
    post.castShadow = true;
    envGroup.add(post);
  }

  // Acera trasera y casas/edificios estilizados en el fondo
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(40, 0.18, 5),
    new THREE.MeshStandardMaterial({ color: 0x6c7582, roughness: 0.88 })
  );
  sidewalk.position.set(0, 0.09, -4.2);
  sidewalk.receiveShadow = true;
  envGroup.add(sidewalk);

  const buildingColors = [0x8c5a46, 0x5c6d82, 0x9b7e5b, 0x6c5b7b, 0x567568, 0x7d6b5d];
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xf6e2a1,
    emissive: 0x5a4618,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });

  for (let i = 0; i < 9; i++) {
    const bw = 2.2 + (i % 3) * 0.55;
    const bh = 3.8 + ((i * 7) % 5) * 1.1;
    const bd = 2.6;
    const bx = -13 + i * 3.25;
    const bz = -7.8 - (i % 2) * 1.4;

    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      new THREE.MeshStandardMaterial({
        color: buildingColors[i % buildingColors.length],
        roughness: 0.85,
      })
    );
    bldg.position.set(bx, bh / 2, bz);
    bldg.receiveShadow = true;
    envGroup.add(bldg);

    // Ventanas decorativas
    const rows = Math.floor(bh / 1.3);
    for (let r = 0; r < rows; r++) {
      for (const wx of [-bw * 0.24, bw * 0.24]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55), windowMat);
        win.position.set(bx + wx, 1.1 + r * 1.2, bz + bd / 2 + 0.02);
        envGroup.add(win);
      }
    }
  }

  scene.add(envGroup);

  // Nubes 3D suaves derivando en lo alto
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
  });

  for (let i = 0; i < 6; i++) {
    const cloud = new THREE.Group();
    const puffs = 3 + (i % 2);
    for (let p = 0; p < puffs; p++) {
      const r = 0.75 + ((p + i) % 3) * 0.25;
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.scale.set(1.3, 0.72, 0.9);
      puff.position.set((p - 1) * 0.85, (p % 2) * 0.22, 0);
      cloud.add(puff);
    }
    cloud.position.set(-12 + i * 5.2, 10.2 + (i % 3) * 1.3, -6 - (i % 2) * 3);
    cloud.userData.speed = 0.22 + (i % 3) * 0.08;
    scene.add(cloud);
    clouds.push(cloud);
  }

  return { clouds };
}

const { clouds } = buildEnvironment();

// =========================================================
// JUGADOR (ANCIANO CON SACO)
// =========================================================
const player = createPersonaje({ withSack: true });
player.position.set(0, 0, 0);
scene.add(player);

const playerRig = player.userData.rig;
playerRig.setHoldingSack(true);
playerRig.setSackVisible(true);

let playerX = 0;
let playerVx = 0;
let gestureTimer = 0;
let currentMood = 'neutral';

function setPlayerMood(mood, duration = 0) {
  currentMood = mood;
  gestureTimer = duration;
  playerRig.setGesture(mood);
}

// =========================================================
// OBJETOS QUE CAEN Y PARTÍCULAS
// =========================================================
const fallingItems = [];
const particles = [];
const totalObjectWeight = FALLING_OBJECTS.reduce((sum, obj) => sum + obj.weight, 0);

const PIEDRA_DEF = {
  id: 'piedra',
  name: 'Piedra',
  points: 0,
  scale: 1.0,
  radius: 0.28,
  speedFactor: 1.06,
  color: '#9ca3af',
  isStone: true,
  create: createPiedra,
};

// Geometría compartida para los indicadores de caída en el suelo
const shadowRingGeo = new THREE.RingGeometry(0.24, 0.34, 24);
const shadowDiscGeo = new THREE.CircleGeometry(0.24, 24);
const particleGeo = new THREE.SphereGeometry(0.065, 8, 8);

function pickFallingDef() {
  let r = Math.random() * totalObjectWeight;
  for (const def of FALLING_OBJECTS) {
    r -= def.weight;
    if (r <= 0) return def;
  }
  return FALLING_OBJECTS[0];
}

function createCenteredModel(def) {
  const wrapper = new THREE.Group();
  const model = def.create();
  model.scale.setScalar(def.scale);
  model.updateMatrixWorld(true);

  // Centramos el modelo alrededor de (0, 0, 0) para giro y colisión precisos
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);

  wrapper.add(model);
  // Propagar referencia de aspas si es el ventilador
  if (model.userData && model.userData.blades) {
    wrapper.userData.blades = model.userData.blades;
  }
  return wrapper;
}

let lastSpawnX = 0;

function spawnFallingObject(forcedDef = null, forcedX = null) {
  const def = forcedDef || pickFallingDef();
  const mesh = createCenteredModel(def);

  // Evitar saltos imposibles cuando el juego va muy rápido
  const maxStep = Math.max(3.6, 7.6 - (speedMultiplier - 1) * 1.1);
  let x = forcedX !== null ? forcedX : (Math.random() * 2 - 1) * SPAWN_X_LIMIT;
  if (forcedX === null && Math.abs(x - lastSpawnX) > maxStep) {
    x = lastSpawnX + Math.sign(x - lastSpawnX) * maxStep;
    x = Math.max(-SPAWN_X_LIMIT, Math.min(SPAWN_X_LIMIT, x));
  }
  lastSpawnX = x;

  // Movimiento alocado al aumentar la velocidad
  const crazyFactor = Math.max(0, speedMultiplier - 1.28);
  const swayAmp = !def.isStone && crazyFactor > 0
    ? Math.min(1.45, crazyFactor * 0.72) * (0.65 + Math.random() * 0.55)
    : 0;
  const swayFreq = 2.4 + Math.random() * 2.4 + crazyFactor * 0.6;
  const spinBoost = 1 + crazyFactor * 1.1;

  mesh.position.set(x, SPAWN_Y, SACK_PLANE_Z);
  mesh.rotation.set(
    (Math.random() - 0.5) * 0.5,
    Math.random() * Math.PI * 2,
    (Math.random() - 0.5) * 0.4
  );
  scene.add(mesh);

  // Indicador en el suelo bajo el objeto
  const marker = new THREE.Group();
  marker.position.set(x, 0.05, SACK_PLANE_Z);

  const ringMat = new THREE.MeshBasicMaterial({
    color: def.color,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(shadowRingGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  marker.add(ring);

  const discMat = new THREE.MeshBasicMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
  });
  const disc = new THREE.Mesh(shadowDiscGeo, discMat);
  disc.rotation.x = -Math.PI / 2;
  marker.add(disc);

  scene.add(marker);

  fallingItems.push({
    def,
    mesh,
    marker,
    ringMat,
    discMat,
    baseX: x,
    x,
    y: SPAWN_Y,
    z: SACK_PLANE_Z,
    swayAmp,
    swayFreq,
    swayPhase: Math.random() * Math.PI * 2,
    age: 0,
    spinX: (Math.random() - 0.5) * 2.2 * spinBoost,
    spinY: (Math.random() - 0.5) * 2.6 * spinBoost,
    spinZ: (Math.random() - 0.5) * 1.8 * spinBoost,
  });
}

function spawnBurst(pos, colorHex, count = 12, upward = 1) {
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 1,
    });
    const p = new THREE.Mesh(particleGeo, mat);
    p.position.copy(pos);
    scene.add(p);

    const angle = Math.random() * Math.PI * 2;
    const speed = 1.4 + Math.random() * 2.8;
    particles.push({
      mesh: p,
      mat,
      vx: Math.cos(angle) * speed,
      vy: (1.6 + Math.random() * 2.6) * upward,
      vz: Math.sin(angle) * speed * 0.7,
      life: 0.55 + Math.random() * 0.25,
      maxLife: 0.8,
    });
  }
}

function clearFallingObjects() {
  while (fallingItems.length > 0) {
    const item = fallingItems.pop();
    scene.remove(item.mesh);
    scene.remove(item.marker);
    item.ringMat.dispose();
    item.discMat.dispose();
  }
}

function clearParticles() {
  while (particles.length > 0) {
    const p = particles.pop();
    scene.remove(p.mesh);
    p.mat.dispose();
  }
}

// =========================================================
// POPUPS FLOTANTES EN PANTALLA
// =========================================================
const projVec = new THREE.Vector3();

function showFloatingText(worldPos, text, variant = 'catch') {
  if (!floatingLayerEl) return;
  projVec.copy(worldPos);
  projVec.project(camera);

  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  const screenX = (projVec.x * 0.5 + 0.5) * width;
  const screenY = (-projVec.y * 0.5 + 0.5) * height;

  const el = document.createElement('div');
  el.className = `floating-popup ${variant}`;
  el.textContent = text;
  el.style.left = `${Math.max(60, Math.min(width - 60, screenX))}px`;
  el.style.top = `${Math.max(80, Math.min(height - 90, screenY))}px`;
  floatingLayerEl.appendChild(el);

  el.addEventListener('animationend', () => el.remove(), { once: true });
  setTimeout(() => {
    if (el.parentNode) el.remove();
  }, 1100);
}

// =========================================================
// PERRITO EN LA PISTA Y PIEDRAS PARA ASUSTARLO
// =========================================================
const dogMesh = createPerrito();
dogMesh.scale.setScalar(0.92);
dogMesh.visible = false;
scene.add(dogMesh);

const dogState = {
  active: false,
  scared: false,
  hitPlayer: false,
  x: -DOG_LIMIT_X,
  dir: 1,
  speed: 3.1,
  timer: 5.5,
};

let stoneSpawnTimer = 6.5;
let savedStones = 0;

function spawnDog() {
  const dir = Math.random() < 0.5 ? 1 : -1;
  dogState.active = true;
  dogState.scared = false;
  dogState.hitPlayer = false;
  dogState.dir = dir;
  dogState.x = -dir * DOG_LIMIT_X;
  dogState.speed = 2.8 + Math.min(2.4, (speedMultiplier - 1) * 0.85);
  dogMesh.position.set(dogState.x, 0, DOG_TRACK_Z);
  dogMesh.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  dogMesh.visible = true;
  sound.playDogBark();

  // Si el jugador ya tenía una piedra guardada, la usa automáticamente para asustarlo
  if (savedStones > 0) {
    savedStones -= 1;
    scareDog('¡Piedra automática!');
  }
}

function scareDog(label = '¡Perrito asustado!') {
  if (!dogState.active || dogState.scared) return;
  dogState.scared = true;
  // Sale corriendo hacia el lado más cercano fuera de la pista
  dogState.dir = dogState.x >= 0 ? 1 : -1;
  dogMesh.rotation.y = dogState.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  sound.playDogScare();
  setPlayerMood('feliz', 0.9);
  const dogPos = new THREE.Vector3(dogState.x, 0.5, DOG_TRACK_Z);
  spawnBurst(dogPos, 0x9ca3af, 12, 1.1);
  showFloatingText(dogPos.clone().add(new THREE.Vector3(0, 0.65, 0)), label, 'catch');
}

function resetDog() {
  dogState.active = false;
  dogState.scared = false;
  dogState.hitPlayer = false;
  dogState.timer = 5.5 + Math.random() * 3.5;
  dogMesh.visible = false;
  stoneSpawnTimer = 4.5 + Math.random() * 3;
  savedStones = 0;
}

// =========================================================
// ESTADO DEL JUEGO Y HUD
// =========================================================
let score = INITIAL_SCORE;
let caughtCount = 0;
let streak = 0;
let bestStreak = 0;
let speedMultiplier = 1;
let maxSpeedReached = 1;
let spawnTimer = 0.6;
let cameraShake = 0;
let bestRecord = Number(localStorage.getItem(STORAGE_BEST_KEY) || 0);

function computeSpeedMultiplier(caught) {
  if (caught <= 30) {
    return 1 + caught * 0.065;
  }
  return 1 + 30 * 0.065 + (caught - 30) * 0.032;
}

function computeSpawnInterval(caught) {
  return Math.max(0.62, 1.85 - caught * 0.038);
}

function updateHUD() {
  scoreValueEl.textContent = `${score}`;
  const pct = Math.max(0, Math.min(100, (score / INITIAL_SCORE) * 100));
  scoreBarFillEl.style.width = `${pct}%`;

  scoreBarFillEl.classList.remove('warn', 'danger');
  if (score <= 30) {
    scoreBarFillEl.classList.add('danger');
  } else if (score <= 60) {
    scoreBarFillEl.classList.add('warn');
  }

  caughtValueEl.textContent = `${caughtCount}`;
  speedValueEl.textContent = `${speedMultiplier.toFixed(1)}x`;
  if (streakValueEl) {
    streakValueEl.textContent = `${streak}`;
  }
}

function flashScoreLoss() {
  scoreCardEl.classList.remove('damage-flash');
  // Forzar reflow para reiniciar animación
  void scoreCardEl.offsetWidth;
  scoreCardEl.classList.add('damage-flash');
}

function buildLegend() {
  if (!objectsLegendEl) return;
  objectsLegendEl.innerHTML = '';
  for (const def of FALLING_OBJECTS) {
    const chip = document.createElement('div');
    chip.className = 'legend-item';
    chip.innerHTML = `
      <span class="legend-dot" style="background:${def.color}"></span>
      <span class="legend-name">${def.name}</span>
      <span class="legend-pts">-${def.points} pts</span>
    `;
    objectsLegendEl.appendChild(chip);
  }
}

function syncDeviceUI() {
  const device = detectDevice();
  document.body.classList.toggle('is-mobile', device.isMobile);
  if (hudDeviceBadgeEl) {
    hudDeviceBadgeEl.textContent = device.label;
  }
  if (startDeviceLabelEl) {
    startDeviceLabelEl.textContent = device.label;
  }
  if (startControlsDescEl) {
    startControlsDescEl.textContent = device.isMobile
      ? 'Usa los botones Izquierda y Derecha en pantalla para mover al anciano.'
      : 'Usa las teclas A y D (o las flechas ← / →) para mover al anciano.';
  }
}

function showOverlay(target) {
  overlayStart.classList.toggle('hidden', target !== 'start');
  overlayPause.classList.toggle('hidden', target !== 'pause');
  overlayGameOver.classList.toggle('hidden', target !== 'gameover');
}

function resetMatch() {
  clearFallingObjects();
  clearParticles();
  resetDog();
  if (floatingLayerEl) floatingLayerEl.innerHTML = '';

  score = INITIAL_SCORE;
  caughtCount = 0;
  streak = 0;
  bestStreak = 0;
  speedMultiplier = 1;
  maxSpeedReached = 1;
  spawnTimer = 0.45;
  cameraShake = 0;

  playerX = 0;
  playerVx = 0;
  player.position.x = 0;
  playerRig.setMoveSpeed(0);
  setPlayerMood('neutral', 0);

  input.reset();
  updateHUD();
}

function startGame() {
  resetMatch();
  gameState = 'playing';
  showOverlay(null);
  sound.playStart();
  // Lanzar el primer objeto casi de inmediato
  spawnFallingObject();
  spawnTimer = computeSpawnInterval(0);
}

function pauseGame() {
  if (gameState !== 'playing') return;
  gameState = 'paused';
  input.reset();
  showOverlay('pause');
}

function resumeGame() {
  if (gameState !== 'paused') return;
  gameState = 'playing';
  showOverlay(null);
}

function triggerGameOver() {
  gameState = 'gameover';
  input.reset();
  setPlayerMood('triste', 0);
  sound.playGameOver();

  if (caughtCount > bestRecord) {
    bestRecord = caughtCount;
    try {
      localStorage.setItem(STORAGE_BEST_KEY, String(bestRecord));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  finalCaughtEl.textContent = `${caughtCount}`;
  finalSpeedEl.textContent = `${maxSpeedReached.toFixed(1)}x`;
  finalStreakEl.textContent = `${bestStreak}`;
  finalRecordEl.textContent = `${bestRecord}`;
  showOverlay('gameover');
}

// Eventos de botones UI
btnStart.addEventListener('click', startGame);
btnResume.addEventListener('click', resumeGame);
btnRestartPause.addEventListener('click', startGame);
btnRestart.addEventListener('click', startGame);

btnPause.addEventListener('click', () => {
  if (gameState === 'playing') pauseGame();
  else if (gameState === 'paused') resumeGame();
});

btnMute.addEventListener('click', () => {
  const muted = sound.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
  btnMute.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar sonido');
});

// =========================================================
// CÁMARA RESPONSIVE Y RESIZE
// =========================================================
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = Math.max(0.35, w / Math.max(1, h));

  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);

  // En pantallas verticales (celular), alejamos la cámara para ver todo el ancho jugable
  if (aspect < 1.05) {
    const scaleFactor = 1.05 / Math.max(aspect, 0.48);
    baseCamPos.set(0, 5.2 + (scaleFactor - 1) * 1.4, 11.8 * scaleFactor);
    baseCamTarget.set(0, 3.3, 0);
  } else {
    baseCamPos.set(0, 5.2, 11.8);
    baseCamTarget.set(0, 3.6, 0);
  }

  syncDeviceUI();
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);

// =========================================================
// BUCLE PRINCIPAL DEL JUEGO
// =========================================================
const clock = new THREE.Clock();
const sackWorldPos = new THREE.Vector3();

function updatePlaying(dt) {
  // 1. Movimiento horizontal del anciano
  const axis = input.getAxis();
  const maxPlayerSpeed = 7.8 + Math.min(3.5, (speedMultiplier - 1) * 1.4);
  const targetVx = axis * maxPlayerSpeed;
  const accel = axis !== 0 ? 18 : 22;
  playerVx += (targetVx - playerVx) * Math.min(1, dt * accel);

  playerX += playerVx * dt;
  if (playerX < -PLAYER_LIMIT_X) {
    playerX = -PLAYER_LIMIT_X;
    playerVx = 0;
  } else if (playerX > PLAYER_LIMIT_X) {
    playerX = PLAYER_LIMIT_X;
    playerVx = 0;
  }

  player.position.x = playerX;
  playerRig.setMoveSpeed(playerVx / maxPlayerSpeed);

  // Temporizador de gesto de emoción
  if (gestureTimer > 0) {
    gestureTimer -= dt;
    if (gestureTimer <= 0 && currentMood !== 'neutral') {
      setPlayerMood('neutral', 0);
    }
  }

  // 2. Aparición de objetos desde el cielo (y de dos en dos al subir la velocidad)
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnFallingObject();
    const doubleChance = speedMultiplier >= 1.25
      ? Math.min(0.48, (speedMultiplier - 1.15) * 0.28)
      : 0;
    if (Math.random() < doubleChance) {
      const offset = (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.4);
      const secondX = Math.max(-SPAWN_X_LIMIT, Math.min(SPAWN_X_LIMIT, lastSpawnX + offset));
      spawnFallingObject(null, secondX);
    }
    spawnTimer = computeSpawnInterval(caughtCount);
  }

  // Aparición de piedras del cielo para asustar al perrito
  stoneSpawnTimer -= dt;
  if (stoneSpawnTimer <= 0) {
    spawnFallingObject(PIEDRA_DEF);
    stoneSpawnTimer = dogState.active ? 3.2 + Math.random() * 2.2 : 6.5 + Math.random() * 4.0;
  }

  // Perrito cruzando la pista
  if (!dogState.active) {
    dogState.timer -= dt;
    if (dogState.timer <= 0) {
      spawnDog();
    }
  } else {
    const moveSpeed = dogState.scared ? dogState.speed * 2.6 : dogState.speed;
    dogState.x += dogState.dir * moveSpeed * dt;
    dogMesh.position.x = dogState.x;
    if (dogMesh.userData && dogMesh.userData.dog) {
      dogMesh.userData.dog.update(dt, clock.elapsedTime, speedMultiplier, dogState.scared);
    }

    if (!dogState.scared && !dogState.hitPlayer && Math.abs(dogState.x - playerX) < 0.72) {
      dogState.hitPlayer = true;
      score = Math.max(0, score - DOG_PENALTY);
      streak = 0;
      cameraShake = 0.34;
      setPlayerMood('triste', 1.1);
      sound.playDogBark();
      sound.playMiss(DOG_PENALTY);
      flashScoreLoss();

      const hitPos = new THREE.Vector3(playerX, 0.55, DOG_TRACK_Z);
      spawnBurst(hitPos, 0xef4444, 14, 0.95);
      showFloatingText(
        hitPos.clone().add(new THREE.Vector3(0, 0.7, 0)),
        `-${DOG_PENALTY} pts (¡Perrito!)`,
        'miss'
      );
      updateHUD();

      if (score <= 0) {
        triggerGameOver();
        return;
      }
    }

    if (Math.abs(dogState.x) > DOG_LIMIT_X + 0.5) {
      dogState.active = false;
      dogMesh.visible = false;
      dogState.timer = Math.max(4.5, 9.5 - (speedMultiplier - 1) * 1.4) + Math.random() * 4;
    }
  }

  // Posición exacta de la boca del saco en mundo
  playerRig.getSackWorldPosition(sackWorldPos);

  // 3. Actualizar objetos cayendo y colisiones
  for (let i = fallingItems.length - 1; i >= 0; i--) {
    const item = fallingItems[i];
    const fallSpeed = BASE_FALL_SPEED * speedMultiplier * item.def.speedFactor;
    item.age += dt;
    item.y -= fallSpeed * dt;

    if (item.swayAmp > 0) {
      const nextX = item.baseX + Math.sin(item.age * item.swayFreq + item.swayPhase) * item.swayAmp;
      item.x = Math.max(-SPAWN_X_LIMIT, Math.min(SPAWN_X_LIMIT, nextX));
    }

    item.mesh.position.set(item.x, item.y, item.z);
    item.marker.position.x = item.x;
    item.mesh.rotation.x += item.spinX * dt;
    item.mesh.rotation.y += item.spinY * dt;
    item.mesh.rotation.z += item.spinZ * dt;

    if (item.mesh.userData && item.mesh.userData.blades) {
      item.mesh.userData.blades.rotation.z -= dt * 9;
    }

    // Actualizar sombra/anillo indicador en el suelo
    const heightRatio = Math.max(0, Math.min(1, 1 - item.y / SPAWN_Y));
    const markerScale = 0.65 + heightRatio * 0.75;
    item.marker.scale.setScalar(markerScale);
    item.ringMat.opacity = 0.25 + heightRatio * 0.65;
    item.discMat.opacity = 0.12 + heightRatio * 0.35;

    // Comprobar captura con la boca del saco
    const inCatchY = item.y >= sackWorldPos.y - 0.36 && item.y <= sackWorldPos.y + 0.56;
    const catchRadiusX = 0.62 + item.def.radius * 0.42;
    const inCatchX = Math.abs(item.x - sackWorldPos.x) <= catchRadiusX;

    if (inCatchY && inCatchX) {
      if (item.def.isStone) {
        playerRig.triggerCatchImpulse();
        if (dogState.active && !dogState.scared) {
          scareDog('¡Piedra al perrito!');
        } else {
          savedStones = Math.min(3, savedStones + 1);
          setPlayerMood('alegre', 0.7);
          sound.playCatch(1);
          spawnBurst(sackWorldPos, 0x9ca3af, 10, 1.0);
          showFloatingText(
            sackWorldPos.clone().add(new THREE.Vector3(0, 0.55, 0)),
            `🪨 ¡Piedra lista! (${savedStones})`,
            'catch'
          );
        }

        scene.remove(item.mesh);
        scene.remove(item.marker);
        item.ringMat.dispose();
        item.discMat.dispose();
        fallingItems.splice(i, 1);
        continue;
      }

      caughtCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;

      speedMultiplier = computeSpeedMultiplier(caughtCount);
      if (speedMultiplier > maxSpeedReached) maxSpeedReached = speedMultiplier;

      playerRig.triggerCatchImpulse();
      setPlayerMood(streak >= 3 ? 'feliz' : 'alegre', 0.9);
      sound.playCatch(streak);
      spawnBurst(sackWorldPos, 0xfbbf24, 14, 1.15);
      showFloatingText(
        sackWorldPos.clone().add(new THREE.Vector3(0, 0.55, 0)),
        `¡Atrapado! ${item.def.name}`,
        'catch'
      );

      scene.remove(item.mesh);
      scene.remove(item.marker);
      item.ringMat.dispose();
      item.discMat.dispose();
      fallingItems.splice(i, 1);

      updateHUD();
      continue;
    }

    // Comprobar si cayó al suelo (no atrapado -> resta puntos; la piedra no penaliza)
    const groundHitY = Math.max(0.18, item.def.radius * 0.55);
    if (item.y <= groundHitY) {
      if (item.def.isStone) {
        const impactPos = new THREE.Vector3(item.x, 0.2, item.z);
        spawnBurst(impactPos, 0x9ca3af, 6, 0.6);
        scene.remove(item.mesh);
        scene.remove(item.marker);
        item.ringMat.dispose();
        item.discMat.dispose();
        fallingItems.splice(i, 1);
        continue;
      }

      score = Math.max(0, score - item.def.points);
      streak = 0;
      cameraShake = Math.min(0.42, 0.16 + item.def.points * 0.009);

      setPlayerMood('triste', 1.1);
      sound.playMiss(item.def.points);
      flashScoreLoss();

      const impactPos = new THREE.Vector3(item.x, 0.2, item.z);
      spawnBurst(impactPos, 0xef4444, 12, 0.85);
      showFloatingText(
        impactPos.clone().add(new THREE.Vector3(0, 0.6, 0)),
        `-${item.def.points} pts (${item.def.name})`,
        'miss'
      );

      scene.remove(item.mesh);
      scene.remove(item.marker);
      item.ringMat.dispose();
      item.discMat.dispose();
      fallingItems.splice(i, 1);

      updateHUD();

      if (score <= 0) {
        triggerGameOver();
        break;
      }
    }
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      p.mat.dispose();
      particles.splice(i, 1);
      continue;
    }
    p.vy -= 9.2 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
    p.mesh.position.z += p.vz * dt;
    const alpha = Math.max(0, p.life / p.maxLife);
    p.mat.opacity = alpha;
    p.mesh.scale.setScalar(0.5 + alpha * 0.7);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Mover nubes de fondo suavemente
  if (gameState !== 'paused') {
    for (const cloud of clouds) {
      cloud.position.x += cloud.userData.speed * dt;
      if (cloud.position.x > 16) {
        cloud.position.x = -16;
      }
    }
  }

  if (gameState === 'playing') {
    updatePlaying(dt);
    playerRig.update(dt, elapsed);
    updateParticles(dt);
  } else if (gameState === 'idle' || gameState === 'gameover') {
    playerRig.update(dt, elapsed);
    updateParticles(dt);
  }

  // Aplicar sacudida breve de cámara si cayó un objeto
  if (cameraShake > 0.001) {
    cameraShake = Math.max(0, cameraShake - dt * 1.9);
    const sx = (Math.random() - 0.5) * cameraShake;
    const sy = (Math.random() - 0.5) * cameraShake * 0.8;
    camera.position.set(baseCamPos.x + sx, baseCamPos.y + sy, baseCamPos.z);
  } else {
    camera.position.copy(baseCamPos);
  }
  camera.lookAt(baseCamTarget);

  renderer.render(scene, camera);
}

// Inicialización
buildLegend();
resize();
updateHUD();
showOverlay('start');
animate();
