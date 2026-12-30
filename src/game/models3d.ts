import * as THREE from 'three';
import type { BuildingDef, FurnitureId, IngredientId, PuzzleEntity, ResourceNodeDef, StationDef } from './types';

// Shared cached geometry bank to prevent duplicate GPU buffer allocations across voxel blocks
class GeometryBank {
  private map = new Map<string, THREE.BoxGeometry>();

  box(w: number, h: number, d: number): THREE.BoxGeometry {
    const rw = Math.round(w * 1000) / 1000;
    const rh = Math.round(h * 1000) / 1000;
    const rd = Math.round(d * 1000) / 1000;
    const k = `${rw}_${rh}_${rd}`;
    let geo = this.map.get(k);
    if (!geo) {
      geo = new THREE.BoxGeometry(rw, rh, rd);
      geo.userData.shared = true;
      this.map.set(k, geo);
    }
    return geo;
  }

  dispose() {
    this.map.forEach((g) => g.dispose());
    this.map.clear();
  }
}

export const sharedGeos = new GeometryBank();

// Lightweight Lambert + Basic material bank for crisp matte 3D pixel shading
class MaterialBank {
  private map = new Map<string, THREE.Material>();

  std(
    color: string,
    opts?: {
      roughness?: number;
      metalness?: number;
      emissive?: string;
      emissiveIntensity?: number;
      transparent?: boolean;
      opacity?: number;
      glowKey?: string;
    }
  ): THREE.MeshLambertMaterial {
    const k = `lam_${opts?.glowKey ?? ''}_${color}_${opts?.emissive ?? ''}_${opts?.emissiveIntensity ?? 0}_${opts?.transparent ? 't' : 'o'}_${opts?.opacity ?? 1}`;
    let m = this.map.get(k) as THREE.MeshLambertMaterial | undefined;
    if (!m) {
      m = new THREE.MeshLambertMaterial({
        color,
        emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
        emissiveIntensity: opts?.emissiveIntensity ?? 0,
        transparent: opts?.transparent ?? false,
        opacity: opts?.opacity ?? 1,
      });
      this.map.set(k, m);
    }
    return m;
  }

  glow(role: string, color: string, emissive: string, baseIntensity = 0.4): THREE.MeshLambertMaterial {
    return this.std(color, {
      glowKey: `glow_${role}`,
      emissive,
      emissiveIntensity: baseIntensity,
    });
  }

  basic(color: string, opts?: { transparent?: boolean; opacity?: number; depthWrite?: boolean }): THREE.MeshBasicMaterial {
    const k = `bas_${color}_${opts?.opacity ?? 1}_${opts?.depthWrite ?? true}`;
    let m = this.map.get(k) as THREE.MeshBasicMaterial | undefined;
    if (!m) {
      m = new THREE.MeshBasicMaterial({
        color,
        transparent: opts?.transparent ?? false,
        opacity: opts?.opacity ?? 1,
        depthWrite: opts?.depthWrite ?? true,
        side: THREE.DoubleSide,
      });
      this.map.set(k, m);
    }
    return m;
  }

  dispose() {
    this.map.forEach((m) => m.dispose());
    this.map.clear();
  }
}

export const sharedMats = new MaterialBank();

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material
): THREE.Mesh {
  const m = new THREE.Mesh(sharedGeos.box(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}

// Voxel stepped roof helper (crisp pixel blocks)
function addGableRoof(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  baseY: number,
  color: string,
  trimColor = '#4a311f'
) {
  const layers = 4;
  const roofMat = sharedMats.std(color);
  const trimMat = sharedMats.std(trimColor);
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    const lw = w + 0.4 - t * 0.15;
    const ld = d + 0.55 - t * (d * 0.85);
    addBox(parent, lw, h / layers + 0.04, ld, 0, baseY + t * h, 0, i === 0 ? trimMat : roofMat);
  }
  addBox(parent, w + 0.45, 0.2, 0.36, 0, baseY + h, 0, trimMat);
}

// Stepped voxel pyramid/spire helper replacing smooth ConeGeometry
function addVoxelSpire(
  parent: THREE.Object3D,
  baseSize: number,
  totalH: number,
  steps: number,
  x: number,
  baseY: number,
  z: number,
  mat: THREE.Material
) {
  const stepH = totalH / steps;
  for (let i = 0; i < steps; i++) {
    const ratio = 1 - (i / steps) * 0.72;
    const s = baseSize * ratio;
    addBox(parent, s, stepH + 0.02, s, x, baseY + i * stepH, z, mat);
  }
}

function tagGlow(mesh: THREE.Mesh, dayIntensity: number, nightIntensity: number) {
  mesh.userData.glow = { day: dayIntensity, night: nightIntensity };
  return mesh;
}

export function buildBuilding3D(b: BuildingDef, houseLevel: 1 | 2 | 3 = 1): THREE.Group {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.h;
  const stone = sharedMats.std('#a8a095');
  const darkStone = sharedMats.std('#6e685f');
  const plaster = sharedMats.std('#f2e6cf');
  const wood = sharedMats.std('#7a5032');
  const darkWood = sharedMats.std('#4a2e1a');
  const gold = sharedMats.std('#e5b34c');
  const winMat = sharedMats.glow('window', '#ffe59c', '#ffbd4a', 0.35);

  switch (b.kind) {
    case 'apothecary': {
      addBox(g, w - 0.15, 0.4, d - 0.15, 0, 0, 0, darkStone);
      addBox(g, w - 0.2, 2.2, d - 0.2, 0, 0.4, 0, plaster);
      addBox(g, 0.24, 2.25, 0.24, -(w - 0.25) / 2, 0.4, -(d - 0.25) / 2, darkWood);
      addBox(g, 0.24, 2.25, 0.24, (w - 0.25) / 2, 0.4, -(d - 0.25) / 2, darkWood);
      addBox(g, 0.24, 2.25, 0.24, -(w - 0.25) / 2, 0.4, (d - 0.25) / 2, darkWood);
      addBox(g, 0.24, 2.25, 0.24, (w - 0.25) / 2, 0.4, (d - 0.25) / 2, darkWood);
      addBox(g, 0.9, 1.35, 0.18, 0, 0.4, d / 2 - 0.08, wood);
      tagGlow(addBox(g, 0.65, 0.65, 0.16, -w / 3.4, 1.15, d / 2 - 0.06, winMat), 0.3, 1.9);
      tagGlow(addBox(g, 0.65, 0.65, 0.16, w / 3.4, 1.15, d / 2 - 0.06, winMat), 0.3, 1.9);
      addGableRoof(g, w, 1.65, d, 2.55, '#356b59', '#23473b');
      addBox(g, 0.65, 1.5, 0.65, w * 0.28, 2.7, -d * 0.15, stone);
      // Hanging voxel potion flask
      addBox(g, 0.12, 0.12, 0.7, 0.95, 2.0, d / 2 + 0.25, darkWood);
      tagGlow(
        addBox(g, 0.28, 0.28, 0.28, 0.95, 1.58, d / 2 + 0.5, sharedMats.glow('potion_sign', '#52c7a5', '#38f0b8', 0.45)),
        0.4,
        1.5
      );
      break;
    }

    case 'bakery': {
      addBox(g, w - 0.1, 0.35, d - 0.1, 0, 0, 0, stone);
      addBox(g, w - 0.2, 2.1, d - 0.2, 0, 0.35, 0, sharedMats.std('#f7ebd4'));
      addBox(g, 0.95, 1.35, 0.16, 0, 0.35, d / 2 - 0.08, wood);
      addBox(g, w - 0.5, 0.26, 0.7, 0, 1.85, d / 2 + 0.15, sharedMats.std('#c94d3a'));
      tagGlow(addBox(g, 0.8, 0.6, 0.16, -w * 0.28, 1.05, d / 2 - 0.06, winMat), 0.35, 2.0);
      tagGlow(addBox(g, 0.8, 0.6, 0.16, w * 0.28, 1.05, d / 2 - 0.06, winMat), 0.35, 2.0);
      addGableRoof(g, w, 1.55, d, 2.45, '#b85037', '#6e2d1d');
      addBox(g, 0.8, 1.75, 0.8, -w * 0.3, 2.55, -d * 0.18, sharedMats.std('#9e523a'));
      break;
    }

    case 'greenhouse': {
      addBox(g, w - 0.1, 0.65, d - 0.1, 0, 0, 0, stone);
      const glass = sharedMats.std('#bfeaf5', { transparent: true, opacity: 0.52 });
      addBox(g, w - 0.3, 1.7, d - 0.3, 0, 0.65, 0, glass);
      addBox(g, w * 0.55, 0.6, d * 0.45, -0.35, 0.65, 0, sharedMats.std('#478f4b'));
      addBox(g, 0.5, 0.85, 0.5, 0.75, 0.65, -0.2, sharedMats.std('#5fa852'));
      for (const sx of [-1, 0, 1]) {
        addBox(g, 0.12, 2.2, d - 0.15, sx * ((w - 0.3) / 2), 0.65, 0, sharedMats.std('#d9e2e0'));
      }
      addGableRoof(g, w - 0.1, 0.95, d - 0.1, 2.35, '#89c9db', '#507c8a');
      addBox(g, 0.85, 1.35, 0.16, 0, 0.65, d / 2 - 0.08, wood);
      tagGlow(addBox(g, 0.24, 0.24, 0.24, 0, 1.75, 0, winMat), 0.3, 2.2);
      break;
    }

    case 'windmill': {
      // Stepped voxel stone & plaster tower
      addBox(g, w * 0.96, 0.85, w * 0.96, 0, 0, 0, stone);
      addBox(g, w * 0.84, 2.0, w * 0.84, 0, 0.85, 0, plaster);
      addBox(g, w * 0.7, 1.8, w * 0.7, 0, 2.85, 0, plaster);
      addVoxelSpire(g, w * 0.84, 1.45, 3, 0, 4.65, 0, sharedMats.std('#9e4b36'));
      addBox(g, 0.85, 1.2, 0.35, 0, 0.1, w * 0.44, wood);
      tagGlow(addBox(g, 0.45, 0.55, 0.2, 0, 2.7, w * 0.36, winMat), 0.25, 1.8);

      const sails = new THREE.Group();
      sails.position.set(0, 3.85, w * 0.46);
      const sailCanvas = sharedMats.std('#faf0d7');
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        addBox(arm, 0.16, 2.55, 0.1, 0, 0, 0, darkWood);
        addBox(arm, 0.68, 2.05, 0.06, 0.42, 0.42, 0.05, sailCanvas);
        sails.add(arm);
      }
      addBox(sails, 0.36, 0.36, 0.32, 0, -0.18, 0, darkWood);
      g.add(sails);
      g.userData.windmillSails = sails;
      break;
    }

    case 'fountain':
    case 'royal_fountain': {
      const isRoyal = b.kind === 'royal_fountain';
      const s = Math.min(w, d) * 0.92;
      addBox(g, s, 0.52, s, 0, 0, 0, isRoyal ? sharedMats.std('#e0d8c8') : stone);
      addBox(
        g,
        s * 0.78,
        0.12,
        s * 0.78,
        0,
        0.46,
        0,
        sharedMats.glow(isRoyal ? 'royal_water' : 'water_fountain', isRoyal ? '#52bce8' : '#4fa8d9', '#226688', 0.15)
      );
      addBox(g, 0.5, 1.25, 0.5, 0, 0.45, 0, isRoyal ? gold : stone);
      addBox(g, 1.05, 0.24, 1.05, 0, 1.35, 0, isRoyal ? sharedMats.std('#ece4d4') : stone);
      const topOrb = addBox(
        g,
        isRoyal ? 0.42 : 0.32,
        isRoyal ? 0.42 : 0.32,
        isRoyal ? 0.42 : 0.32,
        0,
        1.78,
        0,
        sharedMats.glow('fountain_orb', isRoyal ? '#7ce3ff' : '#9ee5ff', '#4cc8ff', 0.65)
      );
      topOrb.rotation.y = Math.PI / 4;
      tagGlow(topOrb, 0.55, 1.9);
      break;
    }

    case 'shrine_arch': {
      const pillarH = 3.2;
      addBox(g, 0.65, pillarH, 0.65, -w * 0.36, 0, 0, stone);
      addBox(g, 0.65, pillarH, 0.65, w * 0.36, 0, 0, stone);
      addBox(g, w * 0.96, 0.55, 0.85, 0, pillarH - 0.1, 0, stone);
      addBox(g, w * 1.06, 0.26, 1.05, 0, pillarH + 0.45, 0, darkStone);
      const crest = addBox(
        g,
        0.72,
        0.72,
        0.24,
        0,
        pillarH - 0.35,
        0.38,
        sharedMats.glow('shrine_crest', '#ffd859', '#ffaa22', 0.65)
      );
      tagGlow(crest, 0.55, 1.7);
      break;
    }

    case 'player_house':
      return buildPlayerHouseTier3D(houseLevel);

    case 'echo_well': {
      addBox(g, 1.8, 0.85, 1.8, 0, 0, 0, stone);
      const echoWater = addBox(
        g,
        1.38,
        0.12,
        1.38,
        0,
        0.74,
        0,
        sharedMats.glow('echo_water', '#9e72f0', '#8748ff', 0.65)
      );
      tagGlow(echoWater, 0.45, 1.6);
      addBox(g, 0.16, 1.85, 0.16, -0.82, 0.8, 0, darkWood);
      addBox(g, 0.16, 1.85, 0.16, 0.82, 0.8, 0, darkWood);
      addGableRoof(g, 2.0, 0.75, 1.55, 2.55, '#594170', '#38254a');
      break;
    }

    case 'mirror_pedestal': {
      addBox(g, 1.15, 0.95, 1.15, 0, 0, 0, sharedMats.std('#b8b2a6'));
      addBox(g, 0.7, 0.7, 0.18, 0, 0.95, 0, gold);
      break;
    }

    case 'castle_keep': {
      const marble = sharedMats.std('#f2ece0');
      const navyRoof = sharedMats.std('#2a4575');
      addBox(g, w - 0.2, 4.6, d - 0.2, 0, 0, 0, marble);
      for (let i = -3; i <= 3; i++) {
        addBox(g, 0.55, 0.55, 0.55, i * (w / 7.5), 4.6, d / 2 - 0.35, marble);
        addBox(g, 0.55, 0.55, 0.55, i * (w / 7.5), 4.6, -d / 2 + 0.35, marble);
      }
      const towerPos = [
        [-w * 0.44, -d * 0.36],
        [w * 0.44, -d * 0.36],
        [-w * 0.44, d * 0.36],
        [w * 0.44, d * 0.36],
      ];
      for (const [tx, tz] of towerPos) {
        addBox(g, 2.0, 6.2, 2.0, tx, 0, tz, marble);
        addVoxelSpire(g, 2.3, 2.3, 3, tx, 6.2, tz, navyRoof);
        addBox(g, 0.22, 0.55, 0.22, tx, 8.5, tz, gold);
      }
      addBox(g, w * 0.42, 7.0, d * 0.44, 0, 0, -0.2, marble);
      addVoxelSpire(g, w * 0.48, 2.7, 3, 0, 7.0, -0.2, navyRoof);
      addBox(g, 1.9, 2.4, 0.35, 0, 0, d / 2 - 0.05, darkWood);
      addBox(g, 0.55, 2.2, 0.14, -2.0, 1.8, d / 2 + 0.04, sharedMats.std('#b83030'));
      addBox(g, 0.55, 2.2, 0.14, 2.0, 1.8, d / 2 + 0.04, sharedMats.std('#b83030'));
      for (const wx of [-2.8, 2.8]) {
        tagGlow(addBox(g, 0.65, 1.1, 0.2, wx, 2.4, d / 2 - 0.05, winMat), 0.35, 2.2);
      }
      tagGlow(addBox(g, 0.9, 1.2, 0.2, 0, 5.2, d * 0.22 - 0.1, winMat), 0.35, 2.4);
      break;
    }

    case 'clock_tower': {
      addBox(g, w - 0.15, 6.2, d - 0.15, 0, 0, 0, stone);
      addBox(g, 1.05, 1.55, 0.22, 0, 0, d / 2 - 0.04, darkWood);
      addBox(g, w + 0.05, 0.45, d + 0.05, 0, 4.1, 0, darkStone);
      const clockMat = sharedMats.glow('clock_face', '#fff9e6', '#ffd97a', 0.45);
      const faceF = addBox(g, 1.2, 1.2, 0.16, 0, 4.5, d / 2 - 0.02, clockMat);
      tagGlow(faceF, 0.4, 2.1);
      addBox(g, 0.08, 0.48, 0.08, 0, 5.15, d / 2 + 0.07, darkWood);
      addVoxelSpire(g, w * 1.05, 2.3, 3, 0, 6.2, 0, sharedMats.std('#2a4575'));
      addBox(g, 0.18, 0.5, 0.18, 0, 8.5, 0, gold);
      break;
    }

    case 'guild_hall': {
      addBox(g, w - 0.15, 0.5, d - 0.15, 0, 0, 0, darkStone);
      addBox(g, w - 0.25, 2.9, d - 0.25, 0, 0.5, 0, plaster);
      addBox(g, 1.35, 1.7, 0.22, 0, 0.5, d / 2 - 0.08, darkWood);
      tagGlow(addBox(g, 0.85, 0.85, 0.16, -w * 0.3, 1.5, d / 2 - 0.06, winMat), 0.35, 2.0);
      tagGlow(addBox(g, 0.85, 0.85, 0.16, w * 0.3, 1.5, d / 2 - 0.06, winMat), 0.35, 2.0);
      addGableRoof(g, w, 1.9, d, 3.4, '#8f3a32', '#52201b');
      addBox(g, 0.5, 1.6, 0.12, -1.25, 1.0, d / 2 + 0.04, gold);
      addBox(g, 0.5, 1.6, 0.12, 1.25, 1.0, d / 2 + 0.04, gold);
      break;
    }

    case 'market_stall_red':
      return buildMarketStall3D('#c9433a', b.w ?? 2.4, b.h ?? 2.0);
    case 'market_stall_blue':
      return buildMarketStall3D('#3b73a8', b.w ?? 2.4, b.h ?? 2.0);
    case 'market_stall_gold':
      return buildMarketStall3D('#d99e26', b.w ?? 2.4, b.h ?? 2.0);

    case 'ranger_cabin': {
      addBox(g, w - 0.15, 0.3, d - 0.15, 0, 0, 0, darkStone);
      addBox(g, w - 0.2, 2.0, d - 0.2, 0, 0.3, 0, sharedMats.std('#6b472b'));
      addBox(g, 0.8, 1.25, 0.16, 0, 0.3, d / 2 - 0.08, darkWood);
      tagGlow(addBox(g, 0.65, 0.55, 0.16, w * 0.28, 1.0, d / 2 - 0.06, winMat), 0.35, 2.0);
      addGableRoof(g, w, 1.45, d, 2.3, '#3b5c42', '#263d2b');
      addBox(g, 0.52, 1.35, 0.52, -w * 0.28, 2.4, -d * 0.18, stone);
      break;
    }

    case 'half_timber_house_terracotta': {
      return buildHalfTimberHouse3D('#b85037', true);
    }

    case 'half_timber_house_slate': {
      return buildHalfTimberHouse3D('#3a5f8a', true);
    }

    case 'stone_arch_bridge': {
      const br = buildStoneArchBridge3D();
      if (b.w && b.w > 4) {
        br.scale.set(b.w / 3.6, 1, Math.max(1, (b.h ?? 3) / 3));
      }
      return br;
    }

    case 'cathedral_facade': {
      return buildCathedralFacade3D();
    }

    case 'forge_foundry': {
      return buildForgeFoundry3D();
    }

    case 'crystal_fountain': {
      return buildCrystalFountain3D();
    }

    case 'bastion_wall_tower': {
      return buildBastionWallTower3D(b.w ?? 3, b.h ?? 3);
    }

    case 'merchant_wagon': {
      return buildMerchantWagon3D();
    }
  }
  return g;
}

export function buildHalfTimberHouse3D(roofColor = '#b85037', hasFlowerBox = true): THREE.Group {
  const g = new THREE.Group();
  const w = 3.6;
  const d = 3.2;
  const stone = sharedMats.std('#9e978a');
  const plaster = sharedMats.std('#f5eedc');
  const darkWood = sharedMats.std('#4a2e1a');
  const winMat = sharedMats.glow('window', '#ffe59c', '#ffbd4a', 0.35);

  addBox(g, w - 0.1, 0.35, d - 0.1, 0, 0, 0, stone);
  addBox(g, w - 0.2, 2.3, d - 0.2, 0, 0.35, 0, plaster);
  for (const sx of [-1, 1]) {
    addBox(g, 0.22, 2.3, 0.22, sx * (w / 2 - 0.2), 0.35, 0, darkWood);
  }
  addBox(g, w - 0.22, 0.22, 0.22, 0, 1.45, 0, darkWood);
  tagGlow(addBox(g, 0.75, 0.65, 0.16, -w * 0.26, 1.15, d / 2 - 0.06, winMat), 0.35, 1.9);
  tagGlow(addBox(g, 0.75, 0.65, 0.16, w * 0.26, 1.15, d / 2 - 0.06, winMat), 0.35, 1.9);
  if (hasFlowerBox) {
    addBox(g, 0.85, 0.22, 0.32, -w * 0.26, 0.95, d / 2 + 0.12, sharedMats.std('#56a854'));
    addBox(g, 0.85, 0.22, 0.32, w * 0.26, 0.95, d / 2 + 0.12, sharedMats.std('#56a854'));
  }
  addGableRoof(g, w + 0.2, 1.65, d + 0.2, 2.65, roofColor, '#301f14');
  addBox(g, 0.65, 1.85, 0.65, w * 0.28, 2.75, -d * 0.18, stone);
  return g;
}

export function buildMarketStall3D(awningCol = '#c9433a', w = 2.4, d = 2.0): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMats.std('#8a5832');
  const darkWood = sharedMats.std('#4d2e18');
  addBox(g, w - 0.2, 0.82, d - 0.3, 0, 0, 0.1, wood);
  addBox(g, w - 0.1, 0.14, d - 0.15, 0, 0.82, 0.1, sharedMats.std('#c99562'));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(g, 0.14, 2.1, 0.14, sx * (w / 2 - 0.2), 0, sz * (d / 2 - 0.2), darkWood);
    }
  }
  const stripes = 5;
  for (let i = 0; i < stripes; i++) {
    const sw = w / stripes;
    const m = sharedMats.std(i % 2 === 0 ? awningCol : '#fff5df');
    const panel = addBox(g, sw + 0.02, 0.14, d + 0.28, -w / 2 + sw * (i + 0.5), 2.02, 0.04, m);
    panel.rotation.x = 0.2;
  }
  addBox(g, 0.38, 0.25, 0.35, -0.55, 0.96, 0.1, sharedMats.std('#d96846'));
  addBox(g, 0.38, 0.22, 0.35, 0.0, 0.96, 0.1, sharedMats.std('#63ab58'));
  addBox(g, 0.38, 0.28, 0.35, 0.55, 0.96, 0.1, sharedMats.std('#f0c050'));
  tagGlow(
    addBox(g, 0.22, 0.28, 0.22, w / 2 - 0.22, 1.55, d / 2 - 0.1, sharedMats.glow('stall_lantern', '#ffdf7a', '#ffaa28', 0.7)),
    0.55,
    2.6
  );
  return g;
}

export function buildStoneArchBridge3D(): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#968f82');
  const darkStone = sharedMats.std('#6e685f');
  const parapet = sharedMats.std('#b8b0a0');
  // Stone arch abutments dipping into canal water
  addBox(g, 0.7, 0.85, 3.2, -1.4, -0.45, 0, darkStone);
  addBox(g, 0.7, 0.85, 3.2, 1.4, -0.45, 0, darkStone);
  // Bridge walkway deck
  addBox(g, 3.4, 0.12, 2.6, 0, 0.02, 0, stone);
  // North and South stone parapets / balustrades with capstones
  addBox(g, 3.6, 0.55, 0.35, 0, 0.12, -1.35, stone);
  addBox(g, 3.7, 0.12, 0.42, 0, 0.67, -1.35, parapet);
  addBox(g, 3.6, 0.55, 0.35, 0, 0.12, 1.35, stone);
  addBox(g, 3.7, 0.12, 0.42, 0, 0.67, 1.35, parapet);
  // Corner stone pillar posts
  for (const sx of [-1.75, 1.75]) {
    for (const sz of [-1.35, 1.35]) {
      addBox(g, 0.45, 0.85, 0.45, sx, 0.12, sz, darkStone);
      addBox(g, 0.52, 0.12, 0.52, sx, 0.97, sz, parapet);
    }
  }
  return g;
}

export function buildCathedralFacade3D(): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#e6decb');
  const darkStone = sharedMats.std('#8c8476');
  const navyRoof = sharedMats.std('#2a4575');
  const gold = sharedMats.std('#e5b34c');
  const winMat = sharedMats.glow('cathedral_window', '#9ee8ff', '#4cd8ff', 0.7);

  addBox(g, 5.2, 4.2, 6.2, 0, 0, 0, stone);
  addBox(g, 7.2, 3.2, 3.2, 0, 0, 0, darkStone);
  tagGlow(addBox(g, 1.4, 1.4, 0.18, 0, 2.6, 3.12, winMat), 0.6, 2.4);
  addBox(g, 1.6, 2.2, 0.35, 0, 0, 3.14, darkStone);
  for (const sx of [-2.2, 2.2]) {
    addBox(g, 1.6, 5.8, 1.6, sx, 0, -1.8, stone);
    tagGlow(addBox(g, 0.55, 0.9, 0.18, sx, 4.2, -0.9, winMat), 0.5, 2.0);
    addVoxelSpire(g, 1.8, 2.2, 3, sx, 5.8, -1.8, navyRoof);
    addBox(g, 0.18, 0.55, 0.18, sx, 8.0, -1.8, gold);
  }
  addVoxelSpire(g, 2.2, 2.6, 3, 0, 4.2, 0, navyRoof);
  addBox(g, 0.24, 0.75, 0.24, 0, 6.8, 0, gold);
  return g;
}

export function buildLantern3D(): THREE.Group {
  const g = new THREE.Group();
  const iron = sharedMats.std('#353a42');
  addBox(g, 0.32, 0.26, 0.32, 0, 0, 0, iron);
  addBox(g, 0.14, 2.0, 0.14, 0, 0.24, 0, iron);
  addBox(g, 0.42, 0.08, 0.08, 0.16, 2.15, 0, iron);
  const flame = addBox(
    g,
    0.24,
    0.32,
    0.24,
    0.32,
    1.76,
    0,
    sharedMats.glow('street_lantern', '#ffe599', '#ffaa33', 0.65)
  );
  tagGlow(flame, 0.45, 3.2);
  addBox(g, 0.34, 0.08, 0.34, 0.32, 2.08, 0, iron);
  return g;
}

export function buildMerchantWagon3D(): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMats.std('#7a4b2a');
  const darkWood = sharedMats.std('#472a16');
  const crimson = sharedMats.std('#b83030');
  const gold = sharedMats.std('#f0be4a');
  // Blocky pixel wheels
  for (const sx of [-1.05, 1.05]) {
    for (const sz of [-0.72, 0.72]) {
      addBox(g, 0.76, 0.76, 0.16, sx, 0.08, sz, darkWood);
      addBox(g, 0.28, 0.28, 0.2, sx, 0.32, sz, gold);
    }
  }
  addBox(g, 2.55, 0.65, 1.45, 0, 0.46, 0, wood);
  addBox(g, 2.65, 0.12, 1.55, 0, 1.08, 0, gold);
  // Stepped voxel canopy
  addBox(g, 2.5, 0.7, 1.45, 0, 1.2, 0, crimson);
  addBox(g, 2.45, 0.32, 1.05, 0, 1.9, 0, crimson);
  addBox(g, 0.35, 0.9, 1.52, -0.7, 1.2, 0, gold);
  addBox(g, 0.35, 0.9, 1.52, 0.7, 1.2, 0, gold);
  tagGlow(
    addBox(g, 0.24, 0.3, 0.24, 1.32, 1.15, 0.55, sharedMats.glow('wagon_lantern', '#ffe89e', '#ffaa28', 0.9)),
    0.7,
    3.0
  );
  return g;
}

export function buildForgeFoundry3D(): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#6e7378');
  const darkStone = sharedMats.std('#474c52');
  const darkWood = sharedMats.std('#402c1e');
  const iron = sharedMats.std('#2b3036');
  const fireMat = sharedMats.glow('forge_fire', '#ffcf66', '#ff5a14', 1.5);
  const smokeMat = sharedMats.std('#b8bec4');

  // Foundation plinth & main masonry hall
  addBox(g, 4.7, 0.4, 3.7, 0, 0, 0, darkStone);
  addBox(g, 4.4, 2.5, 3.4, 0, 0.4, 0, stone);
  // Corner stone buttresses
  for (const sx of [-2.15, 2.15]) {
    for (const sz of [-1.65, 1.65]) {
      addBox(g, 0.42, 2.6, 0.42, sx, 0.4, sz, darkStone);
    }
  }
  // Dark slate gable roof
  addGableRoof(g, 4.8, 1.75, 3.9, 2.9, '#2f3d4f', '#1f2833');
  // Open stone forge hearth alcove with warm orange fire glow
  addBox(g, 1.9, 1.5, 0.55, -0.55, 0.4, 1.75, darkStone);
  tagGlow(addBox(g, 1.25, 0.95, 0.22, -0.55, 0.55, 1.96, fireMat), 1.0, 2.6);
  // Side wooden door & warm forge window
  addBox(g, 0.85, 1.55, 0.16, 1.35, 0.4, 1.72, darkWood);
  tagGlow(addBox(g, 0.72, 0.62, 0.16, 1.35, 2.05, 1.72, fireMat), 0.55, 2.1);
  // Iron anvil outside the hearth
  addBox(g, 0.55, 0.24, 0.36, -0.55, 0, 2.28, iron);
  addBox(g, 0.38, 0.28, 0.26, -0.55, 0.24, 2.28, iron);
  addBox(g, 0.72, 0.18, 0.34, -0.55, 0.52, 2.28, sharedMats.std('#49515c'));
  // Tall stone chimney stack with stepped voxel smoke puffs
  addBox(g, 1.05, 3.2, 1.05, -1.55, 2.8, -0.95, darkStone);
  addBox(g, 1.22, 0.22, 1.22, -1.55, 5.95, -0.95, stone);
  addBox(g, 0.65, 0.48, 0.65, -1.5, 6.3, -0.9, smokeMat);
  addBox(g, 0.52, 0.42, 0.52, -1.25, 6.85, -1.05, smokeMat);
  return g;
}

export function buildCrystalFountain3D(): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#a5adb5');
  const darkStone = sharedMats.std('#66707a');
  const water = sharedMats.glow('fountain_water', '#78e6ff', '#26a3d4', 0.5);
  const cryMat = sharedMats.glow('fountain_crystal', '#c4ffff', '#00ccff', 1.4);

  // Round stepped voxel stone basin
  addBox(g, 2.85, 0.26, 2.15, 0, 0, 0, darkStone);
  addBox(g, 2.15, 0.26, 2.85, 0, 0, 0, darkStone);
  addBox(g, 2.55, 0.42, 1.95, 0, 0.26, 0, stone);
  addBox(g, 1.95, 0.42, 2.55, 0, 0.26, 0, stone);
  // Shimmering basin water
  tagGlow(addBox(g, 2.15, 0.14, 1.55, 0, 0.56, 0, water), 0.5, 1.6);
  tagGlow(addBox(g, 1.55, 0.14, 2.15, 0, 0.56, 0, water), 0.5, 1.6);
  // Center pedestal + glowing cyan crystal spire cluster
  addBox(g, 0.85, 0.82, 0.85, 0, 0.62, 0, stone);
  addBox(g, 0.98, 0.18, 0.98, 0, 1.38, 0, darkStone);
  const mainSpire = addBox(g, 0.46, 1.45, 0.46, 0, 1.56, 0, cryMat);
  mainSpire.rotation.y = Math.PI / 4;
  tagGlow(mainSpire, 1.1, 2.8);
  const sideA = addBox(g, 0.28, 0.82, 0.28, -0.34, 1.5, 0.22, cryMat);
  sideA.rotation.z = 0.28;
  tagGlow(sideA, 0.9, 2.3);
  const sideB = addBox(g, 0.26, 0.72, 0.26, 0.34, 1.5, -0.18, cryMat);
  sideB.rotation.z = -0.26;
  tagGlow(sideB, 0.9, 2.3);
  return g;
}

export function buildBastionWallTower3D(w = 3, d = 3): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#7d848c');
  const darkStone = sharedMats.std('#525861');
  const cap = sharedMats.std('#9ca5b0');
  const isTower = w >= 2.8 && d >= 2.8;

  if (isTower) {
    // Corner watchtower with battlements & dark slate cap
    addBox(g, w - 0.1, 0.45, d - 0.1, 0, 0, 0, darkStone);
    addBox(g, w - 0.28, 3.6, d - 0.28, 0, 0.45, 0, stone);
    addBox(g, w - 0.05, 0.28, d - 0.05, 0, 4.05, 0, cap);
    // Corner merlons (crenellations)
    const mx = (w - 0.52) / 2;
    const mz = (d - 0.52) / 2;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(g, 0.48, 0.46, 0.48, sx * mx, 4.33, sz * mz, darkStone);
      }
    }
    // Watchtower lantern glow & dark slate pyramidal spire
    tagGlow(
      addBox(g, 0.34, 0.44, 0.16, 0, 2.8, d / 2 - 0.1, sharedMats.glow('tower_slit', '#ffe59c', '#ffaa28', 0.5)),
      0.35,
      2.2
    );
    addVoxelSpire(g, w * 0.92, 1.85, 3, 0, 4.33, 0, sharedMats.std('#2d3f54'));
  } else {
    // Curtain wall segment with walkway parapet & crenellations
    addBox(g, w, 0.4, d, 0, 0, 0, darkStone);
    addBox(g, w - 0.06, 2.15, d - 0.12, 0, 0.4, 0, stone);
    addBox(g, w, 0.22, d, 0, 2.55, 0, cap);
    const merlonCount = Math.max(2, Math.floor(w));
    const step = w / merlonCount;
    for (let i = 0; i < merlonCount; i++) {
      const cx = -w / 2 + step * (i + 0.5);
      addBox(g, step * 0.58, 0.42, 0.42, cx, 2.77, d * 0.28, darkStone);
      addBox(g, step * 0.58, 0.42, 0.42, cx, 2.77, -d * 0.28, darkStone);
    }
  }
  return g;
}

export function buildStation3D(st: StationDef): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#a69f93');
  const darkStone = sharedMats.std('#5c574f');
  const wood = sharedMats.std('#7d5232');
  const darkWood = sharedMats.std('#472c18');
  const iron = sharedMats.std('#3f464f');
  const gold = sharedMats.std('#f0c050');

  switch (st.kind) {
    case 'cauldron':
    case 'master_cauldron': {
      const isMaster = st.kind === 'master_cauldron';
      addBox(g, 0.88, 0.14, 0.88, 0, 0, 0, darkStone);
      addBox(g, 0.74, 0.52, 0.74, 0, 0.18, 0, iron);
      addBox(g, 0.84, 0.1, 0.84, 0, 0.66, 0, iron);
      const brew = sharedMats.glow(
        isMaster ? 'brew_master' : 'brew_std',
        isMaster ? '#ff78d4' : '#52f0b8',
        isMaster ? '#d633a8' : '#1fcf8f',
        0.85
      );
      tagGlow(addBox(g, 0.64, 0.08, 0.64, 0, 0.7, 0, brew), 0.75, 2.2);
      tagGlow(addBox(g, 0.34, 0.14, 0.34, 0, 0.06, 0, sharedMats.glow('ember', '#ff963b', '#ff5500', 1.2)), 0.9, 2.4);
      break;
    }

    case 'alembic': {
      addBox(g, 0.88, 0.68, 0.62, 0, 0, 0, wood);
      addBox(g, 0.34, 0.48, 0.34, -0.18, 0.68, 0, gold);
      tagGlow(
        addBox(g, 0.3, 0.4, 0.3, 0.22, 0.68, 0, sharedMats.glow('flask', '#63d8ff', '#2ea8ff', 0.65)),
        0.5,
        2.0
      );
      break;
    }

    case 'shrine_basin': {
      addBox(g, 1.44, 0.72, 1.44, 0, 0, 0, sharedMats.std('#e8dfc8'));
      addBox(g, 1.32, 0.14, 1.32, 0, 0.64, 0, gold);
      tagGlow(
        addBox(g, 1.0, 0.08, 1.0, 0, 0.74, 0, sharedMats.glow('shrine_pool', '#ffd966', '#ffa822', 0.9)),
        0.8,
        2.4
      );
      break;
    }

    case 'waystone': {
      addBox(g, 1.05, 0.24, 1.05, 0, 0, 0, darkStone);
      addBox(g, 0.46, 1.38, 0.34, 0, 0.24, 0, stone);
      const diamond = addBox(
        g,
        0.34,
        0.34,
        0.34,
        0,
        1.82,
        0,
        sharedMats.glow('waystone_crystal', '#6ce8ff', '#2eb8ff', 0.9)
      );
      diamond.rotation.set(Math.PI / 4, Math.PI / 4, 0);
      tagGlow(diamond, 0.8, 2.5);
      g.userData.floatCrystal = diamond;
      break;
    }

    case 'signpost':
    case 'house_sign': {
      addBox(g, 0.16, 1.25, 0.16, 0, 0, 0, darkWood);
      addBox(g, 0.88, 0.46, 0.12, 0, 0.82, 0.06, sharedMats.std('#d9b679'));
      addBox(g, 0.76, 0.08, 0.14, 0, 1.06, 0.06, darkWood);
      break;
    }

    case 'notice_board': {
      addBox(g, 0.14, 1.3, 0.14, -0.52, 0, 0, darkWood);
      addBox(g, 0.14, 1.3, 0.14, 0.52, 0, 0, darkWood);
      addBox(g, 1.24, 0.78, 0.14, 0, 0.65, 0, wood);
      addBox(g, 0.32, 0.36, 0.16, -0.28, 0.88, 0.02, sharedMats.std('#fff4d4'));
      addBox(g, 0.32, 0.4, 0.16, 0.22, 0.82, 0.02, sharedMats.std('#f5e1a4'));
      break;
    }

    case 'campfire': {
      for (const [ox, oz] of [
        [0.42, 0],
        [-0.42, 0],
        [0, 0.42],
        [0, -0.42],
        [0.3, 0.3],
        [-0.3, -0.3],
      ]) {
        addBox(g, 0.26, 0.2, 0.26, ox, 0, oz, darkStone);
      }
      addBox(g, 0.65, 0.12, 0.16, 0, 0.08, 0, darkWood).rotation.y = 0.6;
      addBox(g, 0.65, 0.12, 0.16, 0, 0.08, 0, darkWood).rotation.y = -0.6;
      const flame = new THREE.Group();
      flame.position.set(0, 0.14, 0);
      const flameMat = sharedMats.glow('campfire_flame', '#ffdf6b', '#ff6e14', 1.4);
      tagGlow(addBox(flame, 0.38, 0.42, 0.38, 0, 0, 0, flameMat), 1.2, 3.0);
      tagGlow(addBox(flame, 0.22, 0.32, 0.22, 0, 0.42, 0, flameMat), 1.2, 3.0);
      g.add(flame);
      g.userData.flame = flame;
      break;
    }

    case 'mirror_receptor': {
      addBox(g, 0.88, 0.65, 0.88, 0, 0, 0, stone);
      const spire = addBox(
        g,
        0.44,
        0.44,
        0.44,
        0,
        0.9,
        0,
        sharedMats.glow('mirror_receptor', '#9ee8ff', '#ffd859', 0.5)
      );
      spire.rotation.y = Math.PI / 4;
      tagGlow(spire, 0.5, 1.8);
      break;
    }

    case 'royal_banner': {
      addBox(g, 0.14, 2.75, 0.14, 0, 0, 0, darkWood);
      addBox(g, 0.18, 0.22, 0.18, 0, 2.75, 0, gold);
      const flag = addBox(g, 0.72, 0.52, 0.06, 0.38, 2.15, 0, sharedMats.std('#b83030'));
      g.userData.banner = flag;
      break;
    }

    case 'city_shop': {
      addBox(g, 0.85, 0.06, 0.85, 0, 0, 0, sharedMats.std('#d9a432'));
      addBox(g, 0.14, 0.95, 0.14, -0.35, 0, -0.3, darkWood);
      tagGlow(
        addBox(g, 0.28, 0.24, 0.28, -0.35, 0.88, -0.3, sharedMats.glow('shop_bell', '#ffd959', '#ffaa22', 0.65)),
        0.5,
        2.1
      );
      break;
    }

    case 'lighthouse': {
      addBox(g, 3.3, 0.9, 3.3, 0, 0, 0, darkStone);
      addBox(g, 0.9, 1.3, 0.22, 0, 0, 1.62, darkWood);
      const white = sharedMats.std('#f7f2e8');
      const red = sharedMats.std('#c93b32');
      addBox(g, 2.55, 1.9, 2.55, 0, 0.9, 0, white);
      addBox(g, 2.2, 1.6, 2.2, 0, 2.8, 0, red);
      addBox(g, 1.9, 1.6, 1.9, 0, 4.4, 0, white);
      addBox(g, 1.6, 1.5, 1.6, 0, 6.0, 0, red);
      addBox(g, 2.1, 0.26, 2.1, 0, 7.5, 0, darkStone);
      tagGlow(
        addBox(g, 1.15, 1.0, 1.15, 0, 7.76, 0, sharedMats.glow('lighthouse_beacon', '#fff6b5', '#ffbe33', 1.4)),
        0.9,
        3.8
      );
      addVoxelSpire(g, 1.7, 1.2, 3, 0, 8.76, 0, red);

      const beamGroup = new THREE.Group();
      beamGroup.position.set(0, 8.26, 0);
      const beamMat = new THREE.MeshBasicMaterial({
        color: '#ffe582',
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ray1 = new THREE.Mesh(sharedGeos.box(12, 1.5, 1.9), beamMat);
      ray1.position.set(6.4, -0.7, 0);
      ray1.rotation.z = -0.1;
      const ray2 = new THREE.Mesh(sharedGeos.box(12, 1.5, 1.9), beamMat);
      ray2.position.set(-6.4, -0.7, 0);
      ray2.rotation.z = 0.1;
      beamGroup.add(ray1, ray2);
      g.add(beamGroup);
      g.userData.lighthouseBeam = beamGroup;
      g.userData.lighthouseBeamMat = beamMat;
      break;
    }

    case 'sailboat': {
      const hull = new THREE.Group();
      addBox(hull, 1.55, 0.56, 3.2, 0, 0, 0, wood);
      addBox(hull, 1.15, 0.42, 0.95, 0, 0.14, 1.85, wood);
      addBox(hull, 1.7, 0.12, 3.3, 0, 0.56, 0, sharedMats.std('#f2e6cf'));
      addBox(hull, 0.16, 3.4, 0.16, 0, 0.56, -0.1, darkWood);
      const sail = addBox(hull, 0.08, 2.35, 1.85, 0.12, 1.35, -0.25, sharedMats.std('#fffaf0'));
      sail.rotation.y = 0.2;
      addBox(hull, 0.36, 0.24, 0.1, 0, 3.8, -0.1, sharedMats.std('#c93b32'));
      g.add(hull);
      g.userData.boat = hull;
      break;
    }

    case 'mine_arch': {
      addBox(g, 0.55, 2.75, 1.05, -1.35, 0, 0, darkWood);
      addBox(g, 0.55, 2.75, 1.05, 1.35, 0, 0, darkWood);
      addBox(g, 3.55, 0.52, 1.2, 0, 2.65, 0, darkWood);
      addBox(g, 2.2, 2.6, 0.72, 0, 0, -0.18, sharedMats.std('#161b24'));
      const cryMat = sharedMats.glow('mine_crystal', '#7ce3ff', '#34bfff', 0.8);
      tagGlow(addBox(g, 0.5, 1.15, 0.5, -1.75, 0, 0.52, cryMat), 0.7, 2.4);
      tagGlow(addBox(g, 0.38, 0.75, 0.38, -1.45, 0, 0.72, cryMat), 0.7, 2.4);
      tagGlow(addBox(g, 0.45, 1.0, 0.45, 1.75, 0, 0.52, cryMat), 0.7, 2.4);
      break;
    }

    case 'dungeon_portal': {
      const moss = sharedMats.std('#527a3e');
      const runeGlow = sharedMats.glow('ruin_portal', '#d18cff', '#9b42ff', 1.3);
      runeGlow.transparent = true;
      runeGlow.opacity = 0.86;
      addBox(g, 2.7, 0.22, 1.3, 0, 0, 0.22, darkStone);
      addBox(g, 0.54, 2.5, 0.68, -1.04, 0.22, 0, stone);
      addBox(g, 0.54, 2.5, 0.68, 1.04, 0.22, 0, stone);
      addBox(g, 2.76, 0.46, 0.84, 0, 2.6, 0, stone);
      addBox(g, 2.0, 0.32, 0.74, 0, 3.05, 0, darkStone);
      addBox(g, 0.62, 0.16, 0.5, -0.78, 3.05, 0.25, moss);
      addBox(g, 0.52, 0.16, 0.46, 0.88, 2.7, 0.3, moss);
      tagGlow(addBox(g, 1.5, 2.34, 0.14, 0, 0.22, -0.04, runeGlow), 1.0, 2.3);
      const cry = sharedMats.glow('portal_cry', '#7ff5ff', '#00b8e6', 1.1);
      tagGlow(addBox(g, 0.28, 0.68, 0.28, -1.48, 0, 0.34, cry), 0.7, 1.8);
      tagGlow(addBox(g, 0.28, 0.58, 0.28, 1.48, 0, 0.34, cry), 0.7, 1.8);
      break;
    }

    case 'torii_gate': {
      const vermilion = sharedMats.std('#d93c2e');
      const black = sharedMats.std('#2a2626');
      for (const sx of [-1.45, 1.45]) {
        addBox(g, 0.46, 0.55, 0.46, sx, 0, 0, black);
        addBox(g, 0.36, 3.05, 0.36, sx, 0.5, 0, vermilion);
      }
      addBox(g, 3.6, 0.26, 0.28, 0, 2.65, 0, vermilion);
      addBox(g, 4.35, 0.34, 0.42, 0, 3.45, 0, vermilion);
      addBox(g, 4.55, 0.18, 0.52, 0, 3.78, 0, black);
      addBox(g, 0.48, 0.7, 0.18, 0, 2.82, 0.12, black);
      addBox(g, 0.12, 0.38, 0.2, 0, 2.98, 0.13, gold);
      break;
    }

    case 'hot_spring': {
      addBox(g, 0.2, 1.15, 0.2, -0.55, 0, -0.35, sharedMats.std('#709950'));
      addBox(g, 0.95, 0.14, 0.14, -0.15, 0.92, -0.35, sharedMats.std('#8ab060')).rotation.z = -0.12;
      addBox(g, 0.44, 0.32, 0.44, 0.55, 0, 0.35, sharedMats.std('#d9a96c'));
      break;
    }

    case 'ferry_dock': {
      addBox(g, 0.36, 1.35, 0.36, -0.55, 0, 0, darkWood);
      addBox(g, 0.36, 1.15, 0.36, 0.55, 0, 0, darkWood);
      addBox(g, 1.4, 0.18, 0.18, 0, 1.05, 0, wood);
      addBox(g, 0.12, 1.9, 0.12, -0.55, 1.1, 0, iron);
      const pennant = addBox(g, 0.65, 0.36, 0.06, -0.18, 2.5, 0, sharedMats.std('#2d7ec4'));
      g.userData.banner = pennant;
      tagGlow(
        addBox(g, 0.24, 0.3, 0.24, 0.55, 1.16, 0, sharedMats.glow('ferry_lantern', '#ffe38a', '#ff9d2b', 0.65)),
        0.5,
        2.6
      );
      break;
    }
  }
  return g;
}

export function buildFurniture3D(fid: FurnitureId): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMats.std('#966338');
  const darkWood = sharedMats.std('#52331b');
  const stone = sharedMats.std('#a69f93');
  const cream = sharedMats.std('#fff4df');

  switch (fid) {
    case 'wooden_bed': {
      addBox(g, 0.92, 0.34, 0.96, 0, 0, 0, darkWood);
      addBox(g, 0.84, 0.22, 0.88, 0, 0.34, 0, sharedMats.std('#cf5046'));
      addBox(g, 0.78, 0.14, 0.24, 0, 0.46, -0.28, cream);
      addBox(g, 0.92, 0.72, 0.12, 0, 0, -0.44, darkWood);
      break;
    }
    case 'alchemy_table': {
      addBox(g, 0.92, 0.14, 0.68, 0, 0.68, 0, wood);
      for (const sx of [-0.36, 0.36]) {
        for (const sz of [-0.24, 0.24]) {
          addBox(g, 0.1, 0.68, 0.1, sx, 0, sz, darkWood);
        }
      }
      tagGlow(
        addBox(g, 0.18, 0.24, 0.18, -0.2, 0.82, 0, sharedMats.glow('furn_vial', '#63f0c8', '#1fcf8f', 0.65)),
        0.5,
        1.8
      );
      addBox(g, 0.26, 0.08, 0.22, 0.2, 0.82, 0.05, sharedMats.std('#8f4040'));
      break;
    }
    case 'herb_rack': {
      addBox(g, 0.88, 1.02, 0.16, 0, 0, -0.25, darkWood);
      addBox(g, 0.84, 0.08, 0.4, 0, 0.36, -0.1, wood);
      addBox(g, 0.84, 0.08, 0.4, 0, 0.72, -0.1, wood);
      addBox(g, 0.24, 0.24, 0.22, -0.22, 0.44, -0.05, sharedMats.std('#47a86b'));
      addBox(g, 0.24, 0.24, 0.22, 0.2, 0.44, -0.05, sharedMats.std('#d95248'));
      addBox(g, 0.24, 0.22, 0.22, 0.0, 0.8, -0.05, sharedMats.std('#a66be8'));
      break;
    }
    case 'bakery_oven': {
      addBox(g, 0.88, 0.94, 0.78, 0, 0, 0, sharedMats.std('#b05d40'));
      addBox(g, 0.92, 0.12, 0.84, 0, 0.92, 0, stone);
      tagGlow(
        addBox(g, 0.48, 0.36, 0.14, 0, 0.24, 0.36, sharedMats.glow('oven_fire', '#ffdf78', '#ff6611', 1.25)),
        0.9,
        2.6
      );
      break;
    }
    case 'garden_lantern': {
      addBox(g, 0.32, 0.22, 0.32, 0, 0, 0, stone);
      addBox(g, 0.18, 0.48, 0.18, 0, 0.2, 0, stone);
      tagGlow(
        addBox(g, 0.26, 0.28, 0.26, 0, 0.66, 0, sharedMats.glow('garden_lantern', '#ffeb99', '#ffaa28', 0.95)),
        0.75,
        3.2
      );
      addBox(g, 0.38, 0.12, 0.38, 0, 0.94, 0, stone);
      break;
    }
    case 'planter_box': {
      addBox(g, 0.9, 0.36, 0.68, 0, 0, 0, wood);
      addBox(g, 0.76, 0.1, 0.54, 0, 0.34, 0, sharedMats.std('#5c3d24'));
      addBox(g, 0.2, 0.18, 0.2, -0.2, 0.44, 0, sharedMats.std('#56a854'));
      addBox(g, 0.2, 0.2, 0.2, 0.18, 0.44, 0, sharedMats.std('#f0a8ba'));
      break;
    }
    case 'stone_path': {
      addBox(g, 0.92, 0.1, 0.92, 0, 0, 0, sharedMats.std('#c9c2b2'));
      break;
    }
    case 'wood_fence': {
      addBox(g, 0.18, 0.68, 0.18, -0.36, 0, 0, darkWood);
      addBox(g, 0.18, 0.68, 0.18, 0.36, 0, 0, darkWood);
      addBox(g, 0.96, 0.14, 0.1, 0, 0.42, 0, wood);
      addBox(g, 0.96, 0.14, 0.1, 0, 0.18, 0, wood);
      break;
    }
    case 'crystal_prism': {
      addBox(g, 0.58, 0.26, 0.58, 0, 0, 0, stone);
      const prism = addBox(
        g,
        0.4,
        0.58,
        0.4,
        0,
        0.34,
        0,
        sharedMats.glow('crystal_prism', '#b894ff', '#8448ff', 0.95)
      );
      prism.rotation.y = Math.PI / 4;
      tagGlow(prism, 0.75, 2.8);
      break;
    }
    case 'cozy_rug': {
      addBox(g, 0.94, 0.06, 0.94, 0, 0, 0, sharedMats.std('#b84440'));
      addBox(g, 0.66, 0.065, 0.66, 0, 0, 0, sharedMats.std('#e5b45c'));
      break;
    }
  }
  return g;
}

export function buildCrate3D(style: 'crate' | 'barrel'): THREE.Group {
  const g = new THREE.Group();
  if (style === 'barrel') {
    addBox(g, 0.74, 0.85, 0.74, 0, 0, 0, sharedMats.std('#a67041'));
    addBox(g, 0.78, 0.1, 0.78, 0, 0.18, 0, sharedMats.std('#474f59'));
    addBox(g, 0.78, 0.1, 0.78, 0, 0.62, 0, sharedMats.std('#474f59'));
  } else {
    addBox(g, 0.82, 0.82, 0.82, 0, 0, 0, sharedMats.std('#a87442'));
    addBox(g, 0.88, 0.12, 0.88, 0, 0.72, 0, sharedMats.std('#6e4825'));
    addBox(g, 0.88, 0.12, 0.88, 0, 0, 0, sharedMats.std('#6e4825'));
  }
  return g;
}

export function buildPlate3D(pressed: boolean): THREE.Group {
  const g = new THREE.Group();
  addBox(
    g,
    0.86,
    pressed ? 0.06 : 0.14,
    0.86,
    0,
    0,
    0,
    sharedMats.std(pressed ? '#63c978' : '#b8b0a0', {
      emissive: pressed ? '#2db84b' : undefined,
      emissiveIntensity: pressed ? 0.45 : 0,
    })
  );
  return g;
}

export function buildGate3D(w: number, h: number, style: 'wood' | 'iron' | 'hedge'): THREE.Group {
  const g = new THREE.Group();
  const mat =
    style === 'iron'
      ? sharedMats.std('#3f4852')
      : style === 'hedge'
      ? sharedMats.std('#346b39')
      : sharedMats.std('#754a29');
  addBox(g, w - 0.08, style === 'hedge' ? 1.55 : 1.75, h - 0.12, 0, 0, 0, mat);
  if (style === 'wood' || style === 'iron') {
    addBox(g, 0.24, 1.95, 0.24, -w / 2 + 0.12, 0, 0, sharedMats.std('#524b42'));
    addBox(g, 0.24, 1.95, 0.24, w / 2 - 0.12, 0, 0, sharedMats.std('#524b42'));
  }
  return g;
}

export function buildResourceNode3D(kind: ResourceNodeDef['kind']): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'tree_stump' || kind === 'pine_log') {
    const bark = sharedMats.std(kind === 'pine_log' ? '#4a3220' : '#6e492b');
    if (kind === 'pine_log') {
      addBox(g, 1.0, 0.48, 0.48, 0, 0, 0, bark);
      addBox(g, 0.08, 0.36, 0.36, -0.5, 0.06, 0, sharedMats.std('#d9b682'));
    } else {
      addBox(g, 0.68, 0.56, 0.68, 0, 0, 0, bark);
      addBox(g, 0.58, 0.06, 0.58, 0, 0.55, 0, sharedMats.std('#d9b682'));
    }
  } else if (kind === 'crystal_rock') {
    addBox(g, 0.72, 0.52, 0.68, 0, 0, 0, sharedMats.std('#6e7582'));
    const cryMat = sharedMats.glow('mine_crystal', '#7ce3ff', '#34bfff', 0.6);
    tagGlow(addBox(g, 0.36, 0.72, 0.36, 0.08, 0.46, 0, cryMat), 0.5, 2.0);
    tagGlow(addBox(g, 0.22, 0.42, 0.22, -0.18, 0.46, 0.15, cryMat), 0.5, 2.0);
  } else if (kind === 'clay_mound') {
    addBox(g, 0.78, 0.36, 0.74, 0, 0, 0, sharedMats.std('#b86a4b'));
    addBox(g, 0.48, 0.24, 0.46, 0.04, 0.34, -0.04, sharedMats.std('#c97a5b'));
  } else {
    addBox(g, 0.76, 0.46, 0.72, 0, 0, 0, sharedMats.std('#7d828a'));
    addBox(g, 0.48, 0.28, 0.48, -0.06, 0.46, 0.04, sharedMats.std('#999fa8'));
  }
  return g;
}

export function buildPuzzle3D(p: PuzzleEntity, active: boolean, stateVal: number): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#9e9788');
  if (p.type === 'torch_sequence') {
    addBox(g, 0.5, 0.85, 0.5, 0, 0, 0, stone);
    if (active) {
      const f = addBox(
        g,
        0.32,
        0.48,
        0.32,
        0,
        0.85,
        0,
        sharedMats.glow('torch_flame', '#ffdf6b', '#ff6611', 1.4)
      );
      tagGlow(f, 1.2, 3.0);
    }
    const dots = p.order ?? 1;
    for (let i = 0; i < dots; i++) {
      addBox(g, 0.1, 0.1, 0.1, (i - (dots - 1) / 2) * 0.16, 0.48, 0.28, sharedMats.std('#ffd859'));
    }
  } else if (p.type === 'sun_mirror') {
    addBox(g, 0.68, 0.52, 0.68, 0, 0, 0, stone);
    const frame = new THREE.Group();
    frame.position.set(0, 0.88, 0);
    frame.rotation.y = ((stateVal % 4) * Math.PI) / 2;
    addBox(frame, 0.58, 0.62, 0.12, 0, -0.3, 0, sharedMats.std('#e5b34c'));
    addBox(
      frame,
      0.44,
      0.48,
      0.16,
      0,
      -0.23,
      0.02,
      sharedMats.std('#bce8ff', { emissive: '#6cd8ff', emissiveIntensity: 0.35 })
    );
    g.add(frame);
  } else if (p.type === 'sluice_gate') {
    addBox(g, 0.46, 0.42, 0.46, 0, 0, 0, sharedMats.std('#5c5246'));
    const lever = addBox(g, 0.12, 0.72, 0.12, 0, 0.4, 0, sharedMats.std('#a87442'));
    lever.rotation.z = active ? -0.55 : 0.55;
  } else if (p.type === 'chime_stone') {
    addBox(g, 0.52, 1.15, 0.42, 0, 0, 0, stone);
    const rune = addBox(
      g,
      0.24,
      0.42,
      0.46,
      0,
      0.42,
      0,
      sharedMats.std(active ? '#d8a6ff' : '#6e6485', {
        emissive: active ? '#a452ff' : undefined,
        emissiveIntensity: active ? 1.4 : 0,
      })
    );
    if (active) tagGlow(rune, 1.0, 2.5);
  }
  return g;
}

export function buildCrop3D(stage: 0 | 1 | 2 | 3, watered: boolean, seedId: IngredientId): THREE.Group {
  const g = new THREE.Group();
  const colorMap: Record<IngredientId, string> = {
    sunberry: '#d9483b',
    moonleaf: '#39b879',
    wild_honey: '#f0b235',
    river_crystal: '#52c2ff',
    ember_spice: '#e86e2a',
    star_blossom: '#b478ff',
  };
  if (watered) {
    addBox(g, 0.94, 0.04, 0.94, 0, 0.01, 0, sharedMats.std('#3b281a'));
  }
  const stemH = stage === 0 ? 0.16 : stage === 1 ? 0.3 : stage === 2 ? 0.46 : 0.62;
  addBox(g, 0.14, stemH, 0.14, -0.18, 0.04, -0.15, sharedMats.std('#4ea349'));
  addBox(g, 0.14, stemH * 0.9, 0.14, 0.18, 0.04, 0.15, sharedMats.std('#62bd5b'));
  if (stage >= 2) {
    addBox(g, 0.32, 0.22, 0.32, -0.18, stemH - 0.05, -0.15, sharedMats.std('#3d8a3f'));
    addBox(g, 0.32, 0.22, 0.32, 0.18, stemH * 0.9 - 0.05, 0.15, sharedMats.std('#4f9e4c'));
  }
  if (stage >= 3) {
    const col = colorMap[seedId];
    const mat = sharedMats.std(col, { emissive: col, emissiveIntensity: 0.35 });
    addBox(g, 0.22, 0.22, 0.22, -0.18, stemH + 0.08, -0.15, mat);
    addBox(g, 0.22, 0.22, 0.22, 0.18, stemH * 0.9 + 0.08, 0.15, mat);
  }
  return g;
}

export function buildPlayerHouseTier3D(tier: 1 | 2 | 3 = 1): THREE.Group {
  const g = new THREE.Group();
  const w = 4;
  const d = 3;
  const wood = sharedMats.std('#8c5b34');
  const darkWood = sharedMats.std('#4a311f');
  const logMat = sharedMats.std('#7a5433');
  const stone = sharedMats.std('#86827c');
  const darkStone = sharedMats.std('#5c5852');
  const plaster = sharedMats.std('#efe3cc');
  const winMat = sharedMats.glow('house_win', '#ffe696', '#ffaa30', 0.45);

  if (tier === 1) {
    // Tier 1: Pondok kayu kecil beratap lumut
    addBox(g, w - 0.1, 0.34, d - 0.1, 0, 0, 0, darkStone);
    addBox(g, w - 0.35, 1.85, d - 0.35, 0, 0.34, 0, logMat);
    // Horizontal log ribs along front
    for (let i = 0; i < 4; i++) {
      addBox(g, w - 0.22, 0.14, d - 0.22, 0, 0.5 + i * 0.42, 0, darkWood);
    }
    // Front door & step
    addBox(g, 1.25, 0.2, 0.55, 0, 0, d / 2 + 0.16, wood);
    addBox(g, 0.88, 1.32, 0.18, 0, 0.34, d / 2 - 0.1, wood);
    tagGlow(addBox(g, 0.64, 0.56, 0.16, -1.08, 0.98, d / 2 - 0.08, winMat), 0.35, 2.0);
    // Cozy side barrel & moss-covered gable roof
    addBox(g, 0.42, 0.52, 0.42, 1.35, 0.34, d / 2 + 0.02, darkWood);
    addGableRoof(g, w, 1.48, d, 2.19, '#527038', '#3b5426');
    // Moss tufts on roof slope
    addBox(g, 0.72, 0.14, 0.52, -0.75, 2.95, 0.38, sharedMats.std('#6b8f42'));
    addBox(g, 0.58, 0.14, 0.42, 0.48, 2.68, 0.62, sharedMats.std('#47692c'));
    // Stone chimney
    addBox(g, 0.58, 1.65, 0.58, 1.15, 2.25, -0.52, stone);
    return g;
  }

  if (tier === 2) {
    // Tier 2: Cottage setengah kayu-batu beratap terakota
    addBox(g, w + 0.1, 0.68, d + 0.05, 0, 0, 0, stone);
    addBox(g, w - 0.12, 1.85, d - 0.18, 0, 0.68, 0, plaster);
    // Half-timber vertical & horizontal framing
    for (const bx of [-1.85, -0.82, 0.82, 1.85]) {
      addBox(g, 0.16, 1.88, d - 0.12, bx, 0.68, 0, darkWood);
    }
    addBox(g, w, 0.16, d - 0.1, 0, 1.56, 0, darkWood);
    // Porch step, door & glowing windows with flower boxes
    addBox(g, 1.48, 0.24, 0.65, 0, 0, d / 2 + 0.22, darkStone);
    addBox(g, 0.96, 1.45, 0.18, 0, 0.42, d / 2 - 0.04, wood);
    tagGlow(addBox(g, 0.68, 0.62, 0.16, -1.24, 1.15, d / 2 - 0.04, winMat), 0.4, 2.2);
    tagGlow(addBox(g, 0.68, 0.62, 0.16, 1.24, 1.15, d / 2 - 0.04, winMat), 0.4, 2.2);
    addBox(g, 0.8, 0.2, 0.26, -1.24, 0.94, d / 2 + 0.08, darkWood);
    addBox(g, 0.8, 0.2, 0.26, 1.24, 0.94, d / 2 + 0.08, darkWood);
    // Small terracotta roof over cottage + front dormer
    addGableRoof(g, w + 0.15, 1.92, d + 0.1, 2.53, '#c25a34', '#7a341d');
    addBox(g, 1.15, 0.82, 0.88, -0.78, 2.95, 0.62, plaster);
    addBox(g, 1.28, 0.22, 1.0, -0.78, 3.74, 0.62, sharedMats.std('#a64526'));
    tagGlow(addBox(g, 0.52, 0.46, 0.14, -0.78, 3.12, 1.06, winMat), 0.4, 2.2);
    addBox(g, 1.15, 0.82, 0.88, 0.78, 2.95, 0.62, plaster);
    addBox(g, 1.28, 0.22, 1.0, 0.78, 3.74, 0.62, sharedMats.std('#a64526'));
    tagGlow(addBox(g, 0.52, 0.46, 0.14, 0.78, 3.12, 1.06, winMat), 0.4, 2.2);
    // Small firewood lean-to on right side
    addBox(g, 0.78, 0.95, 1.6, w / 2 + 0.36, 0, -0.2, darkWood);
    addBox(g, 0.96, 0.16, 1.85, w / 2 + 0.38, 0.95, -0.2, sharedMats.std('#a64526'));
    // Stone chimney
    addBox(g, 0.62, 2.15, 0.62, 1.22, 2.6, -0.58, stone);
    return g;
  }

  // Tier 3: Manor alkimia dua sayap beratap sabak biru & terakota + rumah kaca + lentera kristal sian
  const slateRoof = '#3e5c78';
  const slateTrim = '#263c52';
  const cyanCrystal = sharedMats.glow('manor_crystal', '#7ff5ff', '#00cce6', 1.2);
  const glass = sharedMats.std('#bfeaf5', { transparent: true, opacity: 0.48 });

  // Main left/center stone ground floor + cream half-timber upper floor
  addBox(g, w + 0.2, 1.25, d + 0.1, -0.25, 0, 0, stone);
  addBox(g, w + 0.05, 1.85, d - 0.1, -0.25, 1.25, 0, plaster);
  for (const bx of [-2.15, -1.1, 0.55, 1.62]) {
    addBox(g, 0.16, 1.9, d - 0.04, bx, 1.25, 0, darkWood);
  }
  addBox(g, w + 0.12, 0.18, d, -0.25, 2.2, 0, darkWood);

  // Main blue slate stepped gable roof
  addGableRoof(g, w + 0.3, 2.1, d + 0.18, 3.1, slateRoof, slateTrim);

  // Central terracotta cross-gable wing projecting slightly forward
  addBox(g, 1.85, 1.35, 1.15, 0.25, 0, d / 2 - 0.15, stone);
  addBox(g, 1.75, 2.15, 1.05, 0.25, 1.35, d / 2 - 0.15, plaster);
  addBox(g, 0.16, 2.15, 1.1, -0.58, 1.35, d / 2 - 0.15, darkWood);
  addBox(g, 0.16, 2.15, 1.1, 1.08, 1.35, d / 2 - 0.15, darkWood);
  addGableRoof(g, 2.0, 1.45, 1.25, 3.5, '#c25a34', '#7a341d');

  // Front arched door & glowing manor windows
  addBox(g, 1.55, 0.26, 0.72, 0.25, 0, d / 2 + 0.62, darkStone);
  addBox(g, 0.96, 1.42, 0.2, 0.25, 0.26, d / 2 + 0.38, wood);
  tagGlow(addBox(g, 0.8, 0.68, 0.18, 0.25, 2.05, d / 2 + 0.38, winMat), 0.45, 2.5);
  tagGlow(addBox(g, 0.65, 0.62, 0.16, -1.35, 0.72, d / 2 + 0.02, winMat), 0.4, 2.3);
  tagGlow(addBox(g, 0.65, 0.62, 0.16, -1.35, 1.95, d / 2 - 0.04, winMat), 0.4, 2.3);

  // Attached glasshouse / greenhouse wing on the right side
  const ghX = w / 2 + 0.75;
  addBox(g, 1.65, 0.45, d - 0.3, ghX, 0, -0.05, stone);
  addBox(g, 1.48, 1.75, d - 0.48, ghX, 0.45, -0.05, glass);
  // Greenhouse framing posts & roof ridge
  for (const gx of [-0.72, 0.72]) {
    addBox(g, 0.1, 1.85, 0.1, ghX + gx, 0.45, d / 2 - 0.28, sharedMats.std('#dfe8e6'));
    addBox(g, 0.1, 1.85, 0.1, ghX + gx, 0.45, -d / 2 + 0.18, sharedMats.std('#dfe8e6'));
  }
  addGableRoof(g, 1.68, 0.72, d - 0.35, 2.2, '#8fd1e0', '#508291');
  // Lush plants visible inside glasshouse
  addBox(g, 0.72, 0.56, 0.72, ghX - 0.15, 0.45, -0.2, sharedMats.std('#478f4b'));
  addBox(g, 0.55, 0.85, 0.55, ghX + 0.28, 0.45, 0.25, sharedMats.std('#62bd5b'));

  // Double chimneys
  addBox(g, 0.58, 2.35, 0.58, -1.45, 3.1, -0.58, stone);
  addBox(g, 0.52, 1.95, 0.52, 0.95, 3.4, -0.68, stone);

  // Two cyan crystal lanterns flanking the manor entrance
  for (const lx of [-1.2, 1.7]) {
    addBox(g, 0.2, 1.15, 0.2, lx, 0, d / 2 + 0.78, darkStone);
    const orb = addBox(g, 0.32, 0.46, 0.32, lx, 1.15, d / 2 + 0.78, cyanCrystal);
    tagGlow(orb, 1.0, 2.8);
  }
  return g;
}

export function buildOutdoorAlchemyBench3D(): THREE.Group {
  const g = new THREE.Group();
  const darkWood = sharedMats.std('#4a311f');
  const wood = sharedMats.std('#8c5b34');
  // Table legs & top
  addBox(g, 1.32, 0.68, 0.76, 0, 0, 0, darkWood);
  addBox(g, 1.46, 0.12, 0.88, 0, 0.68, 0, wood);
  // Cloth awning canopy poles & roof
  addBox(g, 0.1, 1.85, 0.1, -0.62, 0, -0.32, darkWood);
  addBox(g, 0.1, 1.85, 0.1, 0.62, 0, -0.32, darkWood);
  addBox(g, 1.62, 0.12, 1.05, 0, 1.82, 0, sharedMats.std('#e5d6b8'));
  addBox(g, 1.66, 0.08, 0.18, 0, 1.74, 0.52, sharedMats.std('#c25a34'));
  // Mortar & glowing potion bottles
  addBox(g, 0.28, 0.2, 0.28, -0.38, 0.8, 0.08, sharedMats.std('#9e9a92'));
  const pPink = addBox(g, 0.18, 0.32, 0.18, 0.06, 0.8, -0.1, sharedMats.glow('bench_pink', '#ff70b8', '#ff2288', 0.8));
  const pCyan = addBox(g, 0.18, 0.36, 0.18, 0.34, 0.8, 0.06, sharedMats.glow('bench_cyan', '#6cf0ff', '#00b8e6', 0.8));
  const pGreen = addBox(g, 0.16, 0.26, 0.16, 0.52, 0.8, -0.16, sharedMats.glow('bench_green', '#7aff8c', '#22cc44', 0.8));
  tagGlow(pPink, 0.5, 1.6);
  tagGlow(pCyan, 0.5, 1.6);
  tagGlow(pGreen, 0.5, 1.6);
  return g;
}

export function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData?.shared && mesh.geometry.dispose) {
      mesh.geometry.dispose();
    }
  });
}
