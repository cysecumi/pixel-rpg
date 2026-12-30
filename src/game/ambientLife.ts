import * as THREE from 'three';
import type { RegionId, SaveState } from './types';
import { getRegionAt, getTileHeight, WORLD_H, WORLD_MAP, WORLD_W } from './worldMap';

export type GroundAnimalKind = 'chicken' | 'cat' | 'rabbit' | 'fox';
export type FlyingKind = 'butterfly' | 'firefly' | 'seagull';

export interface FriendlyAnimalPos {
  kind: 'chicken' | 'cat';
  x: number;
  y: number;
}

interface GroundSlot {
  active: boolean;
  kind: GroundAnimalKind;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  pauseTimer: number;
  hopPhase: number;
  facingLeft: boolean;
  tierAccum: number;
  group: THREE.Group;
  sprite: THREE.Mesh;
}

interface FlyingSlot {
  active: boolean;
  kind: FlyingKind;
  x: number;
  y: number;
  baseY: number;
  z: number;
  centerX: number;
  centerZ: number;
  radius: number;
  angle: number;
  speed: number;
  phase: number;
  tintHex: number;
  tierAccum: number;
}

const SOLID_BIOME_TILES = new Set(['w', 'o', 'K', 'h', 'T', 'P', 'A', 'H', 'S', 'F', 'W']);

// Module-scope reusable scratch objects (zero per-frame heap allocations)
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();
const _color = new THREE.Color();

function makePixelTexture(painter: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  painter(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createAnimalTextures(): Record<GroundAnimalKind | FlyingKind | 'shadow', THREE.CanvasTexture> {
  const shadow = makePixelTexture((ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 10, 0.34)';
    ctx.fillRect(3, 5, 10, 6);
    ctx.fillRect(5, 4, 6, 8);
  });

  const chicken = makePixelTexture((ctx) => {
    // Feet
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(5, 13, 2, 2);
    ctx.fillRect(9, 13, 2, 2);
    // Body
    ctx.fillStyle = '#f7f1e3';
    ctx.fillRect(4, 7, 8, 6);
    ctx.fillRect(3, 8, 10, 4);
    // Wing shade
    ctx.fillStyle = '#e2d7c1';
    ctx.fillRect(5, 9, 5, 3);
    // Head + Comb + Beak
    ctx.fillStyle = '#fff9ec';
    ctx.fillRect(8, 4, 4, 4);
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(9, 2, 3, 2);
    ctx.fillRect(10, 8, 1, 2);
    ctx.fillStyle = '#f0a830';
    ctx.fillRect(12, 6, 2, 1);
    ctx.fillStyle = '#241811';
    ctx.fillRect(11, 5, 1, 1);
  });

  const cat = makePixelTexture((ctx) => {
    // Tail
    ctx.fillStyle = '#d98c45';
    ctx.fillRect(2, 7, 2, 5);
    ctx.fillRect(1, 6, 2, 2);
    // Body
    ctx.fillStyle = '#f0aa5e';
    ctx.fillRect(4, 8, 7, 5);
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(6, 10, 4, 3);
    // Paws
    ctx.fillStyle = '#fff9ec';
    ctx.fillRect(5, 13, 2, 2);
    ctx.fillRect(9, 13, 2, 2);
    // Head + Ears
    ctx.fillStyle = '#f0aa5e';
    ctx.fillRect(7, 4, 6, 5);
    ctx.fillRect(7, 2, 2, 2);
    ctx.fillRect(11, 2, 2, 2);
    // Eyes & Nose
    ctx.fillStyle = '#241811';
    ctx.fillRect(8, 6, 1, 1);
    ctx.fillRect(11, 6, 1, 1);
    ctx.fillStyle = '#e8768c';
    ctx.fillRect(10, 7, 1, 1);
  });

  const rabbit = makePixelTexture((ctx) => {
    // Ears
    ctx.fillStyle = '#e5ddd2';
    ctx.fillRect(6, 1, 2, 5);
    ctx.fillRect(9, 1, 2, 5);
    ctx.fillStyle = '#f4a8b8';
    ctx.fillRect(7, 2, 1, 3);
    ctx.fillRect(10, 2, 1, 3);
    // Body + fluffy tail
    ctx.fillStyle = '#f2ece4';
    ctx.fillRect(4, 8, 7, 5);
    ctx.fillRect(2, 10, 2, 2);
    // Head
    ctx.fillRect(6, 5, 6, 5);
    ctx.fillStyle = '#241811';
    ctx.fillRect(10, 6, 1, 1);
    ctx.fillStyle = '#e88296';
    ctx.fillRect(12, 7, 1, 1);
    // Feet
    ctx.fillStyle = '#d6ccbe';
    ctx.fillRect(5, 13, 2, 2);
    ctx.fillRect(9, 13, 2, 2);
  });

  const fox = makePixelTexture((ctx) => {
    // Fluffy white-tipped tail
    ctx.fillStyle = '#d45a28';
    ctx.fillRect(1, 8, 4, 4);
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(1, 8, 2, 2);
    // Body
    ctx.fillStyle = '#e0672b';
    ctx.fillRect(4, 8, 7, 5);
    // Legs
    ctx.fillStyle = '#332018';
    ctx.fillRect(5, 13, 2, 2);
    ctx.fillRect(9, 13, 2, 2);
    // Head + Ears
    ctx.fillStyle = '#e0672b';
    ctx.fillRect(8, 4, 5, 5);
    ctx.fillRect(8, 2, 2, 2);
    ctx.fillRect(11, 2, 2, 2);
    // Snout & chest cream
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(9, 7, 5, 2);
    ctx.fillRect(9, 10, 2, 3);
    ctx.fillStyle = '#241811';
    ctx.fillRect(11, 5, 1, 1);
    ctx.fillRect(14, 7, 1, 1);
  });

  const butterfly = makePixelTexture((ctx) => {
    // Symmetrical pixel wings (tinted via instanceColor)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, 3, 5, 5);
    ctx.fillRect(9, 3, 5, 5);
    ctx.fillRect(3, 8, 4, 4);
    ctx.fillRect(9, 8, 4, 4);
    ctx.fillStyle = '#e6e6e6';
    ctx.fillRect(3, 4, 3, 3);
    ctx.fillRect(10, 4, 3, 3);
    // Dark body center
    ctx.fillStyle = '#2e201a';
    ctx.fillRect(7, 3, 2, 9);
  });

  const firefly = makePixelTexture((ctx) => {
    // Soft glowing orb (tinted per biome via instanceColor)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 6, 4, 4);
  });

  const seagull = makePixelTexture((ctx) => {
    // White seagull silhouette with spread wings & gold beak
    ctx.fillStyle = '#dce6f2';
    ctx.fillRect(1, 5, 5, 2);
    ctx.fillRect(10, 5, 5, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, 6, 8, 3);
    ctx.fillRect(6, 5, 4, 5);
    ctx.fillStyle = '#2e3b47';
    ctx.fillRect(1, 5, 2, 1);
    ctx.fillRect(13, 5, 2, 1);
    ctx.fillStyle = '#f0a830';
    ctx.fillRect(7, 9, 2, 2);
  });

  return { shadow, chicken, cat, rabbit, fox, butterfly, firefly, seagull };
}

function getBiomeGroundPool(region: RegionId, isNight: boolean): GroundAnimalKind[] | null {
  if (region === 'village_square' || region === 'player_homestead') {
    return isNight ? null : ['chicken', 'cat'];
  }
  if (region === 'deep_forest' || region === 'whispering_pinewood') {
    return ['rabbit', 'fox'];
  }
  return null;
}

function getBiomeFlyingPool(
  region: RegionId,
  isNight: boolean
): { kind: FlyingKind; tintHex: number } | null {
  if (region === 'village_square' || region === 'player_homestead') {
    return isNight ? { kind: 'firefly', tintHex: 0xc8ff6e } : null;
  }
  if (region === 'sakura_springs') {
    return isNight
      ? { kind: 'firefly', tintHex: 0xffb3de }
      : { kind: 'butterfly', tintHex: 0xff9ec7 };
  }
  if (region === 'amethyst_ridge') {
    return isNight
      ? { kind: 'firefly', tintHex: 0xc78aff }
      : { kind: 'butterfly', tintHex: 0xd49eff };
  }
  if (region === 'sunlit_harbor' || region === 'royal_city') {
    return { kind: 'seagull', tintHex: 0xffffff };
  }
  return null;
}

export class AmbientLifeManager {
  private root = new THREE.Group();
  private textures: Record<GroundAnimalKind | FlyingKind | 'shadow', THREE.CanvasTexture>;
  private groundGeos: { sprite: THREE.PlaneGeometry; shadow: THREE.PlaneGeometry };
  private groundMats: Record<GroundAnimalKind, THREE.MeshBasicMaterial>;
  private shadowMat: THREE.MeshBasicMaterial;
  private groundPool: GroundSlot[] = [];

  private flyingGeo: THREE.PlaneGeometry;
  private flyingMats: Record<FlyingKind, THREE.MeshBasicMaterial>;
  private flyingMeshes: Record<FlyingKind, THREE.InstancedMesh>;
  private flyingPools: Record<FlyingKind, FlyingSlot[]>;

  private maxGround: number;
  private maxFlying: number;
  private spawnAccum = 0;
  private elapsed = 0;
  private friendlyScratch: FriendlyAnimalPos[] = [];

  constructor(parentGroup: THREE.Group, isSoftwareGl: boolean) {
    this.maxGround = isSoftwareGl ? 6 : 12;
    this.maxFlying = isSoftwareGl ? 12 : 24;

    this.textures = createAnimalTextures();
    this.groundGeos = {
      sprite: new THREE.PlaneGeometry(0.66, 0.66),
      shadow: new THREE.PlaneGeometry(0.46, 0.46),
    };
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: this.textures.shadow,
      transparent: true,
      depthWrite: false,
    });
    this.groundMats = {
      chicken: new THREE.MeshBasicMaterial({
        map: this.textures.chicken,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      }),
      cat: new THREE.MeshBasicMaterial({
        map: this.textures.cat,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      }),
      rabbit: new THREE.MeshBasicMaterial({
        map: this.textures.rabbit,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      }),
      fox: new THREE.MeshBasicMaterial({
        map: this.textures.fox,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      }),
    };

    for (let i = 0; i < this.maxGround; i++) {
      const grp = new THREE.Group();
      grp.visible = false;
      const sprite = new THREE.Mesh(this.groundGeos.sprite, this.groundMats.chicken);
      sprite.position.y = 0.33;
      const sh = new THREE.Mesh(this.groundGeos.shadow, this.shadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.025;
      grp.add(sprite, sh);
      this.root.add(grp);
      this.groundPool.push({
        active: false,
        kind: 'chicken',
        x: 0,
        y: 0,
        homeX: 0,
        homeY: 0,
        targetX: 0,
        targetY: 0,
        pauseTimer: 0,
        hopPhase: 0,
        facingLeft: false,
        tierAccum: 0,
        group: grp,
        sprite,
      });
    }

    this.flyingGeo = new THREE.PlaneGeometry(0.55, 0.55);
    this.flyingMats = {
      butterfly: new THREE.MeshBasicMaterial({
        map: this.textures.butterfly,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      }),
      firefly: new THREE.MeshBasicMaterial({
        map: this.textures.firefly,
        transparent: true,
        alphaTest: 0.08,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      seagull: new THREE.MeshBasicMaterial({
        map: this.textures.seagull,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      }),
    };

    const makeFlyingMesh = (kind: FlyingKind): THREE.InstancedMesh => {
      const im = new THREE.InstancedMesh(this.flyingGeo, this.flyingMats[kind], this.maxFlying);
      im.frustumCulled = false;
      im.count = 0;
      im.visible = false;
      for (let i = 0; i < this.maxFlying; i++) {
        _color.setHex(0xffffff);
        im.setColorAt(i, _color);
      }
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      this.root.add(im);
      return im;
    };

    this.flyingMeshes = {
      butterfly: makeFlyingMesh('butterfly'),
      firefly: makeFlyingMesh('firefly'),
      seagull: makeFlyingMesh('seagull'),
    };

    const makePool = (kind: FlyingKind): FlyingSlot[] =>
      Array.from({ length: this.maxFlying }, () => ({
        active: false,
        kind,
        x: 0,
        y: 1,
        baseY: 1,
        z: 0,
        centerX: 0,
        centerZ: 0,
        radius: 2,
        angle: 0,
        speed: 1,
        phase: 0,
        tintHex: 0xffffff,
        tierAccum: 0,
      }));

    this.flyingPools = {
      butterfly: makePool('butterfly'),
      firefly: makePool('firefly'),
      seagull: makePool('seagull'),
    };

    parentGroup.add(this.root);
  }

  public getFriendlyAnimals(): ReadonlyArray<FriendlyAnimalPos> {
    return this.friendlyScratch;
  }

  private lastFlyingCounts: Record<FlyingKind, number> = { butterfly: -1, firefly: -1, seagull: -1 };

  public update(dt: number, px: number, py: number, camYaw: number, save: SaveState) {
    if (save.mapScope !== 'overworld') {
      this.friendlyScratch.length = 0;
      this.root.visible = false;
      return;
    }
    this.root.visible = true;
    this.elapsed += dt;

    const hour = save.worldTime.hour;
    const isNight = hour >= 18 || hour < 6;

    // Step 1: Try populating unused ground/flying pool slots around player (throttled every 0.25s)
    this.spawnAccum += dt;
    if (this.spawnAccum >= 0.25) {
      this.spawnAccum = 0;
      this.tryPopulatePools(px, py, isNight);
    }

    // Step 2: Update pooled ground animals with Tiered Update (<12 every frame, 12..28 every 0.3s, >28 freeze/recycle)
    this.friendlyScratch.length = 0;
    for (let i = 0; i < this.groundPool.length; i++) {
      const slot = this.groundPool[i];
      if (!slot.active) continue;

      const dist = Math.hypot(slot.x - px, slot.y - py);
      if (dist > 28) {
        slot.active = false;
        slot.group.visible = false;
        continue;
      }

      // Retire daytime village critters if night falls
      const reg = getRegionAt(Math.round(slot.x), Math.round(slot.y));
      const allowed = getBiomeGroundPool(reg, isNight);
      if (!allowed || !allowed.includes(slot.kind)) {
        slot.active = false;
        slot.group.visible = false;
        continue;
      }

      if (dist >= 12) {
        slot.tierAccum += dt;
        if (slot.tierAccum < 0.3) {
          slot.sprite.rotation.y = camYaw;
          if (slot.kind === 'chicken' || slot.kind === 'cat') {
            this.friendlyScratch.push({ kind: slot.kind, x: slot.x, y: slot.y });
          }
          continue;
        }
        const stepDt = slot.tierAccum;
        slot.tierAccum = 0;
        this.stepGroundSlot(slot, stepDt, px, py, camYaw);
      } else {
        slot.tierAccum = 0;
        this.stepGroundSlot(slot, dt, px, py, camYaw);
      }

      if (slot.kind === 'chicken' || slot.kind === 'cat') {
        this.friendlyScratch.push({ kind: slot.kind, x: slot.x, y: slot.y });
      }
    }

    // Step 3: Update 3 InstancedMeshes for flying swarms (enforcing total active flying <= maxFlying)
    this.updateFlyingSwarm('butterfly', dt, px, py, camYaw, isNight);
    this.updateFlyingSwarm('firefly', dt, px, py, camYaw, isNight);
    this.updateFlyingSwarm('seagull', dt, px, py, camYaw, isNight);
  }

  private stepGroundSlot(
    slot: GroundSlot,
    dt: number,
    px: number,
    py: number,
    camYaw: number
  ) {
    const distPlayer = Math.hypot(slot.x - px, slot.y - py);
    const isShy = slot.kind === 'rabbit' || slot.kind === 'fox';
    const fleeing = isShy && distPlayer < 3.0;

    if (fleeing) {
      const len = distPlayer || 0.01;
      const awayX = (slot.x - px) / len;
      const awayY = (slot.y - py) / len;
      const fleeSpeed = 2.35;
      const nx = slot.x + awayX * fleeSpeed * dt;
      const ny = slot.y + awayY * fleeSpeed * dt;
      if (this.isWalkableGround(Math.round(nx), Math.round(ny))) {
        slot.x = nx;
        slot.y = ny;
        slot.facingLeft = awayX < 0;
      }
      slot.hopPhase += dt * 14;
      slot.pauseTimer = 0.4;
    } else if (slot.pauseTimer > 0) {
      slot.pauseTimer -= dt;
      if (slot.pauseTimer <= 0) {
        const ang = Math.random() * Math.PI * 2;
        const r = 1.2 + Math.random() * 2.8;
        const tx = slot.homeX + Math.cos(ang) * r;
        const ty = slot.homeY + Math.sin(ang) * r;
        if (this.isWalkableGround(Math.round(tx), Math.round(ty))) {
          slot.targetX = tx;
          slot.targetY = ty;
        } else {
          slot.pauseTimer = 1.2;
        }
      }
    } else {
      const dx = slot.targetX - slot.x;
      const dy = slot.targetY - slot.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.14) {
        slot.pauseTimer = 1.5 + Math.random() * 2.5;
        slot.hopPhase = 0;
      } else {
        const speed = slot.kind === 'chicken' ? 0.9 : 1.05;
        const nx = slot.x + (dx / d) * speed * dt;
        const ny = slot.y + (dy / d) * speed * dt;
        if (this.isWalkableGround(Math.round(nx), Math.round(ny))) {
          slot.x = nx;
          slot.y = ny;
          slot.facingLeft = dx < 0;
          slot.hopPhase += dt * (slot.kind === 'rabbit' ? 11 : 7);
        } else {
          slot.pauseTimer = 1.4;
        }
      }
    }

    const groundH = getTileHeight(slot.x, slot.y, 'overworld');
    const hopLift =
      fleeing || slot.pauseTimer <= 0
        ? Math.abs(Math.sin(slot.hopPhase)) * (slot.kind === 'rabbit' || fleeing ? 0.22 : 0.08)
        : 0;
    slot.group.position.set(slot.x, groundH, slot.y);
    slot.sprite.position.y = 0.33 + hopLift;
    slot.sprite.rotation.y = camYaw;
    slot.sprite.scale.x = slot.facingLeft ? -1 : 1;
  }

  private updateFlyingSwarm(
    kind: FlyingKind,
    dt: number,
    px: number,
    py: number,
    camYaw: number,
    isNight: boolean
  ) {
    const pool = this.flyingPools[kind];
    const im = this.flyingMeshes[kind];
    let visibleCount = 0;
    let matrixDirty = false;
    let colorDirty = false;

    _euler.set(0, camYaw, 0);
    _quat.setFromEuler(_euler);

    const camX = px + Math.sin(camYaw) * 17.5;
    const camY = 13.8;
    const camZ = py + Math.cos(camYaw) * 17.5;

    for (let i = 0; i < pool.length; i++) {
      const s = pool[i];
      if (!s.active) continue;

      const dist = Math.hypot(s.x - px, s.z - py);
      if (dist > 28) {
        s.active = false;
        matrixDirty = true;
        continue;
      }

      const reg = getRegionAt(Math.round(s.centerX), Math.round(s.centerZ));
      const spec = getBiomeFlyingPool(reg, isNight);
      if (
        !spec ||
        spec.kind !== kind ||
        (kind === 'seagull' && !this.isCoastalWaterTile(Math.round(s.centerX), Math.round(s.centerZ)))
      ) {
        s.active = false;
        matrixDirty = true;
        continue;
      }

      let stepDt = dt;
      let doMove = true;
      if (dist >= 12) {
        s.tierAccum += dt;
        if (s.tierAccum < 0.3) {
          doMove = false;
        } else {
          stepDt = s.tierAccum;
          s.tierAccum = 0;
        }
      } else {
        s.tierAccum = 0;
      }

      if (doMove) {
        s.angle += s.speed * stepDt;
        s.phase += stepDt * (kind === 'firefly' ? 3.2 : kind === 'butterfly' ? 8.5 : 4.5);
        const prevX = s.x;
        const prevZ = s.z;
        s.x = s.centerX + Math.cos(s.angle) * s.radius;
        s.z = s.centerZ + Math.sin(s.angle) * s.radius;
        const bobAmp = kind === 'seagull' ? 0.25 : 0.22;
        s.y = s.baseY + Math.sin(s.phase) * bobAmp;
        if (s.x !== prevX || s.z !== prevZ) matrixDirty = true;
      }

      // Skip seagulls that sweep too close to the camera lens or foreground HUD buttons
      if (kind === 'seagull') {
        const camDist = Math.hypot(s.x - camX, s.y - camY, s.z - camZ);
        if (camDist < 15.5) {
          s.active = false;
          matrixDirty = true;
          continue;
        }
      }

      const sc =
        kind === 'seagull'
          ? 0.95
          : kind === 'firefly'
          ? 0.45 + Math.sin(s.phase * 1.4) * 0.14
          : 0.68;
      const wingSquash =
        kind === 'butterfly'
          ? 0.55 + Math.abs(Math.sin(s.phase * 1.6)) * 0.55
          : kind === 'seagull'
          ? 0.78 + Math.sin(s.phase) * 0.22
          : 1;

      _pos.set(s.x, s.y, s.z);
      _scale.set(sc * wingSquash, sc, 1);
      _mat4.compose(_pos, _quat, _scale);
      im.setMatrixAt(visibleCount, _mat4);
      _color.setHex(s.tintHex);
      im.setColorAt(visibleCount, _color);
      colorDirty = true;
      visibleCount++;
    }

    const lastCount = this.lastFlyingCounts[kind];
    const countChanged = visibleCount !== lastCount;
    if (countChanged) {
      this.lastFlyingCounts[kind] = visibleCount;
      matrixDirty = true;
      colorDirty = true;
    }

    im.count = visibleCount;
    im.visible = visibleCount > 0;
    if (visibleCount > 0) {
      if (matrixDirty) im.instanceMatrix.needsUpdate = true;
      if (colorDirty && im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  }

  private tryPopulatePools(px: number, py: number, isNight: boolean) {
    // Ground pool population
    for (let i = 0; i < this.groundPool.length; i++) {
      const slot = this.groundPool[i];
      if (slot.active) continue;

      for (let attempt = 0; attempt < 4; attempt++) {
        const ang = Math.random() * Math.PI * 2;
        const r = 4 + Math.random() * 20;
        const tx = Math.round(px + Math.cos(ang) * r);
        const ty = Math.round(py + Math.sin(ang) * r);
        if (!this.isWalkableGround(tx, ty)) continue;

        const reg = getRegionAt(tx, ty);
        const choices = getBiomeGroundPool(reg, isNight);
        if (!choices || choices.length === 0) continue;

        const kind = choices[Math.floor(Math.random() * choices.length)];
        slot.active = true;
        slot.kind = kind;
        slot.x = tx;
        slot.y = ty;
        slot.homeX = tx;
        slot.homeY = ty;
        slot.targetX = tx;
        slot.targetY = ty;
        slot.pauseTimer = Math.random() * 1.6;
        slot.hopPhase = Math.random() * Math.PI * 2;
        slot.tierAccum = 0;
        slot.sprite.material = this.groundMats[kind];
        slot.group.position.set(tx, getTileHeight(tx, ty, 'overworld'), ty);
        slot.group.visible = true;
        break;
      }
    }

    // Flying pool population (enforcing shared hard cap <= maxFlying across all flying kinds)
    let activeFlying = 0;
    for (const k of ['butterfly', 'firefly', 'seagull'] as const) {
      const p = this.flyingPools[k];
      for (let i = 0; i < p.length; i++) {
        if (p[i].active) activeFlying++;
      }
    }

    let attempts = 0;
    while (activeFlying < this.maxFlying && attempts < 10) {
      attempts++;
      const ang = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 22;
      const tx = Math.round(px + Math.cos(ang) * r);
      const ty = Math.round(py + Math.sin(ang) * r);
      if (tx < 1 || ty < 1 || tx >= WORLD_W - 1 || ty >= WORLD_H - 1) continue;

      const reg = getRegionAt(tx, ty);
      const spec = getBiomeFlyingPool(reg, isNight);
      if (!spec) continue;
      if (spec.kind === 'seagull' && (r < 11 || !this.isCoastalWaterTile(tx, ty))) continue;

      const pool = this.flyingPools[spec.kind];
      const free = pool.find((s) => !s.active);
      if (!free) continue;

      const baseH = getTileHeight(tx, ty, 'overworld');
      free.active = true;
      free.kind = spec.kind;
      free.centerX = tx;
      free.centerZ = ty;
      free.x = tx;
      free.z = ty;
      free.baseY =
        spec.kind === 'seagull'
          ? Math.max(0.2, baseH) + 2.6 + Math.random() * 1.5
          : baseH + 0.75 + Math.random() * 0.9;
      free.y = free.baseY;
      free.radius =
        spec.kind === 'seagull'
          ? 1.8 + Math.random() * 2.2
          : 0.7 + Math.random() * 1.6;
      free.angle = Math.random() * Math.PI * 2;
      free.speed =
        spec.kind === 'seagull'
          ? (0.45 + Math.random() * 0.28) * (Math.random() < 0.5 ? 1 : -1)
          : (0.8 + Math.random() * 0.9) * (Math.random() < 0.5 ? 1 : -1);
      free.phase = Math.random() * Math.PI * 2;
      free.tintHex = spec.tintHex;
      free.tierAccum = 0;
      activeFlying++;
    }
  }

  private isCoastalWaterTile(tx: number, ty: number): boolean {
    if (tx < 1 || ty < 1 || tx >= WORLD_W - 1 || ty >= WORLD_H - 1) return false;
    const ch = WORLD_MAP.grid[ty]?.[tx];
    if (ch === 'o') return true;
    return (
      WORLD_MAP.grid[ty - 1]?.[tx] === 'o' ||
      WORLD_MAP.grid[ty + 1]?.[tx] === 'o' ||
      WORLD_MAP.grid[ty]?.[tx - 1] === 'o' ||
      WORLD_MAP.grid[ty]?.[tx + 1] === 'o'
    );
  }

  private isWalkableGround(tx: number, ty: number): boolean {
    if (tx < 1 || ty < 1 || tx >= WORLD_W - 1 || ty >= WORLD_H - 1) return false;
    const ch = WORLD_MAP.grid[ty]?.[tx];
    if (!ch || SOLID_BIOME_TILES.has(ch)) return false;
    return true;
  }

  public dispose() {
    this.root.parent?.remove(this.root);
    this.groundGeos.sprite.dispose();
    this.groundGeos.shadow.dispose();
    this.flyingGeo.dispose();
    this.shadowMat.dispose();
    (Object.values(this.groundMats) as THREE.Material[]).forEach((m) => m.dispose());
    (Object.values(this.flyingMats) as THREE.Material[]).forEach((m) => m.dispose());
    (Object.values(this.flyingMeshes) as THREE.InstancedMesh[]).forEach((im) => im.dispose());
    (Object.values(this.textures) as THREE.Texture[]).forEach((t) => t.dispose());
  }
}
