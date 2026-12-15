import * as THREE from 'three';

export interface ProceduralTexturePack {
  stoneColor: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  cobbleColor: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  roofColor: THREE.CanvasTexture;
  roofBump: THREE.CanvasTexture;
  timberColor: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  anisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates zero-dependency procedural PBR textures (albedo + bump maps) for medieval masonry,
 * cobblestone roads, roof tiles, half-timbered houses, grass terrain, and ocean ripples.
 */
export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Cut Ashlar Stone Masonry (Color + Bump)
  const [stoneC, sCtx] = makeCanvas(256);
  const [stoneB, sbCtx] = makeCanvas(256);
  const rngS = seeded(101);
  sCtx.fillStyle = '#c8c5bc';
  sCtx.fillRect(0, 0, 256, 256);
  sbCtx.fillStyle = '#404040';
  sbCtx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const colW = 256 / cols;
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const shade = 205 + Math.floor((rngS() - 0.5) * 34);
      sCtx.fillStyle = `rgb(${shade}, ${shade - 3}, ${shade - 8})`;
      sCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

      const bVal = 185 + Math.floor((rngS() - 0.5) * 45);
      sbCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      sbCtx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);
    }
  }
  // Subtle stone grain speckle
  for (let i = 0; i < 900; i++) {
    const gx = rngS() * 256;
    const gy = rngS() * 256;
    const v = rngS() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    sCtx.fillStyle = v;
    sCtx.fillRect(gx, gy, 2, 2);
  }

  // 2. Medieval Cobblestone Road (Color + Bump)
  const [cobC, cCtx] = makeCanvas(256);
  const [cobB, cbCtx] = makeCanvas(256);
  const rngC = seeded(202);
  cCtx.fillStyle = '#8b816f';
  cCtx.fillRect(0, 0, 256, 256);
  cbCtx.fillStyle = '#383838';
  cbCtx.fillRect(0, 0, 256, 256);
  const cRows = 12;
  const cRowH = 256 / cRows;
  for (let r = 0; r < cRows; r++) {
    const cCols = 8;
    const cColW = 256 / cCols;
    const off = (r % 2) * (cColW * 0.5);
    for (let c = -1; c <= cCols; c++) {
      const x = c * cColW + off + 2;
      const y = r * cRowH + 2;
      const w = cColW - 4;
      const h = cRowH - 4;
      const tone = 165 + Math.floor((rngC() - 0.5) * 42);
      cCtx.fillStyle = `rgb(${tone}, ${tone - 6}, ${tone - 15})`;
      cCtx.beginPath();
      cCtx.roundRect(x, y, w, h, 4);
      cCtx.fill();

      const bv = 175 + Math.floor((rngC() - 0.5) * 50);
      cbCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      cbCtx.beginPath();
      cbCtx.roundRect(x, y, w, h, 4);
      cbCtx.fill();
    }
  }

  // 3. Overlapping Shingled Roof Tiles (Color + Bump)
  const [roofC, rCtx] = makeCanvas(256);
  const [roofB, rbCtx] = makeCanvas(256);
  const rngR = seeded(303);
  rCtx.fillStyle = '#d4d0cc';
  rCtx.fillRect(0, 0, 256, 256);
  rbCtx.fillStyle = '#606060';
  rbCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) {
    const y = r * 16;
    const off = (r % 2) * 12;
    for (let c = -1; c < 12; c++) {
      const x = c * 24 + off;
      const lum = 200 + Math.floor((rngR() - 0.5) * 35);
      rCtx.fillStyle = `rgb(${lum}, ${lum}, ${lum})`;
      rCtx.fillRect(x + 1, y + 1, 22, 14);
      rCtx.fillStyle = 'rgba(0,0,0,0.18)';
      rCtx.fillRect(x, y + 14, 24, 2);

      rbCtx.fillStyle = `rgb(${lum}, ${lum}, ${lum})`;
      rbCtx.fillRect(x + 1, y + 1, 22, 13);
    }
  }

  // 4. Half-Timbered Medieval House Plaster & Beams (Color)
  const [timC, tCtx] = makeCanvas(256);
  tCtx.fillStyle = '#e8dfd0';
  tCtx.fillRect(0, 0, 256, 256);
  // Warm plaster mottling
  const rngT = seeded(404);
  for (let i = 0; i < 600; i++) {
    tCtx.fillStyle = rngT() > 0.5 ? 'rgba(190,175,150,0.15)' : 'rgba(255,250,240,0.15)';
    tCtx.fillRect(rngT() * 256, rngT() * 256, 6, 6);
  }
  // Dark oak timber frame beams
  tCtx.fillStyle = '#4e3724';
  tCtx.fillRect(0, 0, 256, 16);
  tCtx.fillRect(0, 120, 256, 14);
  tCtx.fillRect(0, 240, 256, 16);
  tCtx.fillRect(0, 0, 14, 256);
  tCtx.fillRect(121, 0, 14, 256);
  tCtx.fillRect(242, 0, 14, 256);
  // Subtle warm lit medieval windows
  tCtx.fillStyle = '#332922';
  tCtx.fillRect(42, 42, 46, 52);
  tCtx.fillRect(166, 42, 46, 52);
  tCtx.fillStyle = '#f3d28e';
  tCtx.fillRect(48, 48, 15, 18);
  tCtx.fillRect(67, 48, 15, 18);
  tCtx.fillRect(48, 70, 15, 18);
  tCtx.fillRect(67, 70, 15, 18);
  tCtx.fillRect(172, 48, 15, 18);
  tCtx.fillRect(191, 48, 15, 18);
  tCtx.fillRect(172, 70, 15, 18);
  tCtx.fillRect(191, 70, 15, 18);
  // Wooden doorway on lower half
  tCtx.fillStyle = '#5a3a22';
  tCtx.fillRect(48, 162, 38, 78);
  tCtx.fillStyle = '#2d1c10';
  tCtx.fillRect(46, 160, 42, 6);

  // 5. Terrain Grass & Earth Micro-Relief (Bump)
  const [grassB, gbCtx] = makeCanvas(256);
  const rngG = seeded(505);
  gbCtx.fillStyle = '#808080';
  gbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const gx = rngG() * 256;
    const gy = rngG() * 256;
    const v = 95 + Math.floor(rngG() * 90);
    gbCtx.fillStyle = `rgb(${v},${v},${v})`;
    gbCtx.fillRect(gx, gy, 2 + rngG() * 3, 2 + rngG() * 3);
  }

  // 6. Ocean / Harbor Ripples (Bump)
  const [waterB, wbCtx] = makeCanvas(256);
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const w =
        Math.sin((x / 256) * Math.PI * 6 + Math.sin((y / 256) * Math.PI * 4) * 0.8) * 0.5 +
        Math.cos((y / 256) * Math.PI * 8 + (x / 256) * Math.PI * 4) * 0.5;
      const v = Math.floor(128 + w * 46);
      wbCtx.fillStyle = `rgb(${v},${v},${v})`;
      wbCtx.fillRect(x, y, 2, 2);
    }
  }

  const stoneColor = configureTexture(stoneC, true, 2, 2, aniso);
  const stoneBump = configureTexture(stoneB, false, 2, 2, aniso);
  const cobbleColor = configureTexture(cobC, true, 1, 8, aniso);
  const cobbleBump = configureTexture(cobB, false, 1, 8, aniso);
  const roofColor = configureTexture(roofC, true, 2, 2, aniso);
  const roofBump = configureTexture(roofB, false, 2, 2, aniso);
  const timberColor = configureTexture(timC, true, 1, 1, aniso);
  const grassBump = configureTexture(grassB, false, 14, 14, aniso);
  const waterBump = configureTexture(waterB, false, 16, 16, aniso);

  const all = [
    stoneColor,
    stoneBump,
    cobbleColor,
    cobbleBump,
    roofColor,
    roofBump,
    timberColor,
    grassBump,
    waterBump,
  ];

  return {
    stoneColor,
    stoneBump,
    cobbleColor,
    cobbleBump,
    roofColor,
    roofBump,
    timberColor,
    grassBump,
    waterBump,
    dispose: () => {
      for (const tex of all) tex.dispose();
    },
  };
}
