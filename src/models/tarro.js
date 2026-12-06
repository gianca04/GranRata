import * as THREE from 'three';

/**
 * Crea el modelo 3D de un tarro metálico (lata vieja).
 * @returns {THREE.Group}
 */
export function createTarro() {
  const group = new THREE.Group();
  group.name = 'Tarro';

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xb8c0c8,
    metalness: 0.82,
    roughness: 0.32,
  });

  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x6f757c,
    metalness: 0.7,
    roughness: 0.5,
    side: THREE.BackSide,
  });

  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xc95b3c,
    roughness: 0.75,
    metalness: 0.08,
  });

  const radius = 0.28;
  const height = 0.64;

  // Cuerpo del tarro
  const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 24, 1, true), metalMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Fondo e interior
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), metalMat);
  bottom.rotation.x = Math.PI / 2;
  bottom.position.y = 0.005;
  group.add(bottom);

  const innerWall = new THREE.Mesh(new THREE.CylinderGeometry(radius - 0.008, radius - 0.008, height - 0.02, 24, 1, true), innerMat);
  innerWall.position.y = height / 2;
  group.add(innerWall);

  const innerBottom = new THREE.Mesh(new THREE.CircleGeometry(radius - 0.008, 24), metalMat);
  innerBottom.rotation.x = -Math.PI / 2;
  innerBottom.position.y = 0.02;
  group.add(innerBottom);

  // Borde superior e inferior
  const rimGeo = new THREE.TorusGeometry(radius, 0.016, 10, 28);
  const topRim = new THREE.Mesh(rimGeo, metalMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = height;
  group.add(topRim);

  const bottomRim = new THREE.Mesh(rimGeo, metalMat);
  bottomRim.rotation.x = Math.PI / 2;
  bottomRim.position.y = 0.015;
  group.add(bottomRim);

  // Acanaladuras horizontales típicas de tarro
  const ridgeGeo = new THREE.TorusGeometry(radius + 0.004, 0.009, 8, 28);
  for (const y of [0.14, 0.5]) {
    const ridge = new THREE.Mesh(ridgeGeo, metalMat);
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = y;
    group.add(ridge);
  }

  // Etiqueta gastada en el centro
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.004, radius + 0.004, 0.3, 24, 1, true),
    labelMat
  );
  label.position.y = height * 0.5;
  group.add(label);

  return group;
}
