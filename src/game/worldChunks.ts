import type {
  ChunkCoord,
  RegionBounds,
  RegionId,
  SectorDef,
  SectorId,
  TileChar,
} from './types';

export const CONTINENT_W = 240;
export const CONTINENT_H = 240;
export const CHUNK_SIZE = 20;
export const CHUNKS_X = CONTINENT_W / CHUNK_SIZE; // 12
export const CHUNKS_Y = CONTINENT_H / CHUNK_SIZE; // 12

export const SECTORS: Record<SectorId, SectorDef> = {
  sector_heartland: {
    id: 'sector_heartland',
    code: 'A',
    regions: [
      'village_square',
      'player_homestead',
      'herb_meadow',
      'old_mill_creek',
      'sunlit_harbor',
    ],
    ambientHex: '#cde8b5',
    fogHex: '#9cd1f0',
    ferryHub: { x: 141, y: 232 },
    waystoneRegion: 'village_square',
  },
  sector_amethyst: {
    id: 'sector_amethyst',
    code: 'B',
    regions: ['sunbeam_shrine', 'sakura_springs', 'amethyst_ridge'],
    ambientHex: '#c9a6e8',
    fogHex: '#7d6399',
    waystoneRegion: 'amethyst_ridge',
  },
  sector_highlands: {
    id: 'sector_highlands',
    code: 'C',
    regions: ['crystal_mine', 'snow_peaks', 'sky_rift_river', 'caldera_lake'],
    ambientHex: '#c7cfd9',
    fogHex: '#8d9cb0',
    waystoneRegion: 'crystal_mine',
  },
  sector_amberwood: {
    id: 'sector_amberwood',
    code: 'D',
    regions: ['whispering_pinewood', 'deep_forest'],
    ambientHex: '#f0b884',
    fogHex: '#b8764c',
    waystoneRegion: 'deep_forest',
  },
  sector_frostbloom: {
    id: 'sector_frostbloom',
    code: 'E',
    regions: ['frostbloom_glade'],
    ambientHex: '#a8f0f5',
    fogHex: '#7ec8d6',
    waystoneRegion: 'frostbloom_glade',
  },
  sector_archipelago: {
    id: 'sector_archipelago',
    code: 'F',
    regions: ['royal_city', 'secret_isles'],
    ambientHex: '#f7e5b7',
    fogHex: '#8dc4e6',
    ferryHub: { x: 215, y: 50 },
    waystoneRegion: 'royal_city',
  },
};

export const SECTORS_LIST: SectorDef[] = [
  SECTORS.sector_heartland,
  SECTORS.sector_amethyst,
  SECTORS.sector_highlands,
  SECTORS.sector_amberwood,
  SECTORS.sector_frostbloom,
  SECTORS.sector_archipelago,
];

export interface FerryDockDef {
  id: string;
  sectorId: SectorId;
  regionId: RegionId;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
  requiresFlag?: string;
}

export const CONTINENT_FERRY_DOCKS: FerryDockDef[] = [
  {
    id: 'ferry_sunlit_harbor',
    sectorId: 'sector_heartland',
    regionId: 'sunlit_harbor',
    x: 141,
    y: 232,
    spawnX: 141,
    spawnY: 229,
  },
  {
    id: 'ferry_royal_city',
    sectorId: 'sector_archipelago',
    regionId: 'royal_city',
    x: 215,
    y: 50,
    spawnX: 215,
    spawnY: 47,
  },
  {
    id: 'ferry_secret_isles',
    sectorId: 'sector_archipelago',
    regionId: 'secret_isles',
    x: 192,
    y: 38,
    spawnX: 192,
    spawnY: 35,
    requiresFlag: 'recipe_sunglow_key',
  },
];

export const CONTINENT_REGIONS: RegionBounds[] = [
  // Sector B — Amethyst North
  { id: 'amethyst_ridge', x: 16, y: 4, w: 86, h: 74, name: 'Amethyst Ridge', subtitle: 'Violet Moors & Rune Terrace' },
  { id: 'sunbeam_shrine', x: 102, y: 20, w: 68, h: 58, name: 'Sunbeam Shrine', subtitle: 'Sacred Crater & Lantern Terrace' },
  { id: 'sakura_springs', x: 170, y: 66, w: 68, h: 66, name: 'Sakura Springs', subtitle: 'Cherry Blossoms & Hot Springs' },

  // Sector F — Eastern Archipelago
  { id: 'secret_isles', x: 172, y: 8, w: 34, h: 48, name: 'Secret Isles', subtitle: 'Coral Atolls & Ancient Relics' },
  { id: 'royal_city', x: 198, y: 2, w: 42, h: 64, name: 'Crownport City', subtitle: 'Royal Keep & Grand Harbor' },

  // Sector E — Frostbloom Glade
  { id: 'frostbloom_glade', x: 0, y: 78, w: 56, h: 60, name: 'Frostbloom Glade', subtitle: 'Cyan Tundra & Crystal Springs' },

  // Sector C — Ironcrag Highlands
  { id: 'snow_peaks', x: 56, y: 78, w: 148, h: 46, name: 'Ironcrag Snow Peaks', subtitle: 'Frozen Ridges & Alpine Pass' },
  { id: 'sky_rift_river', x: 112, y: 124, w: 34, h: 40, name: 'Sky Rift River', subtitle: 'Azure Gorge & Wooden Crossing' },
  { id: 'crystal_mine', x: 146, y: 124, w: 58, h: 56, name: 'Crystal Mine', subtitle: 'Highland Quarry & Ore Terrace' },
  { id: 'caldera_lake', x: 106, y: 164, w: 52, h: 30, name: 'Caldera Lake', subtitle: 'Highland Basin & Crater Crossing' },

  // Sector D — Amberwood Frontier
  { id: 'whispering_pinewood', x: 0, y: 138, w: 86, h: 46, name: 'Whispering Pinewood', subtitle: 'Autumn Canopy & Echo Well' },
  { id: 'deep_forest', x: 0, y: 184, w: 86, h: 56, name: 'Amberwood Frontier', subtitle: 'Crimson Woods & Ranger Post' },

  // Sector A — Briarbrook Heartland
  { id: 'herb_meadow', x: 86, y: 186, w: 34, h: 18, name: 'Herb Meadow', subtitle: 'Tessa’s Sunlit Garden' },
  { id: 'player_homestead', x: 86, y: 204, w: 34, h: 22, name: 'Player Homestead', subtitle: 'Your Cozy Apothecary Plot' },
  { id: 'village_square', x: 120, y: 194, w: 38, h: 28, name: 'Village Square', subtitle: 'Heart of Briarbrook' },
  { id: 'old_mill_creek', x: 158, y: 180, w: 50, h: 42, name: 'Old Mill Creek', subtitle: 'Bram’s Brook & Sand Cape' },
  { id: 'sunlit_harbor', x: 86, y: 222, w: 154, h: 18, name: 'Sunlit Harbor', subtitle: 'South Ferry & Lighthouse Beacon' },
];

export const REGION_OFFSET_FROM_160: Record<RegionId, { dx: number; dy: number }> = {
  village_square: { dx: 94, dy: 172 },
  player_homestead: { dx: 88, dy: 150 },
  herb_meadow: { dx: 88, dy: 156 },
  old_mill_creek: { dx: 96, dy: 164 },
  sunbeam_shrine: { dx: 84, dy: 32 },
  whispering_pinewood: { dx: -6, dy: 98 },
  royal_city: { dx: 126, dy: 4 },
  deep_forest: { dx: -54, dy: 140 },
  sunlit_harbor: { dx: 46, dy: 140 },
  crystal_mine: { dx: 32, dy: 124 },
  sakura_springs: { dx: 66, dy: 38 },
  amethyst_ridge: { dx: 0, dy: 0 },
  snow_peaks: { dx: 0, dy: 0 },
  sky_rift_river: { dx: 0, dy: 0 },
  caldera_lake: { dx: 0, dy: 0 },
  frostbloom_glade: { dx: 0, dy: 0 },
  secret_isles: { dx: 0, dy: 0 },
  homestead_int: { dx: 0, dy: 0 },
};

export function shiftCoord(regionId: RegionId, x: number, y: number): { x: number; y: number } {
  const off = REGION_OFFSET_FROM_160[regionId] ?? { dx: 0, dy: 0 };
  return { x: x + off.dx, y: y + off.dy };
}

export const CONTINENT_SPAWNS: Record<RegionId, { x: number; y: number }> = {
  village_square: { x: 138, y: 208 },
  player_homestead: { x: 101, y: 210 },
  herb_meadow: { x: 100, y: 191 },
  old_mill_creek: { x: 160, y: 199 },
  sunbeam_shrine: { x: 128, y: 48 },
  whispering_pinewood: { x: 44, y: 162 },
  royal_city: { x: 219, y: 39 },
  deep_forest: { x: 37, y: 205 },
  sunlit_harbor: { x: 142, y: 222 },
  crystal_mine: { x: 158, y: 143 },
  sakura_springs: { x: 196, y: 95 },
  amethyst_ridge: { x: 64, y: 48 },
  snow_peaks: { x: 84, y: 102 },
  sky_rift_river: { x: 126, y: 139 },
  caldera_lake: { x: 118, y: 177 },
  frostbloom_glade: { x: 28, y: 108 },
  secret_isles: { x: 188, y: 31 },
  homestead_int: { x: 5.5, y: 6 },
};

// =========================================================================
// CHUNK COORDINATE HELPERS
// =========================================================================

export function clampCoord(v: number, max: number): number {
  return Math.max(0, Math.min(max - 1, Math.floor(v)));
}

export function tileToChunk(tx: number, ty: number): ChunkCoord {
  return {
    cx: Math.max(0, Math.min(CHUNKS_X - 1, Math.floor(tx / CHUNK_SIZE))),
    cy: Math.max(0, Math.min(CHUNKS_Y - 1, Math.floor(ty / CHUNK_SIZE))),
  };
}

export function chunkKey(cx: number, cy: number): string {
  return `${cx},${cy}`;
}

export function parseChunkKey(key: string): ChunkCoord {
  const [cx, cy] = key.split(',').map(Number);
  return { cx: cx || 0, cy: cy || 0 };
}

export function getChunkBounds(cx: number, cy: number) {
  const x0 = cx * CHUNK_SIZE;
  const y0 = cy * CHUNK_SIZE;
  return {
    x0,
    y0,
    x1: Math.min(CONTINENT_W, x0 + CHUNK_SIZE),
    y1: Math.min(CONTINENT_H, y0 + CHUNK_SIZE),
  };
}

export function getActiveChunkCoords(playerX: number, playerY: number, radius = 2): ChunkCoord[] {
  const center = tileToChunk(playerX, playerY);
  const out: ChunkCoord[] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const cx = center.cx + dx;
      const cy = center.cy + dy;
      if (cx >= 0 && cx < CHUNKS_X && cy >= 0 && cy < CHUNKS_Y) {
        out.push({ cx, cy });
      }
    }
  }
  return out;
}

export function getContinentRegionAt(tx: number, ty: number): RegionId {
  for (const r of CONTINENT_REGIONS) {
    if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) {
      return r.id;
    }
  }
  return 'village_square';
}

export function getSectorByRegion(regionId: RegionId): SectorDef {
  for (const sec of SECTORS_LIST) {
    if (sec.regions.includes(regionId)) return sec;
  }
  return SECTORS.sector_heartland;
}

export function getSectorAt(tx: number, ty: number): SectorDef {
  return getSectorByRegion(getContinentRegionAt(tx, ty));
}

// =========================================================================
// DETERMINISTIC VALUE NOISE & 240x240 CONTINENT ARCHIPELAGO GENERATOR
// =========================================================================

function hash2D(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + 1442695041;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x: number, y: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2D(x0, y0);
  const b = hash2D(x0 + 1, y0);
  const c = hash2D(x0, y0 + 1);
  const d = hash2D(x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm2D(x: number, y: number): number {
  return (
    smoothNoise(x * 0.045, y * 0.045) * 0.6 +
    smoothNoise(x * 0.11 + 17, y * 0.11 + 31) * 0.28 +
    smoothNoise(x * 0.24 + 53, y * 0.24 + 71) * 0.12
  );
}

function ellipseVal(x: number, y: number, cx: number, cy: number, rx: number, ry: number): number {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return 1 - (dx * dx + dy * dy);
}

function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

function paintDisk(
  grid: TileChar[][],
  cx: number,
  cy: number,
  radius: number,
  ch: TileChar
) {
  const r2 = radius * radius;
  for (let y = Math.floor(cy - radius); y <= Math.ceil(cy + radius); y++) {
    if (y < 0 || y >= CONTINENT_H) continue;
    for (let x = Math.floor(cx - radius); x <= Math.ceil(cx + radius); x++) {
      if (x < 0 || x >= CONTINENT_W) continue;
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) grid[y][x] = ch;
    }
  }
}

function paintRoad(
  grid: TileChar[][],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  halfWidth = 1.15
) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) + 1;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = Math.round(x0 + (x1 - x0) * t);
    const py = Math.round(y0 + (y1 - y0) * t);
    for (let dy = -Math.ceil(halfWidth); dy <= Math.ceil(halfWidth); dy++) {
      for (let dx = -Math.ceil(halfWidth); dx <= Math.ceil(halfWidth); dx++) {
        if (dx * dx + dy * dy > halfWidth * halfWidth + 0.35) continue;
        const nx = px + dx;
        const ny = py + dy;
        if (nx < 1 || ny < 1 || nx >= CONTINENT_W - 1 || ny >= CONTINENT_H - 1) continue;
        const cur = grid[ny][nx];
        if (cur === 'o' || cur === 'w' || cur === 'h') {
          grid[ny][nx] = 'b';
        } else if (cur !== 'b' && cur !== 'd' && cur !== 'u' && cur !== 'c') {
          grid[ny][nx] = 'p';
        }
      }
    }
  }
}

export function generateContinentGrid(): string[] {
  const g: TileChar[][] = Array.from({ length: CONTINENT_H }, () =>
    Array.from({ length: CONTINENT_W }, () => 'o' as TileChar)
  );

  // 1. Sculpt 240x240 archipelago landmasses matching the reference island silhouette
  for (let y = 0; y < CONTINENT_H; y++) {
    for (let x = 0; x < CONTINENT_W; x++) {
      const n = (fbm2D(x, y) - 0.5) * 0.42;

      // Main central & northern landmass
      const dNorthCore = ellipseVal(x, y, 126, 70, 74, 42);
      const dNwArm = Math.max(0, 1 - segDist(x, y, 28, 8, 84, 52) / 19);
      const dEastWing = ellipseVal(x, y, 200, 94, 34, 30);
      const dHighlands = ellipseVal(x, y, 124, 134, 68, 52);
      const dWestFrost = ellipseVal(x, y, 26, 106, 30, 22);
      const dSouthHeartland = ellipseVal(x, y, 136, 204, 48, 25);
      const dSouthEastCape = ellipseVal(x, y, 186, 208, 20, 18);

      // Southwest Amberwood peninsula/island (separated by thin strait near x=82, y=195..220)
      const dAmberNorth = ellipseVal(x, y, 42, 162, 30, 24);
      const dAmberSouth = ellipseVal(x, y, 40, 206, 34, 30);

      // Northeast Archipelago (Secret Isles + Crownport Royal City)
      const dSecretIsle = ellipseVal(x, y, 188, 28, 14, 14);
      const dSecretSub = ellipseVal(x, y, 176, 36, 8, 7);
      const dRoyalMain = ellipseVal(x, y, 220, 24, 25, 25);
      const dRoyalSouth = ellipseVal(x, y, 218, 48, 12, 12);

      const landField =
        Math.max(
          dNorthCore,
          dNwArm,
          dEastWing,
          dHighlands,
          dWestFrost,
          dSouthHeartland,
          dSouthEastCape,
          dAmberNorth,
          dAmberSouth,
          dSecretIsle,
          dSecretSub,
          dRoyalMain,
          dRoyalSouth
        ) + n;

      if (landField <= 0.04) {
        g[y][x] = 'o';
        continue;
      }

      // Coastal sand rim
      if (landField <= 0.14) {
        g[y][x] = 's';
        continue;
      }

      // Assign primary macro-biome by geography
      const distAmber = Math.max(dAmberNorth, dAmberSouth) + n * 0.5;
      const distFrost = dWestFrost + n * 0.4;
      const distHighland = dHighlands + n * 0.35;
      const distSouth = Math.max(dSouthHeartland, dSouthEastCape) + n * 0.3;

      if (x >= 170 && y <= 62) {
        // Sector F — Eastern Archipelago
        g[y][x] = x >= 205 ? 'u' : ',';
      } else if (distFrost > 0.18 && x < 54 && y >= 76 && y <= 138) {
        // Sector E — Frostbloom Glade (cyan frost turf)
        g[y][x] = 'i';
      } else if (distAmber > 0.12 && x < 86 && y >= 136) {
        // Sector D — Amberwood Frontier (autumn red-orange)
        g[y][x] = 'r';
      } else if (y >= 186 && x >= 84) {
        // Sector A — Briarbrook Heartland (lush green & southeast dunes)
        g[y][x] = x >= 174 && y >= 202 ? 's' : (x + y) % 7 === 0 ? ',' : '.';
      } else if (y >= 78 && distHighland > 0.14 && x >= 52 && x <= 204 && y <= 192) {
        // Sector C — Ironcrag Highlands (grey highland rock)
        g[y][x] = 'g';
      } else {
        // Sector B — Amethyst North (mystic violet turf)
        g[y][x] = 'v';
      }
    }
  }

  // 2. Sculpt highland features: Snow Peaks, Sky Rift River, Caldera Lake, Crater Island, Crystal Mine
  // Western Snow Peaks massif
  for (let y = 80; y <= 132; y++) {
    for (let x = 56; x <= 112; x++) {
      const f = ellipseVal(x, y, 86, 104, 24, 20) + (fbm2D(x + 9, y + 5) - 0.5) * 0.35;
      if (f > 0.42) g[y][x] = 'n';
      else if (f > 0.22 && g[y][x] !== 'o') g[y][x] = 'K';
    }
  }
  // Eastern Snow Peaks massif
  for (let y = 88; y <= 122; y++) {
    for (let x = 166; x <= 206; x++) {
      const f = ellipseVal(x, y, 186, 104, 16, 13) + (fbm2D(x + 21, y + 11) - 0.5) * 0.3;
      if (f > 0.44) g[y][x] = 'n';
      else if (f > 0.24 && g[y][x] !== 'o') g[y][x] = 'K';
    }
  }
  // Small snow pocket east of Sky Rift River
  paintDisk(g, 144, 146, 5, 'K');
  paintDisk(g, 144, 146, 3, 'n');

  // Vertical Sky Rift River (x ~ 130, y: 120..158)
  for (let y = 120; y <= 158; y++) {
    const rw = y > 124 && y < 154 ? 3 : 2;
    for (let dx = -rw; dx <= rw; dx++) {
      g[y][130 + dx] = 'w';
    }
  }

  // Southern Caldera Lake (x ~ 132, y ~ 176)
  for (let y = 162; y <= 192; y++) {
    for (let x = 116; x <= 148; x++) {
      const d = ellipseVal(x, y, 132, 177, 13, 12) + (fbm2D(x, y) - 0.5) * 0.16;
      if (d > 0.22) g[y][x] = 'w';
      else if (d > 0.08) g[y][x] = 's';
    }
  }

  // Central Amethyst Crater Lake (x ~ 116, y ~ 58)
  paintDisk(g, 116, 58, 5, 's');
  paintDisk(g, 116, 58, 3, 'w');

  // Crystal Mine quarry floor (x: 156..182, y: 134..156)
  for (let y = 134; y <= 156; y++) {
    for (let x = 156; x <= 182; x++) {
      if (g[y][x] !== 'o' && g[y][x] !== 'w') g[y][x] = 'q';
    }
  }

  // Sakura Springs hot pool & paving (x ~ 196..212, y ~ 88..104)
  paintDisk(g, 204, 96, 8, 't');
  paintDisk(g, 205, 96, 4, 'h');

  // Briarbrook Heartland core town & Player Homestead clearings
  // Player Homestead flat meadow & tilled garden (aligned with +88,+150 offset)
  for (let y = 200; y <= 226; y++) {
    for (let x = 90; x <= 122; x++) {
      if (g[y][x] === 'o' || g[y][x] === 's' || g[y][x] === 'T') g[y][x] = '.';
    }
  }
  for (let y = 210; y <= 213; y++) {
    for (let x = 110; x <= 117; x++) g[y][x] = 'f';
  }
  // Village Square cobblestone plaza (aligned with +94,+172 offset)
  for (let y = 198; y <= 215; y++) {
    for (let x = 128; x <= 150; x++) g[y][x] = 'c';
  }
  // Sunlit Harbor Southern Piers & Lighthouse Islet (aligned with +46,+140 offset)
  for (let y = 224; y <= 235; y++) {
    for (let x = 112; x <= 118; x++) g[y][x] = 'd';
    for (let x = 138; x <= 145; x++) g[y][x] = 'd';
  }
  for (let y = 224; y <= 232; y++) {
    for (let x = 174; x <= 185; x++) g[y][x] = y >= 225 && y <= 230 && x >= 176 && x <= 183 ? 'c' : 's';
  }
  for (let y = 222; y <= 226; y++) {
    for (let x = 175; x <= 182; x++) g[y][x] = 'd';
  }
  // Crownport Royal City marble terrace & Harbor Dock (aligned with +126,+4 offset)
  for (let y = 6; y <= 54; y++) {
    for (let x = 198; x <= 238; x++) {
      g[y][x] = y <= 13 && (x < 216 || x > 228) ? '.' : 'u';
    }
  }
  for (let y = 48; y <= 55; y++) {
    for (let x = 213; x <= 218; x++) g[y][x] = 'd';
  }
  // Secret Isles dock
  for (let y = 34; y <= 40; y++) {
    for (let x = 190; x <= 194; x++) g[y][x] = 'd';
  }

  // 3. Scatter deterministic voxel pixel trees (avoiding snow, quartz, water, piers, and towns)
  for (let y = 4; y < CONTINENT_H - 4; y++) {
    for (let x = 4; x < CONTINENT_W - 4; x++) {
      const cur = g[y][x];
      const h = hash2D(x * 3, y * 5);
      const inCrownport = x >= 202 && y <= 58;
      const inHomestead = x >= 88 && x <= 124 && y >= 198 && y <= 228;
      const inTown = x >= 122 && x <= 176 && y >= 186 && y <= 226;
      const inShrine = x >= 110 && x <= 146 && y >= 32 && y <= 56;
      if (inCrownport || inHomestead || inTown || inShrine) continue;

      if (cur === 'v' && h > 0.945 && y > 16) {
        g[y][x] = 'A';
      } else if (cur === 'r' && h > 0.91) {
        g[y][x] = h > 0.955 ? 'P' : 'T';
      } else if (cur === 'i' && h > 0.935) {
        g[y][x] = 'P';
      } else if ((cur === '.' || cur === ',') && h > 0.955) {
        g[y][x] = 'T';
      }
    }
  }

  // 4. Carve guaranteed walkable highways & bridges connecting all 6 Sectors!
  // Sector A (Village <-> Homestead <-> Meadow <-> Mill <-> Harbor)
  paintRoad(g, 100, 214, 138, 208, 1.3);
  paintRoad(g, 100, 214, 102, 194, 1.2);
  paintRoad(g, 138, 208, 168, 204, 1.2);
  paintRoad(g, 138, 208, 134, 227, 1.3);
  // Sector A <-> Sector D (Amberwood bridge across SW strait)
  paintRoad(g, 92, 212, 54, 208, 1.3);
  // Sector D <-> Sector E (Amberwood north -> Frostbloom Glade)
  paintRoad(g, 44, 196, 44, 162, 1.2);
  paintRoad(g, 44, 162, 30, 114, 1.2);
  // Sector E <-> Sector B (Frostbloom -> Amethyst North)
  paintRoad(g, 32, 104, 64, 52, 1.2);
  // Sector B <-> Sector C (Amethyst North -> Snow Peaks -> Sky Rift Bridge -> Crystal Mine)
  paintRoad(g, 64, 52, 128, 50, 1.3);
  paintRoad(g, 128, 50, 126, 139, 1.3);
  paintRoad(g, 118, 139, 168, 144, 1.3); // crosses Sky Rift River via wooden bridge!
  // Sector C South (Sky Rift -> Caldera Lake -> Village Square)
  paintRoad(g, 122, 140, 118, 177, 1.2);
  paintRoad(g, 118, 177, 138, 198, 1.3);
  // Sector B <-> Sakura Springs <-> Crystal Mine
  paintRoad(g, 128, 50, 198, 92, 1.2);
  paintRoad(g, 198, 92, 168, 144, 1.2);
  // Sector B East <-> Sector F (Grand Bridges to Secret Isles & Crownport City)
  paintRoad(g, 198, 86, 216, 48, 1.3);
  paintRoad(g, 216, 44, 220, 28, 1.4);
  // Crownport 4 Connected Gates: West Gate to Secret Isles, South to Harbor, North & East gates
  paintRoad(g, 199, 37, 188, 31, 1.3);
  paintRoad(g, 215, 46, 215, 52, 1.3);
  paintRoad(g, 222, 8, 222, 4, 1.3);
  paintRoad(g, 237, 37, 239, 37, 1.2);

  return g.map((row) => row.join(''));
}

let cachedContinentGrid: string[] | null = null;

export function getContinentGrid(): string[] {
  if (!cachedContinentGrid) {
    cachedContinentGrid = generateContinentGrid();
  }
  return cachedContinentGrid;
}

export function getContinentTileHeight(tx: number, ty: number, grid = getContinentGrid()): number {
  const rx = clampCoord(tx, CONTINENT_W);
  const ry = clampCoord(ty, CONTINENT_H);
  const ch = grid[ry]?.[rx] ?? '.';

  if (ch === 'o') return -0.38;
  if (ch === 'w' || ch === 'k') return -0.22;
  if (ch === 'h') return 0.34;
  if (ch === 'd') return 0.32;
  if (ch === 'b') return 0.3;
  if (ch === 's') return 0.08;
  if (ch === 'n') return 1.38;
  if (ch === 'K') return 1.45;
  if (ch === 'q') return 0.96;
  if (ch === 'g') return 0.72;
  if (ch === 'v') return 0.38;
  if (ch === 'i') return 0.34;
  if (ch === 'r') return 0.28;
  if (ch === 'u') return 0.48;
  if (ch === 't') return 0.44;
  if (ch === '=') return 0.65;
  return 0.2;
}
