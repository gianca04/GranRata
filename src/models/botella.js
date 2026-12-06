import * as THREE from 'three';

/**
 * Crea el modelo 3D de una botella de vidrio con etiqueta y tapa.
 * @returns {THREE.Group}
 */
export function createBotella() {
  const group = new THREE.Group();
  group.name = 'Botella';

  // Perfil para LatheGeometry
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.2, 0.03),
    new THREE.Vector2(0.2, 0.48),
    new THREE.Vector2(0.18, 0.56),
    new THREE.Vector2(0.085, 0.68),
    new THREE.Vector2(0.075, 0.92),
    new THREE.Vector2(0.09, 0.95),
    new THREE.Vector2(0.085, 0.97),
    new THREE.Vector2(0.06, 0.97),
  ];

  const glassGeo = new THREE.LatheGeometry(points, 28);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x2e7d4f,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.65,
    transparent: true,
    opacity: 0.85,
    ior: 1.5,
    thickness: 0.25,
  });

  const bottleMesh = new THREE.Mesh(glassGeo, glassMat);
  bottleMesh.castShadow = true;
  bottleMesh.receiveShadow = true;
  group.add(bottleMesh);

  // Etiqueta de papel envejecido
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xe6d7b9,
    roughness: 0.88,
  });
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.203, 0.203, 0.26, 28, 1, true, 0, Math.PI * 1.4),
    labelMat
  );
  label.position.y = 0.27;
  group.add(label);

  // Corcho / tapa
  const corkMat = new THREE.MeshStandardMaterial({
    color: 0xa67c52,
    roughness: 0.9,
  });
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.09, 16), corkMat);
  cork.position.y = 0.99;
  cork.castShadow = true;
  group.add(cork);

  return group;
}
