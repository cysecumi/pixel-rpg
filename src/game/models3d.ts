import * as THREE from 'three';
import type { BuildingDef, FurnitureId, IngredientId, PuzzleEntity, ResourceNodeDef, StationDef } from './types';

// Shared cached material helpers to keep draw state crisp and lightweight
class MaterialBank {
  private map = new Map<string, THREE.Material>();

  std(
    color: string,
    opts?: { roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number; transparent?: boolean; opacity?: number }
  ): THREE.MeshStandardMaterial {
    const k = `std_${color}_${opts?.roughness ?? 0.85}_${opts?.metalness ?? 0.0}_${opts?.emissive ?? ''}_${opts?.emissiveIntensity ?? 0}_${opts?.transparent ? 't' : 'o'}_${opts?.opacity ?? 1}`;
    let m = this.map.get(k) as THREE.MeshStandardMaterial | undefined;
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color,
        roughness: opts?.roughness ?? 0.85,
        metalness: opts?.metalness ?? 0.0,
        emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
        emissiveIntensity: opts?.emissiveIntensity ?? 0,
        transparent: opts?.transparent ?? false,
        opacity: opts?.opacity ?? 1,
      });
      this.map.set(k, m);
    }
    return m;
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
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

function addCyl(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  segs: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addWindowMat(): THREE.MeshStandardMaterial {
  // Unique emissive material per glowing window slot isn't needed; tag mesh for night intensity scaling
  return new THREE.MeshStandardMaterial({
    color: '#ffe59c',
    emissive: new THREE.Color('#ffbd4a'),
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.1,
  });
}

function tagGlow(mesh: THREE.Mesh, dayIntensity: number, nightIntensity: number) {
  mesh.userData.glow = { day: dayIntensity, night: nightIntensity };
  return mesh;
}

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
  const roofMat = sharedMats.std(color, { roughness: 0.78 });
  const trimMat = sharedMats.std(trimColor, { roughness: 0.85 });
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    const lw = w + 0.4 - t * 0.15;
    const ld = d + 0.55 - t * (d * 0.85);
    addBox(parent, lw, h / layers + 0.04, ld, 0, baseY + t * h, 0, i === 0 ? trimMat : roofMat);
  }
  addBox(parent, w + 0.45, 0.2, 0.36, 0, baseY + h, 0, trimMat);
}

export function buildBuilding3D(b: BuildingDef, houseLevel: 1 | 2 | 3 = 1): THREE.Group {
  const g = new THREE.Group();
  const w = b.w;
  const d = b.h;
  const stone = sharedMats.std('#a8a095', { roughness: 0.92 });
  const darkStone = sharedMats.std('#6e685f', { roughness: 0.94 });
  const plaster = sharedMats.std('#f2e6cf', { roughness: 0.88 });
  const wood = sharedMats.std('#7a5032', { roughness: 0.82 });
  const darkWood = sharedMats.std('#4a2e1a', { roughness: 0.88 });
  const gold = sharedMats.std('#e5b34c', { roughness: 0.35, metalness: 0.65 });
  const winMat = addWindowMat();

  switch (b.kind) {
    case 'apothecary': {
      addBox(g, w - 0.15, 0.4, d - 0.15, 0, 0, 0, darkStone);
      addBox(g, w - 0.2, 2.2, d - 0.2, 0, 0.4, 0, plaster);
      // Timber framing corners
      addBox(g, 0.24, 2.25, 0.24, -(w - 0.25) / 2, 0.4, -(d - 0.25) / 2, darkWood);
      addBox(g, 0.24, 2.25, 0.24, (w - 0.25) / 2, 0.4, -(d - 0.25) / 2, darkWood);
      addBox(g, 0.24, 2.25, 0.24, -(w - 0.25) / 2, 0.4, (d - 0.25) / 2, darkWood);
      addBox(g, 0.24, 2.25, 0.24, (w - 0.25) / 2, 0.4, (d - 0.25) / 2, darkWood);
      addBox(g, 0.9, 1.35, 0.18, 0, 0.4, d / 2 - 0.08, wood);
      tagGlow(addBox(g, 0.65, 0.65, 0.16, -w / 3.4, 1.15, d / 2 - 0.06, winMat, false), 0.3, 1.9);
      tagGlow(addBox(g, 0.65, 0.65, 0.16, w / 3.4, 1.15, d / 2 - 0.06, winMat, false), 0.3, 1.9);
      addGableRoof(g, w, 1.65, d, 2.55, '#356b59', '#23473b');
      addBox(g, 0.65, 1.5, 0.65, w * 0.28, 2.7, -d * 0.15, stone);
      // Hanging potion sign
      addBox(g, 0.12, 0.12, 0.7, 0.95, 2.0, d / 2 + 0.25, darkWood);
      tagGlow(
        addCyl(g, 0.14, 0.18, 0.26, 8, 0.95, 1.58, d / 2 + 0.5, sharedMats.std('#52c7a5', { emissive: '#38f0b8', emissiveIntensity: 0.45 })),
        0.4,
        1.5
      );
      break;
    }

    case 'bakery': {
      addBox(g, w - 0.1, 0.35, d - 0.1, 0, 0, 0, stone);
      addBox(g, w - 0.2, 2.1, d - 0.2, 0, 0.35, 0, sharedMats.std('#f7ebd4', { roughness: 0.88 }));
      addBox(g, 0.95, 1.35, 0.16, 0, 0.35, d / 2 - 0.08, wood);
      addBox(g, w - 0.5, 0.26, 0.7, 0, 1.85, d / 2 + 0.15, sharedMats.std('#c94d3a', { roughness: 0.75 }));
      tagGlow(addBox(g, 0.8, 0.6, 0.16, -w * 0.28, 1.05, d / 2 - 0.06, winMat, false), 0.35, 2.0);
      tagGlow(addBox(g, 0.8, 0.6, 0.16, w * 0.28, 1.05, d / 2 - 0.06, winMat, false), 0.35, 2.0);
      addGableRoof(g, w, 1.55, d, 2.45, '#b85037', '#6e2d1d');
      addBox(g, 0.8, 1.75, 0.8, -w * 0.3, 2.55, -d * 0.18, sharedMats.std('#9e523a', { roughness: 0.9 }));
      break;
    }

    case 'greenhouse': {
      addBox(g, w - 0.1, 0.65, d - 0.1, 0, 0, 0, stone);
      const glass = sharedMats.std('#bfeaf5', { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.52 });
      addBox(g, w - 0.3, 1.7, d - 0.3, 0, 0.65, 0, glass, false);
      // Interior greenery
      addBox(g, w * 0.55, 0.6, d * 0.45, -0.35, 0.65, 0, sharedMats.std('#478f4b', { roughness: 0.9 }), false);
      addBox(g, 0.5, 0.85, 0.5, 0.75, 0.65, -0.2, sharedMats.std('#5fa852', { roughness: 0.9 }), false);
      // Frame ribs
      for (const sx of [-1, 0, 1]) {
        addBox(g, 0.12, 2.2, d - 0.15, sx * ((w - 0.3) / 2), 0.65, 0, sharedMats.std('#d9e2e0', { roughness: 0.4, metalness: 0.5 }));
      }
      addGableRoof(g, w - 0.1, 0.95, d - 0.1, 2.35, '#89c9db', '#507c8a');
      tagGlow(addCyl(g, 0.14, 0.14, 0.22, 6, 0, 1.75, 0, winMat, false), 0.3, 2.2);
      break;
    }

    case 'windmill': {
      addCyl(g, w * 0.32, w * 0.46, 4.6, 8, 0, 0, 0, plaster);
      addCyl(g, w * 0.48, w * 0.52, 0.8, 8, 0, 0, 0, stone);
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(w * 0.44, 1.5, 8),
        sharedMats.std('#9e4b36', { roughness: 0.82 })
      );
      cone.position.set(0, 5.3, 0);
      cone.castShadow = true;
      g.add(cone);
      addBox(g, 0.85, 1.2, 0.35, 0, 0.1, w * 0.44, wood);
      tagGlow(addBox(g, 0.45, 0.55, 0.2, 0, 2.7, w * 0.36, winMat, false), 0.25, 1.8);
      // Rotating sails pivot!
      const sails = new THREE.Group();
      sails.position.set(0, 3.85, w * 0.46);
      const sailCanvas = sharedMats.std('#faf0d7', { roughness: 0.85 });
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        addBox(arm, 0.16, 2.55, 0.1, 0, 0, 0, darkWood);
        addBox(arm, 0.68, 2.05, 0.05, 0.42, 0.42, 0.05, sailCanvas, false);
        sails.add(arm);
      }
      addCyl(sails, 0.22, 0.22, 0.32, 8, 0, -0.11, 0, darkWood).rotation.x = Math.PI / 2;
      g.add(sails);
      g.userData.windmillSails = sails;
      break;
    }

    case 'fountain':
    case 'royal_fountain': {
      const isRoyal = b.kind === 'royal_fountain';
      const r = Math.min(w, d) * 0.48;
      addCyl(g, r, r * 1.06, 0.55, 12, 0, 0, 0, isRoyal ? sharedMats.std('#e0d8c8', { roughness: 0.7 }) : stone);
      addCyl(
        g,
        r * 0.84,
        r * 0.84,
        0.1,
        12,
        0,
        0.46,
        0,
        sharedMats.std(isRoyal ? '#52bce8' : '#4fa8d9', { roughness: 0.15, metalness: 0.2, emissive: '#226688', emissiveIntensity: 0.15 }),
        false
      );
      addCyl(g, 0.25, 0.35, 1.35, 8, 0, 0.45, 0, isRoyal ? gold : stone);
      addCyl(g, 0.6, 0.22, 0.28, 10, 0, 1.35, 0, isRoyal ? sharedMats.std('#ece4d4') : stone);
      const topOrb = new THREE.Mesh(
        new THREE.OctahedronGeometry(isRoyal ? 0.28 : 0.2, 0),
        new THREE.MeshStandardMaterial({
          color: isRoyal ? '#7ce3ff' : '#9ee5ff',
          emissive: new THREE.Color('#4cc8ff'),
          emissiveIntensity: 0.65,
          roughness: 0.15,
        })
      );
      topOrb.position.set(0, 1.95, 0);
      tagGlow(topOrb, 0.55, 1.9);
      g.add(topOrb);
      break;
    }

    case 'shrine_arch': {
      const pillarH = 3.2;
      addBox(g, 0.65, pillarH, 0.65, -w * 0.36, 0, 0, stone);
      addBox(g, 0.65, pillarH, 0.65, w * 0.36, 0, 0, stone);
      addBox(g, w * 0.96, 0.55, 0.85, 0, pillarH - 0.1, 0, stone);
      addBox(g, w * 1.06, 0.26, 1.05, 0, pillarH + 0.45, 0, darkStone);
      // Glowing sun crest
      const crest = addCyl(g, 0.42, 0.42, 0.22, 12, 0, pillarH - 0.15, 0.38, sharedMats.std('#ffd859', { emissive: '#ffaa22', emissiveIntensity: 0.65, metalness: 0.55 }));
      crest.rotation.x = Math.PI / 2;
      tagGlow(crest, 0.55, 1.7);
      break;
    }

    case 'player_house': {
      const lv = houseLevel;
      const wallH = lv === 1 ? 2.0 : lv === 2 ? 2.45 : 3.05;
      const roofCol = lv === 1 ? '#b05a3b' : lv === 2 ? '#3d705c' : '#5e4282';
      const wallCol = lv === 3 ? '#fff3dc' : plaster;
      const matWall = typeof wallCol === 'string' ? sharedMats.std(wallCol, { roughness: 0.85 }) : wallCol;

      // Stone foundation
      addBox(g, w - 0.05, 0.42, d - 0.05, 0, 0, 0, darkStone);
      // Main body
      addBox(g, w - 0.25, wallH, d - 0.25, 0, 0.42, 0, matWall);
      // Porch overhang & steps
      addBox(g, 1.5, 0.22, 0.7, 0, 0, d / 2 + 0.22, wood);
      addBox(g, 0.95, 1.4, 0.18, 0, 0.42, d / 2 - 0.08, wood);
      // Glowing windows
      tagGlow(addBox(g, 0.72, 0.62, 0.16, -w * 0.3, 1.15, d / 2 - 0.07, winMat, false), 0.35, 2.2);
      tagGlow(addBox(g, 0.72, 0.62, 0.16, w * 0.3, 1.15, d / 2 - 0.07, winMat, false), 0.35, 2.2);
      // Roof
      addGableRoof(g, w, lv === 1 ? 1.5 : 1.95, d, 0.42 + wallH, roofCol, '#3d281a');
      // Chimney
      addBox(g, 0.6, 1.65 + (lv - 1) * 0.35, 0.6, w * 0.3, 0.42 + wallH, -d * 0.18, stone);
      // Lv.2+ porch flower boxes & dormer
      if (lv >= 2) {
        addBox(g, 0.9, 0.24, 0.32, -w * 0.3, 0.85, d / 2 + 0.08, darkWood);
        addBox(g, 0.9, 0.24, 0.32, w * 0.3, 0.85, d / 2 + 0.08, darkWood);
        addBox(g, 1.35, 0.85, 0.95, 0, 0.42 + wallH + 0.35, d * 0.22, matWall);
        tagGlow(addBox(g, 0.6, 0.5, 0.15, 0, 0.42 + wallH + 0.52, d * 0.22 + 0.46, winMat, false), 0.35, 2.2);
      }
      // Lv.3 side alchemy turret with glowing lantern peak!
      if (lv >= 3) {
        addCyl(g, 0.82, 0.9, 4.4, 8, -w * 0.46, 0, 0, matWall);
        const tRoof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.55, 8), sharedMats.std('#422b61', { roughness: 0.72 }));
        tRoof.position.set(-w * 0.46, 5.15, 0);
        tRoof.castShadow = true;
        g.add(tRoof);
        tagGlow(
          addBox(g, 0.36, 0.36, 0.36, -w * 0.46, 5.95, 0, sharedMats.std('#ffe582', { emissive: '#ffbe3d', emissiveIntensity: 0.9 })),
          0.6,
          2.6
        );
      }
      break;
    }

    case 'echo_well': {
      addCyl(g, 0.95, 1.0, 0.85, 10, 0, 0, 0, stone);
      const echoWater = addCyl(
        g,
        0.74,
        0.74,
        0.1,
        10,
        0,
        0.72,
        0,
        new THREE.MeshStandardMaterial({
          color: '#9e72f0',
          emissive: new THREE.Color('#8748ff'),
          emissiveIntensity: 0.65,
          roughness: 0.2,
        }),
        false
      );
      tagGlow(echoWater, 0.45, 1.6);
      addBox(g, 0.16, 1.85, 0.16, -0.82, 0.8, 0, darkWood);
      addBox(g, 0.16, 1.85, 0.16, 0.82, 0.8, 0, darkWood);
      addGableRoof(g, 2.0, 0.75, 1.55, 2.55, '#594170', '#38254a');
      break;
    }

    case 'mirror_pedestal': {
      addCyl(g, 0.55, 0.68, 0.95, 8, 0, 0, 0, sharedMats.std('#b8b2a6'));
      addBox(g, 0.7, 0.7, 0.18, 0, 0.95, 0, gold);
      break;
    }

    case 'castle_keep': {
      const marble = sharedMats.std('#f2ece0', { roughness: 0.78 });
      const navyRoof = sharedMats.std('#2a4575', { roughness: 0.72 });
      // Main bastion
      addBox(g, w - 0.2, 4.6, d - 0.2, 0, 0, 0, marble);
      // Crenellations
      for (let i = -3; i <= 3; i++) {
        addBox(g, 0.55, 0.55, 0.55, i * (w / 7.5), 4.6, d / 2 - 0.35, marble);
        addBox(g, 0.55, 0.55, 0.55, i * (w / 7.5), 4.6, -d / 2 + 0.35, marble);
      }
      // Corner towers
      const towerPos = [
        [-w * 0.44, -d * 0.36],
        [w * 0.44, -d * 0.36],
        [-w * 0.44, d * 0.36],
        [w * 0.44, d * 0.36],
      ];
      for (const [tx, tz] of towerPos) {
        addCyl(g, 1.05, 1.15, 6.2, 8, tx, 0, tz, marble);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.32, 2.5, 8), navyRoof);
        spire.position.set(tx, 7.45, tz);
        spire.castShadow = true;
        g.add(spire);
        addBox(g, 0.22, 0.55, 0.22, tx, 8.7, tz, gold);
      }
      // Central grand keep tower
      addBox(g, w * 0.42, 7.0, d * 0.44, 0, 0, -0.2, marble);
      const midRoof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.34, 3.0, 4), navyRoof);
      midRoof.position.set(0, 8.5, -0.2);
      midRoof.rotation.y = Math.PI / 4;
      midRoof.castShadow = true;
      g.add(midRoof);
      // Grand arched gate & banners
      addBox(g, 1.9, 2.4, 0.35, 0, 0, d / 2 - 0.05, darkWood);
      addBox(g, 0.55, 2.2, 0.14, -2.0, 1.8, d / 2 + 0.04, sharedMats.std('#b83030', { roughness: 0.78 }));
      addBox(g, 0.55, 2.2, 0.14, 2.0, 1.8, d / 2 + 0.04, sharedMats.std('#b83030', { roughness: 0.78 }));
      // Glowing arched windows
      for (const wx of [-2.8, 2.8]) {
        tagGlow(addBox(g, 0.65, 1.1, 0.2, wx, 2.4, d / 2 - 0.05, winMat, false), 0.35, 2.2);
      }
      tagGlow(addBox(g, 0.9, 1.2, 0.2, 0, 5.2, d * 0.22 - 0.1, winMat, false), 0.35, 2.4);
      break;
    }

    case 'clock_tower': {
      addBox(g, w - 0.15, 6.2, d - 0.15, 0, 0, 0, stone);
      addBox(g, w + 0.05, 0.45, d + 0.05, 0, 4.1, 0, darkStone);
      // Glowing clock face on front/back/sides
      const clockMat = new THREE.MeshStandardMaterial({
        color: '#fff9e6',
        emissive: new THREE.Color('#ffd97a'),
        emissiveIntensity: 0.45,
        roughness: 0.3,
      });
      const faceF = addCyl(g, 0.68, 0.68, 0.14, 12, 0, 5.1, d / 2 - 0.02, clockMat, false);
      faceF.rotation.x = Math.PI / 2;
      tagGlow(faceF, 0.4, 2.1);
      addBox(g, 0.08, 0.48, 0.08, 0, 5.15, d / 2 + 0.07, darkWood, false);
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(w * 0.65, 2.4, 4),
        sharedMats.std('#2a4575', { roughness: 0.72 })
      );
      spire.position.set(0, 7.4, 0);
      spire.rotation.y = Math.PI / 4;
      spire.castShadow = true;
      g.add(spire);
      addBox(g, 0.18, 0.5, 0.18, 0, 8.6, 0, gold);
      break;
    }

    case 'guild_hall': {
      addBox(g, w - 0.15, 0.5, d - 0.15, 0, 0, 0, darkStone);
      addBox(g, w - 0.25, 2.9, d - 0.25, 0, 0.5, 0, plaster);
      addBox(g, 1.35, 1.7, 0.22, 0, 0.5, d / 2 - 0.08, darkWood);
      tagGlow(addBox(g, 0.85, 0.85, 0.16, -w * 0.3, 1.5, d / 2 - 0.06, winMat, false), 0.35, 2.0);
      tagGlow(addBox(g, 0.85, 0.85, 0.16, w * 0.3, 1.5, d / 2 - 0.06, winMat, false), 0.35, 2.0);
      addGableRoof(g, w, 1.9, d, 3.4, '#8f3a32', '#52201b');
      addBox(g, 0.5, 1.6, 0.12, -1.25, 1.0, d / 2 + 0.04, gold);
      addBox(g, 0.5, 1.6, 0.12, 1.25, 1.0, d / 2 + 0.04, gold);
      break;
    }

    case 'market_stall_red':
    case 'market_stall_blue':
    case 'market_stall_gold': {
      const awningCol =
        b.kind === 'market_stall_red'
          ? '#c9433a'
          : b.kind === 'market_stall_blue'
          ? '#3b73a8'
          : '#d99e26';
      // Wooden counter
      addBox(g, w - 0.2, 0.82, d - 0.3, 0, 0, 0.1, wood);
      addBox(g, w - 0.1, 0.14, d - 0.15, 0, 0.82, 0.1, sharedMats.std('#c99562', { roughness: 0.78 }));
      // 4 posts
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBox(g, 0.14, 2.1, 0.14, sx * (w / 2 - 0.2), 0, sz * (d / 2 - 0.2), darkWood);
        }
      }
      // Striped canopy roof
      const stripes = 5;
      for (let i = 0; i < stripes; i++) {
        const sw = w / stripes;
        const m = sharedMats.std(i % 2 === 0 ? awningCol : '#fff5df', { roughness: 0.8 });
        const panel = addBox(g, sw + 0.02, 0.14, d + 0.28, -w / 2 + sw * (i + 0.5), 2.02, 0.04, m);
        panel.rotation.x = 0.2;
      }
      // Goods on counter
      addBox(g, 0.38, 0.25, 0.35, -0.55, 0.96, 0.1, sharedMats.std('#d96846'));
      addBox(g, 0.38, 0.22, 0.35, 0.0, 0.96, 0.1, sharedMats.std('#63ab58'));
      addBox(g, 0.38, 0.28, 0.35, 0.55, 0.96, 0.1, sharedMats.std('#f0c050'));
      // Mini hanging glowing lantern
      tagGlow(
        addBox(g, 0.22, 0.28, 0.22, w / 2 - 0.22, 1.55, d / 2 - 0.1, sharedMats.std('#ffdf7a', { emissive: '#ffaa28', emissiveIntensity: 0.7 })),
        0.55,
        2.6
      );
      break;
    }

    case 'ranger_cabin': {
      addBox(g, w - 0.15, 0.3, d - 0.15, 0, 0, 0, darkStone);
      addBox(g, w - 0.2, 2.0, d - 0.2, 0, 0.3, 0, sharedMats.std('#6b472b', { roughness: 0.9 }));
      addBox(g, 0.8, 1.25, 0.16, 0, 0.3, d / 2 - 0.08, darkWood);
      tagGlow(addBox(g, 0.65, 0.55, 0.16, w * 0.28, 1.0, d / 2 - 0.06, winMat, false), 0.35, 2.0);
      addGableRoof(g, w, 1.45, d, 2.3, '#3b5c42', '#263d2b');
      addBox(g, 0.52, 1.35, 0.52, -w * 0.28, 2.4, -d * 0.18, stone);
      break;
    }
  }
  return g;
}

export function buildLantern3D(): THREE.Group {
  const g = new THREE.Group();
  const iron = sharedMats.std('#353a42', { roughness: 0.55, metalness: 0.7 });
  addCyl(g, 0.14, 0.2, 0.26, 6, 0, 0, 0, iron);
  addCyl(g, 0.06, 0.09, 2.0, 6, 0, 0.24, 0, iron);
  addBox(g, 0.42, 0.07, 0.07, 0.16, 2.15, 0, iron);
  const flame = addBox(
    g,
    0.24,
    0.32,
    0.24,
    0.32,
    1.76,
    0,
    new THREE.MeshStandardMaterial({
      color: '#ffe599',
      emissive: new THREE.Color('#ffaa33'),
      emissiveIntensity: 0.65,
      roughness: 0.2,
    }),
    false
  );
  tagGlow(flame, 0.45, 3.2);
  addBox(g, 0.34, 0.08, 0.34, 0.32, 2.08, 0, iron);
  return g;
}

export function buildMerchantWagon3D(): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMats.std('#7a4b2a', { roughness: 0.85 });
  const darkWood = sharedMats.std('#472a16', { roughness: 0.9 });
  const crimson = sharedMats.std('#b83030', { roughness: 0.8 });
  const gold = sharedMats.std('#f0be4a', { roughness: 0.4, metalness: 0.55 });
  // Wheels
  for (const sx of [-1.05, 1.05]) {
    for (const sz of [-0.72, 0.72]) {
      const wheel = addCyl(g, 0.46, 0.46, 0.16, 10, sx, 0.46, sz, darkWood);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.y = 0.46;
    }
  }
  // Wagon bed
  addBox(g, 2.55, 0.65, 1.45, 0, 0.46, 0, wood);
  addBox(g, 2.65, 0.12, 1.55, 0, 1.08, 0, gold);
  // Arched canopy
  const canopy = addCyl(g, 0.82, 0.82, 2.5, 10, 0, 1.45, 0, crimson);
  canopy.rotation.z = Math.PI / 2;
  canopy.scale.set(1, 1, 0.95);
  // Stripes
  addBox(g, 0.35, 0.9, 1.52, -0.7, 1.2, 0, gold, false);
  addBox(g, 0.35, 0.9, 1.52, 0.7, 1.2, 0, gold, false);
  // Glowing wagon lantern
  tagGlow(
    addBox(
      g,
      0.24,
      0.3,
      0.24,
      1.32,
      1.15,
      0.55,
      new THREE.MeshStandardMaterial({
        color: '#ffe89e',
        emissive: new THREE.Color('#ffaa28'),
        emissiveIntensity: 0.9,
      }),
      false
    ),
    0.7,
    3.0
  );
  return g;
}

export function buildStation3D(st: StationDef): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#a69f93', { roughness: 0.9 });
  const darkStone = sharedMats.std('#5c574f', { roughness: 0.94 });
  const wood = sharedMats.std('#7d5232', { roughness: 0.85 });
  const darkWood = sharedMats.std('#472c18', { roughness: 0.88 });
  const iron = sharedMats.std('#3f464f', { roughness: 0.5, metalness: 0.72 });
  const gold = sharedMats.std('#f0c050', { roughness: 0.35, metalness: 0.65 });

  switch (st.kind) {
    case 'cauldron':
    case 'master_cauldron': {
      const isMaster = st.kind === 'master_cauldron';
      addCyl(g, 0.42, 0.48, 0.14, 8, 0, 0, 0, darkStone);
      addCyl(g, 0.4, 0.34, 0.52, 10, 0, 0.18, 0, iron);
      addCyl(g, 0.43, 0.43, 0.09, 10, 0, 0.66, 0, iron);
      const brew = new THREE.MeshStandardMaterial({
        color: isMaster ? '#ff78d4' : '#52f0b8',
        emissive: new THREE.Color(isMaster ? '#d633a8' : '#1fcf8f'),
        emissiveIntensity: 0.85,
        roughness: 0.18,
      });
      tagGlow(addCyl(g, 0.34, 0.34, 0.06, 10, 0, 0.69, 0, brew, false), 0.75, 2.2);
      const ember = new THREE.MeshStandardMaterial({
        color: '#ff963b',
        emissive: new THREE.Color('#ff5500'),
        emissiveIntensity: 1.2,
      });
      tagGlow(addBox(g, 0.32, 0.12, 0.32, 0, 0.06, 0, ember, false), 0.9, 2.4);
      break;
    }

    case 'alembic': {
      addBox(g, 0.88, 0.68, 0.62, 0, 0, 0, wood);
      addCyl(g, 0.18, 0.24, 0.48, 8, -0.18, 0.68, 0, gold);
      const flask = new THREE.MeshStandardMaterial({
        color: '#63d8ff',
        emissive: new THREE.Color('#2ea8ff'),
        emissiveIntensity: 0.65,
        roughness: 0.15,
      });
      tagGlow(addCyl(g, 0.16, 0.2, 0.4, 8, 0.22, 0.68, 0, flask, false), 0.5, 2.0);
      break;
    }

    case 'shrine_basin': {
      addCyl(g, 0.72, 0.82, 0.72, 10, 0, 0, 0, sharedMats.std('#e8dfc8'));
      addCyl(g, 0.68, 0.68, 0.14, 10, 0, 0.64, 0, gold);
      const pool = new THREE.MeshStandardMaterial({
        color: '#ffd966',
        emissive: new THREE.Color('#ffa822'),
        emissiveIntensity: 0.9,
      });
      tagGlow(addCyl(g, 0.52, 0.52, 0.08, 10, 0, 0.74, 0, pool, false), 0.8, 2.4);
      break;
    }

    case 'waystone': {
      addCyl(g, 0.52, 0.6, 0.24, 6, 0, 0, 0, darkStone);
      addBox(g, 0.46, 1.38, 0.34, 0, 0.24, 0, stone);
      const crystalMat = new THREE.MeshStandardMaterial({
        color: '#6ce8ff',
        emissive: new THREE.Color('#2eb8ff'),
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.2,
      });
      const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), crystalMat);
      diamond.position.set(0, 1.98, 0);
      tagGlow(diamond, 0.8, 2.5);
      g.add(diamond);
      g.userData.floatCrystal = diamond;
      break;
    }

    case 'signpost':
    case 'house_sign': {
      addBox(g, 0.16, 1.25, 0.16, 0, 0, 0, darkWood);
      addBox(g, 0.88, 0.46, 0.12, 0, 0.82, 0.06, sharedMats.std('#d9b679', { roughness: 0.85 }));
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
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addBox(g, 0.26, 0.2, 0.26, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, darkStone);
      }
      addBox(g, 0.65, 0.12, 0.16, 0, 0.08, 0, darkWood).rotation.y = 0.6;
      addBox(g, 0.65, 0.12, 0.16, 0, 0.08, 0, darkWood).rotation.y = -0.6;
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.72, 6),
        new THREE.MeshStandardMaterial({
          color: '#ffdf6b',
          emissive: new THREE.Color('#ff6e14'),
          emissiveIntensity: 1.5,
          roughness: 0.2,
        })
      );
      flame.position.set(0, 0.46, 0);
      tagGlow(flame, 1.2, 3.0);
      g.add(flame);
      g.userData.flame = flame;
      break;
    }

    case 'mirror_receptor': {
      addCyl(g, 0.46, 0.54, 0.65, 8, 0, 0, 0, stone);
      const spire = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({
          color: '#9ee8ff',
          emissive: new THREE.Color('#ffd859'),
          emissiveIntensity: 0.5,
        })
      );
      spire.position.set(0, 1.15, 0);
      tagGlow(spire, 0.5, 1.8);
      g.add(spire);
      break;
    }

    case 'royal_banner': {
      addCyl(g, 0.06, 0.08, 2.75, 6, 0, 0, 0, darkWood);
      addBox(g, 0.16, 0.22, 0.16, 0, 2.75, 0, gold);
      const flag = addBox(g, 0.72, 0.52, 0.05, 0.38, 2.15, 0, sharedMats.std('#b83030', { roughness: 0.78 }), false);
      g.userData.banner = flag;
      break;
    }

    case 'city_shop': {
      // Glowing golden trade rug + brass bell post right beside stall corner
      addBox(g, 0.85, 0.06, 0.85, 0, 0, 0, sharedMats.std('#d9a432', { roughness: 0.75 }), false);
      addCyl(g, 0.06, 0.09, 0.95, 6, -0.35, 0, -0.3, darkWood);
      tagGlow(
        addCyl(
          g,
          0.14,
          0.18,
          0.22,
          8,
          -0.35,
          0.88,
          -0.3,
          new THREE.MeshStandardMaterial({
            color: '#ffd959',
            emissive: new THREE.Color('#ffaa22'),
            emissiveIntensity: 0.65,
            metalness: 0.7,
            roughness: 0.25,
          }),
          false
        ),
        0.5,
        2.1
      );
      break;
    }

    case 'lighthouse': {
      // Grand red-and-white striped coastal Lighthouse with rotating golden beam!
      addCyl(g, 1.65, 1.95, 0.9, 10, 0, 0, 0, darkStone);
      const white = sharedMats.std('#f7f2e8', { roughness: 0.75 });
      const red = sharedMats.std('#c93b32', { roughness: 0.75 });
      addCyl(g, 1.25, 1.5, 1.9, 10, 0, 0.9, 0, white);
      addCyl(g, 1.08, 1.25, 1.6, 10, 0, 2.8, 0, red);
      addCyl(g, 0.92, 1.08, 1.6, 10, 0, 4.4, 0, white);
      addCyl(g, 0.78, 0.92, 1.5, 10, 0, 6.0, 0, red);
      // Balcony
      addCyl(g, 1.15, 1.05, 0.26, 10, 0, 7.5, 0, darkStone);
      // Glowing lantern room
      const beacon = new THREE.MeshStandardMaterial({
        color: '#fff6b5',
        emissive: new THREE.Color('#ffbe33'),
        emissiveIntensity: 1.4,
        roughness: 0.1,
      });
      tagGlow(addCyl(g, 0.64, 0.64, 1.0, 10, 0, 7.76, 0, beacon, false), 0.9, 3.8);
      // Cap dome
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.25, 10), red);
      cap.position.set(0, 9.36, 0);
      cap.castShadow = true;
      g.add(cap);
      // Rotating golden light beam cones!
      const beamGroup = new THREE.Group();
      beamGroup.position.set(0, 8.26, 0);
      const beamMat = new THREE.MeshBasicMaterial({
        color: '#ffe582',
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 13, 12, 1, true), beamMat);
      cone1.rotation.z = -Math.PI / 2;
      cone1.position.set(6.5, -0.8, 0);
      cone1.rotation.x = 0.08;
      const cone2 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 13, 12, 1, true), beamMat);
      cone2.rotation.z = Math.PI / 2;
      cone2.position.set(-6.5, -0.8, 0);
      beamGroup.add(cone1, cone2);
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
      addCyl(hull, 0.08, 0.11, 3.4, 6, 0, 0.56, -0.1, darkWood);
      // Billowing mainsail
      const sail = addBox(hull, 0.08, 2.35, 1.85, 0.12, 1.35, -0.25, sharedMats.std('#fffaf0', { roughness: 0.8 }), true, false);
      sail.rotation.y = 0.2;
      addBox(hull, 0.36, 0.24, 0.1, 0, 3.8, -0.1, sharedMats.std('#c93b32'), false);
      g.add(hull);
      g.userData.boat = hull;
      break;
    }

    case 'mine_arch': {
      addBox(g, 0.55, 2.75, 1.05, -1.35, 0, 0, darkWood);
      addBox(g, 0.55, 2.75, 1.05, 1.35, 0, 0, darkWood);
      addBox(g, 3.55, 0.52, 1.2, 0, 2.65, 0, darkWood);
      // Dark tunnel recess
      addBox(g, 2.2, 2.6, 0.72, 0, 0, -0.18, sharedMats.std('#161b24', { roughness: 1 }), false);
      // Glowing cyan crystal clusters flanking entrance
      const cryMat = new THREE.MeshStandardMaterial({
        color: '#7ce3ff',
        emissive: new THREE.Color('#34bfff'),
        emissiveIntensity: 0.8,
        roughness: 0.15,
      });
      const c1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), cryMat);
      c1.position.set(-1.75, 0.65, 0.52);
      c1.scale.set(0.8, 1.5, 0.8);
      tagGlow(c1, 0.7, 2.4);
      const c2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), cryMat);
      c2.position.set(1.75, 0.55, 0.52);
      c2.scale.set(0.8, 1.4, 0.8);
      tagGlow(c2, 0.7, 2.4);
      g.add(c1, c2);
      break;
    }

    case 'torii_gate': {
      const vermilion = sharedMats.std('#d93c2e', { roughness: 0.72 });
      const black = sharedMats.std('#2a2626', { roughness: 0.85 });
      for (const sx of [-1.45, 1.45]) {
        addCyl(g, 0.24, 0.28, 0.55, 8, sx, 0, 0, black);
        addCyl(g, 0.2, 0.22, 3.05, 8, sx, 0.5, 0, vermilion);
      }
      addBox(g, 3.6, 0.26, 0.28, 0, 2.65, 0, vermilion);
      addBox(g, 4.35, 0.34, 0.42, 0, 3.45, 0, vermilion);
      addBox(g, 4.55, 0.18, 0.52, 0, 3.78, 0, black);
      // Center name plaque
      addBox(g, 0.48, 0.7, 0.18, 0, 2.82, 0.12, black);
      addBox(g, 0.12, 0.38, 0.2, 0, 2.98, 0.13, gold);
      break;
    }

    case 'hot_spring': {
      // Steaming bamboo spout + wooden bath bucket resting at pool edge
      addCyl(g, 0.1, 0.12, 1.15, 6, -0.55, 0, -0.35, sharedMats.std('#709950', { roughness: 0.7 }));
      addBox(g, 0.95, 0.14, 0.14, -0.15, 0.92, -0.35, sharedMats.std('#8ab060', { roughness: 0.7 })).rotation.z = -0.12;
      addCyl(g, 0.24, 0.22, 0.32, 8, 0.55, 0, 0.35, sharedMats.std('#d9a96c', { roughness: 0.8 }));
      break;
    }
  }
  return g;
}

export function buildFurniture3D(fid: FurnitureId): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMats.std('#966338', { roughness: 0.82 });
  const darkWood = sharedMats.std('#52331b', { roughness: 0.88 });
  const stone = sharedMats.std('#a69f93', { roughness: 0.9 });
  const cream = sharedMats.std('#fff4df', { roughness: 0.85 });

  switch (fid) {
    case 'wooden_bed': {
      addBox(g, 0.92, 0.34, 0.96, 0, 0, 0, darkWood);
      addBox(g, 0.84, 0.22, 0.88, 0, 0.34, 0, sharedMats.std('#cf5046', { roughness: 0.9 }));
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
      // Small glowing vial
      tagGlow(
        addCyl(g, 0.08, 0.11, 0.24, 6, -0.2, 0.82, 0, sharedMats.std('#63f0c8', { emissive: '#1fcf8f', emissiveIntensity: 0.65 }), false),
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
      addBox(g, 0.88, 0.94, 0.78, 0, 0, 0, sharedMats.std('#b05d40', { roughness: 0.9 }));
      addBox(g, 0.92, 0.12, 0.84, 0, 0.92, 0, stone);
      tagGlow(
        addBox(g, 0.48, 0.36, 0.14, 0, 0.24, 0.36, new THREE.MeshStandardMaterial({
          color: '#ffdf78',
          emissive: new THREE.Color('#ff6611'),
          emissiveIntensity: 1.25,
        }), false),
        0.9,
        2.6
      );
      break;
    }
    case 'garden_lantern': {
      addCyl(g, 0.14, 0.18, 0.22, 6, 0, 0, 0, stone);
      addCyl(g, 0.08, 0.1, 0.48, 6, 0, 0.2, 0, stone);
      tagGlow(
        addBox(g, 0.26, 0.28, 0.26, 0, 0.66, 0, new THREE.MeshStandardMaterial({
          color: '#ffeb99',
          emissive: new THREE.Color('#ffaa28'),
          emissiveIntensity: 0.95,
        }), false),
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
      addBox(g, 0.92, 0.1, 0.92, 0, 0, 0, sharedMats.std('#c9c2b2', { roughness: 0.92 }));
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
      addCyl(g, 0.28, 0.34, 0.26, 6, 0, 0, 0, stone);
      const prism = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({
          color: '#b894ff',
          emissive: new THREE.Color('#8448ff'),
          emissiveIntensity: 0.95,
          roughness: 0.12,
        })
      );
      prism.position.set(0, 0.68, 0);
      tagGlow(prism, 0.75, 2.8);
      g.add(prism);
      break;
    }
    case 'cozy_rug': {
      addBox(g, 0.94, 0.06, 0.94, 0, 0, 0, sharedMats.std('#b84440', { roughness: 0.95 }), false);
      addBox(g, 0.66, 0.065, 0.66, 0, 0, 0, sharedMats.std('#e5b45c', { roughness: 0.95 }), false);
      break;
    }
  }
  return g;
}

export function buildCrate3D(style: 'crate' | 'barrel'): THREE.Group {
  const g = new THREE.Group();
  if (style === 'barrel') {
    addCyl(g, 0.38, 0.38, 0.85, 10, 0, 0, 0, sharedMats.std('#a67041', { roughness: 0.84 }));
    addCyl(g, 0.41, 0.41, 0.1, 10, 0, 0.18, 0, sharedMats.std('#474f59', { metalness: 0.7, roughness: 0.45 }));
    addCyl(g, 0.41, 0.41, 0.1, 10, 0, 0.62, 0, sharedMats.std('#474f59', { metalness: 0.7, roughness: 0.45 }));
  } else {
    addBox(g, 0.82, 0.82, 0.82, 0, 0, 0, sharedMats.std('#a87442', { roughness: 0.85 }));
    addBox(g, 0.88, 0.12, 0.88, 0, 0.72, 0, sharedMats.std('#6e4825', { roughness: 0.88 }));
    addBox(g, 0.88, 0.12, 0.88, 0, 0, 0, sharedMats.std('#6e4825', { roughness: 0.88 }));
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
      roughness: 0.7,
      emissive: pressed ? '#2db84b' : undefined,
      emissiveIntensity: pressed ? 0.45 : 0,
    }),
    false
  );
  return g;
}

export function buildGate3D(w: number, h: number, style: 'wood' | 'iron' | 'hedge'): THREE.Group {
  const g = new THREE.Group();
  const mat =
    style === 'iron'
      ? sharedMats.std('#3f4852', { roughness: 0.45, metalness: 0.78 })
      : style === 'hedge'
      ? sharedMats.std('#346b39', { roughness: 0.92 })
      : sharedMats.std('#754a29', { roughness: 0.85 });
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
    const bark = sharedMats.std(kind === 'pine_log' ? '#4a3220' : '#6e492b', { roughness: 0.9 });
    if (kind === 'pine_log') {
      const log = addCyl(g, 0.28, 0.3, 1.05, 8, 0, 0.28, 0, bark);
      log.rotation.z = Math.PI / 2;
    } else {
      addCyl(g, 0.34, 0.42, 0.56, 8, 0, 0, 0, bark);
      addCyl(g, 0.32, 0.32, 0.04, 8, 0, 0.55, 0, sharedMats.std('#d9b682'));
    }
  } else if (kind === 'crystal_rock') {
    addBox(g, 0.72, 0.52, 0.68, 0, 0, 0, sharedMats.std('#6e7582', { roughness: 0.85 }));
    const cry = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      sharedMats.std('#7ce3ff', { emissive: '#34bfff', emissiveIntensity: 0.6, roughness: 0.15 })
    );
    cry.position.set(0.1, 0.72, 0);
    cry.scale.set(0.8, 1.4, 0.8);
    tagGlow(cry, 0.5, 2.0);
    g.add(cry);
  } else if (kind === 'clay_mound') {
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 7, 5),
      sharedMats.std('#b86a4b', { roughness: 0.95 })
    );
    mound.scale.set(1.1, 0.68, 1.0);
    mound.position.set(0, 0.24, 0);
    mound.castShadow = true;
    g.add(mound);
  } else {
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.44, 0),
      sharedMats.std('#8c9199', { roughness: 0.9 })
    );
    rock.position.set(0, 0.34, 0);
    rock.scale.set(1.05, 0.82, 0.96);
    rock.castShadow = true;
    g.add(rock);
  }
  return g;
}

export function buildPuzzle3D(p: PuzzleEntity, active: boolean, stateVal: number): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#9e9788', { roughness: 0.9 });
  if (p.type === 'torch_sequence') {
    addCyl(g, 0.22, 0.3, 0.85, 6, 0, 0, 0, stone);
    if (active) {
      const f = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.55, 6),
        sharedMats.std('#ffdf6b', { emissive: '#ff6611', emissiveIntensity: 1.5 })
      );
      f.position.set(0, 1.12, 0);
      tagGlow(f, 1.2, 3.0);
      g.add(f);
    }
    // Order dots around base
    const dots = p.order ?? 1;
    for (let i = 0; i < dots; i++) {
      addBox(g, 0.1, 0.1, 0.1, (i - (dots - 1) / 2) * 0.16, 0.48, 0.28, sharedMats.std('#ffd859'));
    }
  } else if (p.type === 'sun_mirror') {
    addCyl(g, 0.32, 0.38, 0.52, 8, 0, 0, 0, stone);
    const frame = new THREE.Group();
    frame.position.set(0, 0.88, 0);
    frame.rotation.y = ((stateVal % 4) * Math.PI) / 2;
    addBox(frame, 0.58, 0.62, 0.12, 0, -0.3, 0, sharedMats.std('#e5b34c', { metalness: 0.65, roughness: 0.3 }));
    addBox(frame, 0.44, 0.48, 0.16, 0, -0.23, 0.02, sharedMats.std('#bce8ff', { emissive: '#6cd8ff', emissiveIntensity: 0.35, metalness: 0.8, roughness: 0.1 }));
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
        emissive: active ? '#a452ff' : '#000000',
        emissiveIntensity: active ? 1.4 : 0,
      }),
      false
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
    addBox(g, 0.94, 0.04, 0.94, 0, 0.01, 0, sharedMats.std('#3b281a', { roughness: 0.7 }), false);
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
    const mat = sharedMats.std(col, { emissive: col, emissiveIntensity: 0.35, roughness: 0.4 });
    addBox(g, 0.22, 0.22, 0.22, -0.18, stemH + 0.08, -0.15, mat);
    addBox(g, 0.22, 0.22, 0.22, 0.18, stemH * 0.9 + 0.08, 0.15, mat);
  }
  return g;
}

export function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry && mesh.geometry.dispose) {
      mesh.geometry.dispose();
    }
  });
}
