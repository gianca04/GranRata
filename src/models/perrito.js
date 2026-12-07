import * as THREE from 'three';

/**
 * Crea el modelo 3D del perrito (pelaje marrón rojizo, hocico negro, orejas expresivas)
 * con animación de caminata/carrera y estado asustado.
 * @returns {THREE.Group}
 */
export function createPerrito() {
  const root = new THREE.Group();
  root.name = 'Perrito';

  // Materiales basados en las fotos de referencia
  const furMat = new THREE.MeshStandardMaterial({ color: 0xa2602b, roughness: 0.78 });
  const lightFurMat = new THREE.MeshStandardMaterial({ color: 0xc28448, roughness: 0.8 });
  const darkFurMat = new THREE.MeshStandardMaterial({ color: 0x4f2c15, roughness: 0.82 });
  const muzzleMat = new THREE.MeshStandardMaterial({ color: 0x221d1a, roughness: 0.72 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.25, metalness: 0.15 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf2eee8, roughness: 0.3 });
  const eyeDarkMat = new THREE.MeshStandardMaterial({ color: 0x19120e, roughness: 0.2 });
  const clawMat = new THREE.MeshStandardMaterial({ color: 0x2c2623, roughness: 0.6 });

  function shadow(mesh) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Contenedor del cuerpo para balanceo al correr
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.42, 0);
  root.add(bodyGroup);

  // Torso estilizado (pecho ancho, cintura más fina)
  const chest = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), furMat));
  chest.scale.set(0.92, 1.0, 1.25);
  chest.position.set(0, 0.02, 0.16);
  bodyGroup.add(chest);

  const chestPatch = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), lightFurMat));
  chestPatch.scale.set(0.85, 0.95, 0.8);
  chestPatch.position.set(0, -0.02, 0.28);
  bodyGroup.add(chestPatch);

  const abdomen = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.36, 10, 16), furMat));
  abdomen.rotation.x = Math.PI / 2;
  abdomen.position.set(0, 0.03, -0.05);
  bodyGroup.add(abdomen);

  const hip = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 14), furMat));
  hip.scale.set(0.9, 0.96, 1.1);
  hip.position.set(0, 0.03, -0.26);
  bodyGroup.add(hip);

  // Cuello y cabeza
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.12, 0.28);
  bodyGroup.add(neckGroup);

  const neck = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.14, 0.22, 14), furMat));
  neck.rotation.x = 0.45;
  neck.position.set(0, 0.08, 0.06);
  neckGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.2, 0.14);
  neckGroup.add(headGroup);

  // Cráneo marrón cálido
  const cranium = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 14), furMat));
  cranium.scale.set(0.95, 0.95, 1.12);
  headGroup.add(cranium);

  // Frente / ceño sutilmente oscuro
  const browBridge = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), darkFurMat));
  browBridge.scale.set(1.2, 0.55, 1.2);
  browBridge.position.set(0, 0.055, 0.12);
  headGroup.add(browBridge);

  // Hocico alargado con máscara negra característica
  const muzzleBase = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 0.2, 14), muzzleMat));
  muzzleBase.rotation.x = Math.PI / 2 + 0.08;
  muzzleBase.position.set(0, -0.035, 0.19);
  headGroup.add(muzzleBase);

  const muzzleTip = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), muzzleMat));
  muzzleTip.scale.set(1.02, 0.86, 1.08);
  muzzleTip.position.set(0, -0.045, 0.28);
  headGroup.add(muzzleTip);

  // Trufa / nariz negra brillante
  const nose = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), noseMat));
  nose.scale.set(1.25, 0.85, 0.9);
  nose.position.set(0, -0.02, 0.34);
  headGroup.add(nose);

  // Ojos oscuros expresivos con borde oscuro
  function buildEye(xPos) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(xPos, 0.045, 0.145);

    const rim = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 10), darkFurMat);
    rim.scale.set(1.1, 1.0, 0.6);
    eyeGroup.add(rim);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), eyeWhiteMat);
    sclera.scale.set(1.0, 0.95, 0.68);
    sclera.position.z = 0.006;
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), eyeDarkMat);
    iris.scale.set(1.0, 1.0, 0.65);
    iris.position.z = 0.015;
    eyeGroup.add(iris);

    headGroup.add(eyeGroup);
    return eyeGroup;
  }

  buildEye(-0.075);
  buildEye(0.075);

  // Orejas (una ligeramente más levantada hacia afuera y otra caída, como en la foto)
  const earGeo = new THREE.ConeGeometry(0.068, 0.18, 10);
  const leftEarPivot = new THREE.Group();
  leftEarPivot.position.set(-0.13, 0.09, -0.02);
  const leftEar = shadow(new THREE.Mesh(earGeo, darkFurMat));
  leftEar.scale.set(0.95, 1.0, 0.38);
  leftEar.position.set(-0.04, -0.07, 0.01);
  leftEar.rotation.z = -0.55;
  leftEar.rotation.x = 0.15;
  leftEarPivot.add(leftEar);
  headGroup.add(leftEarPivot);

  const rightEarPivot = new THREE.Group();
  rightEarPivot.position.set(0.13, 0.09, -0.02);
  const rightEar = shadow(new THREE.Mesh(earGeo, darkFurMat));
  rightEar.scale.set(0.95, 1.0, 0.38);
  rightEar.position.set(0.03, -0.08, 0.01);
  rightEar.rotation.z = 0.25;
  rightEar.rotation.x = 0.2;
  rightEarPivot.add(rightEar);
  headGroup.add(rightEarPivot);

  // Cola
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.09, -0.4);
  const tailMesh = shadow(new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.26, 6, 10), furMat));
  tailMesh.rotation.x = -Math.PI * 0.32;
  tailMesh.position.set(0, 0.08, -0.1);
  tailPivot.add(tailMesh);
  bodyGroup.add(tailPivot);

  // Patas delgadas y patas con dedos
  function buildLeg(xPos, zPos, isBack) {
    const legPivot = new THREE.Group();
    legPivot.position.set(xPos, -0.04, zPos);

    const upper = shadow(
      new THREE.Mesh(new THREE.CylinderGeometry(isBack ? 0.062 : 0.048, 0.038, 0.22, 12), furMat)
    );
    upper.position.set(0, -0.1, 0);
    if (isBack) upper.rotation.x = -0.15;
    legPivot.add(upper);

    const lower = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.18, 12), lightFurMat));
    lower.position.set(0, -0.27, isBack ? -0.02 : 0.01);
    legPivot.add(lower);

    const paw = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), lightFurMat));
    paw.scale.set(0.95, 0.55, 1.35);
    paw.position.set(0, -0.36, isBack ? 0.01 : 0.04);
    legPivot.add(paw);

    // Dedos / uñas sutiles
    for (let i = -1; i <= 1; i++) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), clawMat);
      toe.position.set(i * 0.018, -0.37, (isBack ? 0.01 : 0.04) + 0.052);
      legPivot.add(toe);
    }

    bodyGroup.add(legPivot);
    return legPivot;
  }

  const legFL = buildLeg(-0.1, 0.23, false);
  const legFR = buildLeg(0.1, 0.23, false);
  const legBL = buildLeg(-0.11, -0.25, true);
  const legBR = buildLeg(0.11, -0.25, true);

  // Animación de carrera/caminata
  function update(delta, elapsed, speedMultiplier = 1, isScared = false) {
    const freq = (isScared ? 16 : 9) * speedMultiplier;
    const stride = isScared ? 0.65 : 0.45;
    const phase = elapsed * freq;

    legFL.rotation.x = Math.sin(phase) * stride;
    legBR.rotation.x = Math.sin(phase) * stride;
    legFR.rotation.x = Math.sin(phase + Math.PI) * stride;
    legBL.rotation.x = Math.sin(phase + Math.PI) * stride;

    bodyGroup.position.y = 0.42 + Math.abs(Math.sin(phase)) * (isScared ? 0.05 : 0.025);
    bodyGroup.rotation.z = Math.sin(phase) * 0.04;

    tailPivot.rotation.y = Math.sin(elapsed * (isScared ? 18 : 10)) * (isScared ? 0.15 : 0.45);
    tailPivot.rotation.x = isScared ? -0.6 : 0.1;

    leftEarPivot.rotation.z = Math.sin(phase * 1.1) * 0.08;
    rightEarPivot.rotation.z = -Math.sin(phase * 1.1) * 0.08;
    headGroup.rotation.x = isScared ? -0.15 : Math.sin(phase * 2) * 0.04;
  }

  root.userData.dog = {
    update,
    bodyGroup,
    headGroup,
    tailPivot,
  };

  return root;
}
