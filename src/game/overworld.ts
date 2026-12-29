import { sound } from './audio';
import { INGREDIENTS, ZONES } from './data';
import {
  GATE_HINTS,
  getStationPromptLabel,
  INGREDIENT_TEXT,
  PLATE_LABELS,
  RELIC_TEXT,
  UI_TEXT,
  ZONE_SUBTITLES,
} from './i18n';
import {
  drawBridge,
  drawBuilding,
  drawCharacter,
  drawCobble,
  drawCrate,
  drawDirtPath,
  drawDock,
  drawFence,
  drawGate,
  drawGrass,
  drawHedge,
  drawLantern,
  drawOakTree,
  drawPickup,
  drawPineTree,
  drawPlate,
  drawStation,
  drawStoneSteps,
  drawStoneWall,
  drawTilledSoil,
  drawWater,
  drawWildflowerGrass,
  TILE,
} from './sprites';
import type {
  Direction,
  NpcDef,
  PickupDef,
  SaveState,
  StationDef,
  ZoneDef,
  ZoneId,
} from './types';

export interface InteractPrompt {
  label: string;
  targetX: number;
  targetY: number;
  kind: 'npc' | 'station' | 'gate';
  npc?: NpcDef;
  station?: StationDef;
  gateId?: string;
  lockedHint?: string;
}

export interface OverworldCallbacks {
  onStateChange: (next: SaveState) => void;
  onPromptChange: (prompt: InteractPrompt | null) => void;
  onToast: (text: string, tone?: 'info' | 'success' | 'warn') => void;
  onZoneBanner: (name: string, subtitle: string) => void;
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

const SOLID_TILES = new Set(['w', 'T', 'P', 'H', 'S', 'F']);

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

  // Continuous player position in tile units (center offset handled in draw/collision)
  private px: number;
  private py: number;
  private dir: Direction;
  private walkTimer = 0;
  private stepSfxTimer = 0;
  private pushCooldown = 0;
  private lastPromptKey = '';
  private particles: Particle[] = [];
  private petals: Array<{ x: number; y: number; speed: number; drift: number; color: string }> = [];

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

    for (let i = 0; i < 18; i++) {
      this.petals.push({
        x: Math.random() * 20 * TILE,
        y: Math.random() * 14 * TILE,
        speed: 5 + Math.random() * 8,
        drift: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? '#ffe7a3' : i % 3 === 1 ? '#fff7e0' : '#f7b2c0',
      });
    }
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
    const zoneChanged = next.zone !== this.save.zone;
    const langChanged = next.language !== this.save.language;
    this.save = next;
    if (zoneChanged) {
      this.px = next.playerX;
      this.py = next.playerY;
      this.dir = next.playerDir;
      this.particles = [];
    }
    if (langChanged) {
      this.lastPromptKey = '';
      this.cb.onPromptChange(this.findNearestPrompt(this.getZone()));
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

  setKey(code: string, pressed: boolean) {
    if (!this.active && pressed) return;
    if (pressed) this.keys.add(code);
    else this.keys.delete(code);
  }

  setVirtualDirection(x: number, y: number) {
    this.virtualVec = { x, y };
  }

  resetCratesInZone() {
    const zone = this.getZone();
    if (zone.crates.length === 0) return;
    const nextPositions = { ...this.save.cratePositions };
    zone.crates.forEach((c) => {
      delete nextPositions[c.id];
    });
    const nextFlags = { ...this.save.flags };
    zone.plates.forEach((p) => {
      const crateOnPlate = zone.crates.some((c) => c.x === p.x && c.y === p.y);
      if (!crateOnPlate && p.linkedFlag !== 'sq_oven_solved') {
        nextFlags[p.linkedFlag] = false;
      }
    });
    this.save = { ...this.save, cratePositions: nextPositions, flags: nextFlags };
    sound.shuffle();
    this.cb.onStateChange(this.save);
    this.cb.onToast(UI_TEXT[this.save.language].toastCratesReset, 'info');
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

  getZone(): ZoneDef {
    return ZONES[this.save.zone];
  }

  private getCratePos(crateId: string, fallbackX: number, fallbackY: number) {
    return this.save.cratePositions[crateId] ?? { x: fallbackX, y: fallbackY };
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

  private isSolidTile(zone: ZoneDef, tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= zone.width || ty >= zone.height) return true;
    const ch = zone.grid[ty]?.[tx];
    if (!ch || SOLID_TILES.has(ch)) return true;

    // Buildings
    for (const b of zone.buildings) {
      if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) {
        return true;
      }
    }

    // Closed gates
    for (const g of zone.gates) {
      if (this.isFlagOn(g.openWhenFlag)) continue;
      if (tx >= g.x && tx < g.x + g.w && ty >= g.y && ty < g.y + g.h) {
        return true;
      }
    }

    // Stations & Lanterns
    for (const st of zone.stations) {
      if (st.x === tx && st.y === ty) return true;
    }
    for (const l of zone.lanterns) {
      if (l.x === tx && l.y === ty) return true;
    }
    // NPCs
    for (const n of zone.npcs) {
      if (n.x === tx && n.y === ty) return true;
    }

    return false;
  }

  private getCrateAt(zone: ZoneDef, tx: number, ty: number) {
    for (const c of zone.crates) {
      const pos = this.getCratePos(c.id, c.x, c.y);
      if (pos.x === tx && pos.y === ty) return { def: c, pos };
    }
    return null;
  }

  private canCrateMoveTo(zone: ZoneDef, tx: number, ty: number): boolean {
    if (this.isSolidTile(zone, tx, ty)) return false;
    if (this.getCrateAt(zone, tx, ty)) return false;
    // Prevent pushing onto exits
    for (const ex of zone.exits) {
      if (tx >= ex.x && tx < ex.x + ex.w && ty >= ex.y && ty < ex.y + ex.h) return false;
    }
    return true;
  }

  private update(dt: number) {
    const zone = this.getZone();

    // Update drifting petals / fireflies
    for (const p of this.petals) {
      p.y += p.speed * dt;
      p.x += Math.sin(this.elapsed * 0.9 + p.drift) * 6 * dt;
      if (p.y > zone.height * TILE) {
        p.y = -4;
        p.x = Math.random() * zone.width * TILE;
      }
    }

    // Update particles
    this.particles = this.particles.filter((pt) => {
      pt.life += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 40 * dt;
      return pt.life < pt.maxLife;
    });

    if (this.pushCooldown > 0) this.pushCooldown = Math.max(0, this.pushCooldown - dt);

    if (!this.active) {
      this.walkTimer = 0;
      return;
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
      if (Math.abs(dx) > Math.abs(dy)) {
        this.dir = dx < 0 ? 'left' : 'right';
      } else {
        this.dir = dy < 0 ? 'up' : 'down';
      }

      const speed = 4.6; // tiles/sec
      const nx = this.px + dx * speed * dt;
      const ny = this.py + dy * speed * dt;

      if (!this.collidesPlayer(zone, nx, this.py)) {
        this.px = nx;
      } else if (Math.abs(dx) > 0.35 && this.pushCooldown === 0) {
        this.tryPushCrate(zone, dx > 0 ? 1 : -1, 0);
      }

      if (!this.collidesPlayer(zone, this.px, ny)) {
        this.py = ny;
      } else if (Math.abs(dy) > 0.35 && this.pushCooldown === 0) {
        this.tryPushCrate(zone, 0, dy > 0 ? 1 : -1);
      }

      this.walkTimer += dt * 7;
      this.stepSfxTimer -= dt;
      if (this.stepSfxTimer <= 0) {
        sound.step();
        this.stepSfxTimer = 0.28;
      }

      this.checkPickups(zone);
      this.checkExits(zone);
      this.save = {
        ...this.save,
        playerX: this.px,
        playerY: this.py,
        playerDir: this.dir,
      };
    } else {
      this.walkTimer = 0;
    }

    // Update nearby interact prompt
    const prompt = this.findNearestPrompt(zone);
    const key = prompt ? `${prompt.kind}:${prompt.label}:${prompt.targetX}:${prompt.targetY}` : '';
    if (key !== this.lastPromptKey) {
      this.lastPromptKey = key;
      this.cb.onPromptChange(prompt);
    }
  }

  private collidesPlayer(zone: ZoneDef, cx: number, cy: number): boolean {
    const r = 0.28;
    const pts = [
      [cx - r, cy - r + 0.12],
      [cx + r, cy - r + 0.12],
      [cx - r, cy + r],
      [cx + r, cy + r],
    ];
    for (const [x, y] of pts) {
      const tx = Math.floor(x + 0.5);
      const ty = Math.floor(y + 0.5);
      if (this.isSolidTile(zone, tx, ty)) return true;
      if (this.getCrateAt(zone, tx, ty)) return true;
    }
    return false;
  }

  private tryPushCrate(zone: ZoneDef, stepX: number, stepY: number) {
    const targetX = Math.round(this.px + stepX * 0.72);
    const targetY = Math.round(this.py + stepY * 0.72);
    const hit = this.getCrateAt(zone, targetX, targetY);
    if (!hit) return;

    const destX = hit.pos.x + stepX;
    const destY = hit.pos.y + stepY;
    if (!this.canCrateMoveTo(zone, destX, destY)) return;

    const nextCrates = {
      ...this.save.cratePositions,
      [hit.def.id]: { x: destX, y: destY },
    };
    const nextFlags = { ...this.save.flags };
    let solvedPlate = false;

    for (const plate of zone.plates) {
      const onPlate = zone.crates.some((c) => {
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
    this.save = {
      ...this.save,
      cratePositions: nextCrates,
      flags: nextFlags,
    };
    this.cb.onStateChange(this.save);
  }

  private isPickupVisible(p: PickupDef): boolean {
    if (this.save.collectedPickups.includes(p.id)) return false;
    return this.isFlagOn(p.visibleWhenFlag);
  }

  private checkPickups(zone: ZoneDef) {
    for (const p of zone.pickups) {
      if (!this.isPickupVisible(p)) continue;
      if (Math.hypot(this.px - p.x, this.py - p.y) < 0.72) {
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
          sound.pickupHerb();
          this.spawnCelebrationBurst(p.x, p.y, '#ffd859', 12);
          this.cb.onToast(UI_TEXT[this.save.language].toastFoundCoins(amt), 'success');
        }
        this.cb.onStateChange(this.save);
      }
    }
  }

  private checkExits(zone: ZoneDef) {
    const tx = Math.floor(this.px + 0.5);
    const ty = Math.floor(this.py + 0.5);
    for (const ex of zone.exits) {
      if (tx >= ex.x && tx < ex.x + ex.w && ty >= ex.y && ty < ex.y + ex.h) {
        const nextZone: ZoneId = ex.toZone;
        this.px = ex.spawnX;
        this.py = ex.spawnY;
        this.dir = ex.spawnDir;
        this.save = {
          ...this.save,
          zone: nextZone,
          playerX: this.px,
          playerY: this.py,
          playerDir: this.dir,
        };
        this.particles = [];
        sound.click();
        this.cb.onStateChange(this.save);
        this.cb.onZoneBanner(
          ZONES[nextZone].name,
          ZONE_SUBTITLES[this.save.language][nextZone]
        );
        break;
      }
    }
  }

  findNearestPrompt(zone: ZoneDef = this.getZone()): InteractPrompt | null {
    let best: { dist: number; prompt: InteractPrompt } | null = null;
    const consider = (x: number, y: number, prompt: InteractPrompt, maxDist = 1.45) => {
      const dist = Math.hypot(this.px - x, this.py - y);
      if (dist <= maxDist && (!best || dist < best.dist)) {
        best = { dist, prompt };
      }
    };

    const lang = this.save.language;
    const t = UI_TEXT[lang];

    for (const npc of zone.npcs) {
      consider(npc.x, npc.y, {
        label: t.promptTalk(npc.name.split(' ')[0]),
        targetX: npc.x,
        targetY: npc.y,
        kind: 'npc',
        npc,
      });
    }

    for (const st of zone.stations) {
      consider(st.x, st.y, {
        label: getStationPromptLabel(st.kind, lang),
        targetX: st.x,
        targetY: st.y,
        kind: 'station',
        station: st,
      });
    }

    for (const g of zone.gates) {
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
    const zone = this.getZone();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const viewW = this.canvas.clientWidth || window.innerWidth;
    const viewH = this.canvas.clientHeight || window.innerHeight;
    if (this.canvas.width !== Math.round(viewW * dpr) || this.canvas.height !== Math.round(viewH * dpr)) {
      this.canvas.width = Math.round(viewW * dpr);
      this.canvas.height = Math.round(viewH * dpr);
    }

    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const worldW = zone.width * TILE;
    const worldH = zone.height * TILE;
    // Choose a crisp zoom that fills the viewport beautifully on both desktop & mobile
    const scale = Math.max(
      Math.min(viewW / worldW, viewH / worldH) * 1.12,
      Math.min(viewW / (12 * TILE), viewH / (9 * TILE)) * 0.85,
      2.4
    );
    const clampedScale = Math.min(4.6, scale);

    // Clear with soft forest border tone
    ctx.fillStyle = this.save.festivalComplete ? '#1f2b22' : '#355431';
    ctx.fillRect(0, 0, viewW, viewH);

    // Camera centered on player, clamped neatly to map edges
    const visW = viewW / clampedScale;
    const visH = viewH / clampedScale;
    let camX = (this.px + 0.5) * TILE - visW / 2;
    let camY = (this.py + 0.5) * TILE - visH / 2;
    if (worldW <= visW) camX = (worldW - visW) / 2;
    else camX = Math.max(0, Math.min(worldW - visW, camX));
    if (worldH <= visH) camY = (worldH - visH) / 2;
    else camY = Math.max(0, Math.min(worldH - visH, camY));

    ctx.save();
    ctx.scale(clampedScale, clampedScale);
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // Layer 1: Ground terrain tiles
    for (let y = 0; y < zone.height; y++) {
      const row = zone.grid[y];
      for (let x = 0; x < zone.width; x++) {
        const ch = row[x];
        const rx = x * TILE;
        const ry = y * TILE;
        const v = (x * 13 + y * 29) & 31;
        switch (ch) {
          case ',':
            drawWildflowerGrass(ctx, rx, ry, v);
            break;
          case 'p':
            drawDirtPath(ctx, rx, ry, v);
            break;
          case 'c':
            drawCobble(ctx, rx, ry, v);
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
          default:
            drawGrass(ctx, rx, ry, v);
            break;
        }
      }
    }

    // Layer 2: Floor plates
    for (const plate of zone.plates) {
      drawPlate(ctx, plate.x * TILE, plate.y * TILE, this.isFlagOn(plate.linkedFlag));
    }

    // Layer 3: Exit path chevron hint
    for (const ex of zone.exits) {
      const exX = (ex.x + ex.w / 2) * TILE;
      const exY = (ex.y + ex.h / 2) * TILE;
      const pulse = Math.sin(this.elapsed * 4) * 1.5;
      ctx.fillStyle = 'rgba(255, 232, 148, 0.72)';
      if (ex.toZone === 'herb_meadow' || (this.save.zone === 'old_mill_creek' && ex.x === 0)) {
        ctx.fillRect(exX - 3 + pulse, exY - 2, 2, 4);
      } else if (ex.toZone === 'old_mill_creek' || (this.save.zone === 'herb_meadow' && ex.x === 19)) {
        ctx.fillRect(exX + 1 - pulse, exY - 2, 2, 4);
      } else {
        ctx.fillRect(exX - 2, exY - 1 + pulse, 4, 2);
      }
    }

    // Layer 4: Buildings
    for (const b of zone.buildings) {
      drawBuilding(ctx, b, this.elapsed);
    }

    // Layer 5: Gates
    for (const g of zone.gates) {
      drawGate(ctx, g.x * TILE, g.y * TILE, g.w, g.h, g.style, this.isFlagOn(g.openWhenFlag));
    }

    // Layer 6: Depth-sorted dynamic actors & props
    const drawList: Array<{ y: number; draw: () => void }> = [];

    for (const l of zone.lanterns) {
      drawList.push({
        y: l.y,
        draw: () => drawLantern(ctx, l.x * TILE, l.y * TILE, this.isFlagOn(l.litWhenFlag), this.elapsed),
      });
    }
    for (const st of zone.stations) {
      drawList.push({
        y: st.y,
        draw: () => drawStation(ctx, st.x * TILE, st.y * TILE, st.kind, this.elapsed),
      });
    }
    for (const c of zone.crates) {
      const pos = this.getCratePos(c.id, c.x, c.y);
      const onPlate = zone.plates.some((pl) => pl.x === pos.x && pl.y === pos.y);
      drawList.push({
        y: pos.y,
        draw: () => drawCrate(ctx, pos.x * TILE, pos.y * TILE, c.style, onPlate),
      });
    }
    for (const p of zone.pickups) {
      if (!this.isPickupVisible(p)) continue;
      drawList.push({
        y: p.y,
        draw: () => drawPickup(ctx, p.x * TILE, p.y * TILE, p.kind, p.ingredient, this.elapsed),
      });
    }
    for (const n of zone.npcs) {
      drawList.push({
        y: n.y,
        draw: () => drawCharacter(ctx, n.x * TILE, n.y * TILE, 'down', n.sprite, 0, this.elapsed),
      });
    }
    const wf = this.walkTimer > 0 ? (Math.floor(this.walkTimer) % 2) + 1 : 0;
    drawList.push({
      y: this.py,
      draw: () => drawCharacter(ctx, Math.round(this.px * TILE), Math.round(this.py * TILE), this.dir, 'player', wf, this.elapsed),
    });

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((item) => item.draw());

    // Particles
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Gentle sunlit golden hour / Harvest Night atmosphere + warm lantern glow!
    if (this.save.festivalComplete) {
      ctx.fillStyle = 'rgba(26, 22, 48, 0.28)';
      ctx.fillRect(0, 0, worldW, worldH);
    } else {
      ctx.fillStyle = 'rgba(255, 232, 175, 0.06)';
      ctx.fillRect(0, 0, worldW, worldH);
    }

    // Lantern glow pools
    for (const l of zone.lanterns) {
      if (!this.isFlagOn(l.litWhenFlag)) continue;
      const gx = (l.x + 0.5) * TILE;
      const gy = (l.y + 0.35) * TILE;
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 28 + Math.sin(this.elapsed * 5 + l.x) * 2);
      grad.addColorStop(0, this.save.festivalComplete ? 'rgba(255, 214, 102, 0.5)' : 'rgba(255, 214, 102, 0.32)');
      grad.addColorStop(1, 'rgba(255, 196, 77, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting pollen / festival fireflies
    for (const p of this.petals) {
      ctx.fillStyle = this.save.festivalComplete ? '#ffe680' : p.color;
      ctx.globalAlpha = this.save.festivalComplete ? 0.55 + Math.sin(this.elapsed * 5 + p.drift) * 0.3 : 0.65;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}
