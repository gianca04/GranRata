import * as THREE from 'three';

/**
 * Crea el modelo 3D de un televisor CRT viejo con antenas de conejo.
 * @returns {THREE.Group}
 */
export function createTelevision() {
  const group = new THREE.Group();
  group.name = 'Televisión Vieja';

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6b4226,
    roughness: 0.72,
    metalness: 0.08,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x2d2b29,
    roughness: 0.6,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x3b4f4d,
    roughness: 0.18,
    metalness: 0.25,
  });
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xc2b8a3,
    roughness: 0.45,
    metalness: 0.3,
  });
  const antennaMat = new THREE.MeshStandardMaterial({
    color: 0xbac2c7,
    metalness: 0.85,
    roughness: 0.25,
  });

  // Patas cortas
  const legGeo = new THREE.CylinderGeometry(0.03, 0.02, 0.1, 10);
  const legPositions = [
    [-0.38, 0.05, 0.22],
    [0.38, 0.05, 0.22],
    [-0.38, 0.05, -0.22],
    [0.38, 0.05, -0.22],
  ];
  for (const [x, y, z] of legPositions) {
    const leg = new THREE.Mesh(legGeo, bezelMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    group.add(leg);
  }

  // Gabinete principal de madera
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.7, 0.62), woodMat);
  cabinet.position.y = 0.45;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  group.add(cabinet);

  // Parte trasera del tubo CRT
  const crtBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.22), bezelMat);
  crtBack.position.set(0, 0.45, -0.36);
  crtBack.castShadow = true;
  group.add(crtBack);

  // Marco de la pantalla
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.04), bezelMat);
  bezel.position.set(-0.09, 0.45, 0.31);
  group.add(bezel);

  // Pantalla ligeramente abombada
  const screen = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), screenMat);
  screen.scale.set(0.94, 0.78, 0.18);
  screen.position.set(-0.09, 0.45, 0.31);
  group.add(screen);

  // Panel derecho con perillas y parlante
  for (let i = 0; i < 2; i++) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16), dialMat);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0.34, 0.58 - i * 0.14, 0.32);
    group.add(dial);
  }

  // Rejilla del parlante
  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.015, 0.02), bezelMat);
    slat.position.set(0.34, 0.3 - i * 0.035, 0.315);
    group.add(slat);
  }

  // Base de antenas arriba
  const antennaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.04, 12), bezelMat);
  antennaBase.position.set(0, 0.82, 0);
  group.add(antennaBase);

  // Dos varillas de antena en V
  const rodGeo = new THREE.CylinderGeometry(0.008, 0.012, 0.55, 8);
  const leftRod = new THREE.Mesh(rodGeo, antennaMat);
  leftRod.position.set(-0.16, 1.05, 0);
  leftRod.rotation.z = 0.55;
  leftRod.castShadow = true;
  group.add(leftRod);

  const rightRod = new THREE.Mesh(rodGeo, antennaMat);
  rightRod.position.set(0.16, 1.05, 0);
  rightRod.rotation.z = -0.55;
  rightRod.castShadow = true;
  group.add(rightRod);

  const tipGeo = new THREE.SphereGeometry(0.02, 8, 8);
  const leftTip = new THREE.Mesh(tipGeo, bezelMat);
  leftTip.position.set(-0.31, 1.28, 0);
  group.add(leftTip);

  const rightTip = new THREE.Mesh(tipGeo, bezelMat);
  rightTip.position.set(0.31, 1.28, 0);
  group.add(rightTip);

  return group;
}
