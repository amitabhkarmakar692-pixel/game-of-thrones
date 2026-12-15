import * as THREE from 'three';
import {
  DESERTS,
  ESSOS_MAINLAND,
  FORESTS,
  GODS_EYE_LAKE,
  ISLANDS,
  LONG_LAKE,
  MARSHES,
  MOUNTAIN_RANGES,
  RIVERS,
  ROUTE_EDGES,
  THE_WALL_PATH,
  WESTEROS_MAINLAND,
} from '../data/geography';
import { LOCATION_BY_ID, LOCATIONS } from '../data/locations';
import { MapLocation, Point, RouteResult } from '../data/types';
import {
  generateWorldForestTrees,
  mapToWorld3D,
  sampleWorldElevation,
} from '../utils/terrain3d';
import { ProceduralTexturePack } from './proceduralTextures';

export interface World3DBuildResult {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  waterMesh: THREE.Mesh;
  dispose: () => void;
}

/**
 * Converts a 2D map polygon (x in [0..2400], y in [0..1500]) into a THREE.Shape
 * aligned so that after `rotation.x = -Math.PI / 2`, it lies cleanly in XZ and extrudes +Y.
 */
function polygonToShape(pts: Point[]): THREE.Shape {
  const shape = new THREE.Shape();
  if (pts.length < 3) return shape;
  const p0 = mapToWorld3D(pts[0], 0);
  shape.moveTo(p0.x, -p0.z);
  for (let i = 1; i < pts.length; i++) {
    const p = mapToWorld3D(pts[i], 0);
    shape.lineTo(p.x, -p.z);
  }
  shape.closePath();
  return shape;
}

/**
 * Builds a composite multi-part miniature 3D castle/city/landmark for the 3D Continent Relief Map.
 * Every location uses 4-10 distinct parts with varied roughness and house heraldic accents.
 */
function createMiniatureStronghold(
  loc: MapLocation,
  stoneMat: THREE.MeshStandardMaterial,
  darkStoneMat: THREE.MeshStandardMaterial,
  sandstoneMat: THREE.MeshStandardMaterial,
  whiteStoneMat: THREE.MeshStandardMaterial,
  roofRedMat: THREE.MeshStandardMaterial,
  roofBlueMat: THREE.MeshStandardMaterial,
  roofGoldMat: THREE.MeshStandardMaterial,
  treeMat: THREE.MeshStandardMaterial,
  weirwoodMat: THREE.MeshStandardMaterial,
  waterAccentMat: THREE.MeshStandardMaterial
): THREE.Group {
  const group = new THREE.Group();
  const baseScale = loc.importance === 1 ? 1.05 : loc.importance === 2 ? 0.78 : 0.62;
  group.scale.setScalar(baseScale);

  const isSand =
    loc.region === 'dorne' ||
    loc.id === 'meereen' ||
    loc.id === 'yunkai' ||
    loc.id === 'astapor' ||
    loc.id === 'qarth' ||
    loc.id === 'volantis' ||
    loc.id === 'pentos';
  const isDark =
    loc.id === 'dragonstone' ||
    loc.id === 'pyke' ||
    loc.id === 'old-valyria' ||
    loc.id === 'harrenhal' ||
    loc.id === 'asshai' ||
    loc.id === 'dreadfort';
  const isWhite = loc.id === 'the-eyrie' || loc.id === 'highgarden' || loc.id === 'oldtown';

  const wallMat = isDark
    ? darkStoneMat
    : isWhite
    ? whiteStoneMat
    : isSand
    ? sandstoneMat
    : stoneMat;

  const houseColor = new THREE.Color(loc.houseColor || '#b91c1c');
  const bannerMat = new THREE.MeshStandardMaterial({
    color: houseColor,
    roughness: 0.45,
    metalness: 0.12,
  });

  // Base stone plinth grounded cleanly into terrain
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.35, 0.55, 8), wallMat);
  plinth.position.y = 0.25;
  group.add(plinth);

  if (loc.id === 'kings-landing') {
    // Red Keep citadel + Great Sept dome + clustered terracotta town
    const redMat = new THREE.MeshStandardMaterial({ color: 0xc27760, roughness: 0.8 });
    const keep = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 1.5), redMat);
    keep.position.set(0.6, 1.5, -0.3);
    group.add(keep);

    for (const [tx, tz, h] of [
      [1.3, -1.0, 2.9],
      [-0.1, -1.0, 2.6],
      [1.3, 0.4, 2.7],
    ]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, h, 8), redMat);
      tw.position.set(tx, 0.4 + h * 0.5, tz);
      group.add(tw);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.7, 8), roofRedMat);
      cap.position.set(tx, 0.4 + h + 0.35, tz);
      group.add(cap);
    }
    // Great Sept of Baelor marble dome
    const septBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.9, 7), whiteStoneMat);
    septBase.position.set(-0.9, 0.9, 0.4);
    group.add(septBase);
    const septDome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), roofGoldMat);
    septDome.position.set(-0.9, 1.35, 0.4);
    group.add(septDome);
    // Town houses cluster
    for (const [hx, hz] of [
      [-0.2, 1.0],
      [0.6, 1.1],
      [-1.1, -0.7],
    ]) {
      const hBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.55), whiteStoneMat);
      hBody.position.set(hx, 0.75, hz);
      group.add(hBody);
      const hRoof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.42, 4), roofRedMat);
      hRoof.position.set(hx, 1.22, hz);
      hRoof.rotation.y = Math.PI / 4;
      group.add(hRoof);
    }
  } else if (loc.id === 'winterfell') {
    // Double grey granite walls + Great Keep + crimson Weirwood Godswood!
    const outerWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 2.4), stoneMat);
    outerWall.position.y = 0.95;
    group.add(outerWall);
    const keep = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.9, 1.3), stoneMat);
    keep.position.set(0.35, 1.75, -0.2);
    group.add(keep);
    for (const [tx, tz, h] of [
      [1.1, -0.9, 2.8],
      [-1.0, 0.9, 2.4],
      [1.1, 0.9, 2.3],
    ]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, h, 8), stoneMat);
      tower.position.set(tx, 0.4 + h * 0.5, tz);
      group.add(tower);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 8), roofBlueMat);
      roof.position.set(tx, 0.4 + h + 0.35, tz);
      group.add(roof);
    }
    // Iconic crimson Weirwood tree in the Godswood
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.8, 6), whiteStoneMat);
    trunk.position.set(-0.75, 1.5, -0.55);
    group.add(trunk);
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), weirwoodMat);
    canopy.position.set(-0.75, 2.1, -0.55);
    group.add(canopy);
  } else if (loc.id === 'oldtown') {
    // Towering 800-foot Hightower lighthouse with golden beacon flame!
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.6, 1.15), darkStoneMat);
    base.position.set(0, 1.25, 0);
    group.add(base);
    const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 2.0, 8), whiteStoneMat);
    shaft1.position.set(0, 3.0, 0);
    group.add(shaft1);
    const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 1.6, 8), whiteStoneMat);
    shaft2.position.set(0, 4.7, 0);
    group.add(shaft2);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.75, 8),
      new THREE.MeshStandardMaterial({
        color: 0xffb703,
        emissive: 0xff7b00,
        emissiveIntensity: 1.2,
        roughness: 0.2,
      })
    );
    flame.position.set(0, 5.85, 0);
    group.add(flame);
    // Citadel dome beside it
    const cit = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), roofBlueMat);
    cit.position.set(1.1, 0.85, 0.5);
    group.add(cit);
  } else if (loc.id === 'highgarden') {
    // Three concentric tiered white rings + lush green garden ring + golden spire
    const ring1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.65, 12), whiteStoneMat);
    ring1.position.y = 0.8;
    group.add(ring1);
    const gardenRing = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.25, 12), treeMat);
    gardenRing.position.y = 1.2;
    group.add(gardenRing);
    const ring2 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.9, 12), whiteStoneMat);
    ring2.position.y = 1.65;
    group.add(ring2);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.6, 10), whiteStoneMat);
    spire.position.y = 2.75;
    group.add(spire);
    const spireRoof = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.0, 10), roofGoldMat);
    spireRoof.position.y = 4.05;
    group.add(spireRoof);
  } else if (loc.id === 'meereen' || loc.id === 'yunkai' || loc.id === 'astapor') {
    // Stepped Ghiscari Great Pyramid
    for (let step = 0; step < 5; step++) {
      const size = 2.5 - step * 0.42;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(size, 0.58, size), sandstoneMat);
      tier.position.y = 0.72 + step * 0.56;
      group.add(tier);
    }
    const harpyCrown = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), roofGoldMat);
    harpyCrown.position.y = 3.65;
    group.add(harpyCrown);
  } else if (loc.id === 'braavos') {
    // Colossal bronze Titan of Braavos + canal houses
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x8b6f47, roughness: 0.35, metalness: 0.72 });
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.7, 7), bronzeMat);
    legL.position.set(-0.55, 1.35, 0);
    legL.rotation.z = -0.18;
    group.add(legL);
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.7, 7), bronzeMat);
    legR.position.set(0.55, 1.35, 0);
    legR.rotation.z = 0.18;
    group.add(legR);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.6), bronzeMat);
    torso.position.set(0, 2.7, 0);
    group.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), bronzeMat);
    head.position.set(0, 3.65, 0);
    group.add(head);
    const canal = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.18, 2.4), waterAccentMat);
    canal.position.set(0, 0.56, 0);
    group.add(canal);
  } else if (loc.id === 'the-eyrie') {
    // High white mountain peak + slender pale towers
    const peak = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.9, 7), stoneMat);
    peak.position.y = 1.65;
    group.add(peak);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.6, 8), whiteStoneMat);
      tw.position.set(Math.cos(ang) * 0.55, 3.2, Math.sin(ang) * 0.55);
      group.add(tw);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.65, 8), roofBlueMat);
      cone.position.set(Math.cos(ang) * 0.55, 4.3, Math.sin(ang) * 0.55);
      group.add(cone);
    }
  } else if (loc.id === 'the-twins') {
    // Two identical towers joined by an arched bridge
    for (const sx of [-1.0, 1.0]) {
      const tw = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.1, 0.9), stoneMat);
      tw.position.set(sx, 1.45, 0);
      group.add(tw);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.65, 4), roofBlueMat);
      cap.position.set(sx, 2.82, 0);
      cap.rotation.y = Math.PI / 4;
      group.add(cap);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 0.55), stoneMat);
    bridge.position.set(0, 1.2, 0);
    group.add(bridge);
  } else if (loc.category === 'ruin') {
    // Broken jagged walls & ruined keep towers
    for (const [rx, rz, h] of [
      [-0.75, -0.5, 2.1],
      [0.7, -0.4, 1.5],
      [0.1, 0.75, 1.8],
      [-0.5, 0.6, 1.1],
    ]) {
      const ruin = new THREE.Mesh(new THREE.BoxGeometry(0.62, h, 0.62), darkStoneMat);
      ruin.position.set(rx, 0.45 + h * 0.5, rz);
      ruin.rotation.z = (rx * 0.12);
      group.add(ruin);
    }
    if (loc.id === 'old-valyria') {
      const ember = new THREE.Mesh(
        new THREE.ConeGeometry(0.85, 1.4, 7),
        new THREE.MeshStandardMaterial({
          color: 0x3b1510,
          emissive: 0xdc2626,
          emissiveIntensity: 0.55,
          roughness: 0.7,
        })
      );
      ember.position.y = 1.1;
      group.add(ember);
    }
  } else {
    // Classic multi-tower medieval castle / port city / stronghold
    const keep = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.65, 1.45), wallMat);
    keep.position.y = 1.3;
    group.add(keep);

    const roofMat = isSand ? roofGoldMat : isWhite ? roofBlueMat : roofRedMat;
    const cornerOffsets: [number, number][] = [
      [-0.95, -0.95],
      [0.95, -0.95],
      [-0.95, 0.95],
      [0.95, 0.95],
    ];
    for (const [cx, cz] of cornerOffsets) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 2.1, 8), wallMat);
      tw.position.set(cx, 1.5, cz);
      group.add(tw);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.68, 8), roofMat);
      cap.position.set(cx, 2.88, cz);
      group.add(cap);
    }
    // Central tall donjon spire
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 2.5, 8), wallMat);
    spire.position.y = 2.0;
    group.add(spire);
    const spireCap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.85, 8), roofMat);
    spireCap.position.y = 3.65;
    group.add(spireCap);
  }

  // Heraldic flagpole banner on top of every major stronghold
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 5), darkStoneMat);
  pole.position.set(0, 3.6, 0);
  group.add(pole);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 0.06), bannerMat);
  flag.position.set(0.42, 4.05, 0);
  group.add(flag);

  return group;
}

/**
 * Builds the entire 3D Westeros & Essos Relief Continent Scene:
 * extruded fractal continents & 35+ islands, bathymetry shelves, ocean, snow/forest/desert biomes,
 * 3D rivers & Gods Eye lake, 3D The Wall, instanced 3D mountain ranges, instanced 3D forests,
 * 3D cobblestone road network, active route ribbon, and 47 clickable multi-part 3D castles.
 */
export function build3DWorldScene(
  textures: ProceduralTexturePack,
  activeRoute: RouteResult | null,
  isSoftwareGl: boolean
): World3DBuildResult {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };

  // 1. Expansive Ocean Floor & Surface
  const oceanGeo = trackGeo(new THREE.PlaneGeometry(680, 520, 1, 1));
  const oceanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x266d96,
      roughness: 0.28,
      metalness: 0.16,
      bumpMap: textures.waterBump,
      bumpScale: 0.35,
    })
  );
  const waterMesh = new THREE.Mesh(oceanGeo, oceanMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.05;
  waterMesh.receiveShadow = !isSoftwareGl;
  root.add(waterMesh);

  // 2. Shared PBR Land & Biome Materials
  const landTopMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb9c298,
      roughness: 0.88,
      metalness: 0.02,
      bumpMap: textures.grassBump,
      bumpScale: 0.22,
    })
  );
  const cliffSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6b5f4e,
      roughness: 0.92,
      metalness: 0.04,
      bumpMap: textures.stoneBump,
      bumpScale: 0.28,
    })
  );
  const shallowShelfMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4e9ec0,
      roughness: 0.4,
      metalness: 0.08,
    })
  );

  // 3. Extrude Westeros, Essos, and all 35+ Islands
  const landExtrudeOpts: THREE.ExtrudeGeometryOptions = {
    depth: 1.45,
    bevelEnabled: true,
    bevelThickness: 0.2,
    bevelSize: 0.24,
    bevelSegments: 2,
    curveSegments: 1,
  };
  const shelfExtrudeOpts: THREE.ExtrudeGeometryOptions = {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.95,
    bevelSegments: 1,
    curveSegments: 1,
  };

  const allLandPolys = [
    WESTEROS_MAINLAND,
    ESSOS_MAINLAND,
    ...ISLANDS.map((i) => i.points),
  ];

  for (const poly of allLandPolys) {
    const shape = polygonToShape(poly);
    // Coastal bathymetry shelf
    const shelfGeo = trackGeo(new THREE.ExtrudeGeometry(shape, shelfExtrudeOpts));
    const shelfMesh = new THREE.Mesh(shelfGeo, shallowShelfMat);
    shelfMesh.rotation.x = -Math.PI / 2;
    shelfMesh.position.y = 0.06;
    root.add(shelfMesh);

    // Main extruded continent/island landmass
    const landGeo = trackGeo(new THREE.ExtrudeGeometry(shape, landExtrudeOpts));
    const landMesh = new THREE.Mesh(landGeo, [landTopMat, cliffSideMat]);
    landMesh.rotation.x = -Math.PI / 2;
    landMesh.position.y = 0.05;
    landMesh.receiveShadow = !isSoftwareGl;
    landMesh.castShadow = false;
    root.add(landMesh);
  }

  // 4. Elevated 3D Biome Patches (Forests, Deserts, Marshes, Northern Snow)
  const addFlatBiomePoly = (pts: Point[], color: number, yOffset: number) => {
    const shape = polygonToShape(pts);
    const geo = trackGeo(new THREE.ShapeGeometry(shape));
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.9,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = yOffset;
    mesh.receiveShadow = !isSoftwareGl;
    root.add(mesh);
  };

  for (const f of FORESTS) addFlatBiomePoly(f.points, 0x4d8242, 1.73);
  for (const d of DESERTS) addFlatBiomePoly(d.points, 0xd9ba79, 1.73);
  for (const m of MARSHES) addFlatBiomePoly(m.points, 0x546e4b, 1.73);

  // Northern snow blanket across the Far North & Northern highlands
  const snowPatch: Point[] = [
    { x: 250, y: 70 },
    { x: 690, y: 70 },
    { x: 700, y: 390 },
    { x: 560, y: 410 },
    { x: 350, y: 380 },
  ];
  // Intersect visually by slightly clipping inside northern Westeros bounds
  addFlatBiomePoly(
    [
      { x: 340, y: 120 },
      { x: 640, y: 120 },
      { x: 650, y: 355 },
      { x: 530, y: 375 },
      { x: 430, y: 340 },
    ],
    0xeef4f8,
    1.72
  );
  void snowPatch;

  // 5. 3D Rivers & Lakes (Gods Eye + Isle of Faces, Long Lake)
  const riverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b96c4,
      roughness: 0.25,
      metalness: 0.14,
    })
  );
  for (const river of RIVERS) {
    if (river.points.length < 2) continue;
    const pts3 = river.points.map((p) => {
      const w = mapToWorld3D(p, 1.76);
      return new THREE.Vector3(w.x, w.y, w.z);
    });
    const curve = new THREE.CatmullRomCurve3(pts3);
    const tubeGeo = trackGeo(
      new THREE.TubeGeometry(curve, Math.max(12, pts3.length * 6), river.name === 'The Rhoyne' ? 0.36 : 0.2, 5, false)
    );
    const tube = new THREE.Mesh(tubeGeo, riverMat);
    tube.scale.y = 0.28;
    tube.position.y = 1.24;
    root.add(tube);
  }
  addFlatBiomePoly(GODS_EYE_LAKE, 0x3b96c4, 1.75);
  addFlatBiomePoly(LONG_LAKE, 0x3b96c4, 1.75);
  // Miniature green Isle of Faces in Gods Eye
  const isleCenter = mapToWorld3D({ x: 552, y: 894 }, 1.86);
  const isleMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.45, 0.55, 0.22, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3f8f45, roughness: 0.85 }))
  );
  isleMesh.position.set(isleCenter.x, isleCenter.y, isleCenter.z);
  root.add(isleMesh);

  // 6. 3D THE WALL (700-foot glacial ice barrier across the North!)
  const wallPts3 = THE_WALL_PATH.map((p) => {
    const w = mapToWorld3D(p, 1.7);
    return new THREE.Vector3(w.x, w.y, w.z);
  });
  const wallMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdff4ff,
      roughness: 0.18,
      metalness: 0.05,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
    })
  );
  for (let i = 0; i < wallPts3.length - 1; i++) {
    const a = wallPts3[i];
    const b = wallPts3[i + 1];
    const len = a.distanceTo(b);
    const segGeo = trackGeo(new THREE.BoxGeometry(len + 0.2, 2.75, 0.72));
    const seg = new THREE.Mesh(segGeo, wallMat);
    seg.position.set((a.x + b.x) / 2, 1.7 + 1.35, (a.z + b.z) / 2);
    seg.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    seg.castShadow = !isSoftwareGl;
    root.add(seg);
  }

  // 7. Instanced 3D Mountain Ranges (Jagged Peaks + Snow Caps!)
  const allPeaks: { x: number; y: number; z: number; scale: number; snowy: boolean }[] = [];
  for (const range of MOUNTAIN_RANGES) {
    const isSnowy =
      range.name === 'Frostfangs' ||
      range.name === 'Mountains of the Moon' ||
      range.name === 'Northern Hills' ||
      range.name === 'Bone Mountains';
    for (let i = 0; i < range.peaks.length; i++) {
      const p = range.peaks[i];
      const w = mapToWorld3D(p, 1.65);
      const scale = 0.85 + ((i * 37) % 10) * 0.065;
      allPeaks.push({ x: w.x, y: w.y, z: w.z, scale, snowy: isSnowy });
    }
  }
  const peakGeo = trackGeo(new THREE.ConeGeometry(2.05, 5.2, 6));
  const peakMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8e8373,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    })
  );
  const peakInst = new THREE.InstancedMesh(peakGeo, peakMat, allPeaks.length);
  const snowCapGeo = trackGeo(new THREE.ConeGeometry(0.86, 2.15, 6));
  const snowCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f8fc,
      roughness: 0.55,
      metalness: 0.02,
      flatShading: true,
    })
  );
  const snowyPeaks = allPeaks.filter((p) => p.snowy);
  const snowCapInst = new THREE.InstancedMesh(snowCapGeo, snowCapMat, Math.max(1, snowyPeaks.length));

  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  allPeaks.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 2.4 * p.scale, p.z);
    dummy.rotation.set(0, (i * 1.17) % (Math.PI * 2), 0);
    dummy.scale.set(p.scale, p.scale, p.scale);
    dummy.updateMatrix();
    peakInst.setMatrixAt(i, dummy.matrix);
    colorTmp.setHex(p.snowy ? 0x80878f : 0x9b836a).offsetHSL(0, 0, ((i % 5) - 2) * 0.025);
    peakInst.setColorAt(i, colorTmp);
  });
  peakInst.instanceMatrix.needsUpdate = true;
  if (peakInst.instanceColor) peakInst.instanceColor.needsUpdate = true;
  peakInst.computeBoundingSphere();
  peakInst.castShadow = !isSoftwareGl;
  root.add(peakInst);

  snowyPeaks.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 3.98 * p.scale, p.z);
    dummy.rotation.set(0, (i * 1.17) % (Math.PI * 2), 0);
    dummy.scale.set(p.scale, p.scale, p.scale);
    dummy.updateMatrix();
    snowCapInst.setMatrixAt(i, dummy.matrix);
  });
  snowCapInst.instanceMatrix.needsUpdate = true;
  snowCapInst.computeBoundingSphere();
  root.add(snowCapInst);

  // 8. Instanced 3D World Forests (Trunks + Multi-Tiered Tree Crowns)
  const forestTrees = generateWorldForestTrees(85);
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.16, 0.72, 5));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5b3f28, roughness: 0.92 }));
  const canopyGeo = trackGeo(new THREE.ConeGeometry(0.58, 1.55, 6));
  const canopyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      flatShading: true,
    })
  );
  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, forestTrees.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, forestTrees.length);

  forestTrees.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 0.36 * t.scale, t.z);
    dummy.rotation.set(0, (i * 0.83) % (Math.PI * 2), 0);
    dummy.scale.setScalar(t.scale);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, t.y + 1.18 * t.scale, t.z);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i, dummy.matrix);
    colorTmp.setHex(t.isSnow ? 0x356147 : 0x34783a).offsetHSL(((i % 7) - 3) * 0.008, 0, ((i % 5) - 2) * 0.03);
    canopyInst.setColorAt(i, colorTmp);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  root.add(trunkInst);
  root.add(canopyInst);

  // 9. Elevated 3D Roads (Kingsroad, Goldroad, Roseroad, Valyrian Highway)
  const roadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd99b38,
      roughness: 0.72,
      metalness: 0.08,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.14,
    })
  );
  for (const edge of ROUTE_EDGES) {
    if (edge.type !== 'road') continue;
    const fromLoc = LOCATION_BY_ID[edge.from];
    const toLoc = LOCATION_BY_ID[edge.to];
    if (!fromLoc || !toLoc) continue;
    const pts2: Point[] = [fromLoc, ...(edge.waypoints ?? []), toLoc];
    const pts3 = pts2.map((p) => {
      const w = mapToWorld3D(p, 1.82);
      return new THREE.Vector3(w.x, w.y, w.z);
    });
    const curve = new THREE.CatmullRomCurve3(pts3);
    const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, Math.max(8, pts3.length * 5), 0.22, 5, false));
    const mesh = new THREE.Mesh(tubeGeo, roadMat);
    mesh.scale.y = 0.25;
    mesh.position.y = 1.38;
    root.add(mesh);
  }

  // Optional Active Directions Route Highlight Ribbon in 3D!
  if (activeRoute && activeRoute.pathPoints.length >= 2) {
    const rPts = activeRoute.pathPoints.map((p) => {
      const w = mapToWorld3D(p, activeRoute.mode === 'dragon' ? 6.5 : 2.15);
      return new THREE.Vector3(w.x, w.y, w.z);
    });
    const rCurve = new THREE.CatmullRomCurve3(rPts);
    const rGeo = trackGeo(new THREE.TubeGeometry(rCurve, Math.max(24, rPts.length * 6), 0.34, 8, false));
    const rMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: activeRoute.mode === 'dragon' ? 0xd93025 : 0x1a73e8,
        emissive: activeRoute.mode === 'dragon' ? 0x991b1b : 0x1d4ed8,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      })
    );
    root.add(new THREE.Mesh(rGeo, rMat));
  }

  // 10. 47 Composite Miniature 3D Castles, Cities, Ports & Landmarks
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.stoneColor,
      bumpMap: textures.stoneBump,
      bumpScale: 0.16,
      roughness: 0.85,
      metalness: 0.05,
    })
  );
  const darkStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b3f47,
      bumpMap: textures.stoneBump,
      bumpScale: 0.18,
      roughness: 0.78,
      metalness: 0.12,
    })
  );
  const sandstoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9ba89,
      bumpMap: textures.stoneBump,
      bumpScale: 0.14,
      roughness: 0.84,
      metalness: 0.04,
    })
  );
  const whiteStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xedeae1,
      bumpMap: textures.stoneBump,
      bumpScale: 0.12,
      roughness: 0.72,
      metalness: 0.05,
    })
  );
  const roofRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa6412e, roughness: 0.62, metalness: 0.05 }));
  const roofBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3a5d84, roughness: 0.55, metalness: 0.1 }));
  const roofGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd4a02c, roughness: 0.32, metalness: 0.65 }));
  const treeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b7a3c, roughness: 0.88 }));
  const weirwoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.78 }));
  const waterAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2a86a8, roughness: 0.25, metalness: 0.15 }));
  const proxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const proxyGeo = trackGeo(new THREE.CylinderGeometry(2.8, 2.8, 5.5, 8));

  for (const loc of LOCATIONS) {
    const elev = Math.min(2.6, Math.max(1.68, sampleWorldElevation(loc, true) * 0.42 + 1.0));
    const pos = mapToWorld3D(loc, elev);
    const castle = createMiniatureStronghold(
      loc,
      stoneMat,
      darkStoneMat,
      sandstoneMat,
      whiteStoneMat,
      roofRedMat,
      roofBlueMat,
      roofGoldMat,
      treeMat,
      weirwoodMat,
      waterAccentMat
    );
    castle.position.set(pos.x, pos.y, pos.z);
    root.add(castle);

    // Lightweight invisible click proxy for fast raycasting
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.position.set(pos.x, pos.y + 2.5, pos.z);
    proxy.userData = { locationId: loc.id, locationName: loc.name };
    root.add(proxy);
    interactables.push(proxy);
  }

  return {
    root,
    interactables,
    waterMesh,
    dispose: () => {
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (!disposableGeos.includes(mesh.geometry)) {
            mesh.geometry.dispose();
          }
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (!disposableMats.includes(mat)) mat.dispose();
          }
        }
      });
    },
  };
}
