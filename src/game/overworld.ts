import { sound } from './audio';
import {
  CITY_SHOPS,
  createDefaultCityShopStocks,
  FURNITURE,
  generateMerchantEvent,
  getNpcScheduleTarget,
  getTimePhase,
  INGREDIENTS,
} from './data';
import {
  CITY_SHOP_UI,
  FURNITURE_TEXT,
  GATE_HINTS,
  getNpcAmbientChatter,
  getStationPromptLabel,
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
  drawBridge,
  drawBuilding,
  drawCharacter,
  drawChatterBubble,
  drawCobble,
  drawCrate,
  drawCrop,
  drawDirtPath,
  drawDock,
  drawEmoteBubble,
  drawFence,
  drawFurniture,
  drawGate,
  drawGrass,
  drawHedge,
  drawInteriorFloor,
  drawInteriorRugTile,
  drawInteriorWall,
  drawLantern,
  drawMerchantWagon,
  drawMossFloor,
  drawOakTree,
  drawPickup,
  drawPineTree,
  drawPlate,
  drawPuzzleEntity,
  drawResourceNode,
  drawRoyalPaving,
  drawStation,
  drawStoneSteps,
  drawStoneWall,
  drawTilledSoil,
  drawWater,
  drawWildflowerGrass,
  TILE,
} from './sprites';
import type {
  CropPlot,
  Direction,
  EmoteType,
  FurnitureId,
  IngredientId,
  NpcDef,
  PickupDef,
  PlacedItem,
  PuzzleEntity,
  RegionId,
  ResourceNodeDef,
  SaveState,
  StationDef,
} from './types';
import {
  getRegionAt,
  getRegionBounds,
  INT_H,
  INT_W,
  INTERIOR_BUILD_ZONE,
  INTERIOR_EXIT,
  INTERIOR_GRID,
  WORLD_H,
  WORLD_MAP,
  WORLD_W,
} from './worldMap';

export interface InteractPrompt {
  label: string;
  targetX: number;
  targetY: number;
  kind: 'npc' | 'station' | 'gate' | 'resource' | 'puzzle' | 'crop' | 'furniture' | 'merchant';
  npc?: NpcDef;
  station?: StationDef;
  gateId?: string;
  lockedHint?: string;
  resource?: ResourceNodeDef;
  puzzle?: PuzzleEntity;
  cropPos?: { x: number; y: number };
  furnitureItem?: PlacedItem;
}

export interface OverworldCallbacks {
  onStateChange: (next: SaveState) => void;
  onPromptChange: (prompt: InteractPrompt | null) => void;
  onToast: (text: string, tone?: 'info' | 'success' | 'warn') => void;
  onZoneBanner: (name: string, subtitle: string) => void;
  onBuildPlaceRequest?: (tx: number, ty: number) => void;
  onBuildRemoveRequest?: (tx: number, ty: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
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
}

const SOLID_TILES = new Set(['w', 'T', 'P', 'H', 'S', 'F', 'W']);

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
};

export class OverworldEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: OverworldCallbacks;
  private save: SaveState;
  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private active = true;
  private keys = new Set<string>();
  private virtualVec = { x: 0, y: 0 };

  // Continuous player position in tile units
  private px: number;
  private py: number;
  private dir: Direction;
  private camX = 0;
  private camY = 0;
  private currentScale = 3;
  private walkTimer = 0;
  private stepSfxTimer = 0;
  private pushCooldown = 0;
  private timeAccum = 0;
  private lastSavedPosAt = 0;
  private lastPromptKey = '';
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private petals: Array<{ x: number; y: number; speed: number; drift: number; color: string }> = [];
  private npcStates: Map<string, NpcRuntime> = new Map();

  // Build Mode state mirrored from React
  private buildMode = false;
  private buildFurnitureId: FurnitureId | null = null;
  private buildRemoveMode = false;
  private hoverTile: { x: number; y: number } | null = null;

  constructor(canvas: HTMLCanvasElement, initialSave: SaveState, cb: OverworldCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not acquire 2D context');
    this.ctx = context;
    this.save = initialSave;
    this.cb = cb;
    this.px = initialSave.playerX;
    this.py = initialSave.playerY;
    this.dir = initialSave.playerDir;
    this.camX = this.px * TILE;
    this.camY = this.py * TILE;

    this.initNpcRuntimes(initialSave);

    for (let i = 0; i < 48; i++) {
      this.petals.push({
        x: Math.random() * WORLD_W * TILE,
        y: Math.random() * WORLD_H * TILE,
        speed: 4 + Math.random() * 8,
        drift: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? '#ffe7a3' : i % 3 === 1 ? '#fff7e0' : '#f7b2c0',
      });
    }
  }

  private initNpcRuntimes(state: SaveState) {
    this.npcStates.clear();
    WORLD_MAP.npcs.forEach((npc, idx) => {
      const target = getNpcScheduleTarget(npc, state);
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
        chatterCooldown: 1.5 + (idx % 5) * 1.1,
      });
    });
  }

  private getNpcRuntimePos(npc: NpcDef): { x: number; y: number } {
    const rt = this.npcStates.get(npc.id);
    if (rt) return { x: rt.x, y: rt.y };
    const t = getNpcScheduleTarget(npc, this.save);
    return { x: t.x, y: t.y };
  }

  start() {
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastTs) / 1000);
      this.lastTs = now;
      this.elapsed += dt;
      this.update(dt);
      this.render();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  destroy() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setSave(next: SaveState) {
    const scopeChanged = next.mapScope !== this.save.mapScope;
    const jumped = Math.hypot(next.playerX - this.px, next.playerY - this.py) > 4;
    const langChanged = next.language !== this.save.language;
    const dayJumped = next.worldTime.day !== this.save.worldTime.day;
    this.save = next;
    if (scopeChanged || jumped) {
      this.px = next.playerX;
      this.py = next.playerY;
      this.dir = next.playerDir;
      this.particles = [];
      this.lastPromptKey = '';
      // Snap camera immediately on interior transition / teleport
      this.camX = (this.px + 0.5) * TILE;
      this.camY = (this.py + 0.5) * TILE;
    }
    if (dayJumped) {
      this.initNpcRuntimes(next);
    }
    if (langChanged || scopeChanged) {
      this.lastPromptKey = '';
      this.cb.onPromptChange(this.findNearestPrompt());
    }
  }

  setInteractive(active: boolean) {
    this.active = active;
    if (!active) {
      this.keys.clear();
      this.virtualVec = { x: 0, y: 0 };
      this.walkTimer = 0;
    }
  }

  setBuildMode(enabled: boolean, furnitureId: FurnitureId | null, removeMode = false) {
    this.buildMode = enabled;
    this.buildFurnitureId = furnitureId;
    this.buildRemoveMode = removeMode;
    if (!enabled) this.hoverTile = null;
  }

  handleCanvasPointerMove(clientX: number, clientY: number) {
    if (!this.buildMode) return;
    const tile = this.screenToTile(clientX, clientY);
    this.hoverTile = tile;
  }

  handleCanvasPointerDown(clientX: number, clientY: number) {
    if (!this.buildMode) return;
    const tile = this.screenToTile(clientX, clientY);
    this.hoverTile = tile;
    if (this.buildRemoveMode) {
      this.cb.onBuildRemoveRequest?.(tile.x, tile.y);
    } else if (this.buildFurnitureId && this.canPlaceFurniture(this.buildFurnitureId, tile.x, tile.y)) {
      this.cb.onBuildPlaceRequest?.(tile.x, tile.y);
    }
  }

  private screenToTile(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const worldX = sx / this.currentScale + this.getCameraTopLeft().x;
    const worldY = sy / this.currentScale + this.getCameraTopLeft().y;
    return {
      x: Math.floor(worldX / TILE),
      y: Math.floor(worldY / TILE),
    };
  }

  private getCameraTopLeft(): { x: number; y: number } {
    const viewW = this.canvas.clientWidth || window.innerWidth;
    const viewH = this.canvas.clientHeight || window.innerHeight;
    const mapW = (this.save.mapScope === 'homestead_int' ? INT_W : WORLD_W) * TILE;
    const mapH = (this.save.mapScope === 'homestead_int' ? INT_H : WORLD_H) * TILE;
    const visW = viewW / this.currentScale;
    const visH = viewH / this.currentScale;
    let x = this.camX - visW / 2;
    let y = this.camY - visH / 2;
    if (mapW <= visW) x = (mapW - visW) / 2;
    else x = Math.max(0, Math.min(mapW - visW, x));
    if (mapH <= visH) y = (mapH - visH) / 2;
    else y = Math.max(0, Math.min(mapH - visH, y));
    return { x, y };
  }

  setKey(code: string, pressed: boolean) {
    if (!this.active && pressed) return;
    if (pressed) this.keys.add(code);
    else this.keys.delete(code);
  }

  setVirtualDirection(x: number, y: number) {
    this.virtualVec = { x, y };
  }

  resetCratesInRegion() {
    if (this.save.mapScope === 'homestead_int') return;
    const curRegion = getRegionAt(Math.round(this.px), Math.round(this.py));
    const crates = WORLD_MAP.crates.filter((c) => c.regionId === curRegion);
    const nextPositions = { ...this.save.cratePositions };
    crates.forEach((c) => delete nextPositions[c.id]);

    const nextFlags = { ...this.save.flags };
    WORLD_MAP.plates
      .filter((p) => p.regionId === curRegion)
      .forEach((p) => {
        if (p.linkedFlag !== 'sq_oven_solved') nextFlags[p.linkedFlag] = false;
      });

    // Also reset active sequence buffers in Shrine / Pinewood if unsolved
    let torchOrderBuffer = this.save.torchOrderBuffer;
    let chimeOrderBuffer = this.save.chimeOrderBuffer;
    const nextPuzzleStates = { ...this.save.puzzleStates };
    if (curRegion === 'sunbeam_shrine' && !this.save.flags.shrine_torches_solved) {
      torchOrderBuffer = [];
      WORLD_MAP.puzzles
        .filter((p) => p.type === 'torch_sequence')
        .forEach((p) => (nextPuzzleStates[p.id] = 0));
    }
    if (curRegion === 'whispering_pinewood' && !this.save.flags.pinewood_chimes_solved) {
      chimeOrderBuffer = [];
      WORLD_MAP.puzzles
        .filter((p) => p.type === 'chime_stone')
        .forEach((p) => (nextPuzzleStates[p.id] = 0));
    }

    this.save = {
      ...this.save,
      cratePositions: nextPositions,
      flags: nextFlags,
      puzzleStates: nextPuzzleStates,
      torchOrderBuffer,
      chimeOrderBuffer,
    };
    sound.shuffle();
    this.cb.onStateChange(this.save);
    this.cb.onToast(UI_TEXT[this.save.language].toastCratesReset, 'info');
  }

  hasPuzzlesInCurrentRegion(): boolean {
    if (this.save.mapScope === 'homestead_int') return false;
    const cur = getRegionAt(Math.round(this.px), Math.round(this.py));
    return (
      WORLD_MAP.crates.some((c) => c.regionId === cur) ||
      cur === 'sunbeam_shrine' ||
      cur === 'whispering_pinewood'
    );
  }

  spawnCelebrationBurst(tileX: number, tileY: number, color = '#ffd859', count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 16 + Math.random() * 34;
      this.particles.push({
        x: (tileX + 0.5) * TILE,
        y: (tileY + 0.5) * TILE,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 12,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        color,
        size: Math.random() > 0.4 ? 2 : 3,
      });
    }
  }

  spawnFloatingText(tileX: number, tileY: number, text: string, color = '#ffd859') {
    this.floatingTexts.push({
      x: (tileX + 0.5) * TILE,
      y: tileY * TILE - 4,
      text,
      color,
      life: 0,
      maxLife: 1.15,
    });
  }

  canPlaceFurniture(furnitureId: FurnitureId, tx: number, ty: number): boolean {
    const def = FURNITURE[furnitureId];
    if (!def) return false;
    const scope = this.save.mapScope === 'homestead_int' ? 'homestead_int' : 'homestead_ext';
    if (!def.allowedScopes.includes(scope)) return false;

    if (scope === 'homestead_int') {
      const bz = INTERIOR_BUILD_ZONE;
      if (tx < bz.x || ty < bz.y || tx >= bz.x + bz.w || ty >= bz.y + bz.h) return false;
      // Keep doorway clear
      if (tx >= 4 && tx <= 7 && ty >= 6) return false;
      if (this.save.house.interiorPlaced.some((p) => p.x === tx && p.y === ty)) return false;
      return true;
    }

    // Outdoor Homestead placement
    const bz = WORLD_MAP.buildZone;
    if (tx < bz.x || ty < bz.y || tx >= bz.x + bz.w || ty >= bz.y + bz.h) return false;
    const ch = WORLD_MAP.grid[ty]?.[tx];
    if (!ch || SOLID_TILES.has(ch)) return false;
    // Block on buildings, doors, signs, lanterns, resources, existing furniture
    if (WORLD_MAP.buildings.some((b) => tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h)) return false;
    if (WORLD_MAP.stations.some((s) => s.x === tx && s.y === ty)) return false;
    if (WORLD_MAP.lanterns.some((l) => l.x === tx && l.y === ty)) return false;
    if (WORLD_MAP.resources.some((r) => r.x === tx && r.y === ty && this.getNodeHp(r) > 0)) return false;
    if (this.save.house.exteriorPlaced.some((p) => p.x === tx && p.y === ty)) return false;
    // Block on active player or NPC tile
    if (Math.round(this.px) === tx && Math.round(this.py) === ty) return false;
    for (const npc of WORLD_MAP.npcs) {
      const pos = this.getNpcRuntimePos(npc);
      if (Math.round(pos.x) === tx && Math.round(pos.y) === ty) return false;
    }
    return true;
  }

  private getNodeHp(node: ResourceNodeDef): number {
    const val = this.save.harvestedNodes[node.id];
    return val === undefined ? node.maxHp : val;
  }

  private isFlagOn(flag?: string): boolean {
    if (!flag) return true;
    if (flag === 'festival_complete') return this.save.festivalComplete;
    if (flag.startsWith('recipe_')) {
      const rid = flag.replace('recipe_', '') as SaveState['craftedRecipes'][number];
      return this.save.craftedRecipes.includes(rid);
    }
    return Boolean(this.save.flags[flag]);
  }

  private isSluiceBridgeTile(tx: number, ty: number): boolean {
    if (!this.isFlagOn('mill_sluice_open')) return false;
    // Stepping bridge spans the entire side channel in v3 120×80 map
    return tx >= 67 && tx <= 72 && ty >= 38 && ty <= 39;
  }

  private isSolidTile(tx: number, ty: number): boolean {
    if (this.save.mapScope === 'homestead_int') {
      if (tx < 0 || ty < 0 || tx >= INT_W || ty >= INT_H) return true;
      const ch = INTERIOR_GRID[ty]?.[tx];
      if (!ch || SOLID_TILES.has(ch)) return true;
      for (const item of this.save.house.interiorPlaced) {
        if (item.x === tx && item.y === ty && !FURNITURE[item.furnitureId]?.walkable) {
          return true;
        }
      }
      return false;
    }

    if (tx < 0 || ty < 0 || tx >= WORLD_W || ty >= WORLD_H) return true;
    if (this.isSluiceBridgeTile(tx, ty)) return false;

    const ch = WORLD_MAP.grid[ty]?.[tx];
    if (!ch || SOLID_TILES.has(ch)) return true;

    for (const b of WORLD_MAP.buildings) {
      if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) return true;
    }
    for (const g of WORLD_MAP.gates) {
      if (this.isFlagOn(g.openWhenFlag)) continue;
      if (tx >= g.x && tx < g.x + g.w && ty >= g.y && ty < g.y + g.h) return true;
    }
    for (const st of WORLD_MAP.stations) {
      if (st.kind === 'house_door' || st.kind === 'house_exit' || st.kind === 'city_shop') continue;
      if (st.x === tx && st.y === ty) return true;
    }
    for (const l of WORLD_MAP.lanterns) {
      if (l.x === tx && l.y === ty) return true;
    }
    for (const r of WORLD_MAP.resources) {
      if (r.x === tx && r.y === ty && this.getNodeHp(r) > 0) return true;
    }
    for (const p of WORLD_MAP.puzzles) {
      if (p.x === tx && p.y === ty) return true;
    }
    for (const item of this.save.house.exteriorPlaced) {
      if (item.x === tx && item.y === ty && !FURNITURE[item.furnitureId]?.walkable) {
        return true;
      }
    }
    // Block on Traveling Merchant wagon footprint
    if (this.save.merchant?.active) {
      const mx = this.save.merchant.x;
      const my = this.save.merchant.y;
      if (tx >= mx && tx <= mx + 1 && ty === my) return true;
    }
    return false;
  }

  private blocksByNpc(fromX: number, fromY: number, toX: number, toY: number): boolean {
    if (this.save.mapScope !== 'overworld') return false;
    const minDist = 0.62;
    for (const n of WORLD_MAP.npcs) {
      const pos = this.getNpcRuntimePos(n);
      const nextDist = Math.hypot(toX - pos.x, toY - pos.y);
      if (nextDist < minDist) {
        const curDist = Math.hypot(fromX - pos.x, fromY - pos.y);
        // Only block when moving closer so the player can always walk away and never get trapped
        if (nextDist < curDist - 1e-4) {
          return true;
        }
      }
    }
    return false;
  }

  private getCrateAt(tx: number, ty: number) {
    if (this.save.mapScope === 'homestead_int') return null;
    for (const c of WORLD_MAP.crates) {
      const pos = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
      if (pos.x === tx && pos.y === ty) return { def: c, pos };
    }
    return null;
  }

  private canCrateMoveTo(tx: number, ty: number): boolean {
    if (this.isSolidTile(tx, ty)) return false;
    if (this.getCrateAt(tx, ty)) return false;
    if (
      WORLD_MAP.npcs.some((n) => {
        const pos = this.getNpcRuntimePos(n);
        return Math.hypot(pos.x - tx, pos.y - ty) < 0.72;
      })
    ) {
      return false;
    }
    return true;
  }

  private update(dt: number) {
    // Advance ambient drifting pollen / fireflies
    for (const p of this.petals) {
      p.y += p.speed * dt;
      p.x += Math.sin(this.elapsed * 0.8 + p.drift) * 6 * dt;
      if (p.y > WORLD_H * TILE) {
        p.y = -4;
        p.x = Math.random() * WORLD_W * TILE;
      }
    }

    // Particles
    this.particles = this.particles.filter((pt) => {
      pt.life += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 42 * dt;
      return pt.life < pt.maxLife;
    });

    // Floating coin / reward texts
    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.life += dt;
      ft.y -= 18 * dt;
      return ft.life < ft.maxLife;
    });

    // Smooth camera lerp following player
    const targetCamX = (this.px + 0.5) * TILE;
    const targetCamY = (this.py + 0.5) * TILE;
    const lerp = Math.min(1, dt * 8.5);
    this.camX += (targetCamX - this.camX) * lerp;
    this.camY += (targetCamY - this.camY) * lerp;

    if (this.pushCooldown > 0) this.pushCooldown = Math.max(0, this.pushCooldown - dt);

    // Keep living NPCs strolling even on the title screen so the realm feels alive!
    if (this.save.mapScope === 'overworld') {
      this.updateNpcs(dt);
    }

    if (!this.active) {
      this.walkTimer = 0;
      return;
    }

    // World Time progression: 1 real sec = 1 in-game minute (paused when in overlays)
    if (!this.save.worldTime.paused) {
      this.timeAccum += dt;
      if (this.timeAccum >= 1) {
        const minsToAdd = Math.floor(this.timeAccum);
        this.timeAccum -= minsToAdd;
        const prevHour = this.save.worldTime.hour;
        const prevDay = this.save.worldTime.day;
        let { day, hour, minute } = this.save.worldTime;
        minute += minsToAdd;
        if (minute >= 60) {
          hour += Math.floor(minute / 60);
          minute %= 60;
        }
        if (hour >= 24) {
          hour %= 24;
          day += 1;
          this.save = this.applyNewDayEffects(this.save, day, hour, minute);
        } else {
          this.save = {
            ...this.save,
            worldTime: { ...this.save.worldTime, day, hour, minute },
          };
        }

        // Update Traveling Merchant event when hour or day changes
        if (hour !== prevHour || day !== prevDay) {
          const prevActive = Boolean(this.save.merchant?.active);
          const nextMerchant =
            day !== prevDay
              ? generateMerchantEvent(day, hour)
              : {
                  ...this.save.merchant,
                  active: hour >= this.save.merchant.startHour && hour < this.save.merchant.endHour,
                };
          this.save = { ...this.save, merchant: nextMerchant };

          if (!prevActive && nextMerchant.active) {
            const mRegion = REGION_NAMES[this.save.language][nextMerchant.regionId];
            sound.merchantBell();
            this.cb.onToast(V3_UI[this.save.language].merchantBanner(mRegion), 'success');
          } else if (prevActive && !nextMerchant.active) {
            this.cb.onToast(V3_UI[this.save.language].merchantGoneBanner, 'info');
          }
        }

        this.cb.onStateChange(this.save);
      }
    }

    let dx = this.virtualVec.x;
    let dy = this.virtualVec.y;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) dx -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) dx += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) dy -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      if (Math.abs(dx) > Math.abs(dy)) this.dir = dx < 0 ? 'left' : 'right';
      else this.dir = dy < 0 ? 'up' : 'down';

      const speed = 5.4; // brisk classic RPG pace for the 120×80 realm
      const nx = this.px + dx * speed * dt;
      const ny = this.py + dy * speed * dt;

      if (!this.collidesPlayer(nx, this.py) && !this.blocksByNpc(this.px, this.py, nx, this.py)) {
        this.px = nx;
      } else if (
        Math.abs(dx) > 0.35 &&
        this.pushCooldown === 0 &&
        !this.blocksByNpc(this.px, this.py, nx, this.py)
      ) {
        this.tryPushCrate(dx > 0 ? 1 : -1, 0);
      }

      if (!this.collidesPlayer(this.px, ny) && !this.blocksByNpc(this.px, this.py, this.px, ny)) {
        this.py = ny;
      } else if (
        Math.abs(dy) > 0.35 &&
        this.pushCooldown === 0 &&
        !this.blocksByNpc(this.px, this.py, this.px, ny)
      ) {
        this.tryPushCrate(0, dy > 0 ? 1 : -1);
      }

      this.walkTimer += dt * 7.5;
      this.stepSfxTimer -= dt;
      if (this.stepSfxTimer <= 0) {
        sound.step();
        this.stepSfxTimer = 0.27;
      }

      if (this.save.mapScope === 'overworld') {
        this.checkPickups();
        const newRegion = getRegionAt(Math.round(this.px), Math.round(this.py));
        if (newRegion !== this.save.zone) {
          const alreadyUnlocked = this.save.unlockedWaystones.includes(newRegion);
          const nextWaystones =
            alreadyUnlocked || newRegion === 'homestead_int'
              ? this.save.unlockedWaystones
              : [...this.save.unlockedWaystones, newRegion];
          this.save = {
            ...this.save,
            zone: newRegion,
            playerX: this.px,
            playerY: this.py,
            playerDir: this.dir,
            unlockedWaystones: nextWaystones,
          };
          this.cb.onStateChange(this.save);
          this.cb.onZoneBanner(
            REGION_NAMES[this.save.language][newRegion],
            ZONE_SUBTITLES[this.save.language][newRegion]
          );
          if (!alreadyUnlocked && newRegion !== 'homestead_int') {
            sound.pickupHerb();
            this.cb.onToast(
              V3_UI[this.save.language].waystoneUnlockedToast(
                REGION_NAMES[this.save.language][newRegion]
              ),
              'success'
            );
          }
        }
      } else {
        // Interior exit doormat check
        const tx = Math.floor(this.px + 0.5);
        const ty = Math.floor(this.py + 0.5);
        if (
          tx >= INTERIOR_EXIT.x &&
          tx < INTERIOR_EXIT.x + INTERIOR_EXIT.w &&
          ty >= INTERIOR_EXIT.y - 0.15
        ) {
          this.exitHouse();
          return;
        }
      }

      // Periodically persist player coords while walking
      this.save = {
        ...this.save,
        playerX: this.px,
        playerY: this.py,
        playerDir: this.dir,
      };
      if (this.elapsed - this.lastSavedPosAt > 0.45) {
        this.lastSavedPosAt = this.elapsed;
        this.cb.onStateChange(this.save);
      }
    } else {
      this.walkTimer = 0;
    }

    const prompt = this.buildMode ? null : this.findNearestPrompt();
    const key = prompt ? `${prompt.kind}:${prompt.label}:${prompt.targetX}:${prompt.targetY}` : '';
    if (key !== this.lastPromptKey) {
      this.lastPromptKey = key;
      this.cb.onPromptChange(prompt);
    }
  }

  private isNpcTileWalkable(tx: number, ty: number): boolean {
    if (tx < 1 || ty < 1 || tx >= WORLD_W - 1 || ty >= WORLD_H - 1) return false;
    const ch = WORLD_MAP.grid[ty]?.[tx];
    if (!ch || SOLID_TILES.has(ch)) return false;
    if (WORLD_MAP.buildings.some((b) => tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h)) return false;
    if (WORLD_MAP.stations.some((s) => s.x === tx && s.y === ty && s.kind !== 'house_door')) return false;
    return true;
  }

  private updateNpcs(dt: number) {
    // Count how many text chatter bubbles are already active so crowded areas stay readable
    let activeTextBubbles = 0;
    for (const rt of this.npcStates.values()) {
      if (rt.chatterTimer > 0) activeTextBubbles++;
    }

    for (const npc of WORLD_MAP.npcs) {
      let rt = this.npcStates.get(npc.id);
      if (!rt) {
        const init = getNpcScheduleTarget(npc, this.save);
        rt = {
          x: init.x,
          y: init.y,
          dir: 'down',
          walkTimer: 0,
          wanderX: init.x,
          wanderY: init.y,
          wanderPause: 1.5,
          emote: null,
          emoteTimer: 0,
          chatterText: null,
          chatterTimer: 0,
          chatterCooldown: 2.0,
        };
        this.npcStates.set(npc.id, rt);
      }

      // Tick bubble timers
      if (rt.emoteTimer > 0) {
        rt.emoteTimer = Math.max(0, rt.emoteTimer - dt);
        if (rt.emoteTimer === 0) rt.emote = null;
      }
      if (rt.chatterTimer > 0) {
        rt.chatterTimer = Math.max(0, rt.chatterTimer - dt);
        if (rt.chatterTimer === 0) rt.chatterText = null;
      }
      if (rt.chatterCooldown > 0) {
        rt.chatterCooldown = Math.max(0, rt.chatterCooldown - dt);
      }

      const schedule = getNpcScheduleTarget(npc, this.save);
      const distFromAnchor = Math.hypot(rt.x - schedule.x, rt.y - schedule.y);
      const maxWander = schedule.wanderRadius ?? 2.2;

      // Determine current goal: return smoothly toward schedule anchor when far away, else wander softly inside radius
      let goalX = rt.wanderX;
      let goalY = rt.wanderY;
      let walkingToSchedule = false;

      if (Math.hypot(rt.wanderX - schedule.x, rt.wanderY - schedule.y) > maxWander + 1.2 || distFromAnchor > maxWander + 3) {
        goalX = schedule.x;
        goalY = schedule.y;
        walkingToSchedule = true;
      }

      const dx = goalX - rt.x;
      const dy = goalY - rt.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 0.14) {
        const speed = walkingToSchedule ? 2.4 : 1.35;
        const stepX = (dx / dist) * speed * dt;
        const stepY = (dy / dist) * speed * dt;
        if (Math.abs(dx) > Math.abs(dy)) rt.dir = dx < 0 ? 'left' : 'right';
        else rt.dir = dy < 0 ? 'up' : 'down';

        const nx = rt.x + stepX;
        const ny = rt.y + stepY;
        if (!this.active && Math.hypot(rt.x - this.px, rt.y - this.py) < 2.2) {
          // Hold politely still while the player is talking or browsing menus nearby
          rt.walkTimer = 0;
        } else if (walkingToSchedule || this.isNpcTileWalkable(Math.round(nx), Math.round(ny))) {
          // Pause gracefully if the player stands right in front of the NPC
          if (Math.hypot(nx - this.px, ny - this.py) > 1.05) {
            rt.x = nx;
            rt.y = ny;
            rt.walkTimer += dt * (walkingToSchedule ? 6.0 : 4.5);
          } else {
            rt.walkTimer = 0;
          }
        } else {
          // Pick a fresh wander point if bumped into a fence/building
          rt.wanderX = rt.x;
          rt.wanderY = rt.y;
          rt.wanderPause = 1.2 + Math.random() * 1.8;
          rt.walkTimer = 0;
        }
      } else {
        rt.walkTimer = 0;
        rt.wanderPause -= dt;
        if (rt.wanderPause <= 0) {
          rt.wanderPause = 2.0 + Math.random() * 3.0;
          for (let tries = 0; tries < 6; tries++) {
            const ang = Math.random() * Math.PI * 2;
            const rad = 0.8 + Math.random() * Math.max(0.8, maxWander - 0.5);
            const cx = Math.round(schedule.x + Math.cos(ang) * rad);
            const cy = Math.round(schedule.y + Math.sin(ang) * rad);
            if (this.isNpcTileWalkable(cx, cy)) {
              rt.wanderX = cx;
              rt.wanderY = cy;
              break;
            }
          }
        }
      }

      // Living Emote & Ambient Chatter bubbles when near the player
      const distPlayer = Math.hypot(rt.x - this.px, rt.y - this.py);
      if (this.active && distPlayer < 5.5 && rt.chatterCooldown <= 0 && rt.emoteTimer === 0 && rt.chatterTimer === 0) {
        rt.chatterCooldown = 6.0 + Math.random() * 6.5;
        const canText = activeTextBubbles < 2 && distPlayer < 4.5;
        if (canText && Math.random() < 0.62) {
          rt.chatterText = getNpcAmbientChatter(npc.id, this.save);
          rt.chatterTimer = 3.2;
          activeTextBubbles++;
        } else {
          const pool = NPC_EMOTE_POOL[npc.id] ?? ['spark', 'leaf'];
          rt.emote = pool[Math.floor(Math.random() * pool.length)];
          rt.emoteTimer = 2.4;
        }
      }
    }
  }

  private applyNewDayEffects(state: SaveState, day: number, hour: number, minute: number): SaveState {
    const nextCrops: CropPlot[] = state.house.crops.map((c) => {
      if (!c.seedId) return c;
      const grow = c.watered ? 2 : 1;
      const nextStage = Math.min(3, c.growthStage + grow) as 0 | 1 | 2 | 3;
      return { ...c, growthStage: nextStage, watered: false };
    });
    const nextRels = { ...state.npcRelations };
    Object.keys(nextRels).forEach((id) => {
      nextRels[id] = { ...nextRels[id], talkedToday: false, giftedToday: false };
    });
    return {
      ...state,
      stamina: state.maxStamina,
      harvestedNodes: {}, // Respawn trees, stones & clay each morning!
      npcRelations: nextRels,
      merchant: generateMerchantEvent(day, hour),
      cityShopStocks: createDefaultCityShopStocks(),
      worldTime: { ...state.worldTime, day, hour, minute },
      house: { ...state.house, crops: nextCrops },
    };
  }

  enterHouse() {
    this.save = {
      ...this.save,
      overworldReturnX: 13,
      overworldReturnY: 60,
      mapScope: 'homestead_int',
      zone: 'homestead_int',
      playerX: 5.5,
      playerY: 6.4,
      playerDir: 'up',
    };
    this.px = this.save.playerX;
    this.py = this.save.playerY;
    this.dir = 'up';
    sound.click();
    this.cb.onStateChange(this.save);
    this.cb.onZoneBanner(
      REGION_NAMES[this.save.language].homestead_int,
      ZONE_SUBTITLES[this.save.language].homestead_int
    );
  }

  exitHouse() {
    const rx = this.save.overworldReturnX || 13;
    const ry = this.save.overworldReturnY || 60;
    this.save = {
      ...this.save,
      mapScope: 'overworld',
      zone: 'player_homestead',
      playerX: rx,
      playerY: ry,
      playerDir: 'down',
    };
    this.px = rx;
    this.py = ry;
    this.dir = 'down';
    sound.click();
    this.cb.onStateChange(this.save);
    this.cb.onZoneBanner(
      REGION_NAMES[this.save.language].player_homestead,
      ZONE_SUBTITLES[this.save.language].player_homestead
    );
  }

  private collidesPlayer(cx: number, cy: number): boolean {
    const r = 0.27;
    const pts = [
      [cx - r, cy - r + 0.12],
      [cx + r, cy - r + 0.12],
      [cx - r, cy + r],
      [cx + r, cy + r],
    ];
    for (const [x, y] of pts) {
      const tx = Math.floor(x + 0.5);
      const ty = Math.floor(y + 0.5);
      if (this.isSolidTile(tx, ty)) return true;
      if (this.getCrateAt(tx, ty)) return true;
    }
    return false;
  }

  private tryPushCrate(stepX: number, stepY: number) {
    if (this.save.mapScope === 'homestead_int') return;
    const targetX = Math.round(this.px + stepX * 0.72);
    const targetY = Math.round(this.py + stepY * 0.72);
    const hit = this.getCrateAt(targetX, targetY);
    if (!hit) return;

    const destX = hit.pos.x + stepX;
    const destY = hit.pos.y + stepY;
    if (!this.canCrateMoveTo(destX, destY)) return;

    const nextCrates = {
      ...this.save.cratePositions,
      [hit.def.id]: { x: destX, y: destY },
    };
    const nextFlags = { ...this.save.flags };
    let solvedPlate = false;

    for (const plate of WORLD_MAP.plates) {
      const onPlate = WORLD_MAP.crates.some((c) => {
        const pos = nextCrates[c.id] ?? { x: c.x, y: c.y };
        return pos.x === plate.x && pos.y === plate.y;
      });
      if (onPlate && !nextFlags[plate.linkedFlag]) {
        nextFlags[plate.linkedFlag] = true;
        solvedPlate = true;
        this.spawnCelebrationBurst(plate.x, plate.y, '#7ce3ab', 18);
        const plateLabel = PLATE_LABELS[this.save.language][plate.id] ?? plate.label;
        this.cb.onToast(UI_TEXT[this.save.language].toastPlateUnlocked(plateLabel), 'success');
      } else if (!onPlate && nextFlags[plate.linkedFlag] && plate.linkedFlag !== 'sq_oven_solved') {
        nextFlags[plate.linkedFlag] = false;
      }
    }

    this.pushCooldown = 0.22;
    sound.cratePush();
    if (solvedPlate) {
      sound.plateClick();
      sound.gateOpen();
    }
    this.save = { ...this.save, cratePositions: nextCrates, flags: nextFlags };
    this.cb.onStateChange(this.save);
  }

  private isPickupVisible(p: PickupDef): boolean {
    if (this.save.collectedPickups.includes(p.id)) return false;
    return this.isFlagOn(p.visibleWhenFlag);
  }

  private checkPickups() {
    for (const p of WORLD_MAP.pickups) {
      if (!this.isPickupVisible(p)) continue;
      if (Math.hypot(this.px - p.x, this.py - p.y) < 0.78) {
        const collected = [...this.save.collectedPickups, p.id];
        if (p.kind === 'herb' && p.ingredient) {
          const herbs = {
            ...this.save.herbs,
            [p.ingredient]: (this.save.herbs[p.ingredient] ?? 0) + 1,
          };
          this.save = { ...this.save, herbs, collectedPickups: collected };
          sound.pickupHerb();
          this.spawnCelebrationBurst(p.x, p.y, INGREDIENTS[p.ingredient].accent, 12);
          const ingName = INGREDIENT_TEXT[this.save.language][p.ingredient].name;
          this.cb.onToast(UI_TEXT[this.save.language].toastGathered(ingName), 'success');
        } else if (p.kind === 'material' && p.material) {
          const amt = p.amount ?? 1;
          const materials = {
            ...this.save.materials,
            [p.material]: (this.save.materials[p.material] ?? 0) + amt,
          };
          this.save = { ...this.save, materials, collectedPickups: collected };
          sound.pickupHerb();
          this.spawnCelebrationBurst(p.x, p.y, '#d9b589', 12);
          this.cb.onToast(
            `+${amt} ${MATERIAL_TEXT[this.save.language][p.material]}`,
            'success'
          );
        } else if (p.kind === 'toolbox') {
          const materials = {
            ...this.save.materials,
            wood: this.save.materials.wood + 12,
            stone: this.save.materials.stone + 8,
            clay: this.save.materials.clay + 5,
          };
          const seeds = {
            ...this.save.seeds,
            sunberry: this.save.seeds.sunberry + 2,
            moonleaf: this.save.seeds.moonleaf + 1,
          };
          this.save = { ...this.save, materials, seeds, collectedPickups: collected };
          sound.pickupRelic();
          this.spawnCelebrationBurst(p.x, p.y, '#ffd859', 24);
          this.cb.onToast(
            this.save.language === 'id'
              ? 'Kotak Perkakas Kakek: +12 Kayu, +8 Batu, +5 Tanah Liat & Bibit!'
              : this.save.language === 'ja-ro'
              ? 'Ojiisan no Dougu-bako: Mokuzai +12, Ishi +8, Nendo +5!'
              : 'Grandpa’s Toolbox: +12 Wood, +8 Stone, +5 Clay & Seeds!',
            'success'
          );
        } else if (p.kind === 'relic' && p.relic) {
          const relics = this.save.relics.includes(p.relic)
            ? this.save.relics
            : [...this.save.relics, p.relic];
          this.save = { ...this.save, relics, collectedPickups: collected };
          sound.pickupRelic();
          this.spawnCelebrationBurst(p.x, p.y, '#ffd859', 22);
          const rText = RELIC_TEXT[this.save.language][p.relic];
          this.cb.onToast(
            UI_TEXT[this.save.language].toastFoundRelic(rText.name, rText.effect),
            'success'
          );
        } else if (p.kind === 'coin') {
          const amt = p.amount ?? 20;
          this.save = { ...this.save, coins: this.save.coins + amt, collectedPickups: collected };
          sound.coin();
          this.spawnCelebrationBurst(p.x, p.y, '#ffd859', 14);
          this.spawnFloatingText(p.x, p.y, `+${amt}`, '#ffd859');
          this.cb.onToast(UI_TEXT[this.save.language].toastFoundCoins(amt), 'success');
        }
        this.cb.onStateChange(this.save);
      }
    }
  }

  findNearestPrompt(): InteractPrompt | null {
    let best: { dist: number; prompt: InteractPrompt } | null = null;
    const consider = (x: number, y: number, prompt: InteractPrompt, maxDist = 1.48) => {
      const dist = Math.hypot(this.px - x, this.py - y);
      if (dist <= maxDist && (!best || dist < best.dist)) {
        best = { dist, prompt };
      }
    };

    const lang = this.save.language;
    const t = UI_TEXT[lang];

    if (this.save.mapScope === 'homestead_int') {
      // Interior furniture interactions (bed, alchemy table, oven)
      for (const item of this.save.house.interiorPlaced) {
        if (item.furnitureId === 'wooden_bed') {
          consider(item.x, item.y, {
            label: lang === 'id' ? 'Tidur (Besok)' : lang === 'ja-ro' ? 'Neru (Asa e)' : 'Sleep (Next Day)',
            targetX: item.x,
            targetY: item.y,
            kind: 'furniture',
            furnitureItem: item,
          });
        } else if (item.furnitureId === 'alchemy_table') {
          consider(item.x, item.y, {
            label: lang === 'id' ? 'Meja Alkimia' : lang === 'ja-ro' ? 'Renkin Table' : 'Alchemy Table',
            targetX: item.x,
            targetY: item.y,
            kind: 'furniture',
            furnitureItem: item,
          });
        } else if (item.furnitureId === 'bakery_oven') {
          consider(item.x, item.y, {
            label: lang === 'id' ? 'Panggang Roti' : lang === 'ja-ro' ? 'Pan wo Yaku' : 'Bake Bread',
            targetX: item.x,
            targetY: item.y,
            kind: 'furniture',
            furnitureItem: item,
          });
        }
      }
      consider(5.5, 8, {
        label: getStationPromptLabel('house_exit', lang),
        targetX: 5.5,
        targetY: 8,
        kind: 'station',
        station: {
          id: 'house_exit',
          regionId: 'homestead_int',
          x: 5,
          y: 8,
          kind: 'house_exit',
          label: 'Exit',
        },
      });
      return best ? (best as { dist: number; prompt: InteractPrompt }).prompt : null;
    }

    // Traveling Merchant Marco's Caravan!
    if (this.save.merchant?.active) {
      const mx = this.save.merchant.x;
      const my = this.save.merchant.y;
      consider(
        mx + 0.5,
        my + 0.8,
        {
          label: V3_UI[lang].merchantPrompt,
          targetX: mx + 0.5,
          targetY: my,
          kind: 'merchant',
        },
        2.1
      );
    }

    // Overworld NPCs (using live continuous wandering positions!)
    for (const npc of WORLD_MAP.npcs) {
      const pos = this.getNpcRuntimePos(npc);
      consider(pos.x, pos.y, {
        label: t.promptTalk(npc.name.split(' ')[0]),
        targetX: pos.x,
        targetY: pos.y,
        kind: 'npc',
        npc,
      });
    }

    // Stations
    for (const st of WORLD_MAP.stations) {
      const label =
        st.kind === 'city_shop' && st.shopId
          ? CITY_SHOP_UI[lang].shops[st.shopId].name
          : getStationPromptLabel(st.kind, lang);
      consider(
        st.x,
        st.y,
        {
          label,
          targetX: st.x,
          targetY: st.y,
          kind: 'station',
          station: st,
        },
        st.kind === 'house_door' ? 1.35 : st.kind === 'city_shop' ? 1.9 : 1.5
      );
    }

    // Outdoor placed functional furniture (alchemy_table, bakery_oven)
    for (const item of this.save.house.exteriorPlaced) {
      if (item.furnitureId === 'alchemy_table' || item.furnitureId === 'bakery_oven') {
        consider(item.x, item.y, {
          label: FURNITURE_TEXT[lang][item.furnitureId].name,
          targetX: item.x,
          targetY: item.y,
          kind: 'furniture',
          furnitureItem: item,
        });
      }
    }

    // Environmental Puzzles
    for (const puz of WORLD_MAP.puzzles) {
      if (this.isFlagOn(puz.linkedFlag) && puz.type !== 'sluice_gate') continue;
      const puzLabel =
        puz.type === 'torch_sequence'
          ? lang === 'id'
            ? `Nyalakan Obor (${puz.order})`
            : lang === 'ja-ro'
            ? `Taimatsu (${puz.order})`
            : `Light Torch (${puz.order})`
          : puz.type === 'sun_mirror'
          ? lang === 'id'
            ? 'Putar Cermin'
            : lang === 'ja-ro'
            ? 'Kagami wo Mawasu'
            : 'Rotate Mirror'
          : puz.type === 'sluice_gate'
          ? lang === 'id'
            ? this.isFlagOn('mill_sluice_open')
              ? 'Tutup Katrol Air'
              : 'Tarik Katrol Air'
            : lang === 'ja-ro'
            ? 'Suimon Lever'
            : this.isFlagOn('mill_sluice_open')
            ? 'Close Sluice'
            : 'Pull Sluice'
          : lang === 'id'
          ? `Batu Lonceng (${puz.order})`
          : lang === 'ja-ro'
          ? `Oto Ishi (${puz.order})`
          : `Strike Chime (${puz.order})`;

      consider(puz.x, puz.y, {
        label: puzLabel,
        targetX: puz.x,
        targetY: puz.y,
        kind: 'puzzle',
        puzzle: puz,
      });
    }

    // Harvestable Resource Nodes
    for (const node of WORLD_MAP.resources) {
      if (this.getNodeHp(node) <= 0) continue;
      const resLabel =
        node.requiredTool === 'axe'
          ? lang === 'id'
            ? 'Tebang Kayu'
            : lang === 'ja-ro'
            ? 'Ki wo Kiru'
            : 'Chop Wood'
          : lang === 'id'
          ? 'Tambang'
          : lang === 'ja-ro'
          ? 'Horu'
          : 'Mine';
      consider(node.x, node.y, {
        label: resLabel,
        targetX: node.x,
        targetY: node.y,
        kind: 'resource',
        resource: node,
      });
    }

    // Homestead garden tilled soil & planter boxes
    const tx = Math.round(this.px + (this.dir === 'right' ? 0.65 : this.dir === 'left' ? -0.65 : 0));
    const ty = Math.round(this.py + (this.dir === 'down' ? 0.65 : this.dir === 'up' ? -0.65 : 0));
    const isPlanter = this.save.house.exteriorPlaced.some(
      (i) => i.furnitureId === 'planter_box' && i.x === tx && i.y === ty
    );
    const isFarmSoil = tx >= 22 && tx < 30 && ty >= 60 && ty < 64;
    if (isFarmSoil || isPlanter) {
      const crop = this.save.house.crops.find((c) => c.x === tx && c.y === ty);
      const cropLabel =
        crop?.seedId && crop.growthStage >= 3
          ? lang === 'id'
            ? 'Panen Herbal'
            : lang === 'ja-ro'
            ? 'Shuukaku'
            : 'Harvest Herb'
          : crop?.seedId && !crop.watered
          ? lang === 'id'
            ? 'Siram Tanaman'
            : lang === 'ja-ro'
            ? 'Mizu wo Yaru'
            : 'Water Crop'
          : !crop?.seedId
          ? lang === 'id'
            ? 'Tanam Bibit'
            : lang === 'ja-ro'
            ? 'Tane wo Maku'
            : 'Plant Seed'
          : null;
      if (cropLabel) {
        consider(
          tx,
          ty,
          {
            label: cropLabel,
            targetX: tx,
            targetY: ty,
            kind: 'crop',
            cropPos: { x: tx, y: ty },
          },
          1.6
        );
      }
    }

    // Closed gates
    for (const g of WORLD_MAP.gates) {
      if (this.isFlagOn(g.openWhenFlag)) continue;
      const gx = g.x + (g.w - 1) / 2;
      const gy = g.y + (g.h - 1) / 2;
      consider(
        gx,
        gy,
        {
          label: t.promptInspectGate,
          targetX: gx,
          targetY: gy,
          kind: 'gate',
          gateId: g.id,
          lockedHint: GATE_HINTS[lang][g.id] ?? g.lockedHint,
        },
        1.7
      );
    }

    return best ? (best as { dist: number; prompt: InteractPrompt }).prompt : null;
  }

  private render() {
    const isInterior = this.save.mapScope === 'homestead_int';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const viewW = this.canvas.clientWidth || window.innerWidth;
    const viewH = this.canvas.clientHeight || window.innerHeight;
    if (
      this.canvas.width !== Math.round(viewW * dpr) ||
      this.canvas.height !== Math.round(viewH * dpr)
    ) {
      this.canvas.width = Math.round(viewW * dpr);
      this.canvas.height = Math.round(viewH * dpr);
    }

    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const scale = isInterior
      ? Math.max(3.2, Math.min(5.2, Math.min(viewW / (INT_W * TILE), viewH / (INT_H * TILE)) * 0.9))
      : Math.max(2.5, Math.min(4.0, Math.min(viewW / (18 * TILE), viewH / (12 * TILE)) * 0.98));
    this.currentScale = scale;

    const phase = getTimePhase(this.save.worldTime.hour);
    ctx.fillStyle = isInterior
      ? '#211610'
      : phase === 'night'
      ? '#16202e'
      : phase === 'dusk'
      ? '#342c33'
      : '#2e4d2b';
    ctx.fillRect(0, 0, viewW, viewH);

    const cam = this.getCameraTopLeft();
    const visW = viewW / scale;
    const visH = viewH / scale;
    const mapW = isInterior ? INT_W : WORLD_W;
    const mapH = isInterior ? INT_H : WORLD_H;

    // Viewport culling bounds (+2 tile margin for smooth rendering at 60 FPS!)
    const startX = Math.max(0, Math.floor(cam.x / TILE) - 2);
    const startY = Math.max(0, Math.floor(cam.y / TILE) - 2);
    const endX = Math.min(mapW - 1, Math.ceil((cam.x + visW) / TILE) + 2);
    const endY = Math.min(mapH - 1, Math.ceil((cam.y + visH) / TILE) + 2);

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

    // Layer 1: Terrain tiles (viewport-culled!)
    const grid = isInterior ? INTERIOR_GRID : WORLD_MAP.grid;
    for (let y = startY; y <= endY; y++) {
      const row = grid[y];
      if (!row) continue;
      for (let x = startX; x <= endX; x++) {
        const ch = row[x];
        const rx = x * TILE;
        const ry = y * TILE;
        const v = (x * 13 + y * 29) & 31;

        if (!isInterior && this.isSluiceBridgeTile(x, y)) {
          drawBridge(ctx, rx, ry);
          continue;
        }
        switch (ch) {
          case ',':
            drawWildflowerGrass(ctx, rx, ry, v);
            break;
          case 'm':
            drawMossFloor(ctx, rx, ry, v);
            break;
          case 'p':
            drawDirtPath(ctx, rx, ry, v);
            break;
          case 'c':
            drawCobble(ctx, rx, ry, v);
            break;
          case 'u':
            drawRoyalPaving(ctx, rx, ry, v);
            break;
          case 'w':
            drawWater(ctx, rx, ry, this.elapsed, v);
            break;
          case 'b':
            drawBridge(ctx, rx, ry);
            break;
          case 'd':
            drawDock(ctx, rx, ry);
            break;
          case 'f':
            drawTilledSoil(ctx, rx, ry);
            break;
          case '=':
            drawStoneSteps(ctx, rx, ry);
            break;
          case 'T':
            drawOakTree(ctx, rx, ry, v);
            break;
          case 'P':
            drawPineTree(ctx, rx, ry, v);
            break;
          case 'F':
            drawFence(ctx, rx, ry);
            break;
          case 'H':
            drawHedge(ctx, rx, ry);
            break;
          case 'S':
            drawStoneWall(ctx, rx, ry);
            break;
          case 'I':
            drawInteriorFloor(ctx, rx, ry);
            break;
          case 'W':
            drawInteriorWall(ctx, rx, ry);
            break;
          case 'R':
            drawInteriorRugTile(ctx, rx, ry);
            break;
          default:
            drawGrass(ctx, rx, ry, v);
            break;
        }
      }
    }

    // Layer 2: Walkable placed furniture (paths, rugs, planter boxes) & crops
    const placedList = isInterior ? this.save.house.interiorPlaced : this.save.house.exteriorPlaced;
    for (const item of placedList) {
      if (!FURNITURE[item.furnitureId]?.walkable) continue;
      if (item.x < startX || item.x > endX || item.y < startY || item.y > endY) continue;
      drawFurniture(ctx, item.x * TILE, item.y * TILE, item.furnitureId, this.elapsed);
    }

    if (!isInterior) {
      for (const crop of this.save.house.crops) {
        if (crop.x < startX || crop.x > endX || crop.y < startY || crop.y > endY) continue;
        drawCrop(ctx, crop.x * TILE, crop.y * TILE, crop, this.elapsed);
      }

      // Plates
      for (const plate of WORLD_MAP.plates) {
        if (plate.x < startX || plate.x > endX || plate.y < startY || plate.y > endY) continue;
        drawPlate(ctx, plate.x * TILE, plate.y * TILE, this.isFlagOn(plate.linkedFlag));
      }

      // Buildings
      for (const b of WORLD_MAP.buildings) {
        if (b.x + b.w < startX || b.x > endX || b.y + b.h < startY || b.y > endY) continue;
        drawBuilding(ctx, b, this.elapsed, this.save.house.level);
      }

      // Gates
      for (const g of WORLD_MAP.gates) {
        if (g.x + g.w < startX || g.x > endX || g.y + g.h < startY || g.y > endY) continue;
        drawGate(ctx, g.x * TILE, g.y * TILE, g.w, g.h, g.style, this.isFlagOn(g.openWhenFlag));
      }
    }

    // Build Mode Grid Overlay
    if (this.buildMode) {
      const bz = isInterior ? INTERIOR_BUILD_ZONE : WORLD_MAP.buildZone;
      ctx.strokeStyle = 'rgba(255, 244, 196, 0.25)';
      ctx.lineWidth = 0.5;
      for (let gx = Math.max(bz.x, startX); gx <= Math.min(bz.x + bz.w - 1, endX); gx++) {
        for (let gy = Math.max(bz.y, startY); gy <= Math.min(bz.y + bz.h - 1, endY); gy++) {
          ctx.strokeRect(gx * TILE, gy * TILE, TILE, TILE);
        }
      }
    }

    // Layer 3: Depth-sorted dynamic actors & props
    const drawList: Array<{ y: number; draw: () => void }> = [];

    if (!isInterior) {
      const lanternsLitByTime = phase === 'dusk' || phase === 'night' || this.save.festivalComplete;
      for (const l of WORLD_MAP.lanterns) {
        if (l.x < startX || l.x > endX || l.y < startY || l.y > endY) continue;
        const lit = l.litWhenFlag ? this.isFlagOn(l.litWhenFlag) : lanternsLitByTime;
        drawList.push({
          y: l.y,
          draw: () => drawLantern(ctx, l.x * TILE, l.y * TILE, lit, this.elapsed),
        });
      }
      for (const st of WORLD_MAP.stations) {
        if (st.x < startX || st.x > endX || st.y < startY || st.y > endY) continue;
        if (st.kind === 'city_shop' && st.shopId) {
          const shop = CITY_SHOPS[st.shopId];
          if (shop) {
            drawList.push({
              y: st.y - 0.55,
              draw: () =>
                drawCharacter(ctx, st.x * TILE, (st.y - 0.65) * TILE, 'down', shop.keeperRole, 0, this.elapsed),
            });
          }
          continue;
        }
        drawList.push({
          y: st.kind === 'house_door' ? st.y - 0.5 : st.y,
          draw: () => drawStation(ctx, st.x * TILE, st.y * TILE, st.kind, this.elapsed),
        });
      }
      for (const c of WORLD_MAP.crates) {
        const pos = this.save.cratePositions[c.id] ?? { x: c.x, y: c.y };
        if (pos.x < startX || pos.x > endX || pos.y < startY || pos.y > endY) continue;
        const onPlate = WORLD_MAP.plates.some((pl) => pl.x === pos.x && pl.y === pos.y);
        drawList.push({
          y: pos.y,
          draw: () => drawCrate(ctx, pos.x * TILE, pos.y * TILE, c.style, onPlate),
        });
      }
      for (const node of WORLD_MAP.resources) {
        if (this.getNodeHp(node) <= 0) continue;
        if (node.x < startX || node.x > endX || node.y < startY || node.y > endY) continue;
        drawList.push({
          y: node.y,
          draw: () => drawResourceNode(ctx, node.x * TILE, node.y * TILE, node, this.elapsed),
        });
      }
      for (const puz of WORLD_MAP.puzzles) {
        if (puz.x < startX || puz.x > endX || puz.y < startY || puz.y > endY) continue;
        const st = this.save.puzzleStates[puz.id] ?? puz.state;
        const solved = this.isFlagOn(puz.linkedFlag);
        drawList.push({
          y: puz.y,
          draw: () => drawPuzzleEntity(ctx, puz.x * TILE, puz.y * TILE, puz, st, solved, this.elapsed),
        });
      }
      for (const p of WORLD_MAP.pickups) {
        if (!this.isPickupVisible(p)) continue;
        if (p.x < startX || p.x > endX || p.y < startY || p.y > endY) continue;
        drawList.push({
          y: p.y,
          draw: () =>
            drawPickup(ctx, p.x * TILE, p.y * TILE, p.kind, p.ingredient, this.elapsed, p.material),
        });
      }
      // Traveling Merchant Marco & his festive caravan wagon
      if (this.save.merchant?.active) {
        const mx = this.save.merchant.x;
        const my = this.save.merchant.y;
        if (mx + 2 >= startX && mx - 2 <= endX && my + 2 >= startY && my - 2 <= endY) {
          drawList.push({
            y: my,
            draw: () => drawMerchantWagon(ctx, mx * TILE, my * TILE, this.elapsed),
          });
          drawList.push({
            y: my + 0.9,
            draw: () =>
              drawCharacter(ctx, (mx + 0.5) * TILE, (my + 0.9) * TILE, 'down', 'merchant', 0, this.elapsed),
          });
        }
      }

      for (const n of WORLD_MAP.npcs) {
        const rt = this.npcStates.get(n.id);
        const pos = rt ? { x: rt.x, y: rt.y } : this.getNpcRuntimePos(n);
        if (pos.x < startX - 1 || pos.x > endX + 1 || pos.y < startY - 1 || pos.y > endY + 1) continue;
        const npcDir: Direction = rt?.dir ?? 'down';
        const npcWf = rt && rt.walkTimer > 0 ? (Math.floor(rt.walkTimer) % 2) + 1 : 0;
        drawList.push({
          y: pos.y,
          draw: () =>
            drawCharacter(ctx, Math.round(pos.x * TILE), Math.round(pos.y * TILE), npcDir, n.sprite, npcWf, this.elapsed),
        });
      }
    } else {
      // Interior doormat exit
      drawList.push({
        y: 7.4,
        draw: () => drawStation(ctx, 5 * TILE, 8 * TILE, 'house_exit', this.elapsed),
      });
    }

    // Solid placed furniture
    for (const item of placedList) {
      if (FURNITURE[item.furnitureId]?.walkable) continue;
      if (item.x < startX || item.x > endX || item.y < startY || item.y > endY) continue;
      drawList.push({
        y: item.y,
        draw: () => drawFurniture(ctx, item.x * TILE, item.y * TILE, item.furnitureId, this.elapsed),
      });
    }

    // Player character
    const wf = this.walkTimer > 0 ? (Math.floor(this.walkTimer) % 2) + 1 : 0;
    drawList.push({
      y: this.py,
      draw: () =>
        drawCharacter(
          ctx,
          Math.round(this.px * TILE),
          Math.round(this.py * TILE),
          this.dir,
          'player',
          wf,
          this.elapsed
        ),
    });

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((item) => item.draw());

    // Golden Sun Mirror beam visual in Herb Meadow!
    if (!isInterior) {
      this.renderSunMirrorBeam(ctx);
    }

    // Build mode ghost tile preview
    if (this.buildMode && this.hoverTile) {
      const { x, y } = this.hoverTile;
      const valid = this.buildRemoveMode
        ? placedList.some((p) => p.x === x && p.y === y)
        : this.buildFurnitureId
        ? this.canPlaceFurniture(this.buildFurnitureId, x, y)
        : false;
      ctx.fillStyle = valid ? 'rgba(62, 201, 128, 0.38)' : 'rgba(220, 68, 52, 0.38)';
      ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      ctx.strokeStyle = valid ? '#7dffb3' : '#ff8c7a';
      ctx.lineWidth = 1;
      ctx.strokeRect(x * TILE + 0.5, y * TILE + 0.5, TILE - 1, TILE - 1);
      if (!this.buildRemoveMode && this.buildFurnitureId) {
        ctx.globalAlpha = 0.72;
        drawFurniture(ctx, x * TILE, y * TILE, this.buildFurnitureId, this.elapsed);
        ctx.globalAlpha = 1;
      }
    }

    // Particles
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Atmosphere lighting tint (morning / day / dusk / night)
    if (!isInterior) {
      if (phase === 'morning') {
        ctx.fillStyle = 'rgba(255, 224, 150, 0.08)';
        ctx.fillRect(cam.x - 16, cam.y - 16, visW + 32, visH + 32);
      } else if (phase === 'dusk') {
        ctx.fillStyle = 'rgba(130, 56, 78, 0.20)';
        ctx.fillRect(cam.x - 16, cam.y - 16, visW + 32, visH + 32);
      } else if (phase === 'night' || this.save.festivalComplete) {
        ctx.fillStyle = this.save.festivalComplete
          ? 'rgba(24, 22, 48, 0.30)'
          : 'rgba(18, 26, 52, 0.42)';
        ctx.fillRect(cam.x - 16, cam.y - 16, visW + 32, visH + 32);
      }

      // Warm radial light pools at dusk/night or when festival lit!
      const showGlow = phase === 'dusk' || phase === 'night' || this.save.festivalComplete;
      if (showGlow) {
        const glowAt = (gx: number, gy: number, r: number, alpha = 0.42) => {
          const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
          grad.addColorStop(0, `rgba(255, 214, 102, ${alpha})`);
          grad.addColorStop(1, 'rgba(255, 196, 77, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(gx, gy, r, 0, Math.PI * 2);
          ctx.fill();
        };

        for (const l of WORLD_MAP.lanterns) {
          if (l.x < startX - 2 || l.x > endX + 2 || l.y < startY - 2 || l.y > endY + 2) continue;
          const lit = l.litWhenFlag ? this.isFlagOn(l.litWhenFlag) : true;
          if (!lit) continue;
          glowAt((l.x + 0.5) * TILE, (l.y + 0.35) * TILE, 34 + Math.sin(this.elapsed * 5 + l.x) * 2, 0.46);
        }
        // Player-placed garden lanterns & prisms
        for (const item of this.save.house.exteriorPlaced) {
          const radius = FURNITURE[item.furnitureId]?.lightRadius;
          if (!radius) continue;
          glowAt((item.x + 0.5) * TILE, (item.y + 0.4) * TILE, radius, item.furnitureId === 'crystal_prism' ? 0.32 : 0.48);
        }
        // Campfire glows (Whispering Pinewood + Deep Forest)
        glowAt(62.5 * TILE, 63.5 * TILE, 42 + Math.sin(this.elapsed * 8) * 3, 0.52);
        glowAt(95.5 * TILE, 67.5 * TILE, 42 + Math.sin(this.elapsed * 7 + 1) * 3, 0.52);
        // Traveling Merchant warm caravan lantern
        if (this.save.merchant?.active) {
          glowAt((this.save.merchant.x + 1.0) * TILE, (this.save.merchant.y + 0.3) * TILE, 46, 0.55);
        }
        // Subtle player lantern halo so night exploration is always cozy and readable
        glowAt((this.px + 0.5) * TILE, (this.py + 0.5) * TILE, 32, 0.24);
      }

      // Drifting pollen / festival fireflies
      for (const p of this.petals) {
        if (p.x < cam.x - 8 || p.x > cam.x + visW + 8 || p.y < cam.y - 8 || p.y > cam.y + visH + 8) continue;
        ctx.fillStyle = showGlow ? '#ffe680' : p.color;
        ctx.globalAlpha = showGlow ? 0.5 + Math.sin(this.elapsed * 5 + p.drift) * 0.3 : 0.6;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
      ctx.globalAlpha = 1;

      // Living NPC Emote & Chatter bubbles drawn AFTER night tint so they stay crisp & readable!
      if (this.save.merchant?.active) {
        const mx = this.save.merchant.x;
        const my = this.save.merchant.y;
        if (mx + 2 >= startX && mx - 2 <= endX && my + 2 >= startY && my - 2 <= endY) {
          drawEmoteBubble(ctx, (mx + 0.5) * TILE, (my + 0.85) * TILE, 'coin', this.elapsed);
        }
      }
      for (const n of WORLD_MAP.npcs) {
        const rt = this.npcStates.get(n.id);
        if (!rt) continue;
        if (rt.x < startX - 1 || rt.x > endX + 1 || rt.y < startY - 1 || rt.y > endY + 1) continue;
        if (rt.chatterText && rt.chatterTimer > 0) {
          const alpha = rt.chatterTimer < 0.6 ? rt.chatterTimer / 0.6 : 1;
          drawChatterBubble(ctx, rt.x * TILE, rt.y * TILE, rt.chatterText, alpha);
        } else if (rt.emote && rt.emoteTimer > 0) {
          drawEmoteBubble(ctx, rt.x * TILE, rt.y * TILE, rt.emote, this.elapsed);
        }
      }

      // Crisp shop awning labels & subtle coin signposts over the 4 Crownport City stalls
      for (const st of WORLD_MAP.stations) {
        if (st.kind !== 'city_shop' || !st.shopId) continue;
        if (st.x < startX - 2 || st.x > endX + 2 || st.y < startY - 2 || st.y > endY + 2) continue;
        const shortLabel = CITY_SHOP_UI[this.save.language].shops[st.shopId].shortLabel;
        const cx = (st.x + 0.5) * TILE;
        const cy = (st.y - 2.15) * TILE;
        ctx.save();
        ctx.font = 'bold 5px "DM Sans", sans-serif';
        const w = Math.max(24, Math.ceil(ctx.measureText(shortLabel).width) + 9);
        ctx.fillStyle = '#2e1f16';
        ctx.fillRect(Math.round(cx - w / 2) - 1, Math.round(cy - 5) - 1, w + 2, 10);
        ctx.fillStyle = '#fff3cf';
        ctx.fillRect(Math.round(cx - w / 2), Math.round(cy - 5), w, 8);
        ctx.fillStyle = '#e59a24';
        ctx.fillRect(Math.round(cx - w / 2) + 2, Math.round(cy - 3), 3, 4);
        ctx.fillStyle = '#2e2017';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(shortLabel, Math.round(cx + 2), Math.round(cy - 0.5));
        ctx.restore();
      }
    }

    // Floating coin & reward pop-ups (drawn over both overworld & interior!)
    for (const ft of this.floatingTexts) {
      const progress = ft.life / ft.maxLife;
      const alpha = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 7.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2e1f16';
      ctx.fillText(ft.text, Math.round(ft.x) + 0.7, Math.round(ft.y) + 0.7);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }

    ctx.restore();
  }

  private renderSunMirrorBeam(ctx: CanvasRenderingContext2D) {
    const m1 = this.save.puzzleStates.hm_mirror_1 ?? 1;
    const m2 = this.save.puzzleStates.hm_mirror_2 ?? 0;
    const solved = this.isFlagOn('meadow_mirror_solved');
    const pulse = 0.72 + Math.sin(this.elapsed * 6) * 0.2;
    ctx.strokeStyle = solved
      ? `rgba(255, 232, 112, ${pulse})`
      : `rgba(255, 212, 102, ${pulse * 0.75})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Incoming sun ray from west meadow edge into Mirror 1 (17,39)
    const m1x = 17.5 * TILE;
    const m1y = 39.5 * TILE;
    ctx.moveTo(12.5 * TILE, m1y);
    ctx.lineTo(m1x, m1y);

    // Mirror 1 shoots in direction (m1 % 4): 0=N, 1=E, 2=S, 3=W
    const d1 = m1 % 4;
    if (d1 === 2) {
      // Hits Mirror 2 (17,41)
      const m2y = 41.5 * TILE;
      ctx.lineTo(m1x, m2y);
      const d2 = m2 % 4;
      if (d2 === 1) ctx.lineTo(21.5 * TILE, m2y); // Hits Crystal Receptor (21,41)!
      else if (d2 === 0) ctx.lineTo(m1x, 38 * TILE);
      else if (d2 === 2) ctx.lineTo(m1x, 44 * TILE);
      else ctx.lineTo(13 * TILE, m2y);
    } else if (d1 === 1) {
      ctx.lineTo(22.5 * TILE, m1y);
    } else if (d1 === 0) {
      ctx.lineTo(m1x, 35.5 * TILE);
    } else {
      ctx.lineTo(12.5 * TILE, m1y);
    }
    ctx.stroke();
  }

  renderMinimap(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (this.save.mapScope === 'homestead_int') {
      ctx.fillStyle = '#5c3b23';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#b07b4a';
      ctx.fillRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffe582';
      ctx.fillRect(w / 2 - 2, h / 2 - 2, 5, 5);
      return;
    }

    const sx = w / WORLD_W;
    const sy = h / WORLD_H;
    for (let y = 0; y < WORLD_H; y++) {
      const row = WORLD_MAP.grid[y];
      for (let x = 0; x < WORLD_W; x++) {
        const ch = row[x];
        ctx.fillStyle =
          ch === 'w'
            ? '#398bc4'
            : ch === 'u'
            ? '#e3dbcc'
            : ch === 'p' || ch === 'b' || ch === 'd'
            ? '#c9ad7c'
            : ch === 'c' || ch === '='
            ? '#b0a999'
            : ch === 'T' || ch === 'P' || ch === 'H'
            ? '#2e5932'
            : ch === 'm'
            ? '#477043'
            : ch === 'f'
            ? '#704b2c'
            : '#6aa350';
        ctx.fillRect(Math.floor(x * sx), Math.floor(y * sy), Math.ceil(sx), Math.ceil(sy));
      }
    }

    // Buildings dots
    ctx.fillStyle = '#d97655';
    for (const b of WORLD_MAP.buildings) {
      ctx.fillRect(
        Math.floor(b.x * sx),
        Math.floor(b.y * sy),
        Math.max(2, Math.ceil(b.w * sx)),
        Math.max(2, Math.ceil(b.h * sy))
      );
    }

    // Player cottage highlight (v3 coords)
    ctx.fillStyle = '#ffd866';
    ctx.fillRect(Math.floor(11 * sx), Math.floor(56 * sy), 5, 4);

    // 4 Permanent Crownport City Market Stall gold markers
    ctx.fillStyle = '#f5b731';
    for (const st of WORLD_MAP.stations) {
      if (st.kind !== 'city_shop') continue;
      ctx.fillRect(Math.floor(st.x * sx) - 1, Math.floor((st.y - 1) * sy) - 1, 3, 3);
    }

    // Unlocked Waystone cyan diamonds
    ctx.fillStyle = '#4be3ff';
    for (const ws of WORLD_MAP.waystones) {
      if (!this.save.unlockedWaystones.includes(ws.regionId)) continue;
      ctx.fillRect(Math.floor(ws.x * sx) - 1, Math.floor(ws.y * sy) - 1, 3, 3);
    }

    // NPC dots (live moving positions)
    ctx.fillStyle = '#fff5b8';
    for (const npc of WORLD_MAP.npcs) {
      const pos = this.getNpcRuntimePos(npc);
      ctx.fillRect(Math.floor(pos.x * sx), Math.floor(pos.y * sy), 2, 2);
    }

    // Active Traveling Merchant blinking golden star marker!
    if (this.save.merchant?.active) {
      const blink = Math.floor(this.elapsed * 4) % 2 === 0;
      const mx = Math.floor(this.save.merchant.x * sx);
      const my = Math.floor(this.save.merchant.y * sy);
      ctx.fillStyle = blink ? '#ffda47' : '#ff7b29';
      ctx.fillRect(mx - 2, my - 2, 5, 5);
    }

    // Player marker
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.floor(this.px * sx) - 1, Math.floor(this.py * sy) - 1, 3, 3);
    ctx.fillStyle = '#d9483b';
    ctx.fillRect(Math.floor(this.px * sx), Math.floor(this.py * sy), 2, 2);
  }

  getCurrentRegionLabel(lang: SaveState['language']): string {
    if (this.save.mapScope === 'homestead_int') return REGION_NAMES[lang].homestead_int;
    return REGION_NAMES[lang][getRegionAt(Math.round(this.px), Math.round(this.py))];
  }

  getCurrentRegionBounds() {
    return getRegionBounds(this.save.zone);
  }
}

export function getSeedName(id: IngredientId, lang: SaveState['language']): string {
  return INGREDIENT_TEXT[lang][id].name;
}
