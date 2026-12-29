import * as THREE from 'three';
import {
  drawBridge,
  drawCharacter,
  drawCobble,
  drawDirtPath,
  drawDock,
  drawEmoteBubble,
  drawGrass,
  drawInteriorFloor,
  drawInteriorRugTile,
  drawInteriorWall,
  drawMossFloor,
  drawPickup,
  drawRoyalPaving,
  drawStoneSteps,
  drawTilledSoil,
  drawWildflowerGrass,
  TILE,
} from './sprites';
import type { Direction, EmoteType, IngredientId, MaterialId, NpcSpriteRole } from './types';
import {
  drawAmberTurfTile,
  drawAmethystTurfTile,
  drawFrostTurfTile,
  drawHighlandRockTile,
  drawSnowTile,
} from './worldTexturesBiome';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy = 4,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

// Bespoke crisp 16x16 pixel terrain drawers for new biomes
function drawSandTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#e6cf99';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#d9be82';
  ctx.fillRect((v * 5) % 12, (v * 3) % 12, 4, 2);
  ctx.fillRect((v * 9 + 3) % 13, (v * 7 + 5) % 13, 3, 1);
  ctx.fillStyle = '#f2e2b8';
  ctx.fillRect((v * 3 + 2) % 13, (v * 11 + 2) % 13, 2, 1);
  if (v % 4 === 0) {
    ctx.fillStyle = '#fff5e0';
    ctx.fillRect(7, 10, 2, 1);
    ctx.fillStyle = '#c49b70';
    ctx.fillRect(8, 11, 1, 1);
  }
}

function drawOceanTile(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#1f6294';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#2976ad';
  ctx.fillRect(0, 3, TILE, 3);
  ctx.fillRect(0, 10, TILE, 3);
  ctx.fillStyle = '#5bb0e0';
  ctx.fillRect(2, 2, 5, 1);
  ctx.fillRect(9, 9, 5, 1);
  ctx.fillStyle = '#bce8ff';
  ctx.fillRect(4, 2, 2, 1);
  ctx.fillRect(12, 12, 2, 1);
}

function drawRiverWaterTile(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#3b88bd';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#2e72a3';
  ctx.fillRect(0, 4, TILE, 3);
  ctx.fillRect(0, 11, TILE, 3);
  ctx.fillStyle = '#73bce8';
  ctx.fillRect(1, 2, 4, 1);
  ctx.fillRect(8, 9, 5, 1);
  ctx.fillStyle = '#d9f3ff';
  ctx.fillRect(10, 5, 2, 1);
}

function drawHotSpringTile(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#52b8bd';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#6fd1d4';
  ctx.fillRect(0, 3, TILE, 3);
  ctx.fillRect(2, 10, 12, 2);
  ctx.fillStyle = '#b5f4f5';
  ctx.fillRect(3, 2, 4, 1);
  ctx.fillRect(9, 10, 4, 1);
  ctx.fillStyle = '#f2fafa';
  ctx.fillRect(6, 6, 2, 1);
}

function drawQuartzTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#6e7b8f';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#8492a8';
  ctx.fillRect(1, 1, 6, 6);
  ctx.fillRect(8, 2, 7, 5);
  ctx.fillRect(2, 8, 7, 7);
  ctx.fillRect(10, 9, 5, 6);
  ctx.fillStyle = '#a3b3cc';
  ctx.fillRect(1, 1, 5, 2);
  ctx.fillRect(8, 2, 4, 1);
  if (v % 3 === 0) {
    ctx.fillStyle = '#7ce3ff';
    ctx.fillRect(4 + (v % 7), 5 + (v % 5), 2, 2);
    ctx.fillStyle = '#e0faff';
    ctx.fillRect(4 + (v % 7), 5 + (v % 5), 1, 1);
  }
}

function drawCliffTile(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#4f4a45';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#69625a';
  ctx.fillRect(0, 0, 7, 7);
  ctx.fillRect(8, 0, 8, 6);
  ctx.fillRect(0, 8, 9, 8);
  ctx.fillRect(10, 7, 6, 9);
  ctx.fillStyle = '#877f75';
  ctx.fillRect(0, 0, 6, 2);
  ctx.fillRect(8, 0, 7, 2);
  ctx.fillRect(0, 8, 8, 2);
  ctx.fillStyle = '#3b3733';
  ctx.fillRect(0, 7, 16, 1);
  ctx.fillRect(7, 0, 1, 7);
  ctx.fillRect(9, 8, 1, 8);
}

function drawSakuraPavingTile(ctx: CanvasRenderingContext2D, v: number) {
  ctx.fillStyle = '#c4a9a9';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#e8d8d5';
  ctx.fillRect(1, 1, 6, 6);
  ctx.fillRect(8, 1, 7, 6);
  ctx.fillRect(1, 8, 7, 7);
  ctx.fillRect(9, 8, 6, 7);
  ctx.fillStyle = '#f5ebe9';
  ctx.fillRect(1, 1, 5, 2);
  ctx.fillRect(8, 1, 6, 1);
  if (v % 2 === 0) {
    ctx.fillStyle = '#f7a6ba';
    ctx.fillRect((v * 3 + 2) % 12, (v * 5 + 3) % 12, 2, 1);
    ctx.fillStyle = '#ffd1dc';
    ctx.fillRect((v * 7 + 4) % 13, (v * 2 + 8) % 13, 1, 1);
  }
}

function drawDryBedTile(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#8a7e6d';
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.fillStyle = '#736757';
  ctx.fillRect(2, 3, 5, 4);
  ctx.fillRect(9, 9, 5, 4);
  ctx.fillStyle = '#a39784';
  ctx.fillRect(3, 3, 3, 1);
  ctx.fillRect(10, 9, 3, 1);
}

export type TerrainTexKey =
  | 'grass'
  | 'wildflower'
  | 'dirt'
  | 'cobble'
  | 'royal'
  | 'bridge'
  | 'dock'
  | 'soil'
  | 'steps'
  | 'moss'
  | 'dryBed'
  | 'intFloor'
  | 'intRug'
  | 'intWall'
  | 'sand'
  | 'ocean'
  | 'water'
  | 'cliff'
  | 'quartz'
  | 'sakuraPaving'
  | 'hotSpring'
  | 'amethyst'
  | 'highlandRock'
  | 'snow'
  | 'frostTurf'
  | 'amberTurf';

export class TextureLibrary3D {
  private disposables: THREE.Texture[] = [];
  private aniso: number;
  public terrain: Record<TerrainTexKey, THREE.CanvasTexture>;
  public shadowTex: THREE.CanvasTexture;
  private charCache = new Map<string, THREE.CanvasTexture>();
  private pickupCache = new Map<string, THREE.CanvasTexture>();
  private emoteCache = new Map<EmoteType, THREE.CanvasTexture>();
  private labelCache = new Map<string, THREE.CanvasTexture>();

  constructor(maxAnisotropy = 4) {
    this.aniso = Math.min(4, Math.max(1, maxAnisotropy));

    this.terrain = {
      grass: this.makeTile((ctx) => drawGrass(ctx, 0, 0, 2)),
      wildflower: this.makeTile((ctx) => drawWildflowerGrass(ctx, 0, 0, 1)),
      dirt: this.makeTile((ctx) => drawDirtPath(ctx, 0, 0, 3)),
      cobble: this.makeTile((ctx) => drawCobble(ctx, 0, 0, 1)),
      royal: this.makeTile((ctx) => drawRoyalPaving(ctx, 0, 0, 2)),
      bridge: this.makeTile((ctx) => drawBridge(ctx, 0, 0)),
      dock: this.makeTile((ctx) => drawDock(ctx, 0, 0)),
      soil: this.makeTile((ctx) => drawTilledSoil(ctx, 0, 0)),
      steps: this.makeTile((ctx) => drawStoneSteps(ctx, 0, 0)),
      moss: this.makeTile((ctx) => drawMossFloor(ctx, 0, 0, 3)),
      dryBed: this.makeTile((ctx) => drawDryBedTile(ctx)),
      intFloor: this.makeTile((ctx) => drawInteriorFloor(ctx, 0, 0)),
      intRug: this.makeTile((ctx) => drawInteriorRugTile(ctx, 0, 0)),
      intWall: this.makeTile((ctx) => drawInteriorWall(ctx, 0, 0)),
      sand: this.makeTile((ctx) => drawSandTile(ctx, 2)),
      ocean: this.makeTile((ctx) => drawOceanTile(ctx), true),
      water: this.makeTile((ctx) => drawRiverWaterTile(ctx), true),
      cliff: this.makeTile((ctx) => drawCliffTile(ctx)),
      quartz: this.makeTile((ctx) => drawQuartzTile(ctx, 3)),
      sakuraPaving: this.makeTile((ctx) => drawSakuraPavingTile(ctx, 2)),
      hotSpring: this.makeTile((ctx) => drawHotSpringTile(ctx), true),
      amethyst: this.makeTile((ctx) => drawAmethystTurfTile(ctx, 2)),
      highlandRock: this.makeTile((ctx) => drawHighlandRockTile(ctx, 3)),
      snow: this.makeTile((ctx) => drawSnowTile(ctx, 3)),
      frostTurf: this.makeTile((ctx) => drawFrostTurfTile(ctx, 2)),
      amberTurf: this.makeTile((ctx) => drawAmberTurfTile(ctx, 2)),
    };

    this.shadowTex = this.createContactShadow();
  }

  private makeTile(fn: (ctx: CanvasRenderingContext2D) => void, repeat = false): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(TILE, TILE);
    fn(ctx);
    const tex = finalizeTexture(c, this.aniso, repeat);
    this.disposables.push(tex);
    return tex;
  }

  private createContactShadow(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(32, 32);
    const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    grad.addColorStop(0, 'rgba(18, 12, 8, 0.48)');
    grad.addColorStop(0.65, 'rgba(18, 12, 8, 0.24)');
    grad.addColorStop(1, 'rgba(18, 12, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.disposables.push(tex);
    return tex;
  }

  public getCharacterTexture(
    role: 'player' | NpcSpriteRole,
    dir: Direction,
    walkFrame: 0 | 1 | 2
  ): THREE.CanvasTexture {
    const key = `${role}_${dir}_${walkFrame}`;
    const existing = this.charCache.get(key);
    if (existing) return existing;

    // Extra headroom so tall hats never clip; clear shadow under feet because 3D world renders real contact shadow
    const [c, ctx] = makeCanvas(16, 20);
    drawCharacter(ctx, 0, 4, dir, role, walkFrame, 0);
    // Erase the baked 2D flat foot oval at bottom so it doesn't float on the billboard
    ctx.clearRect(0, 18, 16, 2);
    const tex = finalizeTexture(c, 1, false);
    this.charCache.set(key, tex);
    this.disposables.push(tex);
    return tex;
  }

  public getPickupTexture(
    kind: 'herb' | 'relic' | 'coin' | 'material' | 'bread' | 'toolbox',
    ingredient?: IngredientId,
    material?: MaterialId
  ): THREE.CanvasTexture {
    const key = `${kind}_${ingredient ?? ''}_${material ?? ''}`;
    const existing = this.pickupCache.get(key);
    if (existing) return existing;
    const [c, ctx] = makeCanvas(16, 16);
    drawPickup(ctx, 0, 0, kind, ingredient, 0, material);
    const tex = finalizeTexture(c, 1, false);
    this.pickupCache.set(key, tex);
    this.disposables.push(tex);
    return tex;
  }

  public getEmoteTexture(emote: EmoteType): THREE.CanvasTexture {
    const existing = this.emoteCache.get(emote);
    if (existing) return existing;
    const [c, ctx] = makeCanvas(24, 24);
    drawEmoteBubble(ctx, 12, 20, emote, 0);
    const tex = finalizeTexture(c, 1, false);
    this.emoteCache.set(emote, tex);
    this.disposables.push(tex);
    return tex;
  }

  public getShopLabelTexture(text: string, accentColor: string): THREE.CanvasTexture {
    const key = `${text}_${accentColor}`;
    const existing = this.labelCache.get(key);
    if (existing) return existing;

    const [c, ctx] = makeCanvas(160, 40);
    ctx.imageSmoothingEnabled = true;
    ctx.fillStyle = '#24170f';
    ctx.fillRect(0, 0, 160, 40);
    ctx.fillStyle = accentColor;
    ctx.fillRect(2, 2, 156, 36);
    ctx.fillStyle = 'rgba(20, 12, 6, 0.25)';
    ctx.fillRect(2, 28, 156, 10);
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffdf5';
    ctx.fillText(text, 80, 20);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    this.labelCache.set(key, tex);
    this.disposables.push(tex);
    return tex;
  }

  public dispose(): void {
    this.disposables.forEach((t) => t.dispose());
    this.disposables = [];
    this.charCache.clear();
    this.pickupCache.clear();
    this.emoteCache.clear();
    this.labelCache.clear();
  }
}
