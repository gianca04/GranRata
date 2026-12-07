import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GAME_OBJECTS } from './models/index.js';

const canvas = document.getElementById('viewer-canvas');
const modelListEl = document.getElementById('model-list');
const toggleRotateEl = document.getElementById('toggle-rotate');
const toggleWireframeEl = document.getElementById('toggle-wireframe');
const toggleGridEl = document.getElementById('toggle-grid');
const toggleRigEl = document.getElementById('toggle-rig');
const gestureButtonsEl = document.getElementById('gesture-buttons');
const rigPanelEl = document.getElementById('rig-panel');
const btnResetCam = document.getElementById('btn-reset-cam');

const infoRoleEl = document.getElementById('info-role');
const infoNameEl = document.getElementById('info-name');
const infoDescEl = document.getElementById('info-desc');
const infoPenaltyEl = document.getElementById('info-penalty');

// Escena, cámara y renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x161b24);
scene.fog = new THREE.Fog(0x161b24, 12, 28);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(2.4, 1.8, 3.2);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 0.7, 0);

// Iluminación
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x293241, 0.85);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
dirLight.position.set(4, 7, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 0.5;
dirLight.shadow.camera.far = 20;
const d = 5;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x7cc4ff, 0.7);
rimLight.position.set(-4, 3, -4);
scene.add(rimLight);

// Suelo y grilla
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(9, 48),
  new THREE.MeshStandardMaterial({ color: 0x1c222e, roughness: 0.9, metalness: 0.05 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(12, 24, 0x3b475c, 0x262f3e);
grid.position.y = 0.002;
scene.add(grid);

// Contenedor del modelo activo
const stageGroup = new THREE.Group();
scene.add(stageGroup);

let activeId = 'personaje';
let wireframeEnabled = false;
let rigEnabled = false;
let activeGesture = 'neutral';
const animatedObjects = [];

function applyWireframe(root, enabled) {
  root.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        m.wireframe = enabled;
      });
    }
  });
}

function clearStage() {
  while (stageGroup.children.length > 0) {
    stageGroup.remove(stageGroup.children[0]);
  }
  animatedObjects.length = 0;
}

function frameObject(targetGroup, isAllView) {
  if (isAllView) {
    camera.position.set(0, 3.2, 7.6);
    controls.target.set(0, 0.7, 0);
  } else {
    const box = new THREE.Box3().setFromObject(targetGroup);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.8);
    const dist = maxDim * 2.1;
    camera.position.set(center.x + dist * 0.75, center.y + dist * 0.5, center.z + dist * 0.95);
    controls.target.copy(center);
  }
  controls.update();
}

function updateInfoPanel(item) {
  if (!item) {
    infoRoleEl.textContent = 'Vista general';
    infoNameEl.textContent = `Todos los objetos (${GAME_OBJECTS.length})`;
    infoDescEl.textContent = 'Escena comparativa con los personajes y objetos del juego.';
    infoPenaltyEl.textContent = 'Puntaje inicial del juego: 100 puntos.';
    return;
  }
  infoRoleEl.textContent = item.role;
  infoNameEl.textContent = item.name;
  infoDescEl.textContent = item.description;
  infoPenaltyEl.textContent = item.penalty || 'Atrapa los objetos con el saco para no perder puntos.';
}

function syncRigState() {
  let hasRig = false;
  for (const obj of animatedObjects) {
    if (obj.userData && obj.userData.rig) {
      hasRig = true;
      obj.userData.rig.setRigVisible(rigEnabled);
      obj.userData.rig.setGesture(activeGesture);
    }
  }
  if (rigPanelEl) {
    rigPanelEl.style.display = hasRig ? 'flex' : 'none';
  }
}

function showModel(id) {
  activeId = id;
  clearStage();
  stageGroup.rotation.y = 0;

  if (id === 'all') {
    const spacing = 1.9;
    const totalWidth = (GAME_OBJECTS.length - 1) * spacing;
    GAME_OBJECTS.forEach((item, index) => {
      const model = item.create();
      model.position.x += index * spacing - totalWidth / 2;
      stageGroup.add(model);
      animatedObjects.push(model);
    });
    updateInfoPanel(null);
    frameObject(stageGroup, true);
  } else {
    const item = GAME_OBJECTS.find((obj) => obj.id === id);
    if (!item) return;
    const model = item.create();
    stageGroup.add(model);
    animatedObjects.push(model);
    updateInfoPanel(item);
    frameObject(stageGroup, false);
  }

  applyWireframe(stageGroup, wireframeEnabled);
  syncRigState();

  document.querySelectorAll('.model-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.id === id);
  });
}

function buildSidebar() {
  const allBtn = document.createElement('button');
  allBtn.className = 'model-btn';
  allBtn.dataset.id = 'all';
  allBtn.textContent = `Todos los modelos (${GAME_OBJECTS.length})`;
  allBtn.addEventListener('click', () => showModel('all'));
  modelListEl.appendChild(allBtn);

  GAME_OBJECTS.forEach((item) => {
    const btn = document.createElement('button');
    btn.className = 'model-btn';
    btn.dataset.id = item.id;
    btn.textContent = item.name;
    btn.addEventListener('click', () => showModel(item.id));
    modelListEl.appendChild(btn);
  });
}

toggleWireframeEl.addEventListener('change', (e) => {
  wireframeEnabled = e.target.checked;
  applyWireframe(stageGroup, wireframeEnabled);
});

toggleGridEl.addEventListener('change', (e) => {
  grid.visible = e.target.checked;
});

if (toggleRigEl) {
  toggleRigEl.addEventListener('change', (e) => {
    rigEnabled = e.target.checked;
    syncRigState();
  });
}

if (gestureButtonsEl) {
  gestureButtonsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.gesture-btn');
    if (!btn) return;
    activeGesture = btn.dataset.gesture;
    gestureButtonsEl.querySelectorAll('.gesture-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.gesture === activeGesture);
    });
    syncRigState();
  });
}

btnResetCam.addEventListener('click', () => {
  frameObject(stageGroup, activeId === 'all');
});

function resize() {
  const parent = canvas.parentElement;
  const w = parent.clientWidth;
  const h = parent.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

window.addEventListener('resize', resize);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  const elapsed = clock.elapsedTime;

  if (toggleRotateEl.checked) {
    stageGroup.rotation.y += delta * 0.45;
  }

  // Animar modelos activos (ventilador, rig de personaje, etc.)
  for (const obj of animatedObjects) {
    if (obj.userData && obj.userData.blades) {
      obj.userData.blades.rotation.z -= delta * 7;
    }
    if (obj.userData && obj.userData.rig) {
      obj.userData.rig.update(delta, elapsed);
    }
    if (obj.userData && obj.userData.dog) {
      obj.userData.dog.update(delta, elapsed, 1, false);
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

buildSidebar();
resize();
showModel('personaje');
animate();
