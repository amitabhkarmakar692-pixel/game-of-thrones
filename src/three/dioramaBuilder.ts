import * as THREE from 'three';
import { MapLocation } from '../data/types';
import {
  CityDioramaLayout,
  DioramaRoadPoint,
  generateCityDioramaLayout,
  sampleDioramaGroundHeight,
} from '../utils/terrain3d';
import { ProceduralTexturePack } from './proceduralTextures';

export interface DioramaBuildResult {
  root: THREE.Group;
  layout: CityDioramaLayout;
  waterMesh: THREE.Mesh;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  pointLights: THREE.PointLight[];
  dispose: () => void;
}

/**
 * Builds a terrain-hugging cobblestone road ribbon geometry that follows groundHeightAt(x, z)
 * cleanly offset by +0.22 with upward-facing (+Y) normals so it never Z-fights or backface-culls.
 */
function buildRoadRibbonGeometry(
  pts: DioramaRoadPoint[],
  halfWidth: number,
  loc: MapLocation
): THREE.BufferGeometry {
  const curvePts = pts.map((p) => new THREE.Vector3(p.x, 0, p.z));
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const samples = Math.max(28, pts.length * 12);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const normalX = -tangent.z;
    const normalZ = tangent.x;

    const lx = p.x + normalX * halfWidth;
    const lz = p.z + normalZ * halfWidth;
    const rx = p.x - normalX * halfWidth;
    const rz = p.z - normalZ * halfWidth;

    const cy = Math.max(0.45, sampleDioramaGroundHeight(p.x, p.z, loc));
    const ly = Math.max(cy, sampleDioramaGroundHeight(lx, lz, loc)) + 0.22;
    const ry = Math.max(cy, sampleDioramaGroundHeight(rx, rz, loc)) + 0.22;

    positions.push(lx, ly, lz, rx, ry, rz);
    uvs.push(0, t * 12, 1, t * 12);

    if (i < samples) {
      const base = i * 2;
      // Upward-facing (+Y) CCW winding
      indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a composite medieval pitched roof prism matching a house's width and depth.
 */
function createGabledRoofGeometry(width: number, depth: number, ridgeHeight: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = width * 0.54;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(0, ridgeHeight);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth * 1.08,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -depth * 0.54);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the ultra-detailed close-up 3D Citadel, Town, Roads, Houses, Gardens, Trees,
 * Cliffs, Harbor & Ships diorama for any location in Westeros or Essos.
 */
export function buildCityDioramaScene(
  loc: MapLocation,
  textures: ProceduralTexturePack,
  isSoftwareGl: boolean
): DioramaBuildResult {
  const layout = generateCityDioramaLayout(loc);
  const { biome } = layout;
  const root = new THREE.Group();
  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const pointLights: THREE.PointLight[] = [];

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // ==========================================================================
  // 1. SCULPTED 3D TERRAIN WITH VERTEX BIOME SHADING (NO FLAT BOXES!)
  // ==========================================================================
  const terrainSize = 230;
  const segs = 92;
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(terrainSize, terrainSize, segs, segs));
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cGrassA = new THREE.Color(biome.grassPrimary);
  const cGrassB = new THREE.Color(biome.grassSecondary);
  const cRock = new THREE.Color(biome.cliffRock);
  const cSand = new THREE.Color(biome.sandShore);
  const cGardenLawn = new THREE.Color(0x4b933c);
  const cSnow = new THREE.Color(0xeef5fa);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = sampleDioramaGroundHeight(x, z, loc);
    posAttr.setY(i, y);

    // Estimate local slope for exposed cliff rock shading
    const hx = sampleDioramaGroundHeight(x + 1.5, z, loc);
    const hz = sampleDioramaGroundHeight(x, z + 1.5, loc);
    const slope = Math.hypot(hx - y, hz - y) / 1.5;

    const dGarden = Math.hypot(x - layout.gardenCenter.x, z - layout.gardenCenter.z);

    if (y < 0.72) {
      tmpColor.copy(cSand);
    } else if (dGarden < 14.5) {
      tmpColor.copy(cGardenLawn).lerp(cGrassA, Math.max(0, (dGarden - 10) / 4.5));
    } else if (biome.hasSnowCaps && y > 9.5) {
      tmpColor.copy(cRock).lerp(cSnow, Math.min(1, (y - 9.5) / 5.5));
    } else if (slope > 0.58) {
      tmpColor.copy(cGrassA).lerp(cRock, Math.min(1, (slope - 0.58) * 2.2));
    } else {
      const blend = 0.5 + 0.5 * Math.sin(x * 0.09) * Math.cos(z * 0.08);
      tmpColor.copy(cGrassA).lerp(cGrassB, blend * 0.65);
    }
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.02,
      bumpMap: textures.grassBump,
      bumpScale: 0.25,
    })
  );
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = !isSoftwareGl;
  root.add(terrainMesh);

  // ==========================================================================
  // 2. SHIMMERING HARBOR BAY / RIVER WATER SURFACE
  // ==========================================================================
  const waterGeo = trackGeo(new THREE.PlaneGeometry(320, 320, 1, 1));
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: biome.waterColor,
      roughness: 0.2,
      metalness: 0.22,
      bumpMap: textures.waterBump,
      bumpScale: 0.28,
      transparent: true,
      opacity: 0.9,
    })
  );
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = 0.02;
  waterMesh.receiveShadow = !isSoftwareGl;
  root.add(waterMesh);

  // ==========================================================================
  // 3. SHARED ARCHITECTURAL PBR MATERIALS
  // ==========================================================================
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: biome.castleStone,
      map: textures.stoneColor,
      bumpMap: textures.stoneBump,
      bumpScale: 0.28,
      roughness: 0.84,
      metalness: 0.05,
    })
  );
  const trimStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: biome.castleTrim,
      bumpMap: textures.stoneBump,
      bumpScale: 0.22,
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  const whiteMarbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1eee6,
      bumpMap: textures.stoneBump,
      bumpScale: 0.12,
      roughness: 0.52,
      metalness: 0.06,
    })
  );
  const roofPrimaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: biome.roofPrimary,
      map: textures.roofColor,
      bumpMap: textures.roofBump,
      bumpScale: 0.22,
      roughness: 0.62,
      metalness: 0.08,
    })
  );
  const roofSecondaryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: biome.roofSecondary,
      map: textures.roofColor,
      bumpMap: textures.roofBump,
      bumpScale: 0.2,
      roughness: 0.58,
      metalness: 0.1,
    })
  );
  const goldMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe3b341,
      roughness: 0.26,
      metalness: 0.82,
    })
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6e4b2c,
      roughness: 0.88,
      metalness: 0.03,
    })
  );
  const darkIronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262a30,
      roughness: 0.45,
      metalness: 0.72,
    })
  );
  const bannerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(loc.houseColor || '#b91c1c'),
      roughness: 0.55,
      metalness: 0.06,
      side: THREE.DoubleSide,
    })
  );
  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde08d,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );
  emissiveMaterials.push(windowGlowMat);

  // ==========================================================================
  // 4. COBBLESTONE ROADS, STONE BRIDGE & STREET LANTERNS
  // ==========================================================================
  const roadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdccdb4,
      map: textures.cobbleColor,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.28,
      roughness: 0.84,
      metalness: 0.04,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  layout.roads.forEach((road, idx) => {
    const ribbonGeo = trackGeo(buildRoadRibbonGeometry(road, idx === 0 ? 2.65 : 1.95, loc));
    const roadMesh = new THREE.Mesh(ribbonGeo, roadMat);
    roadMesh.receiveShadow = !isSoftwareGl;
    root.add(roadMesh);
  });

  // Paved Cobblestone Town Market Plaza connecting Kingsway & Cross Street
  const plazaY = sampleDioramaGroundHeight(layout.townCenter.x, layout.townCenter.z, loc);
  const plazaMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(7.2, 7.6, 0.42, 16)), roadMat);
  plazaMesh.position.set(layout.townCenter.x, plazaY + 0.06, layout.townCenter.z);
  plazaMesh.receiveShadow = !isSoftwareGl;
  root.add(plazaMesh);

  // Stone Arched Bridge for inland river crossing
  if (!layout.hasHarbor) {
    const bridgeGroup = new THREE.Group();
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.7, 15.5)), stoneMat);
    deck.position.y = 1.65;
    bridgeGroup.add(deck);
    for (const sx of [-2.6, 2.6]) {
      const parapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 1.0, 15.5)), trimStoneMat);
      parapet.position.set(sx, 2.35, 0);
      bridgeGroup.add(parapet);
    }
    for (const sz of [-5.5, 0, 5.5]) {
      const pier = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.85, 1.05, 3.6, 8)), trimStoneMat);
      pier.position.set(0, -0.2, sz);
      bridgeGroup.add(pier);
    }
    bridgeGroup.position.set(4.5, 0, 52);
    root.add(bridgeGroup);
  }

  // Wrought-iron street lanterns lining the roads
  const lanternPostGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 2.6, 6));
  const lanternLampGeo = trackGeo(new THREE.OctahedronGeometry(0.24, 0));
  for (const l of layout.lanterns) {
    const post = new THREE.Mesh(lanternPostGeo, darkIronMat);
    post.position.set(l.x, l.y + 1.25, l.z);
    root.add(post);

    const lamp = new THREE.Mesh(lanternLampGeo, windowGlowMat);
    lamp.position.set(l.x, l.y + 2.65, l.z);
    root.add(lamp);
  }

  // ==========================================================================
  // 5. GRAND COMPOSITE 3D CASTLE CITADEL (25-40+ ARCHITECTURAL PARTS!)
  // ==========================================================================
  const castleGroup = new THREE.Group();
  castleGroup.position.set(layout.castleCenter.x, layout.castleCenter.y, layout.castleCenter.z);

  // Heavy beveled foundation terrace sunk into hilltop so walls never float
  const foundation = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(16.2, 18.8, 5.2, 8)), trimStoneMat);
  foundation.position.y = -2.35;
  foundation.receiveShadow = !isSoftwareGl;
  castleGroup.add(foundation);

  // Paved inner castle courtyard floor
  const courtyard = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(14.8, 14.8, 0.35, 8)), roadMat);
  courtyard.position.y = 0.2;
  courtyard.receiveShadow = !isSoftwareGl;
  castleGroup.add(courtyard);

  const isPyramid = loc.id === 'meereen' || loc.id === 'yunkai' || loc.id === 'astapor';
  const isWallFort = loc.id === 'castle-black' || loc.id === 'eastwatch' || loc.id === 'shadow-tower';

  if (isPyramid) {
    // Monumental Stepped Ghiscari Great Pyramid with terraced hanging palms & golden temple
    const steps = 7;
    for (let s = 0; s < steps; s++) {
      const sz = 22 - s * 2.55;
      const tier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sz, 2.5, sz)), stoneMat);
      tier.position.y = 1.25 + s * 2.42;
      tier.castShadow = !isSoftwareGl;
      tier.receiveShadow = !isSoftwareGl;
      castleGroup.add(tier);

      // Decorative trim ledge
      const ledge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sz + 0.4, 0.35, sz + 0.4)), trimStoneMat);
      ledge.position.y = 2.5 + s * 2.42;
      castleGroup.add(ledge);
    }
    // Grand Staircase ascending the front face
    const stair = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 16.5, 9.5)), trimStoneMat);
    stair.position.set(0, 8.2, 7.6);
    stair.rotation.x = -0.46;
    castleGroup.add(stair);
    // Golden Apex Sanctuary & Harpy Spire
    const apex = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.1, 2.5, 3.2, 8)), whiteMarbleMat);
    apex.position.y = 18.6;
    castleGroup.add(apex);
    const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2)), goldMetalMat);
    dome.position.y = 20.1;
    castleGroup.add(dome);
  } else {
    // Outer Crenellated Curtain Walls (6 wall segments + front Gatehouse)
    const wallRadius = 13.6;
    const towerCount = 6;
    const wallH = 5.4;
    const towerPositions: [number, number][] = [];

    for (let i = 0; i < towerCount; i++) {
      const a = (i / towerCount) * Math.PI * 2 + Math.PI / 6;
      const tx = Math.cos(a) * wallRadius;
      const tz = Math.sin(a) * wallRadius;
      towerPositions.push([tx, tz]);

      // Cylindrical corner tower with machicolation collar & conical roof
      const tower = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.0, 2.35, 9.2, 10)), stoneMat);
      tower.position.set(tx, 4.4, tz);
      tower.castShadow = !isSoftwareGl;
      tower.receiveShadow = !isSoftwareGl;
      castleGroup.add(tower);

      const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.35, 2.1, 0.9, 10)), trimStoneMat);
      collar.position.set(tx, 9.0, tz);
      castleGroup.add(collar);

      const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.55, 4.1, 10)), roofPrimaryMat);
      roof.position.set(tx, 11.45, tz);
      roof.castShadow = !isSoftwareGl;
      castleGroup.add(roof);

      // Glowing arrow-slit windows
      const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 1.35, 0.25)), windowGlowMat);
      win.position.set(tx * 1.15, 6.2, tz * 1.15);
      win.lookAt(tx * 2, 6.2, tz * 2);
      castleGroup.add(win);

      // Flying house pennant atop alternating towers
      if (i % 2 === 0) {
        const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 5)), darkIronMat);
        pole.position.set(tx, 14.5, tz);
        castleGroup.add(pole);
        const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.2, 0.95)), bannerMat);
        flag.position.set(tx + 1.1, 15.2, tz);
        castleGroup.add(flag);
      }
    }

    // Curtain walls linking adjacent towers (skip front gate gap, build grand gatehouse there)
    for (let i = 0; i < towerCount; i++) {
      const [ax, az] = towerPositions[i];
      const [bx, bz] = towerPositions[(i + 1) % towerCount];
      const mx = (ax + bx) / 2;
      const mz = (az + bz) / 2;
      const len = Math.hypot(bx - ax, bz - az);
      const ang = -Math.atan2(bz - az, bx - ax);

      const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(len, wallH, 1.55)), stoneMat);
      wall.position.set(mx, wallH * 0.5, mz);
      wall.rotation.y = ang;
      wall.castShadow = !isSoftwareGl;
      wall.receiveShadow = !isSoftwareGl;
      castleGroup.add(wall);

      // Battlement merlons along top of wall
      const merlonCount = 5;
      for (let m = 0; m < merlonCount; m++) {
        const frac = (m + 0.5) / merlonCount - 0.5;
        const merlon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.05, 0.85, 1.7)), trimStoneMat);
        merlon.position.set(
          mx + Math.cos(-ang) * frac * (len - 3.6),
          wallH + 0.42,
          mz + Math.sin(-ang) * frac * (len - 3.6)
        );
        merlon.rotation.y = ang;
        castleGroup.add(merlon);
      }
    }

    // Grand Front Gatehouse with Portcullis Arch facing the Kingsway (+Z)
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, 12.2);
    const gateMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 7.6, 3.6)), stoneMat);
    gateMain.position.y = 3.8;
    gateMain.castShadow = !isSoftwareGl;
    gateGroup.add(gateMain);
    const gateArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 4.0, 3.85)), darkIronMat);
    gateArch.position.set(0, 2.0, 0);
    gateGroup.add(gateArch);
    for (const gx of [-2.8, 2.8]) {
      const gTurret = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.25, 1.4, 9.4, 8)), trimStoneMat);
      gTurret.position.set(gx, 4.7, 0.4);
      gateGroup.add(gTurret);
      const gCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.5, 2.6, 8)), roofPrimaryMat);
      gCap.position.set(gx, 10.7, 0.4);
      gateGroup.add(gCap);
    }
    castleGroup.add(gateGroup);

    // Central Multi-Wing Royal Keep & Towering Donjon Spire
    const keepMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 10.5, 9.2)), stoneMat);
    keepMain.position.set(0, 5.25, -1.2);
    keepMain.castShadow = !isSoftwareGl;
    keepMain.receiveShadow = !isSoftwareGl;
    castleGroup.add(keepMain);

    // Pitched roof over the Great Hall wing
    const keepRoof = new THREE.Mesh(trackGeo(createGabledRoofGeometry(10.6, 9.4, 4.2)), roofPrimaryMat);
    keepRoof.position.set(0, 10.5, -1.2);
    castleGroup.add(keepRoof);

    // Tall Central Donjon Spire Tower
    const donjon = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.8, 3.3, 16.5, 12)), stoneMat);
    donjon.position.set(0, 8.25, -2.2);
    donjon.castShadow = !isSoftwareGl;
    castleGroup.add(donjon);

    const donjonCrown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.35, 2.9, 1.3, 12)), trimStoneMat);
    donjonCrown.position.set(0, 16.5, -2.2);
    castleGroup.add(donjonCrown);

    const donjonRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(3.6, 6.2, 12)),
      loc.id === 'highgarden' ? goldMetalMat : roofPrimaryMat
    );
    donjonRoof.position.set(0, 20.2, -2.2);
    donjonRoof.castShadow = !isSoftwareGl;
    castleGroup.add(donjonRoof);

    // Royal Standard Flag atop the Donjon Spire
    const mainPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 4.2, 6)), goldMetalMat);
    mainPole.position.set(0, 24.8, -2.2);
    castleGroup.add(mainPole);
    const mainFlag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.0, 1.7)), bannerMat);
    mainFlag.position.set(2.0, 26.0, -2.2);
    castleGroup.add(mainFlag);

    // Warm glowing arched keep windows
    for (const wx of [-3.0, 0, 3.0]) {
      const kw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 2.2, 0.25)), windowGlowMat);
      kw.position.set(wx, 6.6, 3.45);
      castleGroup.add(kw);
    }

    // === ICONIC SIGNATURE LANDMARK ADDITIONS ===
    if (loc.id === 'kings-landing') {
      // Great Sept of Baelor marble domed cathedral overlooking the town square!
      const sept = new THREE.Group();
      const sx = -18;
      const sz = 22;
      const sy = sampleDioramaGroundHeight(sx, sz, loc);
      sept.position.set(sx, sy, sz);

      const septPlinth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(7.2, 8.2, 2.8, 7)), whiteMarbleMat);
      septPlinth.position.y = 0.6;
      sept.add(septPlinth);
      const septHall = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.6, 6.0, 6.2, 7)), whiteMarbleMat);
      septHall.position.y = 4.6;
      sept.add(septHall);
      const septDome = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(5.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
        goldMetalMat
      );
      septDome.position.y = 7.7;
      sept.add(septDome);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.35, 0.45, 9.5, 8)), whiteMarbleMat);
        spire.position.set(Math.cos(a) * 6.2, 5.2, Math.sin(a) * 6.2);
        sept.add(spire);
        const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 1.5, 8)), goldMetalMat);
        cap.position.set(Math.cos(a) * 6.2, 10.6, Math.sin(a) * 6.2);
        sept.add(cap);
      }
      root.add(sept);
    } else if (loc.id === 'oldtown') {
      // Towering 800-foot Hightower Beacon rising beside the harbor!
      const ht = new THREE.Group();
      ht.position.set(-22, 0, 52);
      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 12, 8.5)), darkIronMat);
      base.position.y = 5.0;
      ht.add(base);
      const tier1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.4, 4.2, 14, 10)), whiteMarbleMat);
      tier1.position.y = 17.5;
      ht.add(tier1);
      const tier2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.3, 3.2, 12, 10)), whiteMarbleMat);
      tier2.position.y = 30.0;
      ht.add(tier2);
      const beaconMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0xff7b00,
          emissiveIntensity: 1.6,
          roughness: 0.2,
        })
      );
      emissiveMaterials.push(beaconMat);
      const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.1, 5.2, 10)), beaconMat);
      flame.position.y = 38.5;
      ht.add(flame);
      root.add(ht);
    } else if (loc.id === 'braavos') {
      // Colossal Bronze Titan of Braavos straddling the harbor mouth!
      const titan = new THREE.Group();
      titan.position.set(4, 0, 56);
      const bronzeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b794b, roughness: 0.34, metalness: 0.78 }));
      const legL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.6, 2.2, 14, 8)), bronzeMat);
      legL.position.set(-5.8, 6.5, 0);
      legL.rotation.z = -0.2;
      titan.add(legL);
      const legR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.6, 2.2, 14, 8)), bronzeMat);
      legR.position.set(5.8, 6.5, 0);
      legR.rotation.z = 0.2;
      titan.add(legR);
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 9.5, 4.6)), bronzeMat);
      body.position.set(0, 17.2, 0);
      titan.add(body);
      const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.8, 12, 10)), bronzeMat);
      head.position.set(0, 24.4, 0);
      titan.add(head);
      const crest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2, 3.6, 4.8)), goldMetalMat);
      crest.position.set(0, 27.0, 0);
      titan.add(crest);
      root.add(titan);
    } else if (isWallFort) {
      // Colossal 700-foot Glacial Ice Wall stretching right across the northern ridge!
      const iceMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xdff5ff,
          roughness: 0.18,
          metalness: 0.06,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12,
        })
      );
      const iceWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(220, 32, 14)), iceMat);
      iceWall.position.set(0, 16, -48);
      root.add(iceWall);
      // Timber winch cage lift ascending the southern ice face
      const liftTrack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 30, 1.4)), woodMat);
      liftTrack.position.set(0, 16, -40.5);
      root.add(liftTrack);
    }
  }

  root.add(castleGroup);

  // ==========================================================================
  // 6. FORMAL WALLED ROYAL GARDENS (FOUNTAIN, HEDGE MAZE, FLOWERS, PERGOLAS!)
  // ==========================================================================
  const gardenGroup = new THREE.Group();
  const gc = layout.gardenCenter;

  // Low carved stone garden balustrade enclosing the royal garden sanctuary
  const wallPerimeter: [number, number, number, number][] = [
    [gc.x, gc.z - 13.8, 25, 0.65],
    [gc.x, gc.z + 13.8, 25, 0.65],
    [gc.x - 13.8, gc.z, 0.65, 25],
  ];
  for (const [wx, wz, ww, wd] of wallPerimeter) {
    const wy = sampleDioramaGroundHeight(wx, wz, loc);
    const lowWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(ww, 1.35, wd)), whiteMarbleMat);
    lowWall.position.set(wx, wy + 0.5, wz);
    gardenGroup.add(lowWall);
  }

  // Arched white-stone Garden Entrance Pergola facing the Garden Avenue (+X)
  const archY = sampleDioramaGroundHeight(gc.x + 13.5, gc.z, loc);
  for (const pz of [-2.4, 2.4]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.38, 4.2, 8)), whiteMarbleMat);
    col.position.set(gc.x + 13.5, archY + 2.0, gc.z + pz);
    gardenGroup.add(col);
  }
  const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2, 0.55, 5.8)), whiteMarbleMat);
  beam.position.set(gc.x + 13.5, archY + 4.15, gc.z);
  gardenGroup.add(beam);

  // Paved white-stone garden promenade cross-paths meeting at the central fountain
  const gardenWalkY = sampleDioramaGroundHeight(gc.x, gc.z, loc);
  const walkNS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.24, 24.6)), whiteMarbleMat);
  walkNS.position.set(gc.x, gardenWalkY + 0.08, gc.z);
  gardenGroup.add(walkNS);
  const walkEW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26.4, 0.24, 2.8)), whiteMarbleMat);
  walkEW.position.set(gc.x + 0.6, gardenWalkY + 0.08, gc.z);
  gardenGroup.add(walkEW);
  const fountainApron = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.6, 5.9, 0.28, 18)), whiteMarbleMat);
  fountainApron.position.set(gc.x, gardenWalkY + 0.09, gc.z);
  gardenGroup.add(fountainApron);

  // Hedge & Flower Materials
  const hedgeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26652c, roughness: 0.88 }));
  const flowerAMat = trackMat(new THREE.MeshStandardMaterial({ color: biome.gardenFlowerA, roughness: 0.65 }));
  const flowerBMat = trackMat(new THREE.MeshStandardMaterial({ color: biome.gardenFlowerB, roughness: 0.65 }));
  const fountainWaterMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.2 })
  );

  // Symmetrical trimmed boxwood beds, rose bushes, benches, and central marble fountain
  const flowerPositions: { x: number; y: number; z: number; variant: 0 | 1 }[] = [];
  for (const bed of layout.gardenBeds) {
    if (bed.hasFountain) {
      // Multi-tiered Royal Marble Fountain
      const basinOuter = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 3.5, 0.9, 14)), whiteMarbleMat);
      basinOuter.position.set(bed.x, bed.y + 0.45, bed.z);
      gardenGroup.add(basinOuter);
      const basinWater = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.75, 2.75, 0.25, 14)), fountainWaterMat);
      basinWater.position.set(bed.x, bed.y + 0.84, bed.z);
      gardenGroup.add(basinWater);
      const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.72, 2.5, 10)), whiteMarbleMat);
      pillar.position.set(bed.x, bed.y + 1.8, bed.z);
      gardenGroup.add(pillar);
      const upperBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.4, 0.55, 0.65, 12)), whiteMarbleMat);
      upperBowl.position.set(bed.x, bed.y + 2.85, bed.z);
      gardenGroup.add(upperBowl);
      const spray = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 1.35, 8)), fountainWaterMat);
      spray.position.set(bed.x, bed.y + 3.7, bed.z);
      gardenGroup.add(spray);
    } else {
      // Stone curb + trimmed boxwood hedge border + soil bed + blooming rose clusters
      const curb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(bed.width + 0.45, 0.42, bed.depth + 0.45)),
        whiteMarbleMat
      );
      curb.position.set(bed.x, bed.y + 0.18, bed.z);
      gardenGroup.add(curb);

      const hedge = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(bed.width, 0.88, bed.depth)),
        hedgeMat
      );
      hedge.position.set(bed.x, bed.y + 0.62, bed.z);
      gardenGroup.add(hedge);

      // Scatter colorful rose blooms across the top of each trimmed hedge bed
      for (let fx = -1; fx <= 1; fx++) {
        for (let fz = -1; fz <= 1; fz++) {
          flowerPositions.push({
            x: bed.x + fx * (bed.width * 0.32),
            y: bed.y + 1.12,
            z: bed.z + fz * (bed.depth * 0.3),
            variant: bed.flowerVariant,
          });
        }
      }
    }
  }

  // Instanced blooming garden flowers (zero draw-call bloat!)
  const flowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 0));
  const flowersA = flowerPositions.filter((f) => f.variant === 0);
  const flowersB = flowerPositions.filter((f) => f.variant === 1);
  const dummy = new THREE.Object3D();

  if (flowersA.length > 0) {
    const instA = new THREE.InstancedMesh(flowerGeo, flowerAMat, flowersA.length);
    flowersA.forEach((f, i) => {
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
      dummy.updateMatrix();
      instA.setMatrixAt(i, dummy.matrix);
    });
    instA.instanceMatrix.needsUpdate = true;
    instA.computeBoundingSphere();
    gardenGroup.add(instA);
  }
  if (flowersB.length > 0) {
    const instB = new THREE.InstancedMesh(flowerGeo, flowerBMat, flowersB.length);
    flowersB.forEach((f, i) => {
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(0, i * 1.1, 0);
      dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
      dummy.updateMatrix();
      instB.setMatrixAt(i, dummy.matrix);
    });
    instB.instanceMatrix.needsUpdate = true;
    instB.computeBoundingSphere();
    gardenGroup.add(instB);
  }

  // Garden wooden benches facing the fountain
  for (const [bx, bz, rot] of [
    [gc.x, gc.z - 4.8, 0],
    [gc.x, gc.z + 4.8, Math.PI],
    [gc.x - 4.8, gc.z, Math.PI / 2],
    [gc.x + 4.8, gc.z, -Math.PI / 2],
  ]) {
    const by = sampleDioramaGroundHeight(bx, bz, loc);
    const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.45, 0.72)), woodMat);
    bench.position.set(bx, by + 0.35, bz);
    bench.rotation.y = rot;
    gardenGroup.add(bench);
  }
  root.add(gardenGroup);

  // ==========================================================================
  // 7. 50+ MULTI-PART MEDIEVAL HOUSES, MANORS & MARKET SQUARE STALLS
  // ==========================================================================
  const timberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.timberColor,
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  const chimneyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b5b52, roughness: 0.9 }));

  const houseFoundationGeo = trackGeo(new THREE.BoxGeometry(1, 2.2, 1));
  const houseBodyGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const houseRoofGeo = trackGeo(createGabledRoofGeometry(1, 1, 0.65));
  const chimneyGeo = trackGeo(new THREE.BoxGeometry(0.42, 1.4, 0.42));

  for (const h of layout.houses) {
    const hg = new THREE.Group();
    hg.position.set(h.x, h.y, h.z);
    hg.rotation.y = h.rotation;

    // Grounded stone plinth extending down into any slope
    const plinth = new THREE.Mesh(houseFoundationGeo, trimStoneMat);
    plinth.scale.set(h.width * 1.04, 1, h.depth * 1.04);
    plinth.position.y = -0.85;
    hg.add(plinth);

    // Half-timbered medieval house walls
    const body = new THREE.Mesh(houseBodyGeo, timberMat);
    body.scale.set(h.width, h.height, h.depth);
    body.position.y = h.height * 0.5 + 0.15;
    body.castShadow = !isSoftwareGl;
    body.receiveShadow = !isSoftwareGl;
    hg.add(body);

    // Pitched terracotta/slate shingled roof
    const roof = new THREE.Mesh(
      houseRoofGeo,
      h.roofTint > 0.45 ? roofPrimaryMat : roofSecondaryMat
    );
    roof.scale.set(h.width, h.height * 0.72, h.depth);
    roof.position.y = h.height + 0.15;
    roof.castShadow = !isSoftwareGl;
    hg.add(roof);

    // Stone chimney rising through roof
    const chimney = new THREE.Mesh(chimneyGeo, chimneyMat);
    chimney.position.set(h.width * 0.25, h.height + 0.85, -h.depth * 0.18);
    hg.add(chimney);

    // Optional colorful awning for shop buildings
    if (h.style === 'shop') {
      const awning = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(h.width * 0.8, 0.16, 1.1)),
        bannerMat
      );
      awning.position.set(0, 1.45, h.depth * 0.5 + 0.48);
      awning.rotation.x = 0.24;
      hg.add(awning);
    }

    root.add(hg);
  }

  // Bustling Town Market Square (colorful awning stalls, stone well & crates)
  const tc = layout.townCenter;
  const wellY = sampleDioramaGroundHeight(tc.x, tc.z, loc);
  const wellBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.25, 1.0, 10)), stoneMat);
  wellBase.position.set(tc.x, wellY + 0.5, tc.z);
  root.add(wellBase);
  const wellRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.5, 1.2, 6)), woodMat);
  wellRoof.position.set(tc.x, wellY + 2.6, tc.z);
  root.add(wellRoof);

  const stallColors = [0xc92a2a, 0xd97706, 0x1d4ed8, 0x15803d];
  const stallOffsets: [number, number, number][] = [
    [-4.2, -3.2, 0.3],
    [4.2, -3.0, -0.35],
    [-4.0, 3.6, 2.7],
    [4.4, 3.2, -2.6],
  ];
  stallOffsets.forEach(([ox, oz, rot], idx) => {
    const sx = tc.x + ox;
    const sz = tc.z + oz;
    const sy = sampleDioramaGroundHeight(sx, sz, loc);
    const stall = new THREE.Group();
    stall.position.set(sx, sy, sz);
    stall.rotation.y = rot;
    const counter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.95, 1.1)), woodMat);
    counter.position.y = 0.48;
    stall.add(counter);
    const canopyMat = trackMat(new THREE.MeshStandardMaterial({ color: stallColors[idx], roughness: 0.72 }));
    const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.16, 1.8)), canopyMat);
    canopy.position.set(0, 2.15, 0);
    canopy.rotation.x = 0.15;
    stall.add(canopy);
    for (const px of [-1.2, 1.2]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 5)), woodMat);
      post.position.set(px, 1.1, 0);
      stall.add(post);
    }
    root.add(stall);
  });

  // ==========================================================================
  // 8. HARBOR WOODEN PIERS & COMPOSITE SAILING SHIPS
  // ==========================================================================
  if (layout.hasHarbor) {
    // Timber harbor jetty extending from road terminus into bay
    const pierGroup = new THREE.Group();
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.45, 16)), woodMat);
    deck.position.set(4, 1.05, 48.5);
    pierGroup.add(deck);
    for (let pz = 42; pz <= 55; pz += 3.2) {
      for (const px of [2.0, 6.0]) {
        const piling = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 4.2, 6)), woodMat);
        piling.position.set(px, -0.5, pz);
        pierGroup.add(piling);
      }
    }
    root.add(pierGroup);

    // Composite Medieval Sailing Ships floating on the bay
    const sailMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf6efe0, roughness: 0.68, side: THREE.DoubleSide })
    );
    for (const s of layout.ships) {
      const ship = new THREE.Group();
      ship.position.set(s.x, 0.25, s.z);
      ship.rotation.y = s.rotation;
      ship.scale.setScalar(s.scale);

      const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 1.35, 6.8)), woodMat);
      hull.position.y = 0.4;
      ship.add(hull);
      const bow = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.35, 2.8, 4)), woodMat);
      bow.rotation.x = Math.PI / 2;
      bow.rotation.y = Math.PI / 4;
      bow.position.set(0, 0.55, 4.4);
      ship.add(bow);
      const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 1.1, 2.0)), woodMat);
      cabin.position.set(0, 1.45, -2.0);
      ship.add(cabin);
      const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 6.8, 6)), woodMat);
      mast.position.set(0, 4.0, 0.4);
      ship.add(mast);
      const sail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 3.6, 0.14)), sailMat);
      sail.position.set(0, 4.4, 0.55);
      ship.add(sail);
      const pennant = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.5, 0.55)), bannerMat);
      pennant.position.set(0.75, 7.1, 0.4);
      ship.add(pennant);

      root.add(ship);
    }
  }

  // ==========================================================================
  // 9. 260+ INSTANCED MULTI-TIERED 3D TREES, WEIRWOODS & BOULDERS
  // ==========================================================================
  const weirwoods = layout.trees.filter((t) => t.variant === 'weirwood');
  const regularTrees = layout.trees.filter((t) => t.variant !== 'weirwood');

  // Sacred Weirwood Trees (white bone-pale bark + vivid crimson leaves!)
  const crimsonLeafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.78 }));
  for (const w of weirwoods) {
    const wg = new THREE.Group();
    wg.position.set(w.x, w.y, w.z);
    wg.scale.setScalar(w.scale);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.72, 3.2, 7)), whiteMarbleMat);
    trunk.position.y = 1.5;
    wg.add(trunk);
    for (const [cx, cy, cz, r] of [
      [0, 3.8, 0, 2.1],
      [-1.4, 3.1, 0.6, 1.45],
      [1.3, 3.2, -0.7, 1.5],
      [0.2, 4.7, 0.4, 1.35],
    ]) {
      const foliage = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), crimsonLeafMat);
      foliage.position.set(cx, cy, cz);
      wg.add(foliage);
    }
    root.add(wg);
  }

  // Instanced Multi-Tiered Woodland & Garden Trees
  if (regularTrees.length > 0) {
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.34, 2.1, 6));
    const trunkInst = new THREE.InstancedMesh(trunkGeo, woodMat, regularTrees.length);

    let lowerGeo: THREE.BufferGeometry;
    let upperGeo: THREE.BufferGeometry;
    if (biome.treeStyle === 'pine') {
      lowerGeo = trackGeo(new THREE.ConeGeometry(1.55, 3.4, 7));
      upperGeo = trackGeo(new THREE.ConeGeometry(1.05, 2.6, 7));
    } else if (biome.treeStyle === 'cypress') {
      lowerGeo = trackGeo(new THREE.ConeGeometry(0.95, 4.2, 8));
      upperGeo = trackGeo(new THREE.ConeGeometry(0.62, 2.6, 8));
    } else if (biome.treeStyle === 'palm') {
      lowerGeo = trackGeo(new THREE.ConeGeometry(2.1, 1.2, 6));
      upperGeo = trackGeo(new THREE.DodecahedronGeometry(1.15, 0));
    } else {
      lowerGeo = trackGeo(new THREE.DodecahedronGeometry(1.65, 1));
      upperGeo = trackGeo(new THREE.DodecahedronGeometry(1.18, 1));
    }

    const foliageMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.86,
        flatShading: true,
      })
    );
    const lowerInst = new THREE.InstancedMesh(lowerGeo, foliageMat, regularTrees.length);
    const upperInst = new THREE.InstancedMesh(upperGeo, foliageMat, regularTrees.length);

    const colA = new THREE.Color(biome.treeFoliageA);
    const colB = new THREE.Color(biome.treeFoliageB);
    const tint = new THREE.Color();

    regularTrees.forEach((t, i) => {
      const s = t.scale;
      dummy.position.set(t.x, t.y + 0.95 * s, t.z);
      dummy.rotation.set(0, t.rotation, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      const lowerY = biome.treeStyle === 'palm' ? 2.55 * s : 2.65 * s;
      dummy.position.set(t.x, t.y + lowerY, t.z);
      dummy.updateMatrix();
      lowerInst.setMatrixAt(i, dummy.matrix);

      const upperY = biome.treeStyle === 'palm' ? 3.25 * s : 4.25 * s;
      dummy.position.set(t.x, t.y + upperY, t.z);
      dummy.updateMatrix();
      upperInst.setMatrixAt(i, dummy.matrix);

      tint.copy(colA).lerp(colB, (i % 7) / 6).offsetHSL(0, 0, ((i % 5) - 2) * 0.025);
      lowerInst.setColorAt(i, tint);
      tint.offsetHSL(0, 0.04, 0.05);
      upperInst.setColorAt(i, tint);
    });

    trunkInst.instanceMatrix.needsUpdate = true;
    lowerInst.instanceMatrix.needsUpdate = true;
    upperInst.instanceMatrix.needsUpdate = true;
    if (lowerInst.instanceColor) lowerInst.instanceColor.needsUpdate = true;
    if (upperInst.instanceColor) upperInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    lowerInst.computeBoundingSphere();
    upperInst.computeBoundingSphere();
    lowerInst.castShadow = !isSoftwareGl;
    root.add(trunkInst, lowerInst, upperInst);
  }

  // Instanced Natural Rock Outcrops & Boulders
  if (layout.rocks.length > 0) {
    const rockGeo = trackGeo(new THREE.DodecahedronGeometry(0.95, 0));
    const rockMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.92,
        flatShading: true,
      })
    );
    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, layout.rocks.length);
    const rBase = new THREE.Color(biome.cliffRock);
    const rCol = new THREE.Color();

    layout.rocks.forEach((r, i) => {
      dummy.position.set(r.x, r.y + r.scaleY * 0.25, r.z);
      dummy.rotation.set(0.2 * (i % 3), r.rotation, 0.15 * (i % 2));
      dummy.scale.set(r.scaleX, r.scaleY, r.scaleZ);
      dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
      rCol.copy(rBase).offsetHSL(0, 0, ((i % 5) - 2) * 0.035);
      rockInst.setColorAt(i, rCol);
    });
    rockInst.instanceMatrix.needsUpdate = true;
    if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
    rockInst.computeBoundingSphere();
    root.add(rockInst);
  }

  // Warm unshadowed practical point lights (illuminated during Golden Hour & Dusk!)
  const gateLight = new THREE.PointLight(0xffb454, 0, 52, 1.5);
  gateLight.position.set(layout.castleCenter.x, layout.castleCenter.y + 8.5, layout.castleCenter.z + 12.5);
  root.add(gateLight);
  pointLights.push(gateLight);

  const marketLight = new THREE.PointLight(0xffa73b, 0, 48, 1.5);
  marketLight.position.set(layout.townCenter.x, layout.townCenter.y + 6.5, layout.townCenter.z);
  root.add(marketLight);
  pointLights.push(marketLight);

  const gardenLight = new THREE.PointLight(0xffcc70, 0, 42, 1.5);
  gardenLight.position.set(layout.gardenCenter.x, layout.gardenCenter.y + 6.0, layout.gardenCenter.z);
  root.add(gardenLight);
  pointLights.push(gardenLight);

  return {
    root,
    layout,
    waterMesh,
    emissiveMaterials,
    pointLights,
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
