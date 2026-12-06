import * as THREE from 'three';

/**
 * Crea el modelo 3D de una calamina (plancha de zinc corrugada).
 * @returns {THREE.Group}
 */
export function createCalamina() {
  const group = new THREE.Group();
  group.name = 'Calamina';

  const width = 1.6;
  const depth = 0.95;
  const segX = 48;
  const segZ = 16;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const waves = 7;
  const amplitude = 0.045;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // Onda sinusoidal a lo largo del eje X + ligera curvatura de plancha usada
    const waveY = Math.sin((x / width) * Math.PI * 2 * waves) * amplitude;
    const bendY = (z * z) * 0.04;
    pos.setY(i, waveY + bendY);
  }
  geo.computeVertexNormals();

  const zincMat = new THREE.MeshStandardMaterial({
    color: 0xaab4bd,
    metalness: 0.78,
    roughness: 0.38,
    side: THREE.DoubleSide,
  });

  const sheet = new THREE.Mesh(geo, zincMat);
  sheet.castShadow = true;
  sheet.receiveShadow = true;
  group.add(sheet);

  // Pequeños parches de óxido para darle aspecto viejo
  const rustMat = new THREE.MeshStandardMaterial({
    color: 0x7c4628,
    metalness: 0.25,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });

  const rustSpots = [
    { x: -0.45, z: 0.22, r: 0.11 },
    { x: 0.38, z: -0.18, r: 0.14 },
    { x: 0.1, z: 0.3, r: 0.08 },
  ];

  for (const spot of rustSpots) {
    const patch = new THREE.Mesh(new THREE.CircleGeometry(spot.r, 12), rustMat);
    patch.rotation.x = -Math.PI / 2;
    const y = Math.sin((spot.x / width) * Math.PI * 2 * waves) * amplitude + spot.z * spot.z * 0.04 + 0.004;
    patch.position.set(spot.x, y, spot.z);
    group.add(patch);
  }

  // Elevamos ligeramente para que repose sobre el suelo en el visor
  group.position.y = 0.06;

  return group;
}
