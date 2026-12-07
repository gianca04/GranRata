import * as THREE from 'three';

/**
 * Crea una piedra 3D facetada que cae del cielo para asustar al perrito.
 * @returns {THREE.Group}
 */
export function createPiedra() {
  const group = new THREE.Group();
  group.name = 'Piedra';

  const geo = new THREE.DodecahedronGeometry(0.24, 1);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  // Deformación determinista para darle aspecto de roca natural
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n =
      0.86 +
      0.14 * Math.sin(v.x * 9.3 + v.y * 5.7) +
      0.1 * Math.cos(v.z * 8.1 - v.x * 4.2);
    v.multiplyScalar(n);
    v.y *= 0.82;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();

  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x7b8089,
    roughness: 0.92,
    metalness: 0.05,
    flatShading: true,
  });

  const rock = new THREE.Mesh(geo, rockMat);
  rock.position.y = 0.22;
  rock.castShadow = true;
  rock.receiveShadow = true;
  group.add(rock);

  // Pequeña piedra secundaria incrustada para más detalle
  const chip = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.09, 0),
    new THREE.MeshStandardMaterial({ color: 0x61666e, roughness: 0.95, flatShading: true })
  );
  chip.position.set(0.14, 0.16, 0.09);
  chip.rotation.set(0.4, 0.7, 0.2);
  chip.castShadow = true;
  group.add(chip);

  return group;
}
