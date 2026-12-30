import * as THREE from 'three';
import { sound } from './audio';
import {
  CITY_SHOPS,
  createDefaultCityShopStocks,
  FURNITURE,
  generateMerchantEvent,
  getFurnitureStackOffset,
  getHouseTier,
  getNpcScheduleTarget,
  HOUSE_TIER2_ALCHEMY_BENCH,
  HOUSE_TIER2_EXTRA_PLOTS,
  isHouseTier2ExtraPlot,
} from './data';
import {
  CITY_SHOP_UI,
  FURNITURE_TEXT,
  GATE_HINTS,
  getNpcAmbientChatter,
  getStationPromptLabel,
  HOUSE_TIER_UI,
  INGREDIENT_TEXT,
  MATERIAL_TEXT,
  PLATE_LABELS,
  REGION_NAMES,
  RELIC_TEXT,
  UI_TEXT,
  V3_UI,
  ZONE_SUBTITLES,
} from './i18n';
import {
  buildBuilding3D,
  buildCrate3D,
  buildCrop3D,
  buildFurniture3D,
  buildGate3D,
  buildLantern3D,
  buildMerchantWagon3D,
  buildOutdoorAlchemyBench3D,
  buildPlate3D,
  buildPuzzle3D,
  buildResourceNode3D,
  buildStation3D,
  disposeObject3D,
  sharedGeos,
  sharedMats,
} from './models3d';
import { AmbientLifeManager } from './ambientLife';
import { NpcSocialManager } from './npcSocial';
import { type TerrainTexKey, TextureLibrary3D } from './textures3d';
import {
  buildBuildingInteriorProps3D,
  ENTERABLE_BUILDINGS_LIST,
  getBuildingInterior,
  type BuildingInteriorDef,
  type InteriorInteractDef,
  type InteriorNpcDef,
} from './buildingInteriors';
import {
  buildDungeonRoomContent3D,
  DUNGEON_ENTRANCE,
  DUNGEON_FLAGS,
  DUNGEON_TEXT,
  getDungeonRoom,
  isDungeonDoorOpen,
  type DungeonChestDef,
  type DungeonDoorDef,
  type DungeonMirrorDef,
  type DungeonRoomDef,
  type DungeonRoomId,
  type DungeonTorchDef,
} from './dungeonData';
import type {
  Direction,
  EmoteType,
  FurnitureId,
  MapScope,
  NpcDef,
  NpcSpriteRole,
  PickupDef,
  PlacedItem,
  PuzzleEntity,
  ResourceNodeDef,
  SaveState,
  StationDef,
  TileChar,
} from './types';
import {
  chunkKey,
  getActiveChunkCoords,
  getChunkBounds,
  getSectorAt,
  parseChunkKey,
  shiftCoord,
  tileToChunk,
} from './worldChunks';
import {
  getRegionAt,
  getTileHeight,
  INT_H,
  INT_W,
  INTERIOR_BUILD_ZONE,
  INTERIOR_EXIT,
  INTERIOR_GRID,
  WORLD_H,
  WORLD_MAP,
  WORLD_W,
} from './worldMap';
import { BIOME_MINIMAP_COLORS } from './worldTexturesBiome';

export interface InteractPrompt {
  label: string;
  targetX: number;
  targetY: number;
  kind:
    | 'npc'
    | 'station'
    | 'gate'
    | 'resource'
    | 'puzzle'
    | 'crop'
    | 'furniture'
    | 'merchant'
    | 'building_door'
    | 'building_exit'
    | 'building_prop'
    | 'interior_npc'
    | 'house_alchemy'
    | 'dungeon_door'
    | 'dungeon_lever'
    | 'dungeon_torch'
    | 'dungeon_mirror'
    | 'dungeon_receptor'
    | 'dungeon_chest'
    | 'dungeon_golem';
  npc?: NpcDef;
  station?: StationDef;
  gateId?: string;
  lockedHint?: string;
  resource?: ResourceNodeDef;
  puzzle?: PuzzleEntity;
  cropPos?: { x: number; y: number };
  furnitureItem?: PlacedItem;
  buildingId?: string;
  buildingInteract?: InteriorInteractDef;
  interiorNpc?: InteriorNpcDef;
  dungeonDoor?: DungeonDoorDef;
  dungeonTorch?: DungeonTorchDef;
  dungeonMirror?: DungeonMirrorDef;
  dungeonChest?: DungeonChestDef;
}

export interface OverworldCallbacks {
  onStateChange: (next: SaveState) => void;
  onPromptChange: (prompt: InteractPrompt | null) => void;
  onToast: (text: string, tone?: 'info' | 'success' | 'warn') => void;
  onZoneBanner: (name: string, subtitle: string) => void;
  onBuildPlaceRequest?: (tx: number, ty: number, rotation: 0 | 1 | 2 | 3, yLevel: number) => void;
  onBuildRemoveRequest?: (tx: number, ty: number) => void;
  onWebglContextChange?: (lost: boolean) => void;
  onCameraYawChange?: (yawIndex: 0 | 1 | 2 | 3) => void;
}

interface FloatingText {
  wx: number;
  wy: number;
  wz: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface NpcRuntime {
  x: number;
  y: number;
  dir: Direction;
  walkTimer: number;
  wanderX: number;
  wanderY: number;
  wanderPause: number;
  emote: EmoteType | null;
  emoteTimer: number;
  chatterText: string | null;
  chatterTimer: number;
  chatterCooldown: number;
  group: THREE.Group;
  sprite: THREE.Mesh;
  spriteMat: THREE.MeshBasicMaterial;
  emoteSprite: THREE.Sprite;
  emoteMat: THREE.SpriteMaterial;
}

const SOLID_TILES = new Set(['w', 'o', 'K', 'h', 'T', 'P', 'A', 'H', 'S', 'F', 'W']);

const NPC_EMOTE_POOL: Record<string, EmoteType[]> = {
  elder_rowan: ['spark', 'leaf'],
  baker_pip: ['heart', 'coin'],
  gardener_tessa: ['leaf', 'heart'],
  miller_bram: ['spark', 'coin'],
  kael_explorer: ['question', 'spark'],
  guard_aldric: ['spark', 'question'],
  florist_mira: ['heart', 'leaf'],
  smith_garrick: ['spark', 'coin'],
  bard_lyra: ['music', 'heart'],
  ranger_soren: ['leaf', 'question'],
  miner_doran: ['spark', 'coin'],
  shrine_hana: ['leaf', 'heart'],
  captain_orin: ['spark', 'coin'],
};

// Module-scope reusable math objects (zero per-frame allocations)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const ren = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '');
      return /swiftshader|llvmpipe|software|mesa offscreen|angle.*warp/i.test(ren);
    }
    const base = String(gl.getParameter(gl.RENDERER) ?? '');
    return /swiftshader|llvmpipe|software|mesa offscreen/i.test(base);
  } catch {
    return false;
  }
}

function tileCharToTex(ch: string): TerrainTexKey | null {
  switch (ch) {
    case '.':
    case 'T':
    case 'P':
    case 'A':
    case 'H':
    case 'F':
      return 'grass';
    case ',':
      return 'wildflower';
    case 'p':
      return 'dirt';
    case 'c':
      return 'cobble';
    case 'u':
      return 'royal';
    case 'b':
      return 'bridge';
    case 'd':
      return 'dock';
    case 'f':
      return 'soil';
    case '=':
      return 'steps';
    case 'm':
      return 'moss';
    case 'k':
      return 'dryBed';
    case 's':
      return 'sand';
    case 'o':
      return 'ocean';
    case 'w':
      return 'water';
    case 'K':
      return 'cliff';
    case 'q':
      return 'quartz';
    case 't':
      return 'sakuraPaving';
    case 'h':
      return 'hotSpring';
    case 'v':
      return 'amethyst';
    case 'g':
      return 'highlandRock';
    case 'n':
      return 'snow';
    case 'i':
      return 'frostTurf';
    case 'r':
      return 'amberTurf';
    case 'I':
      return 'intFloor';
    case 'R':
      return 'intRug';
    case 'W':
      return 'intWall';
    case 'S':
      return 'cobble';
    default:
      return 'grass';
  }
}

export class OverworldEngine3D {
  private container: HTMLElement;
  private cb: OverworldCallbacks;
  private save: SaveState;
  private renderer!: THREE.WebGLRenderer;
  private overlayCanvas!: HTMLCanvasElement;
  private overlayCtx!: CanvasRenderingContext2D;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private tex!: TextureLibrary3D;
  private isSoftwareGl = false;
  private contextLost = false;
  private minimapBaseCanvas?: HTMLCanvasElement;

  // Groups
  private overworldGroup = new THREE.Group();
  private chunkContainer = new THREE.Group();
  private loadedChunks = new Map<string, THREE.Group>();
  private lastChunkKey = '';
  private terrainMats = new Map<TerrainTexKey, THREE.MeshLambertMaterial>();
  private interiorGroup = new THREE.Group();
  private buildingInteriorGroup = new THREE.Group();
  private builtBuildingId: string | null = null;
  private buildingAnimSpins: THREE.Object3D[] = [];
  private buildingAnimFloats: THREE.Object3D[] = [];
  private interiorNpcEntries: Array<{ def: InteriorNpcDef; group: THREE.Group; sprite: THREE.Mesh }> = [];
  private dungeonGroup = new THREE.Group();
  private builtDungeonSig = '';
  private dungeonFlames: THREE.Object3D[] = [];
  private sealFlashTimer = 0;
  private sealFlashColor = new THREE.Color('#80e5ff');
  private dynamicOverworld = new THREE.Group();
  private dynamicInterior = new THREE.Group();

  // Dynamic tracked meshes
  private glowTargets: Array<{ mat: THREE.MeshLambertMaterial; day: number; night: number }> = [];
  private glowMatSeen = new Set<THREE.Material>();
  private animWindmills: THREE.Object3D[] = [];
  private animFloatCrystals: THREE.Object3D[] = [];
  private animFlames: THREE.Object3D[] = [];
  private animBanners: THREE.Object3D[] = [];
  private animBoats: THREE.Object3D[] = [];
  private animLighthouseBeams: Array<{ group: THREE.Object3D; mat: THREE.MeshBasicMaterial }> = [];
  private lanternPositions: THREE.Vector3[] = [];
  private lanternPool: THREE.PointLight[] = [];
  private nearestLanternIdx: number[] = [];
  private lastLanternSortX = -999;
  private lastLanternSortZ = -999;
  private lastLanternSortTime = -999;

  // Lighting
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;

  // Dynamic entity maps
  private playerGroup = new THREE.Group();
  private playerSprite!: THREE.Mesh;
  private playerSpriteMat!: THREE.MeshBasicMaterial;
  private npcStates = new Map<string, NpcRuntime>();
  private pickupMeshes = new Map<string, THREE.Group>();
  private crateMeshes = new Map<string, THREE.Group>();
  private gateMeshes = new Map<string, THREE.Group>();
  private plateMeshes = new Map<string, { group: THREE.Group; pressed: boolean }>();
  private resourceMeshes = new Map<string, { group: THREE.Group; hp: number }>();
  private puzzleMeshes = new Map<string, { group: THREE.Group; stateVal: number; active: boolean }>();
  private cropMeshes = new Map<string, { group: THREE.Group; key: string }>();
  private furnitureGroupExt = new THREE.Group();
  private furnitureGroupInt = new THREE.Group();
  private houseBuildingMesh: THREE.Group | null = null;
  private houseTierBuilt: 1 | 2 | 3 = 1;
  private houseTier2YardGroup = new THREE.Group();
  private merchantGroup = new THREE.Group();
  private merchantWagon: THREE.Group | null = null;
  private merchantSprite!: THREE.Mesh;
  private merchantSpriteMat!: THREE.MeshBasicMaterial;
  private sluiceBridgeGroup = new THREE.Group();
  private sunBeamGroup = new THREE.Group();
  private lastExtFurnSig = '';
  private lastIntFurnSig = '';
  private ambientLife!: AmbientLifeManager;
  private npcSocial!: NpcSocialManager;

  private floatingTexts: FloatingText[] = [];

  // Build Mode state
  private buildMode = false;
  private buildFurnitureId: FurnitureId | null = null;
  private buildRemoveMode = false;
  private buildRotation: 0 | 1 | 2 | 3 = 0;
  private buildElevation = 0;
  private hoverTile: { x: number; y: number } | null = null;
  private ghostGroup: THREE.Group | null = null;
  private ghostFurnitureId: FurnitureId | null = null;
  private ghostValidMat = new THREE.MeshBasicMaterial({ color: '#47f08e', transparent: true, opacity: 0.52, depthWrite: false });
  private ghostBadMat = new THREE.MeshBasicMaterial({ color: '#ff524a', transparent: true, opacity: 0.52, depthWrite: false });

  // Runtime loop state
  private rafId: number | null = null;
  private pendingTimer: number | null = null;
  private destroyed = false;
  private lastTs = 0;
  private elapsed = 0;
  private active = true;
  private keys = new Set<string>();
  private virtualVec = { x: 0, y: 0 };

  // Continuous player & camera
  private px: number;
  private py: number;
  private dir: Direction;
  private camYawIndex: 0 | 1 | 2 | 3 = 0;
  private camYaw = 0;
  private targetYaw = 0;
  private camFocus = new THREE.Vector3();
  private walkTimer = 0;
  private stepSfxTimer = 0;
  private pushCooldown = 0;
  private timeAccum = 0;
  private lastSavedPosAt = 0;
  private lastPromptKey = '';
  private lastFrameMs = 0;
  private resizeObserver?: ResizeObserver;
  private boundLost = (e: Event) => {
    e.preventDefault();
    this.contextLost = true;
    this.cb.onWebglContextChange?.(true);
  };
  private boundRestored = () => {
    this.contextLost = false;
    this.cb.onWebglContextChange?.(false);
  };

  constructor(container: HTMLElement, initialSave: SaveState, cb: OverworldCallbacks) {
    this.container = container;
    this.save = initialSave;
    this.cb = cb;
    this.px = initialSave.playerX;
    this.py = initialSave.playerY;
    this.dir = initialSave.playerDir;

    this.initRenderer();
    this.initScene();
    this.updateChunkStreaming(true);
    this.buildInterior();
    this.buildWorldProps();
    this.initPlayer();
    this.initNpcs();
    this.initMerchant();
    this.ambientLife = new AmbientLifeManager(this.dynamicOverworld, this.isSoftwareGl);
    this.npcSocial = new NpcSocialManager((e) => this.tex.getEmoteTexture(e));
    this.syncWorldEntities(true);

    const startH = getTileHeight(this.px, this.py, this.save.mapScope);
    this.camFocus.set(this.px, startH + 0.5, this.py);
    this.updateCamera(1);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.handleResize();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  private initRenderer() {
    // Probe context first to check software GL cleanly
    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    this.isSoftwareGl = probeGl ? detectSoftwareGl(probeGl) : false;

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = false;
    this.renderer.domElement.className = 'block w-full h-full pixelated';
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.addEventListener('webglcontextlost', this.boundLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.boundRestored, false);

    // Clear container safely and append pixelated WebGL canvas + sharp 2D overlay canvas
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.overlayCanvas = document.createElement('canvas');
    this.overlayCanvas.className = 'pointer-events-none absolute inset-0 w-full h-full';
    this.overlayCtx = this.overlayCanvas.getContext('2d')!;
    this.container.appendChild(this.overlayCanvas);

    this.tex = new TextureLibrary3D(1);
  }

  private initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#9cd1f0');
    this.fog = new THREE.FogExp2('#9cd1f0', 0.012);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.5, 92);

    // Sky/Ground hemisphere light + directional key light for crisp 3-face voxel cube shading
    this.hemiLight = new THREE.HemisphereLight('#cceaff', '#4c6138', 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff2d1', 1.55);
    this.sunLight.position.set(18, 28, 16);
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Pool of 4 warm dynamic PointLights assigned to nearest lit lanterns/campfires at dusk & night
    for (let i = 0; i < 4; i++) {
      const pl = new THREE.PointLight('#ffaa38', 0, 10, 1.5);
      pl.visible = false;
      this.scene.add(pl);
      this.lanternPool.push(pl);
    }

    this.scene.add(this.overworldGroup);
    this.overworldGroup.add(this.chunkContainer);
    this.overworldGroup.add(this.dynamicOverworld);
    this.overworldGroup.add(this.furnitureGroupExt);
    this.overworldGroup.add(this.sluiceBridgeGroup);
    this.overworldGroup.add(this.sunBeamGroup);

    this.scene.add(this.interiorGroup);
    this.interiorGroup.add(this.dynamicInterior);
    this.interiorGroup.add(this.furnitureGroupInt);

    this.buildingInteriorGroup.visible = false;
    this.scene.add(this.buildingInteriorGroup);

    this.dungeonGroup.visible = false;
    this.scene.add(this.dungeonGroup);

    // Build sluice gate stepping bridge (shown when mill_sluice_open is true)
    const bridgeMat = sharedMats.std('#b8b0a0', { roughness: 0.9 });
    for (const [bx, by] of [[69, 39], [70, 39], [71, 39]]) {
      const sp = shiftCoord('old_mill_creek', bx, by);
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.96), bridgeMat);
      step.position.set(sp.x, 0.14, sp.y);
      step.receiveShadow = true;
      this.sluiceBridgeGroup.add(step);
    }
    this.sluiceBridgeGroup.visible = false;

    // Build herb meadow golden sunbeam alignment rays
    const rayMat = new THREE.MeshBasicMaterial({
      color: '#ffe570',
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const rayPos1 = shiftCoord('herb_meadow', 17, 40);
    const rayPos2 = shiftCoord('herb_meadow', 19, 41);
    const ray1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 2.2), rayMat);
    ray1.position.set(rayPos1.x, getTileHeight(rayPos1.x, rayPos1.y) + 0.85, rayPos1.y);
    const ray2 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 0.28), rayMat);
    ray2.position.set(rayPos2.x, getTileHeight(rayPos2.x, rayPos2.y) + 0.85, rayPos2.y);
    this.sunBeamGroup.add(ray1, ray2);
    this.sunBeamGroup.visible = false;
  }

  private getTerrainMat(key: TerrainTexKey): THREE.MeshLambertMaterial {
    let mat = this.terrainMats.get(key);
    if (!mat) {
      mat = new THREE.MeshLambertMaterial({ map: this.tex.terrain[key] });
      this.terrainMats.set(key, mat);
    }
    return mat;
  }

  private disposeChunkGroup(grp: THREE.Group) {
    grp.traverse((child) => {
      if ((child as THREE.InstancedMesh).isInstancedMesh) {
        (child as THREE.InstancedMesh).dispose();
      }
    });
  }

  private updateChunkStreaming(force = false) {
    if (this.save.mapScope !== 'overworld' && !force) return;
    const radius = this.isSoftwareGl ? 1 : 2; // 3x3 on software GL, 5x5 on hardware GPU
    const center = tileToChunk(this.px, this.py);
    const ck = chunkKey(center.cx, center.cy);
    if (!force && ck === this.lastChunkKey) return;
    this.lastChunkKey = ck;

    // Unload & dispose GPU instance buffers for chunks outside active radius
    this.loadedChunks.forEach((grp, key) => {
      const c = parseChunkKey(key);
      if (Math.max(Math.abs(c.cx - center.cx), Math.abs(c.cy - center.cy)) > radius) {
        this.chunkContainer.remove(grp);
        this.disposeChunkGroup(grp);
        this.loadedChunks.delete(key);
      }
    });

    // Build any newly visible 20x20 chunks around player
    const active = getActiveChunkCoords(this.px, this.py, radius);
    for (const c of active) {
      const key = chunkKey(c.cx, c.cy);
      if (!this.loadedChunks.has(key)) {
        const grp = this.buildChunkGroup(c.cx, c.cy);
        this.chunkContainer.add(grp);
        this.loadedChunks.set(key, grp);
      }
    }
  }

  private buildChunkGroup(cx: number, cy: number): THREE.Group {
    const grp = new THREE.Group();
    const { x0, y0, x1, y1 } = getChunkBounds(cx, cy);
    const buckets = new Map<TerrainTexKey, Array<{ x: number; z: number; h: number }>>();
    const oakCoords: Array<{ x: number; z: number; h: number }> = [];
    const pineCoords: Array<{ x: number; z: number; h: number }> = [];
    const sakuraCoords: Array<{ x: number; z: number; h: number }> = [];
    const hedgeCoords: Array<{ x: number; z: number; h: number }> = [];
    const fenceCoords: Array<{ x: number; z: number; h: number }> = [];
    const stoneWallCoords: Array<{ x: number; z: number; h: number }> = [];

    for (let y = y0; y < y1; y++) {
      const row = WORLD_MAP.grid[y];
      if (!row) continue;
      for (let x = x0; x < x1; x++) {
        const ch = row[x];
        const key = tileCharToTex(ch);
        const h = getTileHeight(x, y, 'overworld');
        if (key) {
          let list = buckets.get(key);
          if (!list) {
            list = [];
            buckets.set(key, list);
          }
          list.push({ x, z: y, h });
        }
        if (ch === 'T') oakCoords.push({ x, z: y, h });
        else if (ch === 'P') pineCoords.push({ x, z: y, h });
        else if (ch === 'A') sakuraCoords.push({ x, z: y, h });
        else if (ch === 'H') hedgeCoords.push({ x, z: y, h });
        else if (ch === 'F') fenceCoords.push({ x, z: y, h });
        else if (ch === 'S') stoneWallCoords.push({ x, z: y, h });
      }
    }

    const baseFloor = -1.2;
    const unitBox = sharedGeos.box(1, 1, 1);

    buckets.forEach((items, key) => {
      const mat = this.getTerrainMat(key);
      const im = new THREE.InstancedMesh(unitBox, mat, items.length);
      items.forEach((it, i) => {
        const tall = Math.max(0.2, it.h - baseFloor);
        _vec3A.set(it.x, baseFloor + tall / 2, it.z);
        _scale.set(1.005, tall, 1.005);
        _mat4.compose(_vec3A, _quat.identity(), _scale);
        im.setMatrixAt(i, _mat4);
        if (
          key === 'grass' ||
          key === 'moss' ||
          key === 'wildflower' ||
          key === 'amethyst' ||
          key === 'frostTurf' ||
          key === 'amberTurf' ||
          key === 'highlandRock'
        ) {
          const shade = ((it.x * 7 + it.z * 13) % 5) * 0.02;
          _color.setRGB(1 - shade, 1 - shade * 0.5, 1 - shade);
          im.setColorAt(i, _color);
        }
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      grp.add(im);
    });

    this.addInstancedTrees(oakCoords, 'oak', grp);
    this.addInstancedTrees(pineCoords, 'pine', grp);
    this.addInstancedTrees(sakuraCoords, 'sakura', grp);

    if (hedgeCoords.length > 0) {
      const hMat = sharedMats.std('#356b3a');
      const im = new THREE.InstancedMesh(sharedGeos.box(0.96, 1.15, 0.96), hMat, hedgeCoords.length);
      hedgeCoords.forEach((it, i) => {
        _vec3A.set(it.x, it.h + 0.575, it.z);
        _mat4.compose(_vec3A, _quat.identity(), _scale.set(1, 1, 1));
        im.setMatrixAt(i, _mat4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      grp.add(im);
    }

    if (fenceCoords.length > 0) {
      const fMat = sharedMats.std('#855832');
      const im = new THREE.InstancedMesh(sharedGeos.box(0.98, 0.62, 0.22), fMat, fenceCoords.length);
      fenceCoords.forEach((it, i) => {
        _vec3A.set(it.x, it.h + 0.31, it.z);
        _mat4.compose(_vec3A, _quat.identity(), _scale.set(1, 1, 1));
        im.setMatrixAt(i, _mat4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      grp.add(im);
    }

    if (stoneWallCoords.length > 0) {
      const sMat = sharedMats.std('#827a6d');
      const im = new THREE.InstancedMesh(sharedGeos.box(0.98, 1.45, 0.98), sMat, stoneWallCoords.length);
      stoneWallCoords.forEach((it, i) => {
        _vec3A.set(it.x, it.h + 0.725, it.z);
        _mat4.compose(_vec3A, _quat.identity(), _scale.set(1, 1, 1));
        im.setMatrixAt(i, _mat4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      grp.add(im);
    }

    return grp;
  }

  private addInstancedTrees(
    coords: Array<{ x: number; z: number; h: number }>,
    kind: 'oak' | 'pine' | 'sakura',
    targetGroup: THREE.Group
  ) {
    if (coords.length === 0) return;
    const trunkGeo = sharedGeos.box(0.32, kind === 'pine' ? 1.1 : 1.0, 0.32);
    const trunkMat = sharedMats.std(kind === 'pine' ? '#4a3220' : kind === 'sakura' ? '#5c3c36' : '#6e472c');
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, coords.length);

    const crownGeo =
      kind === 'pine'
        ? sharedGeos.box(1.42, 0.96, 1.42)
        : sharedGeos.box(1.52, 0.94, 1.52);
    const crownMat = sharedMats.std(
      kind === 'pine' ? '#285c42' : kind === 'sakura' ? '#f7a8be' : '#408a48'
    );
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, coords.length);

    const topGeo =
      kind === 'pine'
        ? sharedGeos.box(0.88, 0.92, 0.88)
        : sharedGeos.box(0.98, 0.62, 0.98);
    const topMat = sharedMats.std(
      kind === 'pine' ? '#367554' : kind === 'sakura' ? '#ffd1df' : '#5fad57'
    );
    const tops = new THREE.InstancedMesh(topGeo, topMat, coords.length);

    coords.forEach((it, i) => {
      const varScale = 0.88 + ((it.x * 11 + it.z * 7) % 5) * 0.07;
      const sectorId = getSectorAt(it.x, it.z).id;
      _vec3A.set(it.x, it.h + 0.5 * varScale, it.z);
      _scale.set(varScale, varScale, varScale);
      _mat4.compose(_vec3A, _quat.identity(), _scale);
      trunks.setMatrixAt(i, _mat4);

      _vec3A.set(it.x, it.h + (kind === 'pine' ? 1.45 : 1.44) * varScale, it.z);
      _scale.set(varScale, varScale * (kind === 'sakura' ? 0.84 : 1.0), varScale);
      _mat4.compose(_vec3A, _quat.identity(), _scale);
      crowns.setMatrixAt(i, _mat4);

      if (kind === 'sakura') {
        if (sectorId === 'sector_amethyst') _color.set('#b47de0');
        else if (i % 3 === 0) _color.set('#ffb8cf');
        else _color.set('#ffffff');
        crowns.setColorAt(i, _color);
      } else if (sectorId === 'sector_amberwood') {
        _color.set(i % 2 === 0 ? '#d96b27' : '#b83b28');
        crowns.setColorAt(i, _color);
        tops.setColorAt(i, _color);
      } else if (sectorId === 'sector_frostbloom') {
        _color.set('#7be0e3');
        crowns.setColorAt(i, _color);
        tops.setColorAt(i, _color);
      } else if (kind === 'oak' && i % 5 === 0) {
        _color.set('#559e4c');
        crowns.setColorAt(i, _color);
      } else if (kind === 'oak' || kind === 'pine') {
        _color.set('#ffffff');
        crowns.setColorAt(i, _color);
        tops.setColorAt(i, _color);
      }

      _vec3A.set(
        it.x + (kind === 'pine' ? 0 : 0.12),
        it.h + (kind === 'pine' ? 2.32 : 2.1) * varScale,
        it.z
      );
      _scale.set(varScale, varScale, varScale);
      _mat4.compose(_vec3A, _quat.identity(), _scale);
      tops.setMatrixAt(i, _mat4);
    });
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    tops.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    if (tops.instanceColor) tops.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    crowns.computeBoundingSphere();
    tops.computeBoundingSphere();
    targetGroup.add(trunks, crowns, tops);
  }

  private buildInterior() {
    const unit = sharedGeos.box(1, 1, 1);
    const intMats = new Map<TerrainTexKey, THREE.MeshLambertMaterial>();
    for (let y = 0; y < INT_H; y++) {
      for (let x = 0; x < INT_W; x++) {
        const ch = INTERIOR_GRID[y][x];
        const key = tileCharToTex(ch) ?? 'intFloor';
        const isWall = ch === 'W';
        const h = isWall ? 2.6 : 0.35;
        let tileMat = intMats.get(key);
        if (!tileMat) {
          tileMat = new THREE.MeshLambertMaterial({ map: this.tex.terrain[key] });
          intMats.set(key, tileMat);
        }
        const m = new THREE.Mesh(unit, tileMat);
        m.scale.set(1.01, h, 1.01);
        m.position.set(x, isWall ? h / 2 : -0.175, y);
        this.interiorGroup.add(m);
      }
    }
    // Cozy exit doormat marker
    const mat = new THREE.Mesh(
      sharedGeos.box(1.8, 0.06, 0.8),
      sharedMats.std('#e59a24')
    );
    mat.position.set(INTERIOR_EXIT.x + 0.5, 0.04, INTERIOR_EXIT.y - 0.3);
    this.interiorGroup.add(mat);
    // Warm cottage interior lamp
    const lamp = buildLantern3D();
    lamp.position.set(1.6, 0, 1.6);
    this.collectGlows(lamp);
    this.interiorGroup.add(lamp);
    this.interiorGroup.visible = false;
  }

  private collectGlows(obj: THREE.Object3D, collectAnimated = true) {
    obj.traverse((child) => {
      if (child.userData?.glow) {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshLambertMaterial;
        if (mat && 'emissiveIntensity' in mat && !this.glowMatSeen.has(mat)) {
          this.glowMatSeen.add(mat);
          this.glowTargets.push({
            mat,
            day: child.userData.glow.day,
            night: child.userData.glow.night,
          });
        }
      }
      if (!collectAnimated) return;
      if (child.userData?.windmillSails) this.animWindmills.push(child.userData.windmillSails);
      if (child.userData?.floatCrystal) this.animFloatCrystals.push(child.userData.floatCrystal);
      if (child.userData?.flame) this.animFlames.push(child.userData.flame);
      if (child.userData?.banner) this.animBanners.push(child.userData.banner);
      if (child.userData?.boat) this.animBoats.push(child.userData.boat);
      if (child.userData?.lighthouseBeam && child.userData?.lighthouseBeamMat) {
        this.animLighthouseBeams.push({
          group: child.userData.lighthouseBeam,
          mat: child.userData.lighthouseBeamMat,
        });
      }
    });
  }

  private rebuildBuildingInterior(def: BuildingInteriorDef) {
    while (this.buildingInteriorGroup.children.length > 0) {
      const c = this.buildingInteriorGroup.children[0];
      this.buildingInteriorGroup.remove(c);
      disposeObject3D(c);
    }
    this.buildingAnimSpins = [];
    this.buildingAnimFloats = [];
    this.interiorNpcEntries = [];
    this.builtBuildingId = def.id;

    const unit = sharedGeos.box(1, 1, 1);
    const bMats = new Map<TerrainTexKey, THREE.MeshLambertMaterial>();
    const rows = def.grid.length;
    for (let y = 0; y < rows; y++) {
      const row = def.grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        const key = tileCharToTex(ch) ?? 'intFloor';
        const isWall = ch === 'W';
        const wallH = def.id === 'castle_keep' ? 3.2 : 2.6;
        const h = isWall ? wallH : 0.35;
        let tileMat = bMats.get(key);
        if (!tileMat) {
          tileMat = new THREE.MeshLambertMaterial({ map: this.tex.terrain[key] });
          bMats.set(key, tileMat);
        }
        const m = new THREE.Mesh(unit, tileMat);
        m.scale.set(1.01, h, 1.01);
        m.position.set(x, isWall ? h / 2 : -0.175, y);
        this.buildingInteriorGroup.add(m);
      }
    }

    // Exit doormat marker
    const exitMat = new THREE.Mesh(
      sharedGeos.box(Math.max(1.6, def.exitW - 0.1), 0.06, 0.8),
      sharedMats.std('#e59a24')
    );
    exitMat.position.set(def.exitX + (def.exitW - 1) / 2, 0.04, def.exitY - 0.3);
    this.buildingInteriorGroup.add(exitMat);

    // Interior furniture, props & landmarks
    const propsGrp = buildBuildingInteriorProps3D(def);
    this.collectGlows(propsGrp, false);
    propsGrp.traverse((child) => {
      if (child.userData?.windmillSails) this.buildingAnimSpins.push(child.userData.windmillSails);
      if (child.userData?.floatCrystal) this.buildingAnimFloats.push(child.userData.floatCrystal);
    });
    this.buildingInteriorGroup.add(propsGrp);

    // Interior NPCs (only rendered inside this building, filtered by onlyHours)
    for (const npc of def.npcs ?? []) {
      const grp = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        map: this.tex.getCharacterTexture(npc.sprite as NpcSpriteRole, npc.dir, 0),
        transparent: true,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
      });
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.32), mat);
      sp.position.y = 0.65;
      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.72),
        new THREE.MeshBasicMaterial({ map: this.tex.shadowTex, transparent: true, depthWrite: false })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      grp.add(sp, sh);
      grp.position.set(npc.x, 0, npc.y);
      grp.visible = this.isInteriorNpcVisible(npc);
      this.buildingInteriorGroup.add(grp);
      this.interiorNpcEntries.push({ def: npc, group: grp, sprite: sp });
    }
  }

  private isInteriorNpcVisible(npc: InteriorNpcDef): boolean {
    if (!npc.onlyHours) return true;
    const h = this.save.worldTime.hour;
    const { start, end } = npc.onlyHours;
    return start <= end ? h >= start && h <= end : h >= start || h <= end;
  }

  private getDungeonSig(room: DungeonRoomDef): string {
    const f = this.save.flags;
    const crates = (room.crates ?? [])
      .map((c) => {
        const p = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
        return `${c.id}:${p.x},${p.y}`;
      })
      .join('|');
    const torches = (room.sequenceTorches ?? []).map((t) => (f[t.flag] ? '1' : '0')).join('');
    const mirrors = (room.mirrors ?? [])
      .map((m) => `${m.id}:${this.save.puzzleStates[m.id] ?? m.defaultState}`)
      .join('|');
    const flagsKey = `${f[DUNGEON_FLAGS.entryCleared] ? 1 : 0}${f[DUNGEON_FLAGS.torchCleared] ? 1 : 0}${f[DUNGEON_FLAGS.mirrorCleared] ? 1 : 0}${f[DUNGEON_FLAGS.chestLeft] ? 1 : 0}${f[DUNGEON_FLAGS.chestRight] ? 1 : 0}${f[DUNGEON_FLAGS.bossDefeated] ? 1 : 0}`;
    return `${room.id}_${flagsKey}_${crates}_${torches}_${mirrors}`;
  }

  private rebuildDungeonRoom(room: DungeonRoomDef) {
    while (this.dungeonGroup.children.length > 0) {
      const c = this.dungeonGroup.children[0];
      this.dungeonGroup.remove(c);
      disposeObject3D(c);
    }
    this.dungeonFlames = [];
    this.builtDungeonSig = this.getDungeonSig(room);

    const unit = sharedGeos.box(1, 1, 1);
    const floorMat = new THREE.MeshLambertMaterial({ map: this.tex.terrain.cobble, color: '#8f9aa3' });
    const wallMat = new THREE.MeshLambertMaterial({ map: this.tex.terrain.cliff, color: '#6b7a75' });
    const mossCapMat = sharedMats.std('#4c703b');
    const rows = room.grid.length;
    for (let y = 0; y < rows; y++) {
      const row = room.grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        const isWall = ch === 'S';
        const h = isWall ? 2.6 : 0.35;
        const m = new THREE.Mesh(unit, isWall ? wallMat : floorMat);
        m.scale.set(1.01, h, 1.01);
        m.position.set(x, isWall ? h / 2 : -0.175, y);
        this.dungeonGroup.add(m);
        if (isWall && (x + y) % 5 === 0) {
          const moss = new THREE.Mesh(sharedGeos.box(0.75, 0.14, 0.75), mossCapMat);
          moss.position.set(x, 2.64, y);
          this.dungeonGroup.add(moss);
        }
      }
    }

    const { group, flames } = buildDungeonRoomContent3D(room, this.save);
    this.dungeonFlames = flames;
    this.collectGlows(group, false);
    this.dungeonGroup.add(group);
  }

  private buildWorldProps() {
    // Buildings
    for (const b of WORLD_MAP.buildings) {
      const cx = b.x + (b.w - 1) / 2;
      const cz = b.y + (b.h - 1) / 2;
      const h = getTileHeight(Math.round(cx), Math.round(cz));
      const lv = b.kind === 'player_house' ? getHouseTier(this.save) : 1;
      const mesh = buildBuilding3D(b, lv);
      mesh.position.set(cx, h, cz);
      this.collectGlows(mesh);
      this.overworldGroup.add(mesh);
      if (b.kind === 'player_house') {
        this.houseBuildingMesh = mesh;
        this.houseTierBuilt = lv;
      }
    }

    // Tier 2+ player homestead yard upgrades: outdoor alchemy bench + 4 tilled garden plots
    this.houseTier2YardGroup.clear();
    const bench = buildOutdoorAlchemyBench3D();
    bench.position.set(
      HOUSE_TIER2_ALCHEMY_BENCH.x,
      getTileHeight(HOUSE_TIER2_ALCHEMY_BENCH.x, HOUSE_TIER2_ALCHEMY_BENCH.y),
      HOUSE_TIER2_ALCHEMY_BENCH.y
    );
    this.collectGlows(bench);
    this.houseTier2YardGroup.add(bench);
    const tilledMat = new THREE.MeshLambertMaterial({ map: this.tex.terrain.soil });
    const soilGeo = sharedGeos.box(0.98, 0.08, 0.98);
    for (const p of HOUSE_TIER2_EXTRA_PLOTS) {
      const tile = new THREE.Mesh(soilGeo, tilledMat);
      tile.position.set(p.x, getTileHeight(p.x, p.y) + 0.01, p.y);
      this.houseTier2YardGroup.add(tile);
    }
    this.houseTier2YardGroup.visible = getHouseTier(this.save) >= 2;
    this.overworldGroup.add(this.houseTier2YardGroup);

    // Floating crisp signage labels above Crownport's 4 corner market stalls
    Object.values(CITY_SHOPS).forEach((shop) => {
      const label = CITY_SHOP_UI[this.save.language].shops[shop.id].shortLabel;
      const tex = this.tex.getShopLabelTexture(label, shop.accentColor);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      const h = getTileHeight(shop.x, shop.y);
      sp.scale.set(2.5, 0.62, 1);
      sp.position.set(shop.x, h + 3.25, shop.y - 1.1);
      sp.userData.shopId = shop.id;
      this.overworldGroup.add(sp);
    });

    // Street Lanterns (store positions for dynamic night PointLight pooling!)
    for (const l of WORLD_MAP.lanterns) {
      const mesh = buildLantern3D();
      const h = getTileHeight(l.x, l.y);
      mesh.position.set(l.x, h, l.y);
      this.collectGlows(mesh);
      this.overworldGroup.add(mesh);
      this.lanternPositions.push(new THREE.Vector3(l.x, h + 2.0, l.y));
    }

    // Stations & Grand Landmarks (Lighthouse, Sailboats, Mine Arch, Torii, Hot Spring, etc.)
    for (const st of WORLD_MAP.stations) {
      if (st.kind === 'house_door' || st.kind === 'house_exit') continue;
      const mesh = buildStation3D(st);
      const h = st.kind === 'sailboat' ? -0.18 : getTileHeight(st.x, st.y);
      mesh.position.set(st.x, h, st.y);
      this.collectGlows(mesh);
      this.overworldGroup.add(mesh);
      if (st.kind === 'campfire') {
        this.lanternPositions.push(new THREE.Vector3(st.x, h + 0.9, st.y));
      }
    }

    // Crates
    for (const c of WORLD_MAP.crates) {
      const pos = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
      const mesh = buildCrate3D(c.style);
      mesh.position.set(pos.x, getTileHeight(pos.x, pos.y), pos.y);
      this.dynamicOverworld.add(mesh);
      this.crateMeshes.set(c.id, mesh);
    }

    // Pressure Plates
    for (const p of WORLD_MAP.plates) {
      const mesh = buildPlate3D(false);
      mesh.position.set(p.x, getTileHeight(p.x, p.y), p.y);
      this.dynamicOverworld.add(mesh);
      this.plateMeshes.set(p.id, { group: mesh, pressed: false });
    }

    // Gates
    for (const gDef of WORLD_MAP.gates) {
      const mesh = buildGate3D(gDef.w, gDef.h, gDef.style);
      const cx = gDef.x + (gDef.w - 1) / 2;
      const cz = gDef.y + (gDef.h - 1) / 2;
      mesh.position.set(cx, getTileHeight(Math.round(cx), Math.round(cz)), cz);
      this.dynamicOverworld.add(mesh);
      this.gateMeshes.set(gDef.id, mesh);
    }

    // Pickups
    for (const p of WORLD_MAP.pickups) {
      const grp = new THREE.Group();
      const spTex = this.tex.getPickupTexture(p.kind, p.ingredient, p.material);
      const sp = new THREE.Mesh(
        new THREE.PlaneGeometry(0.75, 0.75),
        new THREE.MeshBasicMaterial({ map: spTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide })
      );
      sp.position.y = 0.45;
      grp.add(sp);
      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.55, 0.55),
        new THREE.MeshBasicMaterial({ map: this.tex.shadowTex, transparent: true, depthWrite: false })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      grp.add(sh);
      grp.position.set(p.x, getTileHeight(p.x, p.y), p.y);
      grp.userData.pickupDef = p;
      grp.userData.billboard = sp;
      this.dynamicOverworld.add(grp);
      this.pickupMeshes.set(p.id, grp);
    }
  }

  private initPlayer() {
    this.playerSpriteMat = new THREE.MeshBasicMaterial({
      map: this.tex.getCharacterTexture('player', this.dir, 0),
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    this.playerSprite = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.32), this.playerSpriteMat);
    this.playerSprite.position.y = 0.65;

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({ map: this.tex.shadowTex, transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;

    this.playerGroup.add(this.playerSprite, shadow);
    this.playerGroup.position.set(this.px, getTileHeight(this.px, this.py, this.save.mapScope), this.py);
    this.scene.add(this.playerGroup);
  }

  private initNpcs() {
    this.npcStates.clear();
    WORLD_MAP.npcs.forEach((npc, idx) => {
      const target = getNpcScheduleTarget(npc, this.save);
      const grp = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        map: this.tex.getCharacterTexture(npc.sprite, 'down', 0),
        transparent: true,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
      });
      const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.32), mat);
      sp.position.y = 0.65;
      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.72),
        new THREE.MeshBasicMaterial({ map: this.tex.shadowTex, transparent: true, depthWrite: false })
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.03;
      const emoteMat = new THREE.SpriteMaterial({
        map: this.tex.getEmoteTexture('spark'),
        transparent: true,
      });
      const emoteSp = new THREE.Sprite(emoteMat);
      emoteSp.scale.set(0.72, 0.72, 1);
      emoteSp.position.y = 1.65;
      emoteSp.visible = false;

      grp.add(sp, sh, emoteSp);
      grp.position.set(target.x, getTileHeight(target.x, target.y), target.y);
      this.dynamicOverworld.add(grp);

      this.npcStates.set(npc.id, {
        x: target.x,
        y: target.y,
        dir: 'down',
        walkTimer: 0,
        wanderX: target.x,
        wanderY: target.y,
        wanderPause: 0.8 + (idx % 4) * 0.7,
        emote: null,
        emoteTimer: 0,
        chatterText: null,
        chatterTimer: 0,
        chatterCooldown: 1.8 + (idx % 5) * 1.1,
        group: grp,
        sprite: sp,
        spriteMat: mat,
        emoteSprite: emoteSp,
        emoteMat,
      });
    });
  }

  private initMerchant() {
    this.merchantWagon = buildMerchantWagon3D();
    this.merchantWagon.position.set(0, 0, -0.8);
    this.collectGlows(this.merchantWagon);
    this.merchantSpriteMat = new THREE.MeshBasicMaterial({
      map: this.tex.getCharacterTexture('merchant', 'down', 0),
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    this.merchantSprite = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.35), this.merchantSpriteMat);
    this.merchantSprite.position.set(0.1, 0.66, 0.65);
    this.merchantGroup.add(this.merchantWagon, this.merchantSprite);
    this.merchantGroup.visible = false;
    this.dynamicOverworld.add(this.merchantGroup);
  }

  // =========================================================================
  // PUBLIC API (mirrors OverworldEngine + 3D Camera & Build Rotation/Elevation)
  // =========================================================================

  public start() {
    this.lastTs = performance.now();
    this.scheduleNextTick();
  }

  private scheduleNextTick() {
    if (this.destroyed) return;
    if (this.isSoftwareGl) {
      // Wait for GPU fence + short breather so software GL stays responsive and never stalls the tab
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (this.destroyed) return;
          const st = sync ? gl.clientWaitSync(sync, 0, 0) : gl.ALREADY_SIGNALED;
          if (st === gl.TIMEOUT_EXPIRED) {
            this.pendingTimer = window.setTimeout(poll, 16);
          } else {
            if (sync) gl.deleteSync(sync);
            const wait = Math.max(0, 80 - (performance.now() - this.lastFrameMs));
            this.pendingTimer = window.setTimeout(() => this.loop(performance.now()), wait);
          }
        };
        this.pendingTimer = window.setTimeout(poll, 12);
      } else {
        this.pendingTimer = window.setTimeout(() => this.loop(performance.now()), 85);
      }
    } else {
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  public destroy() {
    this.destroyed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.pendingTimer !== null) window.clearTimeout(this.pendingTimer);
    this.resizeObserver?.disconnect();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.boundLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.boundRestored);

    this.ambientLife.dispose();
    this.npcSocial.dispose();
    this.loadedChunks.forEach((grp) => this.disposeChunkGroup(grp));
    this.loadedChunks.clear();
    this.terrainMats.forEach((mat) => mat.dispose());
    this.terrainMats.clear();
    disposeObject3D(this.scene);
    this.ghostValidMat.dispose();
    this.ghostBadMat.dispose();
    this.tex.dispose();
    sharedGeos.dispose();
    sharedMats.dispose();
    this.renderer.dispose();
  }

  public getPlayerTransform(): { x: number; y: number; dir: Direction } {
    return { x: this.px, y: this.py, dir: this.dir };
  }

  public teleportTo(
    x: number,
    y: number,
    dir: Direction = 'down',
    scope: MapScope = this.save.mapScope
  ) {
    this.px = x;
    this.py = y;
    this.dir = dir;
    const h = getTileHeight(x, y, scope);
    this.camFocus.set(x, h + 0.5, y);
    this.playerGroup.position.set(x, h, y);
    this.updateChunkStreaming(false);
  }

  public setSave(next: SaveState) {
    const scopeChanged =
      next.mapScope !== this.save.mapScope ||
      (next.mapScope === 'building_int' && next.activeBuildingId !== this.save.activeBuildingId);
    const langChanged = next.language !== this.save.language;
    this.save = next;

    if (scopeChanged) {
      this.px = next.playerX;
      this.py = next.playerY;
      this.dir = next.playerDir;
      const h = getTileHeight(this.px, this.py, next.mapScope);
      this.camFocus.set(this.px, h + 0.5, this.py);
      this.playerGroup.position.set(this.px, h, this.py);
      this.updateChunkStreaming(false);
    }

    if (langChanged) {
      // Refresh floating stall signs in new language
      this.overworldGroup.children.forEach((child) => {
        if (child.userData?.shopId) {
          const sp = child as THREE.Sprite;
          const sid = child.userData.shopId as keyof typeof CITY_SHOPS;
          const txt = CITY_SHOP_UI[next.language].shops[sid].shortLabel;
          sp.material.map = this.tex.getShopLabelTexture(txt, CITY_SHOPS[sid].accentColor);
          sp.material.needsUpdate = true;
        }
      });
    }

    this.syncWorldEntities(false);
  }

  public setInteractive(active: boolean) {
    this.active = active;
    if (!active) {
      this.keys.clear();
      this.virtualVec = { x: 0, y: 0 };
      this.npcSocial.cancelNearPlayer(this.px, this.py, this.npcStates, 3.2);
    }
  }

  public setBuildMode(enabled: boolean, furnitureId: FurnitureId | null, removeMode: boolean) {
    this.buildMode = enabled;
    this.buildFurnitureId = furnitureId;
    this.buildRemoveMode = removeMode;
    if (!enabled) {
      this.hoverTile = null;
      if (this.ghostGroup) this.ghostGroup.visible = false;
    } else {
      this.rebuildGhost();
    }
  }

  public setBuildRotation(rot: 0 | 1 | 2 | 3) {
    this.buildRotation = rot;
  }

  public setBuildElevation(yLevel: number) {
    this.buildElevation = Math.max(0, Math.min(3, Math.round(yLevel)));
  }

  public rotateCamera(deltaStep: number) {
    const nextIdx = (((this.camYawIndex + deltaStep) % 4) + 4) % 4 as 0 | 1 | 2 | 3;
    this.camYawIndex = nextIdx;
    this.targetYaw += deltaStep * (Math.PI / 2);
    sound.click();
    this.cb.onCameraYawChange?.(nextIdx);
  }

  public getCameraYawIndex(): 0 | 1 | 2 | 3 {
    return this.camYawIndex;
  }

  public setKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  public setVirtualDirection(x: number, y: number) {
    this.virtualVec.x = x;
    this.virtualVec.y = y;
  }

  public handleCanvasPointerMove(clientX: number, clientY: number) {
    if (!this.buildMode) {
      this.hoverTile = null;
      return;
    }
    const rect = this.renderer.domElement.getBoundingClientRect();
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    _raycaster.setFromCamera(_ndc, this.camera);
    const homesteadSample = shiftCoord('player_homestead', 15, 62);
    const groundY =
      this.save.mapScope !== 'overworld' ? 0 : getTileHeight(homesteadSample.x, homesteadSample.y);
    _groundPlane.set(new THREE.Vector3(0, 1, 0), -groundY);
    if (_raycaster.ray.intersectPlane(_groundPlane, _vec3A)) {
      this.hoverTile = { x: Math.round(_vec3A.x), y: Math.round(_vec3A.z) };
    }
  }

  public handleCanvasPointerDown(clientX: number, clientY: number) {
    if (!this.buildMode || !this.active) return;
    this.handleCanvasPointerMove(clientX, clientY);
    if (!this.hoverTile) return;
    const { x, y } = this.hoverTile;
    if (this.buildRemoveMode) {
      this.cb.onBuildRemoveRequest?.(x, y);
      return;
    }
    if (!this.buildFurnitureId) return;
    if (this.canPlaceFurnitureAt(x, y, this.buildFurnitureId, this.buildElevation)) {
      this.cb.onBuildPlaceRequest?.(x, y, this.buildRotation, this.buildElevation);
    } else {
      sound.invalidSwap();
    }
  }

  public enterHouse() {
    sound.click();
    const ret = shiftCoord('player_homestead', 13, 60);
    const next: SaveState = {
      ...this.save,
      mapScope: 'homestead_int',
      zone: 'homestead_int',
      overworldReturnX: ret.x,
      overworldReturnY: ret.y,
      playerX: 5.5,
      playerY: 6.2,
      playerDir: 'up',
    };
    this.px = next.playerX;
    this.py = next.playerY;
    this.dir = 'up';
    this.save = next;
    this.cb.onStateChange(next);
    this.syncWorldEntities(true);
    this.cb.onZoneBanner(
      REGION_NAMES[next.language].homestead_int,
      ZONE_SUBTITLES[next.language].homestead_int
    );
  }

  public enterBuilding(buildingId: string) {
    const def = getBuildingInterior(buildingId);
    if (!def) return;
    sound.click();
    const next: SaveState = {
      ...this.save,
      mapScope: 'building_int',
      activeBuildingId: def.id,
      zone: def.regionId,
      overworldReturnZone: def.regionId,
      overworldReturnX: def.overworldDoor.returnX,
      overworldReturnY: def.overworldDoor.returnY,
      playerX: def.spawnX,
      playerY: def.spawnY,
      playerDir: 'up',
    };
    this.px = next.playerX;
    this.py = next.playerY;
    this.dir = 'up';
    this.save = next;
    this.cb.onStateChange(next);
    this.syncWorldEntities(true);
    this.cb.onZoneBanner(def.title[next.language], def.subtitle[next.language]);
  }

  public enterDungeon(
    roomId: DungeonRoomId = 'ruin_entry',
    spawnX = 5.5,
    spawnY = 7.5,
    spawnDir: Direction = 'up'
  ) {
    const room = getDungeonRoom(roomId);
    if (!room) return;
    sound.click();
    const next: SaveState = {
      ...this.save,
      mapScope: 'dungeon',
      activeDungeonRoomId: room.id,
      zone: DUNGEON_ENTRANCE.regionId,
      overworldReturnZone: DUNGEON_ENTRANCE.regionId,
      overworldReturnX: DUNGEON_ENTRANCE.returnX,
      overworldReturnY: DUNGEON_ENTRANCE.returnY,
      playerX: spawnX,
      playerY: spawnY,
      playerDir: spawnDir,
    };
    this.px = spawnX;
    this.py = spawnY;
    this.dir = spawnDir;
    this.save = next;
    this.cb.onStateChange(next);
    this.syncWorldEntities(true);
    this.cb.onZoneBanner(room.title[next.language], room.subtitle[next.language]);
  }

  public exitDungeon() {
    sound.click();
    const next: SaveState = {
      ...this.save,
      mapScope: 'overworld',
      activeDungeonRoomId: undefined,
      zone: DUNGEON_ENTRANCE.regionId,
      playerX: DUNGEON_ENTRANCE.returnX,
      playerY: DUNGEON_ENTRANCE.returnY,
      playerDir: 'down',
    };
    this.px = next.playerX;
    this.py = next.playerY;
    this.dir = 'down';
    this.save = next;
    this.cb.onStateChange(next);
    this.updateChunkStreaming(true);
    this.syncWorldEntities(true);
    this.cb.onZoneBanner(
      REGION_NAMES[next.language][DUNGEON_ENTRANCE.regionId],
      ZONE_SUBTITLES[next.language][DUNGEON_ENTRANCE.regionId]
    );
  }

  public triggerSealFlash(colorHex = '#80e5ff') {
    this.sealFlashColor.set(colorHex);
    this.sealFlashTimer = 0.45;
  }

  public exitBuilding() {
    sound.click();
    const def = getBuildingInterior(this.save.activeBuildingId);
    const fallbackVillage = shiftCoord('village_square', 44, 34);
    const rx = this.save.overworldReturnX || def?.overworldDoor.returnX || fallbackVillage.x;
    const ry = this.save.overworldReturnY || def?.overworldDoor.returnY || fallbackVillage.y;
    const returnZone = this.save.overworldReturnZone ?? def?.regionId ?? this.save.zone;
    const next: SaveState = {
      ...this.save,
      mapScope: 'overworld',
      activeBuildingId: undefined,
      zone: returnZone,
      playerX: rx,
      playerY: ry,
      playerDir: 'down',
    };
    this.px = rx;
    this.py = ry;
    this.dir = 'down';
    this.save = next;
    this.updateChunkStreaming(false);
    this.cb.onStateChange(next);
    this.syncWorldEntities(true);
    this.cb.onZoneBanner(
      REGION_NAMES[next.language][returnZone],
      ZONE_SUBTITLES[next.language][returnZone]
    );
  }

  public exitHouse() {
    sound.click();
    const fallbackHome = shiftCoord('player_homestead', 13, 60);
    const rx = this.save.overworldReturnX || fallbackHome.x;
    const ry = this.save.overworldReturnY || fallbackHome.y;
    const next: SaveState = {
      ...this.save,
      mapScope: 'overworld',
      activeBuildingId: undefined,
      zone: 'player_homestead',
      playerX: rx,
      playerY: ry,
      playerDir: 'down',
    };
    this.px = rx;
    this.py = ry;
    this.dir = 'down';
    this.save = next;
    this.updateChunkStreaming(false);
    this.cb.onStateChange(next);
    this.syncWorldEntities(true);
    this.cb.onZoneBanner(
      REGION_NAMES[next.language].player_homestead,
      ZONE_SUBTITLES[next.language].player_homestead
    );
  }

  public resetCratesInRegion() {
    const region = this.save.zone;
    const nextPos = { ...this.save.cratePositions };
    let changed = false;
    for (const c of WORLD_MAP.crates) {
      if (c.regionId === region) {
        nextPos[c.id] = { x: c.x, y: c.y };
        changed = true;
      }
    }
    if (changed) {
      sound.shuffle();
      const next = { ...this.save, cratePositions: nextPos };
      this.save = next;
      this.cb.onStateChange(next);
      this.syncWorldEntities(false);
    }
  }

  public hasPuzzlesInCurrentRegion(): boolean {
    if (this.save.mapScope !== 'overworld') return false;
    return WORLD_MAP.crates.some((c) => c.regionId === this.save.zone);
  }

  public spawnCelebrationBurst(_tx: number, _ty: number, _color: string, _count = 0) {
    // Particles disabled for smoother frame pacing
  }

  public spawnFloatingText(tx: number, ty: number, text: string, color = '#ffd859') {
    const h = getTileHeight(tx, ty, this.save.mapScope);
    this.floatingTexts.push({
      wx: tx,
      wy: h + 1.45,
      wz: ty,
      text,
      color,
      life: 0,
      maxLife: 1.35,
    });
  }

  private ensureMinimapBase(): HTMLCanvasElement {
    if (this.minimapBaseCanvas) return this.minimapBaseCanvas;
    const c = document.createElement('canvas');
    c.width = WORLD_W;
    c.height = WORLD_H;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < WORLD_H; y++) {
      const row = WORLD_MAP.grid[y];
      for (let x = 0; x < WORLD_W; x++) {
        const ch = row[x] as TileChar;
        ctx.fillStyle = BIOME_MINIMAP_COLORS[ch] ?? '#689e4f';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    this.minimapBaseCanvas = c;
    return c;
  }

  public renderMinimap(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    if (this.save.mapScope === 'homestead_int') {
      ctx.fillStyle = '#4f3524';
      ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#b07b4a';
      ctx.fillRect(8, 8, cw - 16, ch - 16);
      const px = (this.px / INT_W) * cw;
      const py = (this.py / INT_H) * ch;
      ctx.fillStyle = '#ffe566';
      ctx.fillRect(px - 3, py - 3, 6, 6);
      return;
    }

    if (this.save.mapScope === 'building_int') {
      const def = getBuildingInterior(this.save.activeBuildingId);
      if (def) {
        const rows = def.grid.length;
        const cols = def.grid[0]?.length ?? 11;
        const sx = cw / cols;
        const sy = ch / rows;
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const c = def.grid[y][x];
            ctx.fillStyle =
              c === 'W' ? '#3d2c22' : c === 'R' ? '#b33939' : c === 'u' ? '#dfd5bd' : '#a87b4e';
            ctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
          }
        }
        ctx.fillStyle = '#ffe566';
        ctx.fillRect(this.px * sx - 3, this.py * sy - 3, 6, 6);
      }
      return;
    }

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.ensureMinimapBase(), 0, 0, cw, ch);

    const sx = cw / WORLD_W;
    const sy = ch / WORLD_H;
    // Waystones cyan dots
    ctx.fillStyle = '#6ce8ff';
    for (const ws of WORLD_MAP.waystones) {
      ctx.fillRect(ws.x * sx - 1.5, ws.y * sy - 1.5, 3, 3);
    }
    // Active merchant caravan gold dot
    if (this.save.merchant?.active) {
      ctx.fillStyle = '#ffd859';
      ctx.fillRect(this.save.merchant.x * sx - 2, this.save.merchant.y * sy - 2, 4, 4);
    }
    // Custom map markers / pins
    if (Array.isArray(this.save.mapMarkers)) {
      for (const m of this.save.mapMarkers) {
        ctx.fillStyle = m.color || '#ff4f3d';
        ctx.fillRect(m.x * sx - 2, m.y * sy - 2, 4, 4);
      }
    }
    // Player bright white/gold chevron dot
    const ppx = this.px * sx;
    const ppy = this.py * sy;
    ctx.fillStyle = '#24170f';
    ctx.fillRect(ppx - 3, ppy - 3, 6, 6);
    ctx.fillStyle = '#ffe566';
    ctx.fillRect(ppx - 2, ppy - 2, 4, 4);
  }

  // =========================================================================
  // SYNC WORLD STATE -> 3D SCENE
  // =========================================================================

  private syncWorldEntities(forceRebuild: boolean) {
    const scope = this.save.mapScope;
    this.overworldGroup.visible = scope === 'overworld';
    this.interiorGroup.visible = scope === 'homestead_int';
    this.buildingInteriorGroup.visible = scope === 'building_int';
    this.dungeonGroup.visible = scope === 'dungeon';

    if (scope === 'building_int') {
      const def = getBuildingInterior(this.save.activeBuildingId);
      if (def && (this.builtBuildingId !== def.id || forceRebuild)) {
        this.rebuildBuildingInterior(def);
      }
    }
    if (scope === 'dungeon') {
      const room = getDungeonRoom(this.save.activeDungeonRoomId) ?? getDungeonRoom('ruin_entry');
      if (room && (this.builtDungeonSig !== this.getDungeonSig(room) || forceRebuild)) {
        this.rebuildDungeonRoom(room);
      }
    }

    // House tier upgrade visual swap!
    const activeTier = getHouseTier(this.save);
    this.houseTier2YardGroup.visible = activeTier >= 2;
    if (activeTier !== this.houseTierBuilt) {
      const def = WORLD_MAP.buildings.find((b) => b.kind === 'player_house');
      if (def) {
        if (this.houseBuildingMesh) {
          this.overworldGroup.remove(this.houseBuildingMesh);
          disposeObject3D(this.houseBuildingMesh);
        }
        const cx = def.x + (def.w - 1) / 2;
        const cz = def.y + (def.h - 1) / 2;
        const nextMesh = buildBuilding3D(def, activeTier);
        nextMesh.position.set(cx, getTileHeight(Math.round(cx), Math.round(cz)), cz);
        this.collectGlows(nextMesh);
        this.overworldGroup.add(nextMesh);
        this.houseBuildingMesh = nextMesh;
        this.houseTierBuilt = activeTier;
      }
    }

    // Sluice gate bridge & meadow sunbeam
    this.sluiceBridgeGroup.visible = Boolean(this.save.flags.mill_sluice_open);
    this.sunBeamGroup.visible =
      (this.save.puzzleStates.hm_mirror_1 ?? 1) === 2 &&
      (this.save.puzzleStates.hm_mirror_2 ?? 0) === 1;

    // Crates
    for (const c of WORLD_MAP.crates) {
      const pos = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
      const mesh = this.crateMeshes.get(c.id);
      if (mesh) mesh.position.set(pos.x, getTileHeight(pos.x, pos.y), pos.y);
    }

    // Gates
    for (const g of WORLD_MAP.gates) {
      const mesh = this.gateMeshes.get(g.id);
      if (mesh) mesh.visible = !this.save.flags[g.openWhenFlag];
    }

    // Plates
    for (const p of WORLD_MAP.plates) {
      const pressed = this.isCrateAt(p.x, p.y);
      const entry = this.plateMeshes.get(p.id);
      if (entry && entry.pressed !== pressed) {
        this.dynamicOverworld.remove(entry.group);
        disposeObject3D(entry.group);
        const nm = buildPlate3D(pressed);
        nm.position.set(p.x, getTileHeight(p.x, p.y), p.y);
        this.dynamicOverworld.add(nm);
        this.plateMeshes.set(p.id, { group: nm, pressed });
      }
    }

    // Pickups visibility
    this.pickupMeshes.forEach((grp, id) => {
      const p = grp.userData.pickupDef as PickupDef;
      const collected = this.save.collectedPickups.includes(id);
      const condOk = !p.visibleWhenFlag || Boolean(this.save.flags[p.visibleWhenFlag]);
      grp.visible = !collected && condOk;
    });

    // Resource Nodes
    for (const rn of WORLD_MAP.resources) {
      const hp = this.save.harvestedNodes[rn.id] ?? rn.maxHp;
      const existing = this.resourceMeshes.get(rn.id);
      if (!existing || existing.hp !== hp || forceRebuild) {
        if (existing) {
          this.dynamicOverworld.remove(existing.group);
          disposeObject3D(existing.group);
        }
        const grp = buildResourceNode3D(rn.kind);
        grp.position.set(rn.x, getTileHeight(rn.x, rn.y), rn.y);
        grp.visible = hp > 0;
        this.dynamicOverworld.add(grp);
        this.resourceMeshes.set(rn.id, { group: grp, hp });
      }
    }

    // Environmental Puzzles
    for (const pz of WORLD_MAP.puzzles) {
      const stateVal = this.save.puzzleStates[pz.id] ?? pz.state;
      const active =
        pz.type === 'sluice_gate'
          ? Boolean(this.save.flags.mill_sluice_open)
          : stateVal > 0;
      const existing = this.puzzleMeshes.get(pz.id);
      if (!existing || existing.stateVal !== stateVal || existing.active !== active || forceRebuild) {
        if (existing) {
          this.dynamicOverworld.remove(existing.group);
          disposeObject3D(existing.group);
        }
        const grp = buildPuzzle3D(pz, active, stateVal);
        grp.position.set(pz.x, getTileHeight(pz.x, pz.y), pz.y);
        this.collectGlows(grp);
        this.dynamicOverworld.add(grp);
        this.puzzleMeshes.set(pz.id, { group: grp, stateVal, active });
      }
    }

    // Crops
    const seenCrops = new Set<string>();
    for (const crop of this.save.house.crops) {
      const ck = `${crop.x},${crop.y}`;
      seenCrops.add(ck);
      const stateKey = `${crop.seedId ?? 'none'}_${crop.growthStage}_${crop.watered ? 1 : 0}`;
      const existing = this.cropMeshes.get(ck);
      if (!existing || existing.key !== stateKey) {
        if (existing) {
          this.dynamicOverworld.remove(existing.group);
          disposeObject3D(existing.group);
        }
        if (crop.seedId) {
          const grp = buildCrop3D(crop.growthStage, crop.watered, crop.seedId);
          grp.position.set(crop.x, getTileHeight(crop.x, crop.y), crop.y);
          this.dynamicOverworld.add(grp);
          this.cropMeshes.set(ck, { group: grp, key: stateKey });
        } else {
          this.cropMeshes.delete(ck);
        }
      }
    }
    this.cropMeshes.forEach((v, k) => {
      if (!seenCrops.has(k)) {
        this.dynamicOverworld.remove(v.group);
        disposeObject3D(v.group);
        this.cropMeshes.delete(k);
      }
    });

    // Placed Furniture (with 3D vertical stacking yLevel support!)
    this.syncFurnitureGroup(this.save.house.exteriorPlaced, this.furnitureGroupExt, 'homestead_ext');
    this.syncFurnitureGroup(this.save.house.interiorPlaced, this.furnitureGroupInt, 'homestead_int');

    // Merchant wagon
    if (this.save.merchant?.active) {
      this.merchantGroup.visible = true;
      const mh = getTileHeight(this.save.merchant.x, this.save.merchant.y);
      this.merchantGroup.position.set(this.save.merchant.x, mh, this.save.merchant.y);
    } else {
      this.merchantGroup.visible = false;
    }
  }

  private syncFurnitureGroup(
    list: PlacedItem[],
    group: THREE.Group,
    scope: 'homestead_ext' | 'homestead_int'
  ) {
    const sig = list.map((p) => `${p.instanceId}:${p.x},${p.y},${p.rotation},${p.yLevel ?? 0}`).join('|');
    if (scope === 'homestead_ext' && sig === this.lastExtFurnSig) return;
    if (scope === 'homestead_int' && sig === this.lastIntFurnSig) return;
    if (scope === 'homestead_ext') this.lastExtFurnSig = sig;
    else this.lastIntFurnSig = sig;

    while (group.children.length > 0) {
      const c = group.children[0];
      group.remove(c);
      disposeObject3D(c);
    }
    for (const item of list) {
      const mesh = buildFurniture3D(item.furnitureId);
      const baseH = scope === 'homestead_int' ? 0 : getTileHeight(item.x, item.y);
      const yOffset = getFurnitureStackOffset(list, item.x, item.y, item.yLevel ?? 0);
      mesh.position.set(item.x, baseH + yOffset, item.y);
      mesh.rotation.y = (item.rotation % 4) * (Math.PI / 2);
      this.collectGlows(mesh);
      group.add(mesh);
    }
  }

  private rebuildGhost() {
    if (this.ghostGroup) {
      this.scene.remove(this.ghostGroup);
      disposeObject3D(this.ghostGroup);
      this.ghostGroup = null;
    }
    if (!this.buildFurnitureId) return;
    const g = buildFurniture3D(this.buildFurnitureId);
    g.traverse((ch) => {
      const mesh = ch as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.material = this.ghostValidMat;
      }
    });
    this.ghostGroup = g;
    this.ghostFurnitureId = this.buildFurnitureId;
    this.scene.add(g);
  }

  // =========================================================================
  // COLLISION (ESCAPE-SAFE NPC BLOCKING PRESERVED!)
  // =========================================================================

  private isCrateAt(tx: number, ty: number): boolean {
    return WORLD_MAP.crates.some((c) => {
      const p = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
      return p.x === tx && p.y === ty;
    });
  }

  private isSolidTile(tx: number, ty: number): boolean {
    const scope = this.save.mapScope;
    if (scope === 'homestead_int') {
      if (tx < 0 || ty < 0 || tx >= INT_W || ty >= INT_H) return true;
      const ch = INTERIOR_GRID[ty]?.[tx];
      if (!ch || SOLID_TILES.has(ch)) return true;
      return this.save.house.interiorPlaced.some((p) => {
        if ((p.yLevel ?? 0) > 0) return false;
        const def = FURNITURE[p.furnitureId];
        return !def.walkable && p.x === tx && p.y === ty;
      });
    }

    if (scope === 'building_int') {
      const def = getBuildingInterior(this.save.activeBuildingId);
      if (!def) return true;
      const ch = def.grid[ty]?.[tx];
      if (!ch || SOLID_TILES.has(ch)) return true;
      if (def.props.some((p) => p.solid && Math.abs(p.x - tx) < 0.7 && Math.abs(p.y - ty) < 0.7)) {
        return true;
      }
      if (
        (def.npcs ?? []).some(
          (npc) => this.isInteriorNpcVisible(npc) && Math.abs(npc.x - tx) < 0.65 && Math.abs(npc.y - ty) < 0.65
        )
      ) {
        return true;
      }
      return false;
    }

    if (scope === 'dungeon') {
      const room = getDungeonRoom(this.save.activeDungeonRoomId);
      if (!room) return true;
      const ch = room.grid[ty]?.[tx];
      if (!ch || ch === 'S') return true;
      // Unopened sealed doors
      for (const d of room.doors) {
        if (!isDungeonDoorOpen(d, this.save) && Math.abs(d.x - tx) < 0.85 && Math.abs(d.y - ty) < 0.85) {
          return true;
        }
      }
      // Crates
      for (const c of room.crates ?? []) {
        const p = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
        if (Math.round(p.x) === tx && Math.round(p.y) === ty) return true;
      }
      // Lever, torches, mirrors, emitter, receptor, chests, golem
      if (room.lever && Math.abs(room.lever.x - tx) < 0.65 && Math.abs(room.lever.y - ty) < 0.65) return true;
      for (const t of room.sequenceTorches ?? []) {
        if (Math.abs(t.x - tx) < 0.6 && Math.abs(t.y - ty) < 0.6) return true;
      }
      for (const m of room.mirrors ?? []) {
        if (Math.abs(m.x - tx) < 0.65 && Math.abs(m.y - ty) < 0.65) return true;
      }
      if (room.mirrorEmitter && Math.abs(room.mirrorEmitter.x - tx) < 0.65 && Math.abs(room.mirrorEmitter.y - ty) < 0.65) return true;
      if (room.mirrorReceptor && Math.abs(room.mirrorReceptor.x - tx) < 0.65 && Math.abs(room.mirrorReceptor.y - ty) < 0.65) return true;
      for (const chst of room.chests ?? []) {
        if (Math.abs(chst.x - tx) < 0.65 && Math.abs(chst.y - ty) < 0.65) return true;
      }
      if (room.hasGolem && Math.abs(6 - tx) < 1.2 && Math.abs(1.6 - ty) < 0.9) return true;
      return false;
    }

    if (tx < 0 || ty < 0 || tx >= WORLD_W || ty >= WORLD_H) return true;
    const ch = WORLD_MAP.grid[ty]?.[tx];
    if (!ch) return true;
    // Opened sluice gate walkway!
    if (ch === 'k' && this.save.flags.mill_sluice_open) return false;
    if (SOLID_TILES.has(ch)) return true;

    // Buildings
    for (const b of WORLD_MAP.buildings) {
      if (b.kind === 'shrine_arch' || b.kind === 'stone_arch_bridge') continue; // walk under arch & across bridge!
      if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) return true;
    }
    // Closed gates
    for (const g of WORLD_MAP.gates) {
      if (this.save.flags[g.openWhenFlag]) continue;
      if (tx >= g.x && tx < g.x + g.w && ty >= g.y && ty < g.y + g.h) return true;
    }
    // Crates
    if (this.isCrateAt(tx, ty)) return true;
    // Solid placed exterior furniture (ground layer only)
    if (
      this.save.house.exteriorPlaced.some((p) => {
        if ((p.yLevel ?? 0) > 0) return false;
        return !FURNITURE[p.furnitureId].walkable && p.x === tx && p.y === ty;
      })
    ) {
      return true;
    }
    // Active resource nodes
    if (
      WORLD_MAP.resources.some(
        (rn) => rn.x === tx && rn.y === ty && (this.save.harvestedNodes[rn.id] ?? rn.maxHp) > 0
      )
    ) {
      return true;
    }
    // Tier 2+ outdoor alchemy bench
    if (
      getHouseTier(this.save) >= 2 &&
      tx === HOUSE_TIER2_ALCHEMY_BENCH.x &&
      ty === HOUSE_TIER2_ALCHEMY_BENCH.y
    ) {
      return true;
    }
    return false;
  }

  private blocksByNpc(fromX: number, fromY: number, toX: number, toY: number): boolean {
    if (this.save.mapScope !== 'overworld') return false;
    const minDist = 0.62;
    for (const npc of WORLD_MAP.npcs) {
      const rt = this.npcStates.get(npc.id);
      if (!rt) continue;
      const curDist = Math.hypot(fromX - rt.x, fromY - rt.y);
      const nextDist = Math.hypot(toX - rt.x, toY - rt.y);
      // Escape-safe: only block if moving DEEPER inside the NPC circle!
      if (nextDist < minDist && nextDist < curDist - 1e-4) {
        return true;
      }
    }
    return false;
  }

  private canPlaceFurnitureAt(tx: number, ty: number, fid: FurnitureId, yLevel: number): boolean {
    const scope = this.save.mapScope === 'homestead_int' ? 'homestead_int' : 'homestead_ext';
    const def = FURNITURE[fid];
    if (!def.allowedScopes.includes(scope)) return false;

    const zone = scope === 'homestead_int' ? INTERIOR_BUILD_ZONE : WORLD_MAP.buildZone;
    if (tx < zone.x || ty < zone.y || tx >= zone.x + zone.w || ty >= zone.y + zone.h) return false;

    const list = scope === 'homestead_int' ? this.save.house.interiorPlaced : this.save.house.exteriorPlaced;
    // Prevent placing twice on exact same (tx, ty, yLevel)
    if (list.some((p) => p.x === tx && p.y === ty && (p.yLevel ?? 0) === yLevel)) return false;

    if (yLevel === 0) {
      const ch = scope === 'homestead_int' ? INTERIOR_GRID[ty]?.[tx] : WORLD_MAP.grid[ty]?.[tx];
      if (!ch || SOLID_TILES.has(ch)) return false;
      if (scope === 'homestead_ext') {
        for (const b of WORLD_MAP.buildings) {
          if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) return false;
        }
      }
      return true;
    }

    // Stacking validation: require a stackable item directly at yLevel - 1!
    const below = list.find((p) => p.x === tx && p.y === ty && (p.yLevel ?? 0) === yLevel - 1);
    if (!below) return false;
    return Boolean(FURNITURE[below.furnitureId].stackable);
  }

  // =========================================================================
  // MAIN LOOP
  // =========================================================================

  private loop(ts: number) {
    if (this.destroyed) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.elapsed += dt;

    if (!this.contextLost) {
      this.update(dt);
      this.render();
      this.lastFrameMs = performance.now();
    }
    this.scheduleNextTick();
  }

  private update(dt: number) {
    // Smoothly advance world clock while actively playing
    if (this.active && !this.save.worldTime.paused) {
      this.timeAccum += dt;
      if (this.timeAccum >= 2.2) {
        this.timeAccum = 0;
        let { day, hour, minute } = this.save.worldTime;
        minute += 10;
        if (minute >= 60) {
          minute = 0;
          hour += 1;
          if (hour >= 24) {
            hour = 0;
            day += 1;
            const refreshed = {
              ...this.save,
              merchant: generateMerchantEvent(day, 6),
              cityShopStocks: createDefaultCityShopStocks(),
              worldTime: { ...this.save.worldTime, day, hour, minute },
            };
            this.save = refreshed;
            this.cb.onStateChange(refreshed);
          } else {
            this.save = { ...this.save, worldTime: { ...this.save.worldTime, day, hour, minute } };
            if (hour === 8 && this.save.merchant && !this.save.merchant.active) {
              this.save = { ...this.save, merchant: { ...this.save.merchant, active: true } };
              this.syncWorldEntities(false);
            }
          }
        } else {
          this.save = { ...this.save, worldTime: { ...this.save.worldTime, minute } };
        }
      }
    }

    // Update player movement (camera-relative!)
    if (this.active && !this.buildMode) {
      this.updatePlayer(dt);
    }

    // Update living wandering NPCs, ambient wildlife & NPC social conversations
    this.ambientLife.update(dt, this.px, this.py, this.camYaw, this.save);
    this.npcSocial.update(
      dt,
      this.px,
      this.py,
      this.active,
      this.save,
      this.npcStates,
      this.ambientLife.getFriendlyAnimals()
    );
    this.updateNpcs(dt);

    // Update pickups auto-collect & gentle bob
    this.updatePickups();

    // Update ambient animations (water scroll, windmill, lighthouse beam, boat bob, flames, crystals)
    this.updateAnimations(dt);

    // Update day-night lighting & pooled warm lantern PointLights
    this.updateDayNightLighting();

    // Update Build Mode ghost preview
    this.updateBuildGhost();

    // Update floating coin texts
    this.updateFloatingTexts(dt);

    // Smooth camera orbit & follow
    this.updateCamera(dt);

    // Update context-sensitive interaction prompt
    if (this.active && !this.buildMode) {
      this.updateInteractPrompt();
    } else if (this.lastPromptKey !== '') {
      this.lastPromptKey = '';
      this.cb.onPromptChange(null);
    }
  }

  private updatePlayer(dt: number) {
    let rawX = this.virtualVec.x;
    let rawY = this.virtualVec.y;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) rawX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) rawX += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) rawY -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) rawY += 1;

    let moving = false;
    if (Math.hypot(rawX, rawY) > 0.05) {
      moving = true;
      const len = Math.hypot(rawX, rawY);
      const ix = rawX / len;
      const iy = rawY / len;

      // Project input onto camera XZ basis!
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const moveX = rightX * ix - fwdX * iy;
      const moveZ = rightZ * ix - fwdZ * iy;
      const speed = 5.4;
      const nextX = this.px + moveX * speed * dt;
      const nextY = this.py + moveZ * speed * dt;

      // Cardinal visual direction
      if (Math.abs(ix) > Math.abs(iy)) this.dir = ix > 0 ? 'right' : 'left';
      else this.dir = iy > 0 ? 'down' : 'up';

      // Slide X / Z independently with escape-safe NPC check
      const rad = 0.28;
      const canX =
        !this.isSolidTile(Math.round(nextX + (moveX > 0 ? rad : -rad)), Math.round(this.py)) &&
        !this.blocksByNpc(this.px, this.py, nextX, this.py);
      if (canX) this.px = nextX;
      else if (this.pushCooldown <= 0) {
        this.tryPushCrate(Math.sign(moveX), 0);
      }

      const canZ =
        !this.isSolidTile(Math.round(this.px), Math.round(nextY + (moveZ > 0 ? rad : -rad))) &&
        !this.blocksByNpc(this.px, this.py, this.px, nextY);
      if (canZ) this.py = nextY;
      else if (this.pushCooldown <= 0) {
        this.tryPushCrate(0, Math.sign(moveZ));
      }

      // Trigger door entry / exit automatically when stepping onto threshold
      if (this.save.mapScope === 'overworld') {
        const houseDoor = shiftCoord('player_homestead', 13, 59.35);
        if (Math.hypot(this.px - houseDoor.x, this.py - houseDoor.y) < 0.72 && moveZ < -0.1) {
          this.enterHouse();
          return;
        }
        for (const b of ENTERABLE_BUILDINGS_LIST) {
          if (Math.hypot(this.px - b.overworldDoor.x, this.py - b.overworldDoor.y) < 0.78 && moveZ < -0.1) {
            this.enterBuilding(b.id);
            return;
          }
        }
        if (
          Math.hypot(this.px - DUNGEON_ENTRANCE.x, this.py - DUNGEON_ENTRANCE.y) < 0.9 &&
          moveZ < -0.1
        ) {
          this.enterDungeon('ruin_entry', 5.5, 7.5, 'up');
          return;
        }
        // Detect region change for banner + waystone unlock
        const reg = getRegionAt(Math.round(this.px), Math.round(this.py));
        if (reg !== this.save.zone) {
          const unlocked = this.save.unlockedWaystones.includes(reg)
            ? this.save.unlockedWaystones
            : [...this.save.unlockedWaystones, reg];
          this.save = { ...this.save, zone: reg, unlockedWaystones: unlocked };
          this.cb.onStateChange(this.save);
          this.cb.onZoneBanner(
            REGION_NAMES[this.save.language][reg],
            ZONE_SUBTITLES[this.save.language][reg]
          );
        }
      } else if (this.save.mapScope === 'homestead_int') {
        if (this.py >= INTERIOR_EXIT.y - 0.15 && this.px >= INTERIOR_EXIT.x - 0.2 && this.px <= INTERIOR_EXIT.x + 1.2) {
          this.exitHouse();
          return;
        }
      } else if (this.save.mapScope === 'building_int') {
        const def = getBuildingInterior(this.save.activeBuildingId);
        if (
          def &&
          this.py >= def.exitY - 0.18 &&
          this.px >= def.exitX - 0.35 &&
          this.px <= def.exitX + def.exitW - 0.65
        ) {
          this.exitBuilding();
          return;
        }
      }

      this.walkTimer += dt * 8.5;
      this.stepSfxTimer -= dt;
      if (this.stepSfxTimer <= 0) {
        this.stepSfxTimer = 0.28;
        sound.step();
      }
      if (this.elapsed - this.lastSavedPosAt > 1.2) {
        this.lastSavedPosAt = this.elapsed;
        this.save = { ...this.save, playerX: this.px, playerY: this.py, playerDir: this.dir };
      }
      if (this.save.mapScope === 'overworld') {
        this.updateChunkStreaming(false);
      }
    }

    if (this.pushCooldown > 0) this.pushCooldown -= dt;

    const frame = (moving ? (Math.floor(this.walkTimer) % 2) + 1 : 0) as 0 | 1 | 2;
    this.playerSpriteMat.map = this.tex.getCharacterTexture('player', this.dir, frame);
    const groundY = getTileHeight(this.px, this.py, this.save.mapScope);
    this.playerGroup.position.set(this.px, groundY, this.py);
    // Upright billboard facing camera yaw
    this.playerSprite.rotation.y = this.camYaw;
  }

  private tryPushCrate(dx: number, dy: number) {
    if (this.save.mapScope === 'dungeon') {
      const room = getDungeonRoom(this.save.activeDungeonRoomId);
      if (!room?.crates?.length) return;
      const tx = Math.round(this.px + dx * 0.85);
      const ty = Math.round(this.py + dy * 0.85);
      const crate = room.crates.find((c) => {
        const p = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
        return Math.round(p.x) === tx && Math.round(p.y) === ty;
      });
      if (!crate) return;
      const nx = tx + dx;
      const ny = ty + dy;
      if (this.isSolidTile(nx, ny)) return;
      this.pushCooldown = 0.26;
      const nextPos = { ...this.save.cratePositions, [crate.id]: { x: nx, y: ny } };
      sound.cratePush();
      const hitPlate = (room.plates ?? []).some((pl) => pl.x === nx && pl.y === ny);
      if (hitPlate) {
        sound.plateClick();
        this.triggerSealFlash('#ffe57a');
        this.cb.onToast(DUNGEON_TEXT[this.save.language].platePressed, 'success');
      }
      const next: SaveState = { ...this.save, cratePositions: nextPos };
      this.save = next;
      this.cb.onStateChange(next);
      this.syncWorldEntities(false);
      return;
    }
    if (this.save.mapScope !== 'overworld') return;
    const tx = Math.round(this.px + dx * 0.85);
    const ty = Math.round(this.py + dy * 0.85);
    const crate = WORLD_MAP.crates.find((c) => {
      const p = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
      return p.x === tx && p.y === ty;
    });
    if (!crate) return;
    const nx = tx + dx;
    const ny = ty + dy;
    if (this.isSolidTile(nx, ny)) return;
    this.pushCooldown = 0.26;
    const nextPos = { ...this.save.cratePositions, [crate.id]: { x: nx, y: ny } };
    sound.cratePush();
    let nextFlags = { ...this.save.flags };
    for (const plate of WORLD_MAP.plates) {
      if (plate.x === nx && plate.y === ny) {
        sound.plateClick();
        if (!nextFlags[plate.linkedFlag]) {
          nextFlags[plate.linkedFlag] = true;
          sound.gateOpen();
          this.cb.onToast(PLATE_LABELS[this.save.language][plate.id] ?? 'Gate opened!', 'success');
        }
      }
    }
    const next = { ...this.save, cratePositions: nextPos, flags: nextFlags };
    this.save = next;
    this.cb.onStateChange(next);
    this.syncWorldEntities(false);
  }

  private updateNpcs(dt: number) {
    if (this.save.mapScope !== 'overworld') return;
    WORLD_MAP.npcs.forEach((npc) => {
      const rt = this.npcStates.get(npc.id);
      if (!rt) return;

      const distToPlayer = Math.hypot(this.px - rt.x, this.py - rt.y);
      const socialPaused = this.npcSocial.isNpcPaused(npc.id);
      // Pause nearby NPCs when dialog/shop/menu is active or during NPC-to-NPC chat!
      const holdStill = (!this.active && distToPlayer < 2.2) || socialPaused;
      if (socialPaused) rt.walkTimer = 0;

      if (!holdStill) {
        const target = getNpcScheduleTarget(npc, this.save);
        const rad = target.wanderRadius ?? 2.2;
        if (rt.wanderPause > 0) {
          rt.wanderPause -= dt;
          if (rt.wanderPause <= 0) {
            const ang = Math.random() * Math.PI * 2;
            const d = Math.random() * rad;
            const wx = target.x + Math.cos(ang) * d;
            const wy = target.y + Math.sin(ang) * d;
            if (!this.isSolidTile(Math.round(wx), Math.round(wy))) {
              rt.wanderX = wx;
              rt.wanderY = wy;
            }
          }
        } else {
          const dx = rt.wanderX - rt.x;
          const dy = rt.wanderY - rt.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.15) {
            rt.wanderPause = 2.0 + Math.random() * 2.5;
            rt.walkTimer = 0;
          } else {
            const spd = 1.05;
            const nx = rt.x + (dx / dist) * spd * dt;
            const ny = rt.y + (dy / dist) * spd * dt;
            if (!this.isSolidTile(Math.round(nx), Math.round(ny))) {
              rt.x = nx;
              rt.y = ny;
              rt.walkTimer += dt * 5;
              if (Math.abs(dx) > Math.abs(dy)) rt.dir = dx > 0 ? 'right' : 'left';
              else rt.dir = dy > 0 ? 'down' : 'up';
            } else {
              rt.wanderPause = 1.5;
            }
          }
        }
      }

      // Emote & ambient chatter bubble timers (only when reasonably close to player)
      if (rt.emoteTimer > 0) {
        rt.emoteTimer -= dt;
        if (rt.emoteTimer <= 0) {
          rt.emote = null;
          rt.emoteSprite.visible = false;
        }
      }
      if (rt.chatterTimer > 0) {
        rt.chatterTimer -= dt;
        if (rt.chatterTimer <= 0) rt.chatterText = null;
      }
      rt.chatterCooldown -= dt;
      if (rt.chatterCooldown <= 0 && distToPlayer < 12 && !socialPaused) {
        rt.chatterCooldown = 7 + Math.random() * 7;
        if (Math.random() < 0.55) {
          const pool = NPC_EMOTE_POOL[npc.id] ?? ['spark'];
          const e = pool[Math.floor(Math.random() * pool.length)];
          rt.emote = e;
          rt.emoteTimer = 2.6;
          rt.emoteMat.map = this.tex.getEmoteTexture(e);
          rt.emoteSprite.visible = true;
        } else {
          rt.chatterText = getNpcAmbientChatter(npc.id, this.save);
          rt.chatterTimer = 3.2;
        }
      }

      const frame = (rt.walkTimer > 0 && !holdStill ? (Math.floor(rt.walkTimer) % 2) + 1 : 0) as 0 | 1 | 2;
      rt.spriteMat.map = this.tex.getCharacterTexture(npc.sprite, rt.dir, frame);
      rt.sprite.rotation.y = this.camYaw;
      rt.group.position.set(rt.x, getTileHeight(rt.x, rt.y), rt.y);
    });
  }

  private updatePickups() {
    if (this.save.mapScope !== 'overworld') return;
    this.pickupMeshes.forEach((grp, id) => {
      if (!grp.visible) return;
      if (Math.abs(this.px - grp.position.x) > 26 || Math.abs(this.py - grp.position.z) > 26) return;
      const sp = grp.userData.billboard as THREE.Mesh;
      sp.rotation.y = this.camYaw;
      sp.position.y = 0.45 + Math.sin(this.elapsed * 3.5 + grp.position.x) * 0.1;

      if (!this.active) return;
      const p = grp.userData.pickupDef as PickupDef;
      if (Math.hypot(this.px - p.x, this.py - p.y) < 0.85) {
        const next = {
          ...this.save,
          collectedPickups: [...this.save.collectedPickups, id],
        };
        const lang = next.language;
        if (p.kind === 'herb' && p.ingredient) {
          next.herbs = { ...next.herbs, [p.ingredient]: (next.herbs[p.ingredient] ?? 0) + 1 };
          sound.pickupHerb();
          this.cb.onToast(`+1 ${INGREDIENT_TEXT[lang][p.ingredient].name}`, 'success');
        } else if (p.kind === 'material' && p.material) {
          const amt = p.amount ?? 1;
          next.materials = { ...next.materials, [p.material]: (next.materials[p.material] ?? 0) + amt };
          sound.pickupHerb();
          this.cb.onToast(`+${amt} ${MATERIAL_TEXT[lang][p.material]}`, 'success');
        } else if (p.kind === 'coin') {
          const amt = p.amount ?? 20;
          next.coins += amt;
          sound.coin();
          this.spawnFloatingText(p.x, p.y, `+${amt}`, '#ffd859');
          this.cb.onToast(`+${amt} ${CITY_SHOP_UI[lang].currencyName}`, 'success');
        } else if (p.kind === 'bread') {
          const amt = p.amount ?? 1;
          next.bread += amt;
          sound.pickupHerb();
          this.cb.onToast(`+${amt} Bread`, 'success');
        } else if (p.kind === 'toolbox') {
          next.flags = { ...next.flags, has_toolbox: true };
          sound.victory();
          this.cb.onToast(
            lang === 'id' ? 'Kotak Perkakas ditemukan!' : lang === 'ja-ro' ? 'Kougu-bako wo mitsuketa!' : 'Toolbox found!',
            'success'
          );
        } else if (p.kind === 'relic' && p.relic) {
          next.relics = [...next.relics, p.relic];
          sound.victory();
          this.cb.onToast(RELIC_TEXT[lang][p.relic].name, 'success');
        }
        this.save = next;
        this.cb.onStateChange(next);
        grp.visible = false;
      }
    });
  }

  private updateAnimations(dt: number) {
    // Scroll water textures gently
    this.tex.terrain.ocean.offset.x = (this.elapsed * 0.04) % 1;
    this.tex.terrain.ocean.offset.y = (this.elapsed * 0.015) % 1;
    this.tex.terrain.water.offset.y = (this.elapsed * 0.09) % 1;
    this.tex.terrain.hotSpring.offset.x = (this.elapsed * 0.025) % 1;

    this.animWindmills.forEach((s) => {
      s.rotation.z -= dt * 0.75;
    });
    this.animFloatCrystals.forEach((c, i) => {
      c.rotation.y += dt * 1.4;
      c.position.y = 1.98 + Math.sin(this.elapsed * 2.5 + i) * 0.14;
    });
    this.animFlames.forEach((f, i) => {
      const s = 0.9 + Math.sin(this.elapsed * 12 + i * 2) * 0.14;
      f.scale.set(s, 0.92 + Math.cos(this.elapsed * 15 + i) * 0.16, s);
    });
    this.animBanners.forEach((b, i) => {
      b.rotation.y = Math.sin(this.elapsed * 3.2 + i) * 0.18;
    });
    this.animBoats.forEach((boat, i) => {
      boat.position.y = Math.sin(this.elapsed * 1.5 + i * 2.2) * 0.09;
      boat.rotation.z = Math.sin(this.elapsed * 1.2 + i) * 0.045;
      boat.rotation.x = Math.cos(this.elapsed * 1.1 + i) * 0.03;
    });
    this.animLighthouseBeams.forEach(({ group }) => {
      group.rotation.y += dt * 0.65;
    });
    if (this.save.mapScope === 'building_int') {
      this.buildingAnimSpins.forEach((s) => {
        s.rotation.z -= dt * 0.9;
      });
      this.buildingAnimFloats.forEach((c, i) => {
        c.rotation.y += dt * 1.4;
        c.position.y = 1.45 + Math.sin(this.elapsed * 2.5 + i) * 0.12;
      });
      this.interiorNpcEntries.forEach((entry) => {
        entry.group.visible = this.isInteriorNpcVisible(entry.def);
        entry.sprite.rotation.y = this.camYaw;
      });
    }
    if (this.save.mapScope === 'dungeon') {
      this.dungeonFlames.forEach((f, i) => {
        f.scale.y = 0.88 + Math.sin(this.elapsed * 9 + i * 2.1) * 0.16;
      });
    }
    if (this.sealFlashTimer > 0) {
      this.sealFlashTimer = Math.max(0, this.sealFlashTimer - dt);
    }
    if (this.merchantGroup.visible) {
      this.merchantSprite.rotation.y = this.camYaw;
    }
  }

  private updateDayNightLighting() {
    if (this.save.mapScope !== 'overworld') {
      const def = this.save.mapScope === 'building_int' ? getBuildingInterior(this.save.activeBuildingId) : null;
      const room = this.save.mapScope === 'dungeon' ? getDungeonRoom(this.save.activeDungeonRoomId) : null;
      _color.set(room?.bgColor ?? def?.bgColor ?? '#2c2019');
      if (this.sealFlashTimer > 0) {
        _color.lerp(this.sealFlashColor, (this.sealFlashTimer / 0.45) * 0.45);
      }
      this.scene.background = _color;
      this.fog.color.copy(_color);
      this.fog.density = room ? 0.022 : 0.015;
      this.hemiLight.intensity = room ? 0.72 : 1.1;
      this.hemiLight.color.set(room ? '#b9c8d9' : '#ffeacc');
      this.sunLight.position.set(this.px + 6, 15, this.py + 8);
      this.sunLight.target.position.set(this.px, 0, this.py);
      this.sunLight.intensity = room ? 0.55 : 1.05;
      this.sunLight.color.set(room ? '#c8d6ff' : '#ffe4b8');
      if (room) {
        // Warm flickering torch lighting inside the dungeon using existing light pool
        this.lanternPool.forEach((pl, i) => {
          const t = room.torchesDecor[i];
          if (t) {
            pl.visible = true;
            pl.position.set(t.x, 1.6, t.y);
            pl.color.set('#ffaa44');
            pl.intensity = 2.6 + Math.sin(this.elapsed * 7 + i * 1.9) * 0.35;
          } else {
            pl.visible = false;
          }
        });
      } else {
        this.lanternPool.forEach((p) => (p.visible = false));
      }
      for (const gt of this.glowTargets) {
        gt.mat.emissiveIntensity = gt.day + (gt.night - gt.day) * (room ? 0.95 : 0.75);
      }
      return;
    }

    const t = this.save.worldTime.hour + this.save.worldTime.minute / 60;
    // Keyframe curve: Dawn (6), Day (12), Dusk (18.5), Night (22..4)
    let nightFactor = 0;
    if (t >= 19.5 || t < 5) nightFactor = 1;
    else if (t >= 16.5) nightFactor = (t - 16.5) / 3;
    else if (t >= 5 && t < 7.5) nightFactor = 1 - (t - 5) / 2.5;

    const duskPeak = Math.max(0, 1 - Math.abs(t - 18) / 2.0);
    const dawnPeak = Math.max(0, 1 - Math.abs(t - 6.2) / 1.8);
    const golden = Math.max(duskPeak, dawnPeak);

    // Horizon / sky color
    const skyDay = _vec3A.set(0.58, 0.81, 0.96);
    const skyDusk = _vec3B.set(0.92, 0.58, 0.42);
    const skyNight = _vec3C.set(0.08, 0.11, 0.22);

    const r = skyDay.x * (1 - nightFactor) + skyNight.x * nightFactor + (skyDusk.x - skyDay.x) * golden * 0.65;
    const g = skyDay.y * (1 - nightFactor) + skyNight.y * nightFactor + (skyDusk.y - skyDay.y) * golden * 0.65;
    const b = skyDay.z * (1 - nightFactor) + skyNight.z * nightFactor + (skyDusk.z - skyDay.z) * golden * 0.65;
    _color.setRGB(Math.max(0.04, Math.min(1, r)), Math.max(0.06, Math.min(1, g)), Math.max(0.14, Math.min(1, b)));
    // Subtle per-sector atmospheric fog tint during daytime/dusk
    const sector = getSectorAt(this.px, this.py);
    const secFog = new THREE.Color(sector.fogHex);
    _color.lerp(secFog, 0.22 * (1 - nightFactor));
    this.scene.background = _color;
    this.fog.color.copy(_color);
    this.fog.density = 0.0085 + nightFactor * 0.008;

    // Directional Sun/Moon key light
    const sunAngle = ((t - 6) / 12) * Math.PI;
    const sY = 14 + Math.max(0, Math.sin(sunAngle)) * 18;
    const sX = Math.cos(sunAngle) * 26;
    this.sunLight.position.set(this.px + sX, sY, this.py + 18);
    this.sunLight.target.position.set(this.px, 0, this.py);
    this.sunLight.intensity = 1.65 * (1 - nightFactor) + 0.52 * nightFactor;
    if (nightFactor > 0.6) this.sunLight.color.set('#a8c4ff');
    else if (golden > 0.3) this.sunLight.color.set('#ffc58a');
    else this.sunLight.color.set('#fff4d8');

    this.hemiLight.intensity = 0.92 * (1 - nightFactor) + 0.38 * nightFactor;
    this.hemiLight.color.set(nightFactor > 0.5 ? '#5b75a8' : golden > 0.3 ? '#ffd8b0' : '#c8e8ff');

    // Ramp up emissive lanterns, glowing cottage windows, crystals & Lighthouse beam!
    for (const gt of this.glowTargets) {
      gt.mat.emissiveIntensity = gt.day + (gt.night - gt.day) * Math.max(nightFactor, golden * 0.7);
    }
    this.animLighthouseBeams.forEach(({ mat }) => {
      mat.opacity = 0.07 + Math.max(nightFactor, golden * 0.5) * 0.28;
    });

    // Assign pooled 4 warm PointLights to nearest glowing lanterns/campfires around player (throttled sort)
    const poolActive = Math.max(nightFactor, golden * 0.65);
    if (poolActive < 0.05) {
      this.lanternPool.forEach((pl) => (pl.visible = false));
    } else {
      if (
        Math.abs(this.px - this.lastLanternSortX) > 1.4 ||
        Math.abs(this.py - this.lastLanternSortZ) > 1.4 ||
        this.elapsed - this.lastLanternSortTime > 0.35
      ) {
        this.lastLanternSortX = this.px;
        this.lastLanternSortZ = this.py;
        this.lastLanternSortTime = this.elapsed;
        const topIdx: number[] = [];
        const topDist: number[] = [];
        const limit = this.lanternPool.length;
        for (let idx = 0; idx < this.lanternPositions.length; idx++) {
          const pos = this.lanternPositions[idx];
          const d = (pos.x - this.px) ** 2 + (pos.z - this.py) ** 2;
          if (d >= 34 * 34) continue;
          let ins = topIdx.length;
          while (ins > 0 && d < topDist[ins - 1]) ins--;
          if (ins < limit) {
            topIdx.splice(ins, 0, idx);
            topDist.splice(ins, 0, d);
            if (topIdx.length > limit) {
              topIdx.pop();
              topDist.pop();
            }
          }
        }
        this.nearestLanternIdx = topIdx;
      }

      for (let i = 0; i < this.lanternPool.length; i++) {
        const pl = this.lanternPool[i];
        const lIdx = this.nearestLanternIdx[i];
        if (lIdx !== undefined) {
          pl.visible = true;
          pl.position.copy(this.lanternPositions[lIdx]);
          pl.intensity = (2.6 + Math.sin(this.elapsed * 7 + i) * 0.25) * poolActive;
        } else {
          pl.visible = false;
        }
      }
    }
  }

  private updateBuildGhost() {
    if (!this.buildMode || !this.hoverTile || this.buildRemoveMode || !this.buildFurnitureId) {
      if (this.ghostGroup) this.ghostGroup.visible = false;
      return;
    }
    if (this.ghostFurnitureId !== this.buildFurnitureId) this.rebuildGhost();
    if (!this.ghostGroup) return;

    const { x, y } = this.hoverTile;
    const scope = this.save.mapScope === 'homestead_int' ? 'homestead_int' : 'homestead_ext';
    const list = scope === 'homestead_int' ? this.save.house.interiorPlaced : this.save.house.exteriorPlaced;
    const baseH = scope === 'homestead_int' ? 0 : getTileHeight(x, y);
    const yOff = getFurnitureStackOffset(list, x, y, this.buildElevation);
    const ok = this.canPlaceFurnitureAt(x, y, this.buildFurnitureId, this.buildElevation);

    this.ghostGroup.visible = true;
    this.ghostGroup.position.set(x, baseH + yOff, y);
    this.ghostGroup.rotation.y = (this.buildRotation % 4) * (Math.PI / 2);
    this.ghostGroup.traverse((ch) => {
      const m = ch as THREE.Mesh;
      if (m.isMesh) m.material = ok ? this.ghostValidMat : this.ghostBadMat;
    });
  }

  private updateFloatingTexts(dt: number) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.wy += dt * 1.15;
      if (ft.life >= ft.maxLife) this.floatingTexts.splice(i, 1);
    }
  }

  private updateCamera(dt: number) {
    this.camYaw = THREE.MathUtils.damp(this.camYaw, this.targetYaw, 8.5, dt);
    const targetH = getTileHeight(this.px, this.py, this.save.mapScope);
    const tgtX = this.px;
    const tgtY = targetH + 0.65;
    const tgtZ = this.py;

    this.camFocus.x = THREE.MathUtils.damp(this.camFocus.x, tgtX, 8, dt);
    this.camFocus.y = THREE.MathUtils.damp(this.camFocus.y, tgtY, 8, dt);
    this.camFocus.z = THREE.MathUtils.damp(this.camFocus.z, tgtZ, 8, dt);

    const isCastle = this.save.mapScope === 'building_int' && this.save.activeBuildingId === 'castle_keep';
    const dist = this.save.mapScope !== 'overworld' ? (isCastle ? 15.5 : 12.5) : 17.5;
    const height = this.save.mapScope !== 'overworld' ? (isCastle ? 13.0 : 11.0) : 13.8;
    this.camera.position.set(
      this.camFocus.x + Math.sin(this.camYaw) * dist,
      this.camFocus.y + height,
      this.camFocus.z + Math.cos(this.camYaw) * dist
    );
    this.camera.lookAt(this.camFocus);
  }

  private updateInteractPrompt() {
    const lang = this.save.language;
    let best: { dist: number; prompt: InteractPrompt } | null = null;

    const consider = (x: number, y: number, prompt: InteractPrompt, maxDist = 2.0) => {
      const d = Math.hypot(this.px - x, this.py - y);
      if (d <= maxDist && (!best || d < best.dist)) {
        best = { dist: d, prompt };
      }
    };

    if (this.save.mapScope === 'homestead_int') {
      // Interior placed furniture
      for (const item of this.save.house.interiorPlaced) {
        if (['wooden_bed', 'alchemy_table', 'bakery_oven'].includes(item.furnitureId)) {
          consider(item.x, item.y, {
            label: FURNITURE_TEXT[lang][item.furnitureId].name,
            targetX: item.x,
            targetY: item.y,
            kind: 'furniture',
            furnitureItem: item,
          });
        }
      }
    } else if (this.save.mapScope === 'building_int') {
      const def = getBuildingInterior(this.save.activeBuildingId);
      if (def) {
        for (const it of def.interactables) {
          consider(it.x, it.y, {
            label: it.label[lang],
            targetX: it.x,
            targetY: it.y,
            kind: 'building_prop',
            buildingId: def.id,
            buildingInteract: it,
          });
        }
        for (const npc of def.npcs ?? []) {
          if (!this.isInteriorNpcVisible(npc)) continue;
          consider(
            npc.x,
            npc.y,
            {
              label: HOUSE_TIER_UI[lang].talkInteriorNpc(npc.name[lang]),
              targetX: npc.x,
              targetY: npc.y,
              kind: 'interior_npc',
              buildingId: def.id,
              interiorNpc: npc,
            },
            1.9
          );
        }
        const ex = def.exitX + (def.exitW - 1) / 2;
        const ey = def.exitY - 0.5;
        consider(
          ex,
          ey,
          {
            label: lang === 'id' ? 'Keluar Bangunan' : lang === 'ja-ro' ? 'Soto e Deru' : 'Exit Building',
            targetX: ex,
            targetY: ey,
            kind: 'building_exit',
            buildingId: def.id,
          },
          1.6
        );
      }
    } else if (this.save.mapScope === 'dungeon') {
      const room = getDungeonRoom(this.save.activeDungeonRoomId);
      const dt = DUNGEON_TEXT[lang];
      if (room) {
        for (const d of room.doors) {
          consider(
            d.x,
            d.y,
            {
              label: d.label[lang],
              targetX: d.x,
              targetY: d.y,
              kind: 'dungeon_door',
              dungeonDoor: d,
            },
            1.75
          );
        }
        if (room.lever) {
          consider(
            room.lever.x,
            room.lever.y,
            {
              label: dt.pullLever,
              targetX: room.lever.x,
              targetY: room.lever.y,
              kind: 'dungeon_lever',
            },
            1.7
          );
        }
        for (const t of room.sequenceTorches ?? []) {
          consider(
            t.x,
            t.y,
            {
              label: dt.lightTorch(t.order),
              targetX: t.x,
              targetY: t.y,
              kind: 'dungeon_torch',
              dungeonTorch: t,
            },
            1.7
          );
        }
        for (const m of room.mirrors ?? []) {
          consider(
            m.x,
            m.y,
            {
              label: dt.rotateMirror,
              targetX: m.x,
              targetY: m.y,
              kind: 'dungeon_mirror',
              dungeonMirror: m,
            },
            1.75
          );
        }
        if (room.mirrorReceptor) {
          consider(
            room.mirrorReceptor.x,
            room.mirrorReceptor.y,
            {
              label: dt.receptorHint,
              targetX: room.mirrorReceptor.x,
              targetY: room.mirrorReceptor.y,
              kind: 'dungeon_receptor',
            },
            1.8
          );
        }
        for (const chst of room.chests ?? []) {
          consider(
            chst.x,
            chst.y,
            {
              label: dt.openChest,
              targetX: chst.x,
              targetY: chst.y,
              kind: 'dungeon_chest',
              dungeonChest: chst,
            },
            1.7
          );
        }
        if (room.hasGolem) {
          consider(
            6,
            2.1,
            {
              label: dt.golemLabel,
              targetX: 6,
              targetY: 1.6,
              kind: 'dungeon_golem',
            },
            2.1
          );
        }
      }
    } else {
      // Merchant caravan
      if (this.save.merchant?.active) {
        consider(
          this.save.merchant.x,
          this.save.merchant.y,
          {
            label: V3_UI[lang].merchantTitle,
            targetX: this.save.merchant.x,
            targetY: this.save.merchant.y,
            kind: 'merchant',
          },
          2.6
        );
      }

      // NPCs
      for (const npc of WORLD_MAP.npcs) {
        const rt = this.npcStates.get(npc.id);
        if (rt) {
          consider(rt.x, rt.y, {
            label: `${lang === 'id' ? 'Sapa' : lang === 'ja-ro' ? 'Hanasu' : 'Talk'}: ${npc.name}`,
            targetX: rt.x,
            targetY: rt.y,
            kind: 'npc',
            npc,
          });
        }
      }

      // Enterable building & castle front doors
      for (const b of ENTERABLE_BUILDINGS_LIST) {
        consider(
          b.overworldDoor.x,
          b.overworldDoor.y,
          {
            label:
              lang === 'id'
                ? `Masuk: ${b.title.id}`
                : lang === 'ja-ro'
                ? `Hairu: ${b.title['ja-ro']}`
                : `Enter: ${b.title.en}`,
            targetX: b.overworldDoor.x,
            targetY: b.overworldDoor.y,
            kind: 'building_door',
            buildingId: b.id,
          },
          1.8
        );
      }

      // Stations (Market stalls, cauldrons, waystones, Sailboats, Torii, Hot Spring, Mine!)
      for (const st of WORLD_MAP.stations) {
        if (st.kind === 'lighthouse') continue;
        const lbl =
          st.kind === 'city_shop' && st.shopId
            ? CITY_SHOP_UI[lang].shops[st.shopId].name
            : getStationPromptLabel(st.kind, lang);
        consider(
          st.x,
          st.y,
          {
            label: lbl,
            targetX: st.x,
            targetY: st.y,
            kind: 'station',
            station: st,
          },
          st.kind === 'ferry_dock' ? 2.5 : st.kind === 'sailboat' ? 3.2 : 2.3
        );
      }

      // Closed gates
      for (const g of WORLD_MAP.gates) {
        if (this.save.flags[g.openWhenFlag]) continue;
        consider(g.x + (g.w - 1) / 2, g.y + (g.h - 1) / 2, {
          label: GATE_HINTS[lang][g.id] ?? g.lockedHint,
          targetX: g.x,
          targetY: g.y,
          kind: 'gate',
          gateId: g.id,
          lockedHint: g.lockedHint,
        });
      }

      // Resource nodes
      for (const rn of WORLD_MAP.resources) {
        if ((this.save.harvestedNodes[rn.id] ?? rn.maxHp) <= 0) continue;
        consider(rn.x, rn.y, {
          label:
            rn.requiredTool === 'axe'
              ? lang === 'id' ? 'Tebang Kayu' : 'Chop Wood'
              : lang === 'id' ? 'Tambang Batu' : 'Mine Rock',
          targetX: rn.x,
          targetY: rn.y,
          kind: 'resource',
          resource: rn,
        });
      }

      // Puzzles
      for (const pz of WORLD_MAP.puzzles) {
        consider(pz.x, pz.y, {
          label:
            pz.type === 'sun_mirror'
              ? lang === 'id' ? 'Putar Cermin' : 'Rotate Mirror'
              : pz.type === 'sluice_gate'
              ? lang === 'id' ? 'Tarik Katrol' : 'Pull Sluice'
              : pz.type === 'chime_stone'
              ? lang === 'id' ? 'Ketuk Lonceng' : 'Ring Chime'
              : lang === 'id' ? 'Nyalakan Obor' : 'Light Torch',
          targetX: pz.x,
          targetY: pz.y,
          kind: 'puzzle',
          puzzle: pz,
        });
      }

      // Exterior farm crops (tiles marked 'f' inside homestead)
      const cx = Math.round(this.px);
      const cy = Math.round(this.py);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const tx = cx + dx;
          const ty = cy + dy;
          if (
            WORLD_MAP.grid[ty]?.[tx] === 'f' ||
            (getHouseTier(this.save) >= 2 && isHouseTier2ExtraPlot(tx, ty))
          ) {
            const crop = this.save.house.crops.find((c) => c.x === tx && c.y === ty);
            const label =
              crop?.seedId && crop.growthStage >= 3
                ? lang === 'id' ? 'Panen!' : 'Harvest!'
                : crop?.seedId && !crop.watered
                ? lang === 'id' ? 'Siram' : 'Water'
                : lang === 'id' ? 'Tanam Bibit' : 'Plant Seed';
            consider(tx, ty, {
              label,
              targetX: tx,
              targetY: ty,
              kind: 'crop',
              cropPos: { x: tx, y: ty },
            }, 1.35);
          }
        }
      }

      // Tier 2+ outdoor alchemy bench
      if (getHouseTier(this.save) >= 2) {
        consider(
          HOUSE_TIER2_ALCHEMY_BENCH.x,
          HOUSE_TIER2_ALCHEMY_BENCH.y,
          {
            label: HOUSE_TIER_UI[lang].outdoorAlchemyLabel,
            targetX: HOUSE_TIER2_ALCHEMY_BENCH.x,
            targetY: HOUSE_TIER2_ALCHEMY_BENCH.y,
            kind: 'house_alchemy',
          },
          1.8
        );
      }

      // Exterior interactive furniture
      for (const item of this.save.house.exteriorPlaced) {
        if (['wooden_bed', 'alchemy_table', 'bakery_oven'].includes(item.furnitureId)) {
          consider(item.x, item.y, {
            label: FURNITURE_TEXT[lang][item.furnitureId].name,
            targetX: item.x,
            targetY: item.y,
            kind: 'furniture',
            furnitureItem: item,
          });
        }
      }
    }

    const chosen = best ? (best as { dist: number; prompt: InteractPrompt }).prompt : null;
    const key = chosen ? `${chosen.kind}:${chosen.targetX},${chosen.targetY}:${chosen.label}` : '';
    if (key !== this.lastPromptKey) {
      this.lastPromptKey = key;
      this.cb.onPromptChange(chosen);
    }
  }

  private render() {
    this.renderer.render(this.scene, this.camera);
    this.renderOverlay2D();
  }

  private renderOverlay2D() {
    const ctx = this.overlayCtx;
    const w = this.overlayCanvas.width;
    const h = this.overlayCanvas.height;
    ctx.clearRect(0, 0, w, h);
    if (this.save.mapScope !== 'overworld' && this.floatingTexts.length === 0) return;

    const project = (wx: number, wy: number, wz: number) => {
      _vec3A.set(wx, wy, wz).project(this.camera);
      if (_vec3A.z < -1 || _vec3A.z > 1) return null;
      return {
        sx: (_vec3A.x * 0.5 + 0.5) * w,
        sy: (-_vec3A.y * 0.5 + 0.5) * h,
      };
    };

    // Crisp NPC ambient chatter speech bubbles!
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (this.save.mapScope === 'overworld') {
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      this.npcStates.forEach((rt) => {
        if (!rt.chatterText) return;
        if (Math.abs(rt.x - this.px) > 20 || Math.abs(rt.y - this.py) > 20) return;
        const p = project(rt.x, getTileHeight(rt.x, rt.y) + 1.9, rt.y);
        if (!p) return;
        const padX = 8;
        const tw = ctx.measureText(rt.chatterText).width + padX * 2;
        const bx = Math.round(p.sx - tw / 2);
        const by = Math.round(p.sy - 14);
        ctx.fillStyle = 'rgba(255, 249, 234, 0.96)';
        ctx.strokeStyle = '#3d281a';
        ctx.lineWidth = 2;
        ctx.fillRect(bx, by, tw, 24);
        ctx.strokeRect(bx, by, tw, 24);
        ctx.fillStyle = '#2e2017';
        ctx.fillText(rt.chatterText, p.sx, by + 12);
      });
    }

    // Floating coin & reward texts
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    for (const ft of this.floatingTexts) {
      const p = project(ft.wx, ft.wy, ft.wz);
      if (!p) continue;
      const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#24170f';
      ctx.fillText(ft.text, p.sx + 1, p.sy + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, p.sx, p.sy);
      ctx.restore();
    }
  }

  private handleResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // Render WebGL at crisp 3D pixel resolution and upscale with CSS pixelated!
    const pxScale = this.isSoftwareGl ? 4 : 3;
    const rw = Math.max(240, Math.floor(w / pxScale));
    const rh = Math.max(150, Math.floor(h / pxScale));
    this.renderer.setSize(rw, rh, false);
    this.overlayCanvas.width = w;
    this.overlayCanvas.height = h;
  }
}
