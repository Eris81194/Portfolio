import * as THREE from 'three';
import {
  createContactShadowTexture,
  createPcbTexture,
  createScaleDialTexture,
} from './proceduralTextures';

export type RigFinish = 'matte' | 'titanium' | 'wireframe';

export interface OpticalRigHandle {
  root: THREE.Group;
  layers: {
    base: THREE.Group;
    pcb: THREE.Group;
    ring: THREE.Group;
    prism: THREE.Group;
    cover: THREE.Group;
  };
  applyFinish: (finish: RigFinish) => void;
  setExplode: (amount: number) => void;
  dispose: () => void;
}

function createRoundedSquareShape(size: number, radius: number, holeRadius?: number): THREE.Shape {
  const half = size / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half + radius, -half);
  shape.lineTo(half - radius, -half);
  shape.quadraticCurveTo(half, -half, half, -half + radius);
  shape.lineTo(half, half - radius);
  shape.quadraticCurveTo(half, half, half - radius, half);
  shape.lineTo(-half + radius, half);
  shape.quadraticCurveTo(-half, half, -half, half - radius);
  shape.lineTo(-half, -half + radius);
  shape.quadraticCurveTo(-half, -half, -half + radius, -half);

  if (holeRadius && holeRadius > 0) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  return shape;
}

export function buildOpticalRig(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): OpticalRigHandle {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Textures
  const pcbTex = createPcbTexture(maxAnisotropy);
  const dialTex = createScaleDialTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  textures.push(pcbTex, dialTex, shadowTex);

  // Materials (varied roughness >= 0.25 between adjacent surfaces)
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#cfd2d6',
      metalness: 0.35,
      roughness: 0.52,
    })
  );

  const footMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#202226',
      metalness: 0.05,
      roughness: 0.88,
    })
  );

  const pcbSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1b2126',
      metalness: 0.15,
      roughness: 0.65,
    })
  );

  const pcbTopMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: pcbTex,
      metalness: 0.32,
      roughness: 0.42,
    })
  );

  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#c4a269',
      metalness: 0.92,
      roughness: 0.26,
    })
  );

  const bezelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#aeb4bd',
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.75,
      anisotropyRotation: Math.PI * 0.25,
    })
  );

  const podMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#252930',
      metalness: 0.4,
      roughness: 0.58,
    })
  );

  const lensAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      emissive: '#1e3a8a',
      emissiveIntensity: 0.35,
      metalness: 0.2,
      roughness: 0.22,
    })
  );

  const crystalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#e6f0ff',
      metalness: 0,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.92,
      transparent: true,
      opacity: isSoftwareGl ? 0.52 : 1,
      ior: 1.54,
      thickness: 1.4,
      attenuationColor: new THREE.Color('#93c5fd'),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: !isSoftwareGl,
    })
  );

  const acrylicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#f2f5f9',
      metalness: 0,
      roughness: 0.14,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.92,
      ior: 1.49,
      thickness: 0.4,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      depthWrite: false,
    })
  );

  const dialMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: dialTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  // Soft radial contact shadow plane at ground y = 0
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(5.6, 5.6));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.002;
  root.add(shadowPlane);

  // Layer 1: Beveled aluminum base plinth + rubber feet (sits flush at y=0)
  const baseGroup = new THREE.Group();
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 0.09, 20));
  const footPositions: Array<[number, number]> = [
    [-1.12, -1.12],
    [1.12, -1.12],
    [1.12, 1.12],
    [-1.12, 1.12],
  ];
  footPositions.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(fx, 0.045, fz);
    foot.castShadow = !isSoftwareGl;
    foot.receiveShadow = !isSoftwareGl;
    baseGroup.add(foot);
  });

  const plinthShape = createRoundedSquareShape(3.05, 0.24);
  const plinthGeo = trackGeo(
    new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 4,
    })
  );
  plinthGeo.rotateX(-Math.PI / 2);
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.position.y = 0.125;
  plinthMesh.castShadow = !isSoftwareGl;
  plinthMesh.receiveShadow = !isSoftwareGl;
  baseGroup.add(plinthMesh);

  // Recessed dark anodized perimeter groove collar
  const collarGeo = trackGeo(new THREE.BoxGeometry(2.68, 0.06, 2.68));
  const collar = new THREE.Mesh(collarGeo, podMat);
  collar.position.y = 0.43;
  collar.receiveShadow = !isSoftwareGl;
  baseGroup.add(collar);
  root.add(baseGroup);

  // Layer 2: Custom PCB + standoffs (InstancedMesh) + connector port
  const pcbGroup = new THREE.Group();
  const standoffGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.26, 6));
  const standoffs = new THREE.InstancedMesh(standoffGeo, brassMat, 4);
  const _dummy = new THREE.Object3D();
  footPositions.forEach(([sx, sz], idx) => {
    _dummy.position.set(sx, 0.56, sz);
    _dummy.rotation.set(0, idx * 0.2, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    standoffs.setMatrixAt(idx, _dummy.matrix);
  });
  standoffs.instanceMatrix.needsUpdate = true;
  standoffs.computeBoundingSphere();
  standoffs.castShadow = !isSoftwareGl;
  pcbGroup.add(standoffs);

  const pcbGeo = trackGeo(new THREE.BoxGeometry(2.62, 0.075, 2.62));
  const pcbMesh = new THREE.Mesh(pcbGeo, [
    pcbSideMat,
    pcbSideMat,
    pcbTopMat,
    pcbSideMat,
    pcbSideMat,
    pcbSideMat,
  ]);
  pcbMesh.position.y = 0.72;
  pcbMesh.castShadow = !isSoftwareGl;
  pcbMesh.receiveShadow = !isSoftwareGl;
  pcbGroup.add(pcbMesh);

  // USB-C port silhouette on front-right edge
  const portGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.14, 0.28));
  const portMesh = new THREE.Mesh(portGeo, bezelMat);
  portMesh.position.set(0, 0.76, 1.32);
  portMesh.castShadow = !isSoftwareGl;
  pcbGroup.add(portMesh);

  // Central MCU IC chip
  const chipGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.08, 0.56));
  const chipMesh = new THREE.Mesh(chipGeo, podMat);
  chipMesh.position.y = 0.79;
  chipMesh.castShadow = !isSoftwareGl;
  pcbGroup.add(chipMesh);
  root.add(pcbGroup);

  // Layer 3: Machined Titanium Sensor Ring + 8 Radial Photodiode Pods
  const ringGroup = new THREE.Group();
  const bezelProfile = [
    new THREE.Vector2(0.88, 0),
    new THREE.Vector2(1.16, 0),
    new THREE.Vector2(1.2, 0.04),
    new THREE.Vector2(1.2, 0.2),
    new THREE.Vector2(1.14, 0.26),
    new THREE.Vector2(0.92, 0.26),
    new THREE.Vector2(0.88, 0.2),
    new THREE.Vector2(0.88, 0),
  ];
  const bezelGeo = trackGeo(new THREE.LatheGeometry(bezelProfile, 48));
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.y = 0.84;
  bezelMesh.castShadow = !isSoftwareGl;
  bezelMesh.receiveShadow = !isSoftwareGl;
  ringGroup.add(bezelMesh);

  // 8 angled photodiode sensor pods around perimeter
  const podHousingGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.18));
  const diodeEyeGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16));
  diodeEyeGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const podHolder = new THREE.Group();
    const radius = 1.05;
    podHolder.position.set(Math.cos(angle) * radius, 1.15, Math.sin(angle) * radius);
    podHolder.lookAt(0, 1.65, 0);

    const housing = new THREE.Mesh(podHousingGeo, podMat);
    housing.castShadow = !isSoftwareGl;
    podHolder.add(housing);

    const eye = new THREE.Mesh(diodeEyeGeo, lensAccentMat);
    eye.position.set(0, 0.02, 0.085);
    podHolder.add(eye);

    ringGroup.add(podHolder);
  }
  root.add(ringGroup);

  // Layer 4: Central Refractive Optical Prism Core
  const prismGroup = new THREE.Group();
  const baseRingGeo = trackGeo(new THREE.TorusGeometry(0.54, 0.045, 16, 40));
  baseRingGeo.rotateX(Math.PI / 2);
  const baseRing = new THREE.Mesh(baseRingGeo, brassMat);
  baseRing.position.y = 1.14;
  baseRing.castShadow = !isSoftwareGl;
  prismGroup.add(baseRing);

  const lensProfile = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.52, 0.0),
    new THREE.Vector2(0.56, 0.12),
    new THREE.Vector2(0.5, 0.3),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.001, 0.5),
  ];
  const lensGeo = trackGeo(new THREE.LatheGeometry(lensProfile, 40));
  const lensDome = new THREE.Mesh(lensGeo, crystalMat);
  lensDome.position.y = 1.12;
  lensDome.renderOrder = 1;
  prismGroup.add(lensDome);

  // Inner faceted crystal emitter octahedron
  const emitterGeo = trackGeo(new THREE.OctahedronGeometry(0.24, 0));
  const emitterMesh = new THREE.Mesh(emitterGeo, lensAccentMat);
  emitterMesh.position.y = 1.32;
  emitterMesh.rotation.y = Math.PI / 4;
  prismGroup.add(emitterMesh);
  root.add(prismGroup);

  // Layer 5: Laser-cut Frosted Acrylic Top Plate + Calibration Ticks + Hex Screws
  const coverGroup = new THREE.Group();
  const coverShape = createRoundedSquareShape(2.86, 0.22, 0.72);
  const coverGeo = trackGeo(
    new THREE.ExtrudeGeometry(coverShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    })
  );
  coverGeo.rotateX(-Math.PI / 2);
  const coverPlate = new THREE.Mesh(coverGeo, acrylicMat);
  coverPlate.position.y = 1.34;
  coverPlate.renderOrder = 2;
  coverGroup.add(coverPlate);

  // Engraved radial calibration dial sitting cleanly above acrylic surface
  const dialGeo = trackGeo(new THREE.PlaneGeometry(2.1, 2.1));
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.rotation.x = -Math.PI / 2;
  dialMesh.position.y = 1.482;
  dialMesh.renderOrder = 3;
  coverGroup.add(dialMesh);

  // 4 instanced brass hex fasteners securing top plate
  const screwGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 0.05, 6));
  const screws = new THREE.InstancedMesh(screwGeo, brassMat, 4);
  footPositions.forEach(([sx, sz], idx) => {
    _dummy.position.set(sx, 1.495, sz);
    _dummy.rotation.set(0, idx * 0.4, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    screws.setMatrixAt(idx, _dummy.matrix);
  });
  screws.instanceMatrix.needsUpdate = true;
  screws.computeBoundingSphere();
  coverGroup.add(screws);
  root.add(coverGroup);

  const layers = {
    base: baseGroup,
    pcb: pcbGroup,
    ring: ringGroup,
    prism: prismGroup,
    cover: coverGroup,
  };

  const wireToggleTargets: Array<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial> = [
    plinthMat,
    footMat,
    pcbSideMat,
    pcbTopMat,
    brassMat,
    bezelMat,
    podMat,
    lensAccentMat,
    crystalMat,
    acrylicMat,
  ];

  const applyFinish = (finish: RigFinish) => {
    const isWire = finish === 'wireframe';
    wireToggleTargets.forEach((m) => {
      m.wireframe = isWire;
    });

    if (finish === 'titanium') {
      plinthMat.color.set('#9ca3af');
      plinthMat.metalness = 0.85;
      plinthMat.roughness = 0.28;
      bezelMat.color.set('#d4d8df');
      bezelMat.metalness = 0.96;
      bezelMat.roughness = 0.16;
      lensAccentMat.color.set('#2563eb');
    } else if (finish === 'matte') {
      plinthMat.color.set('#cfd2d6');
      plinthMat.metalness = 0.35;
      plinthMat.roughness = 0.52;
      bezelMat.color.set('#aeb4bd');
      bezelMat.metalness = 0.92;
      bezelMat.roughness = 0.22;
      lensAccentMat.color.set('#1d4ed8');
    } else {
      plinthMat.color.set('#374151');
      bezelMat.color.set('#1d4ed8');
    }
  };

  const setExplode = (amount: number) => {
    baseGroup.position.y = 0;
    pcbGroup.position.y = amount * 0.42;
    ringGroup.position.y = amount * 0.95;
    prismGroup.position.y = amount * 1.48;
    coverGroup.position.y = amount * 2.02;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { root, layers, applyFinish, setExplode, dispose };
}
