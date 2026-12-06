import * as THREE from 'three';

/**
 * Crea el modelo 3D de un ventilador viejo de mesa con aspas animables.
 * @returns {THREE.Group}
 */
export function createVentilador() {
  const group = new THREE.Group();
  group.name = 'Ventilador Viejo';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x5c736e,
    metalness: 0.45,
    roughness: 0.48,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x3b4245,
    metalness: 0.65,
    roughness: 0.42,
  });
  const cageMat = new THREE.MeshStandardMaterial({
    color: 0x8e999c,
    metalness: 0.75,
    roughness: 0.35,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x9fb3b8,
    metalness: 0.6,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });
  const buttonMat = new THREE.MeshStandardMaterial({
    color: 0xd6cfc2,
    roughness: 0.6,
  });

  // Base pesada
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 24), bodyMat);
  base.position.y = 0.04;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Botonera frontal en la base
  for (let i = -1; i <= 1; i++) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.06), buttonMat);
    btn.position.set(i * 0.075, 0.085, 0.2);
    group.add(btn);
  }

  // Cuello / soporte vertical
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.45, 14), bodyMat);
  neck.position.set(0, 0.3, -0.04);
  neck.rotation.x = 0.12;
  neck.castShadow = true;
  group.add(neck);

  // Cabezal del motor
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0);

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 18), bodyMat);
  motor.rotation.x = Math.PI / 2;
  motor.position.z = -0.1;
  motor.castShadow = true;
  headGroup.add(motor);

  const motorCap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), darkMetalMat);
  motorCap.position.z = -0.22;
  headGroup.add(motorCap);

  // Rejilla protectora
  const cageGroup = new THREE.Group();
  cageGroup.position.z = 0.08;

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.012, 8, 32), cageMat);
  cageGroup.add(outerRing);

  const innerRingFront = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.008, 8, 24), cageMat);
  innerRingFront.position.z = 0.07;
  cageGroup.add(innerRingFront);

  const centerBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), darkMetalMat);
  centerBadge.rotation.x = Math.PI / 2;
  centerBadge.position.z = 0.085;
  cageGroup.add(centerBadge);

  // Varillas radiales de la jaula
  const spokeCount = 10;
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.72, 6), cageMat);
    spoke.rotation.z = angle;
    spoke.position.z = 0.05;
    cageGroup.add(spoke);
  }

  headGroup.add(cageGroup);

  // Aspas (guardadas en userData.blades para poder animarlas)
  const bladesGroup = new THREE.Group();
  bladesGroup.position.z = 0.06;

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 14), darkMetalMat);
  hub.rotation.x = Math.PI / 2;
  bladesGroup.add(hub);

  const bladeGeo = new THREE.BoxGeometry(0.11, 0.27, 0.01);
  for (let i = 0; i < 4; i++) {
    const bladeHolder = new THREE.Group();
    bladeHolder.rotation.z = (i * Math.PI) / 2;

    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.16;
    blade.rotation.y = 0.35;
    blade.castShadow = true;
    bladeHolder.add(blade);
    bladesGroup.add(bladeHolder);
  }

  headGroup.add(bladesGroup);
  group.add(headGroup);

  group.userData.blades = bladesGroup;

  return group;
}
