import * as THREE from 'three';

/**
 * Crea el personaje estilizado basado en la referencia, con rig de huesos (THREE.Bone + THREE.Skeleton)
 * y sistema de gestos animados: 'neutral', 'alegre', 'feliz', 'triste'.
 * @returns {THREE.Group}
 */
export function createPersonaje(options = {}) {
  const root = new THREE.Group();
  root.name = 'PersonajeRigged';

  // Materiales
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb78b68, roughness: 0.68, metalness: 0.02 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x383a3f, roughness: 0.85 });
  const jeansMat = new THREE.MeshStandardMaterial({ color: 0x1e40c8, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x62656b, roughness: 0.62, metalness: 0.08 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x2468cc, roughness: 0.72 });
  const hairBackMat = new THREE.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.88 });
  const hairDarkMat = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.82 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.3 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x151518, roughness: 0.25 });
  const mouthInnerMat = new THREE.MeshStandardMaterial({ color: 0x4b1d1d, roughness: 0.8 });
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.35 });

  // =========================================================
  // 1. JERARQUÍA DE HUESOS (RIG)
  // =========================================================
  const hipsBone = new THREE.Bone();
  hipsBone.name = 'Hips';
  hipsBone.position.set(0, 0.92, 0);

  const spineBone = new THREE.Bone();
  spineBone.name = 'Spine';
  spineBone.position.set(0, 0.16, 0);
  hipsBone.add(spineBone);

  const chestBone = new THREE.Bone();
  chestBone.name = 'Chest';
  chestBone.position.set(0, 0.28, 0);
  spineBone.add(chestBone);

  const neckBone = new THREE.Bone();
  neckBone.name = 'Neck';
  neckBone.position.set(0, 0.2, 0);
  chestBone.add(neckBone);

  const headBone = new THREE.Bone();
  headBone.name = 'Head';
  headBone.position.set(0, 0.24, 0.01);
  neckBone.add(headBone);

  // Brazo izquierdo (su izquierda -> -X)
  const shoulderLBone = new THREE.Bone();
  shoulderLBone.name = 'Shoulder_L';
  shoulderLBone.position.set(-0.24, 0.14, 0);
  chestBone.add(shoulderLBone);

  const upperArmLBone = new THREE.Bone();
  upperArmLBone.name = 'UpperArm_L';
  upperArmLBone.position.set(-0.08, -0.02, 0);
  shoulderLBone.add(upperArmLBone);

  const forearmLBone = new THREE.Bone();
  forearmLBone.name = 'Forearm_L';
  forearmLBone.position.set(0, -0.31, 0);
  upperArmLBone.add(forearmLBone);

  const handLBone = new THREE.Bone();
  handLBone.name = 'Hand_L';
  handLBone.position.set(0, -0.28, 0);
  forearmLBone.add(handLBone);

  // Brazo derecho (su derecha -> +X)
  const shoulderRBone = new THREE.Bone();
  shoulderRBone.name = 'Shoulder_R';
  shoulderRBone.position.set(0.24, 0.14, 0);
  chestBone.add(shoulderRBone);

  const upperArmRBone = new THREE.Bone();
  upperArmRBone.name = 'UpperArm_R';
  upperArmRBone.position.set(0.08, -0.02, 0);
  shoulderRBone.add(upperArmRBone);

  const forearmRBone = new THREE.Bone();
  forearmRBone.name = 'Forearm_R';
  forearmRBone.position.set(0, -0.31, 0);
  upperArmRBone.add(forearmRBone);

  const handRBone = new THREE.Bone();
  handRBone.name = 'Hand_R';
  handRBone.position.set(0, -0.28, 0);
  forearmRBone.add(handRBone);

  // Pierna izquierda (-X)
  const thighLBone = new THREE.Bone();
  thighLBone.name = 'Thigh_L';
  thighLBone.position.set(-0.14, -0.04, 0);
  hipsBone.add(thighLBone);

  const shinLBone = new THREE.Bone();
  shinLBone.name = 'Shin_L';
  shinLBone.position.set(-0.02, -0.38, 0);
  thighLBone.add(shinLBone);

  const footLBone = new THREE.Bone();
  footLBone.name = 'Foot_L';
  footLBone.position.set(-0.03, -0.36, 0.03);
  shinLBone.add(footLBone);

  // Pierna derecha (+X)
  const thighRBone = new THREE.Bone();
  thighRBone.name = 'Thigh_R';
  thighRBone.position.set(0.14, -0.04, 0);
  hipsBone.add(thighRBone);

  const shinRBone = new THREE.Bone();
  shinRBone.name = 'Shin_R';
  shinRBone.position.set(0.02, -0.38, 0);
  thighRBone.add(shinRBone);

  const footRBone = new THREE.Bone();
  footRBone.name = 'Foot_R';
  footRBone.position.set(0.03, -0.36, 0.03);
  shinRBone.add(footRBone);

  root.add(hipsBone);

  const allBones = [
    hipsBone, spineBone, chestBone, neckBone, headBone,
    shoulderLBone, upperArmLBone, forearmLBone, handLBone,
    shoulderRBone, upperArmRBone, forearmRBone, handRBone,
    thighLBone, shinLBone, footLBone,
    thighRBone, shinRBone, footRBone,
  ];
  const skeleton = new THREE.Skeleton(allBones);

  const skeletonHelper = new THREE.SkeletonHelper(hipsBone);
  skeletonHelper.visible = false;
  skeletonHelper.material.linewidth = 2;
  root.add(skeletonHelper);

  // =========================================================
  // 2. GEOMETRÍA DEL CUERPO ACOPLADA AL RIG
  // =========================================================
  function enableShadows(obj) {
    obj.castShadow = true;
    obj.receiveShadow = true;
    return obj;
  }

  // Pelvis / Cintura del pantalón
  const pelvisMesh = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.22, 18), jeansMat)
  );
  pelvisMesh.position.set(0, 0.02, 0);
  hipsBone.add(pelvisMesh);

  // Torso (camiseta gris oscura)
  const lowerTorso = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.245, 0.34, 18), shirtMat)
  );
  lowerTorso.position.set(0, 0.14, 0);
  spineBone.add(lowerTorso);

  const upperTorso = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.235, 0.32, 18), shirtMat)
  );
  upperTorso.position.set(0, 0.04, 0);
  chestBone.add(upperTorso);

  // Cuello
  const neckMesh = enableShadows(
    new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.22, 14), skinMat)
  );
  neckMesh.position.set(0, 0.06, 0);
  neckBone.add(neckMesh);

  // Piernas acampanadas (jeans azules)
  function buildLeg(thighBone, shinBone, footBone, sideSign) {
    // Muslo
    const thighMesh = enableShadows(
      new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.42, 16), jeansMat)
    );
    thighMesh.position.set(-0.01 * sideSign, -0.19, 0);
    thighMesh.rotation.z = sideSign * 0.04;
    thighBone.add(thighMesh);

    // Rodilla (articulación suave)
    const kneeCap = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.122, 14, 12), jeansMat));
    shinBone.add(kneeCap);

    // Pantorrilla acampanada
    const shinMesh = enableShadows(
      new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.21, 0.42, 18), jeansMat)
    );
    shinMesh.position.set(0.015 * sideSign, -0.19, 0);
    shinBone.add(shinMesh);

    // Dobladillo inferior del pantalón
    const cuff = enableShadows(
      new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.028, 10, 20), jeansMat)
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0.02 * sideSign, -0.37, 0);
    shinBone.add(cuff);

    // Zapato grande y redondeado gris
    const shoeGroup = new THREE.Group();
    shoeGroup.rotation.y = sideSign * 0.18;

    const shoeMain = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), shoeMat));
    shoeMain.scale.set(0.95, 0.62, 1.45);
    shoeMain.position.set(0, -0.02, 0.08);
    shoeGroup.add(shoeMain);

    const shoeSole = enableShadows(
      new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.2, 0.05, 18), shoeMat)
    );
    shoeSole.scale.set(0.95, 1, 1.42);
    shoeSole.position.set(0, -0.115, 0.08);
    shoeGroup.add(shoeSole);

    footBone.add(shoeGroup);
  }

  buildLeg(thighLBone, shinLBone, footLBone, -1);
  buildLeg(thighRBone, shinRBone, footRBone, 1);

  // Brazos delgados con puños cerrados
  function buildArm(upperArmBone, forearmBone, handBone, sideSign) {
    const shoulderCap = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), skinMat));
    upperArmBone.add(shoulderCap);

    const upperArmMesh = enableShadows(
      new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.32, 12), skinMat)
    );
    upperArmMesh.position.set(0, -0.155, 0);
    upperArmBone.add(upperArmMesh);

    const elbowCap = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), skinMat));
    forearmBone.add(elbowCap);

    const forearmMesh = enableShadows(
      new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.048, 0.28, 12), skinMat)
    );
    forearmMesh.position.set(0, -0.14, 0);
    forearmBone.add(forearmMesh);

    // Puño cerrado estilizado
    const fistGroup = new THREE.Group();
    const palm = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), skinMat));
    palm.scale.set(0.95, 1.08, 1.15);
    palm.position.set(0, -0.07, 0.02);
    fistGroup.add(palm);

    // Dedos doblados y pulgar
    const fingers = enableShadows(new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.07, 6, 10), skinMat));
    fingers.rotation.z = Math.PI / 2;
    fingers.position.set(-sideSign * 0.02, -0.11, 0.06);
    fistGroup.add(fingers);

    const thumb = enableShadows(new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.06, 6, 10), skinMat));
    thumb.rotation.x = Math.PI * 0.35;
    thumb.position.set(-sideSign * 0.055, -0.04, 0.09);
    fistGroup.add(thumb);

    handBone.add(fistGroup);
  }

  buildArm(upperArmLBone, forearmLBone, handLBone, -1);
  buildArm(upperArmRBone, forearmRBone, handRBone, 1);

  // =========================================================
  // 3. CABEZA Y RASGOS FACIALES ANIMABLES
  // =========================================================
  const headGroup = new THREE.Group();
  headBone.add(headGroup);

  // Cráneo superior
  const cranium = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.26, 22, 18), skinMat));
  cranium.scale.set(0.95, 1.08, 0.96);
  cranium.position.set(0, 0.16, 0);
  headGroup.add(cranium);

  // Mandíbula cuadrada y ancha característica
  const jaw = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.34), skinMat));
  jaw.position.set(0, -0.04, 0.02);
  headGroup.add(jaw);

  const chinL = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat));
  chinL.position.set(-0.14, -0.09, 0.11);
  headGroup.add(chinL);

  const chinR = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), skinMat));
  chinR.position.set(0.14, -0.09, 0.11);
  headGroup.add(chinR);

  const chinCenter = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), skinMat));
  chinCenter.scale.set(1.2, 0.85, 0.95);
  chinCenter.position.set(0, -0.1, 0.11);
  headGroup.add(chinCenter);

  // Orejas
  const earGeo = new THREE.SphereGeometry(0.068, 12, 10);
  const earL = enableShadows(new THREE.Mesh(earGeo, skinMat));
  earL.scale.set(0.55, 1.1, 0.75);
  earL.position.set(-0.26, 0.08, 0);
  headGroup.add(earL);

  const earR = enableShadows(new THREE.Mesh(earGeo, skinMat));
  earR.scale.set(0.55, 1.1, 0.75);
  earR.position.set(0.26, 0.08, 0);
  headGroup.add(earR);

  // Cabello trasero y patillas largas (gris oscuro)
  const hairBack = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.3), hairBackMat));
  hairBack.position.set(0, 0.09, -0.14);
  headGroup.add(hairBack);

  const hairTopBack = enableShadows(
    new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 14), hairBackMat)
  );
  hairTopBack.scale.set(1.02, 1.05, 0.85);
  hairTopBack.position.set(0, 0.22, -0.08);
  headGroup.add(hairTopBack);

  const sideHairL = enableShadows(new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 12), hairBackMat));
  sideHairL.position.set(-0.28, 0.04, -0.08);
  headGroup.add(sideHairL);

  const sideHairR = enableShadows(new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 12), hairBackMat));
  sideHairR.position.set(0.28, 0.04, -0.08);
  headGroup.add(sideHairR);

  // Flequillo negro debajo de la gorra
  const bangsL = enableShadows(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 10), hairDarkMat));
  bangsL.rotation.x = Math.PI;
  bangsL.position.set(-0.07, 0.27, 0.22);
  headGroup.add(bangsL);

  const bangsR = enableShadows(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 10), hairDarkMat));
  bangsR.rotation.x = Math.PI;
  bangsR.position.set(0.07, 0.27, 0.22);
  headGroup.add(bangsR);

  // Gorra / Boina azul
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.27, -0.02);
  capGroup.rotation.x = -0.18;

  const capDome = enableShadows(
    new THREE.Mesh(new THREE.SphereGeometry(0.285, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.54), capMat)
  );
  capDome.scale.set(0.98, 0.95, 1.05);
  capGroup.add(capDome);

  const capBand = enableShadows(new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.042, 10, 24), capMat));
  capBand.rotation.x = Math.PI / 2;
  capBand.position.set(0, -0.01, 0.01);
  capGroup.add(capBand);

  headGroup.add(capGroup);

  // Nariz prominente
  const nose = enableShadows(new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), skinMat));
  nose.scale.set(1.15, 0.88, 1.05);
  nose.position.set(0, 0.06, 0.255);
  headGroup.add(nose);

  // Ojos + párpados
  function buildEye(xPos) {
    const eyeSocket = new THREE.Group();
    eyeSocket.position.set(xPos, 0.125, 0.225);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), eyeWhiteMat);
    sclera.scale.set(1.05, 0.92, 0.72);
    eyeSocket.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), pupilMat);
    pupil.scale.set(1, 1, 0.65);
    pupil.position.set(0, 0, 0.028);
    eyeSocket.add(pupil);

    // Párpado superior para expresar emociones
    const upperLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat
    );
    upperLid.scale.set(1.06, 0.95, 0.76);
    upperLid.rotation.x = -0.7;
    eyeSocket.add(upperLid);

    // Párpado inferior (para sonrisa feliz / entrecerrado)
    const lowerLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      skinMat
    );
    lowerLid.scale.set(1.06, 0.95, 0.76);
    lowerLid.rotation.x = 0.85;
    eyeSocket.add(lowerLid);

    headGroup.add(eyeSocket);
    return { eyeSocket, pupil, upperLid, lowerLid };
  }

  const leftEye = buildEye(-0.088);
  const rightEye = buildEye(0.088);

  // Cejas gruesas negras
  const browGeo = new THREE.CapsuleGeometry(0.028, 0.11, 6, 10);
  const leftBrow = enableShadows(new THREE.Mesh(browGeo, hairDarkMat));
  leftBrow.rotation.z = Math.PI / 2 - 0.16;
  leftBrow.position.set(-0.095, 0.185, 0.245);
  headGroup.add(leftBrow);

  const rightBrow = enableShadows(new THREE.Mesh(browGeo, hairDarkMat));
  rightBrow.rotation.z = Math.PI / 2 + 0.16;
  rightBrow.position.set(0.095, 0.185, 0.245);
  headGroup.add(rightBrow);

  // Bigote grande curvo (dos mitades para animar su caída o elevación)
  const mustacheGroup = new THREE.Group();
  mustacheGroup.position.set(0, 0.01, 0.255);

  const stacheCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.01, 0.015, 0.01),
    new THREE.Vector3(-0.08, 0.01, 0.01),
    new THREE.Vector3(-0.16, -0.05, -0.01),
    new THREE.Vector3(-0.19, -0.11, -0.02),
  ]);
  const stacheL = enableShadows(
    new THREE.Mesh(new THREE.TubeGeometry(stacheCurveL, 14, 0.036, 10, false), hairDarkMat)
  );
  mustacheGroup.add(stacheL);

  const stacheCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 0.015, 0.01),
    new THREE.Vector3(0.08, 0.01, 0.01),
    new THREE.Vector3(0.145, -0.025, -0.005),
    new THREE.Vector3(0.17, -0.055, -0.015),
  ]);
  const stacheR = enableShadows(
    new THREE.Mesh(new THREE.TubeGeometry(stacheCurveR, 14, 0.036, 10, false), hairDarkMat)
  );
  mustacheGroup.add(stacheR);

  headGroup.add(mustacheGroup);

  // Boca animable (visible en alegre, feliz, triste)
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.058, 0.225);

  const mouthCavity = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), mouthInnerMat);
  mouthCavity.scale.set(1.2, 0.55, 0.45);
  mouthGroup.add(mouthCavity);

  const teethMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.03), teethMat);
  teethMesh.position.set(0, 0.016, 0.016);
  mouthGroup.add(teethMesh);

  headGroup.add(mouthGroup);

  // =========================================================
  // 3.5. SACO 3D PARA ATRAPAR OBJETOS
  // =========================================================
  const sackGroup = new THREE.Group();
  sackGroup.name = 'Sack';
  sackGroup.position.set(0, -0.34, 0.50);
  sackGroup.visible = Boolean(options.withSack);

  const sackMat = new THREE.MeshStandardMaterial({
    color: 0xb68d5c,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const sackInnerMat = new THREE.MeshStandardMaterial({
    color: 0x2d1d10,
    roughness: 0.95,
    side: THREE.BackSide,
  });
  const sackRopeMat = new THREE.MeshStandardMaterial({
    color: 0x6f4a27,
    roughness: 0.88,
  });

  // Perfil abombado del saco (boca abierta hacia +Y, ancho para atrapar cómodo)
  const sackProfile = [
    new THREE.Vector2(0.0, -0.26),
    new THREE.Vector2(0.24, -0.25),
    new THREE.Vector2(0.41, -0.14),
    new THREE.Vector2(0.44, 0.02),
    new THREE.Vector2(0.38, 0.16),
    new THREE.Vector2(0.42, 0.22),
  ];
  const sackGeo = new THREE.LatheGeometry(sackProfile, 24);
  const sackBody = enableShadows(new THREE.Mesh(sackGeo, sackMat));
  sackGroup.add(sackBody);

  // Interior oscuro del saco para dar profundidad
  const sackInnerGeo = new THREE.CylinderGeometry(0.39, 0.32, 0.38, 22, 1, true);
  const sackInner = new THREE.Mesh(sackInnerGeo, sackInnerMat);
  sackInner.position.y = 0.02;
  sackGroup.add(sackInner);

  const sackBottomInner = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 20),
    new THREE.MeshStandardMaterial({ color: 0x22150b, roughness: 0.98 })
  );
  sackBottomInner.rotation.x = -Math.PI / 2;
  sackBottomInner.position.y = -0.16;
  sackGroup.add(sackBottomInner);

  // Borde grueso enrollado en la boca del saco
  const sackRim = enableShadows(
    new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.042, 12, 28), sackMat)
  );
  sackRim.rotation.x = Math.PI / 2;
  sackRim.position.y = 0.22;
  sackGroup.add(sackRim);

  // Cuerda atada alrededor del cuello del saco
  const sackRope = enableShadows(
    new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.02, 8, 28), sackRopeMat)
  );
  sackRope.rotation.x = Math.PI / 2;
  sackRope.position.y = 0.14;
  sackGroup.add(sackRope);

  // Ancla exacta del centro de la boca del saco para colisiones en mundo
  const sackMouthAnchor = new THREE.Object3D();
  sackMouthAnchor.name = 'SackMouthAnchor';
  sackMouthAnchor.position.set(0, 0.22, 0);
  sackGroup.add(sackMouthAnchor);

  chestBone.add(sackGroup);

  // =========================================================
  // 4. SISTEMA DE GESTOS Y ANIMACIÓN DEL RIG
  // =========================================================
  const GESTURES = {
    neutral: {
      hipsY: 0.92,
      spineRx: 0.0,
      chestRx: 0.0,
      headRx: 0.02,
      headRz: 0.0,
      armLRz: -0.08,
      armRRz: 0.08,
      armLRx: 0.04,
      armRRx: 0.04,
      forearmLRx: -0.15,
      forearmRRx: -0.15,
      thighLRx: 0,
      thighRRx: 0,
      shinLRx: 0,
      shinRRx: 0,
      browY: 0.185,
      browTilt: -0.16,
      upperLidRx: -0.42,
      lowerLidRx: 0.95,
      mustacheY: 0.01,
      mustacheRz: 0,
      mouthScaleY: 0.05,
      mouthScaleX: 0.5,
      mouthY: -0.062,
      teethVisible: 0,
    },
    alegre: {
      hipsY: 0.94,
      spineRx: -0.05,
      chestRx: -0.04,
      headRx: -0.06,
      headRz: 0.08,
      armLRz: -0.28,
      armRRz: 0.28,
      armLRx: -0.22,
      armRRx: -0.22,
      forearmLRx: -0.75,
      forearmRRx: -0.75,
      thighLRx: -0.05,
      thighRRx: 0.04,
      shinLRx: 0.08,
      shinRRx: 0.04,
      browY: 0.21,
      browTilt: 0.12,
      upperLidRx: -0.95,
      lowerLidRx: 0.72,
      mustacheY: 0.024,
      mustacheRz: 0.04,
      mouthScaleY: 0.72,
      mouthScaleX: 1.05,
      mouthY: -0.052,
      teethVisible: 1,
    },
    feliz: {
      hipsY: 0.97,
      spineRx: -0.1,
      chestRx: -0.08,
      headRx: -0.14,
      headRz: -0.04,
      armLRz: -1.15,
      armRRz: 1.15,
      armLRx: -0.35,
      armRRx: -0.35,
      forearmLRx: -0.65,
      forearmRRx: -0.65,
      thighLRx: -0.12,
      thighRRx: -0.08,
      shinLRx: 0.2,
      shinRRx: 0.16,
      browY: 0.228,
      browTilt: 0.2,
      upperLidRx: -1.05,
      lowerLidRx: 0.52,
      mustacheY: 0.036,
      mustacheRz: 0.08,
      mouthScaleY: 1.15,
      mouthScaleX: 1.35,
      mouthY: -0.048,
      teethVisible: 1,
    },
    triste: {
      hipsY: 0.87,
      spineRx: 0.18,
      chestRx: 0.2,
      headRx: 0.32,
      headRz: 0.06,
      armLRz: -0.04,
      armRRz: 0.04,
      armLRx: 0.18,
      armRRx: 0.18,
      forearmLRx: -0.05,
      forearmRRx: -0.05,
      thighLRx: -0.12,
      thighRRx: -0.12,
      shinLRx: 0.22,
      shinRRx: 0.22,
      browY: 0.195,
      browTilt: 0.34,
      upperLidRx: -0.18,
      lowerLidRx: 0.98,
      mustacheY: -0.008,
      mustacheRz: -0.05,
      mouthScaleY: 0.38,
      mouthScaleX: 0.65,
      mouthY: -0.082,
      teethVisible: 0,
    },
  };

  let currentGesture = 'neutral';
  const currentState = { ...GESTURES.neutral };
  let holdingSack = Boolean(options.withSack);
  let moveSpeed = 0;
  let walkPhase = 0;
  let catchPulse = 0;

  function setGesture(name) {
    if (GESTURES[name]) {
      currentGesture = name;
    }
  }

  function setRigVisible(visible) {
    skeletonHelper.visible = visible;
  }

  function setSackVisible(visible) {
    sackGroup.visible = Boolean(visible);
  }

  function setHoldingSack(enabled) {
    holdingSack = Boolean(enabled);
  }

  function setMoveSpeed(normalizedVx) {
    moveSpeed = Math.max(-1, Math.min(1, normalizedVx || 0));
  }

  function triggerCatchImpulse() {
    catchPulse = 1;
  }

  function getSackWorldPosition(target = new THREE.Vector3()) {
    root.updateMatrixWorld(true);
    return sackMouthAnchor.getWorldPosition(target);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function update(delta, elapsed) {
    const target = GESTURES[currentGesture] || GESTURES.neutral;
    const smooth = Math.min(1, delta * 7.5);

    for (const key of Object.keys(target)) {
      currentState[key] = lerp(currentState[key], target[key], smooth);
    }

    // Animaciones secundarias por gesto (respiración, rebote, suspiro)
    let bounceY = Math.sin(elapsed * 2.2) * 0.012;
    let swayRz = Math.sin(elapsed * 1.4) * 0.015;
    let headBobRx = Math.sin(elapsed * 2.2) * 0.02;
    let armWave = 0;

    if (currentGesture === 'alegre') {
      bounceY = Math.abs(Math.sin(elapsed * 4.5)) * 0.035;
      swayRz = Math.sin(elapsed * 2.8) * 0.05;
      armWave = Math.sin(elapsed * 4.5) * 0.08;
    } else if (currentGesture === 'feliz') {
      bounceY = Math.abs(Math.sin(elapsed * 6.5)) * 0.065;
      swayRz = Math.sin(elapsed * 3.5) * 0.06;
      armWave = Math.sin(elapsed * 6.5) * 0.16;
    } else if (currentGesture === 'triste') {
      bounceY = Math.sin(elapsed * 1.3) * 0.008;
      swayRz = Math.sin(elapsed * 0.9) * 0.012;
      headBobRx = Math.sin(elapsed * 1.3) * 0.035;
    }

    // Ciclo de caminata al desplazarse
    const absMove = Math.abs(moveSpeed);
    let walkThighL = 0;
    let walkThighR = 0;
    let walkShinL = 0;
    let walkShinR = 0;
    let walkBounce = 0;
    let torsoLeanZ = 0;
    let torsoYaw = 0;

    if (absMove > 0.05) {
      walkPhase += delta * (7.5 + absMove * 5.5);
      const stride = Math.sin(walkPhase) * 0.48 * absMove;
      walkThighL = stride;
      walkThighR = -stride;
      walkShinL = Math.max(0, -Math.cos(walkPhase)) * 0.55 * absMove;
      walkShinR = Math.max(0, Math.cos(walkPhase)) * 0.55 * absMove;
      walkBounce = Math.abs(Math.sin(walkPhase)) * 0.045 * absMove;
      torsoLeanZ = -moveSpeed * 0.075;
      torsoYaw = moveSpeed * 0.16;
    }

    // Aplicar poses al rig
    hipsBone.position.y = currentState.hipsY + bounceY + walkBounce;
    hipsBone.rotation.z = swayRz + torsoLeanZ;
    hipsBone.rotation.y = lerp(hipsBone.rotation.y, torsoYaw, Math.min(1, delta * 10));

    spineBone.rotation.x = currentState.spineRx;
    chestBone.rotation.x = currentState.chestRx;
    headBone.rotation.x = currentState.headRx + headBobRx;
    headBone.rotation.z = currentState.headRz - swayRz * 0.6;

    if (holdingSack) {
      // Brazos sujetando los bordes del saco frente al pecho
      const sackBounce = Math.sin(walkPhase) * 0.04 * absMove;
      upperArmLBone.rotation.z = 0.08;
      upperArmRBone.rotation.z = -0.08;
      upperArmLBone.rotation.x = -0.58 + sackBounce;
      upperArmRBone.rotation.x = -0.58 - sackBounce;
      forearmLBone.rotation.x = -0.92;
      forearmRBone.rotation.x = -0.92;
    } else {
      upperArmLBone.rotation.z = currentState.armLRz - armWave;
      upperArmRBone.rotation.z = currentState.armRRz + armWave;
      upperArmLBone.rotation.x = currentState.armLRx;
      upperArmRBone.rotation.x = currentState.armRRx;
      forearmLBone.rotation.x = currentState.forearmLRx;
      forearmRBone.rotation.x = currentState.forearmRRx;
    }

    thighLBone.rotation.x = currentState.thighLRx + walkThighL;
    thighRBone.rotation.x = currentState.thighRRx + walkThighR;
    shinLBone.rotation.x = currentState.shinLRx + walkShinL;
    shinRBone.rotation.x = currentState.shinRRx + walkShinR;

    // Impulso squash-and-stretch del saco al atrapar
    if (catchPulse > 0.001) {
      catchPulse = Math.max(0, catchPulse - delta * 4.5);
      const squash = Math.sin(catchPulse * Math.PI) * 0.24;
      sackGroup.scale.set(1 + squash, 1 - squash * 0.72, 1 + squash);
    } else {
      sackGroup.scale.set(1, 1, 1);
    }

    // Aplicar expresión facial
    leftBrow.position.y = currentState.browY;
    rightBrow.position.y = currentState.browY;
    leftBrow.rotation.z = Math.PI / 2 + currentState.browTilt;
    rightBrow.rotation.z = Math.PI / 2 - currentState.browTilt;

    // Parpadeo natural periódico
    const blinkCycle = elapsed % 4.2;
    const isBlinking = blinkCycle > 4.05;
    const lidRx = isBlinking ? 0.05 : currentState.upperLidRx;

    leftEye.upperLid.rotation.x = lidRx;
    rightEye.upperLid.rotation.x = lidRx;
    leftEye.lowerLid.rotation.x = currentState.lowerLidRx;
    rightEye.lowerLid.rotation.x = currentState.lowerLidRx;

    mustacheGroup.position.y = currentState.mustacheY;
    stacheL.rotation.z = -currentState.mustacheRz;
    stacheR.rotation.z = currentState.mustacheRz;

    mouthGroup.position.y = currentState.mouthY;
    mouthCavity.scale.set(currentState.mouthScaleX, currentState.mouthScaleY, 0.45);
    teethMesh.visible = currentState.teethVisible > 0.5;
  }

  // Inicializar en pose neutral
  update(1, 0);

  root.userData.rig = {
    skeleton,
    bones: allBones,
    helper: skeletonHelper,
    sackGroup,
    setGesture,
    setRigVisible,
    setSackVisible,
    setHoldingSack,
    setMoveSpeed,
    triggerCatchImpulse,
    getSackWorldPosition,
    getGesture: () => currentGesture,
    update,
  };

  return root;
}
