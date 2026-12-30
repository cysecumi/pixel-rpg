import type {
  BuildingDef,
  CrateDef,
  GateDef,
  LanternDef,
  NpcDef,
  PickupDef,
  PlateDef,
  PuzzleEntity,
  RegionBounds,
  RegionId,
  ResourceNodeDef,
  StationDef,
  TileChar,
  WaystoneDef,
  WorldMapDef,
} from './types';
import {
  CONTINENT_FERRY_DOCKS,
  CONTINENT_H,
  CONTINENT_REGIONS,
  CONTINENT_SPAWNS,
  CONTINENT_W,
  getContinentGrid,
  getContinentRegionAt,
  getContinentTileHeight,
  shiftCoord,
} from './worldChunks';

export const WORLD_W = CONTINENT_W;
export const WORLD_H = CONTINENT_H;

export const INT_W = 12;
export const INT_H = 9;

// 240×240 Multi-Sector Archipelago Continent divided into 6 Macro-Sectors (A–F) and 12×12 chunks of 20×20 tiles
export const REGIONS: RegionBounds[] = CONTINENT_REGIONS;

export const getRegionAt = getContinentRegionAt;

export function getRegionBounds(id: RegionId): RegionBounds {
  if (id === 'homestead_int') {
    return {
      id: 'homestead_int',
      x: 0,
      y: 0,
      w: INT_W,
      h: INT_H,
      name: 'Apothecary Cottage',
      subtitle: 'Cozy Home Interior',
    };
  }
  return REGIONS.find((r) => r.id === id) ?? REGIONS[14];
}

function fillRect(grid: TileChar[][], x: number, y: number, w: number, h: number, ch: TileChar) {
  for (let yy = y; yy < y + h; yy++) {
    if (yy < 0 || yy >= grid.length) continue;
    for (let xx = x; xx < x + w; xx++) {
      if (xx < 0 || xx >= grid[0].length) continue;
      grid[yy][xx] = ch;
    }
  }
}

function strokeRect(grid: TileChar[][], x: number, y: number, w: number, h: number, ch: TileChar) {
  fillRect(grid, x, y, w, 1, ch);
  fillRect(grid, x, y + h - 1, w, 1, ch);
  fillRect(grid, x, y, 1, h, ch);
  fillRect(grid, x + w - 1, y, 1, h, ch);
}

function fillShiftRect(
  grid: TileChar[][],
  regionId: RegionId,
  x: number,
  y: number,
  w: number,
  h: number,
  ch: TileChar
) {
  const o = shiftCoord(regionId, x, y);
  fillRect(grid, o.x, o.y, w, h, ch);
}

function strokeShiftRect(
  grid: TileChar[][],
  regionId: RegionId,
  x: number,
  y: number,
  w: number,
  h: number,
  ch: TileChar
) {
  const o = shiftCoord(regionId, x, y);
  strokeRect(grid, o.x, o.y, w, h, ch);
}

function setShiftTile(grid: TileChar[][], regionId: RegionId, x: number, y: number, ch: TileChar) {
  const o = shiftCoord(regionId, x, y);
  if (grid[o.y]?.[o.x] !== undefined) grid[o.y][o.x] = ch;
}

function carveRoad(
  grid: TileChar[][],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ch: TileChar = 'p',
  halfWidth = 1
) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) + 1;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const px = Math.round(x0 + (x1 - x0) * t);
    const py = Math.round(y0 + (y1 - y0) * t);
    for (let dy = -halfWidth; dy <= halfWidth; dy++) {
      for (let dx = -halfWidth; dx <= halfWidth; dx++) {
        if (dx * dx + dy * dy > halfWidth * halfWidth + 0.5) continue;
        const nx = px + dx;
        const ny = py + dy;
        if (nx < 1 || ny < 1 || nx >= WORLD_W - 1 || ny >= WORLD_H - 1) continue;
        const cur = grid[ny][nx];
        if (cur === 'o' || cur === 'w' || cur === 'h') grid[ny][nx] = 'b';
        else if (cur !== 'b' && cur !== 'd' && cur !== 'u' && cur !== 'c') grid[ny][nx] = ch;
      }
    }
  }
}

function clearBrushDisk(grid: TileChar[][], cx: number, cy: number, radius: number, ground: TileChar) {
  for (let y = cy - radius; y <= cy + radius; y++) {
    if (y < 1 || y >= WORLD_H - 1) continue;
    for (let x = cx - radius; x <= cx + radius; x++) {
      if (x < 1 || x >= WORLD_W - 1) continue;
      if ((x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) {
        const cur = grid[y][x];
        if (cur === 'T' || cur === 'P' || cur === 'A' || cur === 'K' || cur === 'o' || cur === 'w') {
          grid[y][x] = ground;
        }
      }
    }
  }
}

function buildOverworld(): WorldMapDef {
  const g: TileChar[][] = getContinentGrid().map((row) => row.split('') as TileChar[]);

  // =========================================================================
  // 1. SUNBEAM SHRINE (Sector B: +84, +32)
  // =========================================================================
  fillShiftRect(g, 'sunbeam_shrine', 34, 4, 21, 13, '.');
  fillShiftRect(g, 'sunbeam_shrine', 36, 5, 17, 10, 'c');
  strokeShiftRect(g, 'sunbeam_shrine', 33, 3, 23, 15, 'S');
  fillShiftRect(g, 'sunbeam_shrine', 44, 17, 2, 5, 'p');
  fillShiftRect(g, 'sunbeam_shrine', 43, 3, 4, 3, '=');
  fillShiftRect(g, 'sunbeam_shrine', 43, 11, 4, 1, '=');
  fillShiftRect(g, 'sunbeam_shrine', 35, 6, 2, 2, 'w');
  fillShiftRect(g, 'sunbeam_shrine', 52, 6, 2, 2, 'w');
  fillShiftRect(g, 'sunbeam_shrine', 55, 9, 1, 2, 'p');
  fillShiftRect(g, 'sunbeam_shrine', 56, 5, 4, 10, '.');
  fillShiftRect(g, 'sunbeam_shrine', 56, 9, 3, 2, 'p');

  // =========================================================================
  // 2. HERB MEADOW (Sector A West: +88, +156)
  // =========================================================================
  fillShiftRect(g, 'herb_meadow', 2, 25, 25, 21, '.');
  strokeShiftRect(g, 'herb_meadow', 9, 27, 11, 6, 'F');
  fillShiftRect(g, 'herb_meadow', 10, 28, 9, 4, 'f');
  setShiftTile(g, 'herb_meadow', 15, 32, 'p');
  strokeShiftRect(g, 'herb_meadow', 3, 27, 4, 5, 'H');
  fillShiftRect(g, 'herb_meadow', 4, 28, 2, 3, ',');
  setShiftTile(g, 'herb_meadow', 4, 31, '.');
  setShiftTile(g, 'herb_meadow', 5, 31, '.');
  fillShiftRect(g, 'herb_meadow', 10, 38, 5, 4, 'f');
  fillShiftRect(g, 'herb_meadow', 16, 37, 8, 7, '.');
  fillShiftRect(g, 'herb_meadow', 3, 34, 24, 2, 'p');

  // =========================================================================
  // 3. VILLAGE SQUARE (Sector A Center: +94, +172)
  // =========================================================================
  fillShiftRect(g, 'village_square', 33, 25, 25, 19, '.');
  fillShiftRect(g, 'village_square', 38, 29, 14, 12, 'c');
  fillShiftRect(g, 'village_square', 39, 28, 12, 14, 'c');
  fillShiftRect(g, 'village_square', 35, 29, 3, 2, 'p');
  fillShiftRect(g, 'village_square', 52, 29, 3, 2, 'p');
  fillShiftRect(g, 'village_square', 53, 36, 2, 2, 'p');
  fillShiftRect(g, 'village_square', 30, 34, 29, 2, 'p');

  // =========================================================================
  // 4. OLD MILL CREEK (Sector A East: +96, +164)
  // =========================================================================
  fillShiftRect(g, 'old_mill_creek', 61, 25, 17, 19, '.');
  fillShiftRect(g, 'old_mill_creek', 67, 22, 2, 27, 'w');
  fillShiftRect(g, 'old_mill_creek', 67, 34, 2, 2, 'b');
  fillShiftRect(g, 'old_mill_creek', 65, 33, 2, 7, 'd');
  fillShiftRect(g, 'old_mill_creek', 69, 33, 2, 4, 'd');
  // Sluice gate channel (row 39 is dry bed 'k' crossed when mill_sluice_open is true)
  fillShiftRect(g, 'old_mill_creek', 69, 38, 4, 1, 'w');
  fillShiftRect(g, 'old_mill_creek', 69, 39, 4, 1, 'k');
  fillShiftRect(g, 'old_mill_creek', 73, 37, 4, 5, ',');
  strokeShiftRect(g, 'old_mill_creek', 70, 27, 4, 4, 'F');
  setShiftTile(g, 'old_mill_creek', 71, 28, '.');
  setShiftTile(g, 'old_mill_creek', 72, 28, '.');
  setShiftTile(g, 'old_mill_creek', 71, 30, 'p');
  fillShiftRect(g, 'old_mill_creek', 61, 34, 6, 2, 'p');
  fillShiftRect(g, 'old_mill_creek', 69, 34, 8, 2, 'p');

  // =========================================================================
  // 5. PLAYER HOMESTEAD (Sector A SW: +88, +150)
  // =========================================================================
  fillShiftRect(g, 'player_homestead', 6, 54, 26, 18, '.');
  fillShiftRect(g, 'player_homestead', 4, 52, 2, 22, 'w');
  fillShiftRect(g, 'player_homestead', 6, 61, 1, 2, 'd');
  fillShiftRect(g, 'player_homestead', 22, 60, 8, 4, 'f');
  fillShiftRect(g, 'player_homestead', 11, 59, 5, 2, 'c');
  fillShiftRect(g, 'player_homestead', 15, 55, 16, 2, 'p');
  fillShiftRect(g, 'player_homestead', 15, 55, 2, 7, 'p');
  fillShiftRect(g, 'player_homestead', 10, 60, 12, 2, 'p');

  // Connect Briarbrook Heartland towns smoothly with roads
  const vSqW = shiftCoord('village_square', 33, 35);
  const vSqE = shiftCoord('village_square', 57, 35);
  const vSqS = shiftCoord('village_square', 44, 42);
  const hMdE = shiftCoord('herb_meadow', 26, 35);
  const hMdS = shiftCoord('herb_meadow', 15, 44);
  const hsN = shiftCoord('player_homestead', 15, 55);
  const hsE = shiftCoord('player_homestead', 31, 56);
  const omW = shiftCoord('old_mill_creek', 61, 35);
  carveRoad(g, hMdE.x, hMdE.y, vSqW.x, vSqW.y, 'p', 1);
  carveRoad(g, hMdS.x, hMdS.y, hsN.x, hsN.y, 'p', 1);
  carveRoad(g, hsE.x, hsE.y, vSqW.x, vSqW.y, 'p', 1);
  carveRoad(g, vSqE.x, vSqE.y, omW.x, omW.y, 'p', 1);
  carveRoad(g, vSqS.x, vSqS.y, 134, 224, 'p', 1);

  // =========================================================================
  // 6. WHISPERING PINEWOOD & DEEP FOREST (Sector D Amberwood: -6,+98 & -54,+140)
  // =========================================================================
  fillShiftRect(g, 'whispering_pinewood', 47, 56, 17, 13, 'r');
  fillShiftRect(g, 'whispering_pinewood', 52, 60, 7, 4, 'c');
  fillShiftRect(g, 'whispering_pinewood', 60, 62, 6, 4, 'r');
  fillShiftRect(g, 'deep_forest', 88, 58, 17, 13, 'r');
  fillShiftRect(g, 'deep_forest', 92, 63, 7, 5, 'p');
  fillShiftRect(g, 'deep_forest', 105, 63, 5, 4, 'w');
  fillShiftRect(g, 'deep_forest', 99, 57, 4, 3, ',');

  // =========================================================================
  // 7. CROWNPORT ROYAL CITY (Sector F Archipelago: +126, +4)
  // Multi-layered Medieval European Walled City: 5 Micro-Zones & 4 Connected Gates
  // =========================================================================
  // Base marble & royal paving across widened district (x: 72..112, y: 4..46)
  fillShiftRect(g, 'royal_city', 72, 4, 40, 43, 'u');

  // Northwest Castle gardens & decorative pools
  fillShiftRect(g, 'royal_city', 82, 4, 10, 6, '.');
  fillShiftRect(g, 'royal_city', 102, 4, 10, 6, '.');
  fillShiftRect(g, 'royal_city', 84, 5, 3, 3, 'w');
  fillShiftRect(g, 'royal_city', 105, 5, 3, 3, 'w');

  // 1. Northwest: Elevated Castle Keep Terrace & Wide Stone Steps
  fillShiftRect(g, 'royal_city', 91, 4, 12, 6, 'u');
  fillShiftRect(g, 'royal_city', 94, 10, 6, 2, '='); // Stepped stone stairs down to avenue

  // 2. West: Canal water flowing south + 3 curved stone arch bridges + canal walkways
  fillShiftRect(g, 'royal_city', 77, 8, 2, 38, 'w');
  fillShiftRect(g, 'royal_city', 75, 8, 2, 38, 'c'); // West canal bank walkway
  fillShiftRect(g, 'royal_city', 79, 8, 2, 38, 'c'); // East canal bank walkway
  fillShiftRect(g, 'royal_city', 76, 16, 4, 3, 'b'); // North Bridge 1
  fillShiftRect(g, 'royal_city', 76, 32, 4, 3, 'b'); // Center West Gate Bridge 2
  fillShiftRect(g, 'royal_city', 76, 42, 4, 3, 'b'); // South Harbor Bridge 3

  // 3. Center: Wide cobblestone plaza with fountain & market stalls
  fillShiftRect(g, 'royal_city', 86, 22, 20, 16, 'c');
  fillShiftRect(g, 'royal_city', 93, 27, 7, 7, 'u'); // Royal fountain decorative marble ring

  // 4. Northeast: Cathedral courtyard & Clock Tower terrace
  fillShiftRect(g, 'royal_city', 84, 12, 24, 10, 'c');
  fillShiftRect(g, 'royal_city', 84, 11, 8, 1, 'H');
  fillShiftRect(g, 'royal_city', 102, 11, 8, 1, 'H');

  // 5. Southeast & South: Herb garden patch, old well, warehouse, and wooden harbor pier
  fillShiftRect(g, 'royal_city', 104, 35, 5, 4, ','); // Herb garden patch
  fillShiftRect(g, 'royal_city', 86, 39, 3, 2, ','); // Quaint wildflower patch
  fillShiftRect(g, 'royal_city', 87, 43, 6, 4, 'c'); // Harbor gate entrance
  fillShiftRect(g, 'royal_city', 87, 46, 6, 10, 'd'); // Wooden harbor pier (x=213..218) with ferry dock

  // 4 Connected City Gates & Main Arterial Highways:
  // North-South Avenue connecting North Gate (y=4) -> Central Plaza -> South Harbor Gate (y=46)
  fillShiftRect(g, 'royal_city', 95, 4, 4, 43, 'c');
  // East-West Grand Street connecting West Gate (x=73) -> Bridge 2 -> Fountain Plaza -> East Gate (x=111)
  fillShiftRect(g, 'royal_city', 73, 32, 39, 3, 'c');

  // Fortified Medieval Stone Battlements ('S') with 4 Open Gateways:
  // North Wall with North Gate opening at x: 95..98
  fillShiftRect(g, 'royal_city', 73, 4, 22, 1, 'S');
  fillShiftRect(g, 'royal_city', 99, 4, 13, 1, 'S');
  // South Wall with South Harbor Gate opening at x: 87..92
  fillShiftRect(g, 'royal_city', 73, 46, 14, 1, 'S');
  fillShiftRect(g, 'royal_city', 93, 46, 19, 1, 'S');
  // West Wall with West Gate opening at y: 32..34
  fillShiftRect(g, 'royal_city', 73, 4, 1, 28, 'S');
  fillShiftRect(g, 'royal_city', 73, 35, 1, 12, 'S');
  // East Wall with East Gate opening at y: 32..34
  fillShiftRect(g, 'royal_city', 111, 4, 1, 28, 'S');
  fillShiftRect(g, 'royal_city', 111, 35, 1, 12, 'S');

  // =========================================================================
  // 8. CRYSTAL MINE (Sector C East: +32, +124)
  // =========================================================================
  fillShiftRect(g, 'crystal_mine', 124, 11, 28, 22, 'q');
  fillShiftRect(g, 'crystal_mine', 124, 18, 22, 3, 'c');
  fillShiftRect(g, 'crystal_mine', 139, 13, 3, 19, 'c');
  fillShiftRect(g, 'crystal_mine', 137, 11, 7, 4, 'q');

  // =========================================================================
  // 9. SAKURA SPRINGS (Sector B East: +66, +38)
  // =========================================================================
  fillShiftRect(g, 'sakura_springs', 122, 48, 33, 26, '.');
  fillShiftRect(g, 'sakura_springs', 120, 56, 26, 3, 't');
  fillShiftRect(g, 'sakura_springs', 139, 49, 3, 22, 't');
  fillShiftRect(g, 'sakura_springs', 143, 56, 8, 6, 'h');
  fillShiftRect(g, 'sakura_springs', 142, 57, 1, 4, 't');
  fillShiftRect(g, 'sakura_springs', 143, 55, 8, 1, 't');
  fillShiftRect(g, 'sakura_springs', 143, 62, 8, 1, 't');
  fillShiftRect(g, 'sakura_springs', 151, 57, 1, 4, 't');
  fillShiftRect(g, 'sakura_springs', 124, 55, 8, 5, 't');
  for (const [ax, ay] of [
    [122, 50], [126, 49], [131, 51], [146, 50], [151, 52],
    [124, 64], [130, 66], [147, 65], [152, 64],
  ]) {
    setShiftTile(g, 'sakura_springs', ax, ay, 'A');
  }

  // =========================================================================
  // 10. SUNLIT HARBOR & FERRY PIERS (Sector A South: +46, +140)
  // =========================================================================
  fillShiftRect(g, 'sunlit_harbor', 42, 81, 96, 3, 'd');
  fillShiftRect(g, 'sunlit_harbor', 68, 84, 5, 11, 'd'); // West Fishing Pier (114..118)
  fillShiftRect(g, 'sunlit_harbor', 94, 84, 6, 12, 'd'); // Grand Harbor Pier (140..145)
  fillShiftRect(g, 'sunlit_harbor', 128, 86, 12, 8, 's');
  fillShiftRect(g, 'sunlit_harbor', 131, 86, 6, 5, 'c');
  fillShiftRect(g, 'sunlit_harbor', 130, 83, 6, 4, 'd'); // Lighthouse Causeway (176..181)
  // Sunlit Harbor Ferry Terminal Pier (x=132..136, y=224..234)
  fillRect(g, 132, 224, 5, 11, 'd');

  // Ensure all new Biome Waystones & Ferry Docks stand on clean walkable ground
  clearBrushDisk(g, 64, 48, 3, 'v');
  clearBrushDisk(g, 84, 102, 3, 'n');
  clearBrushDisk(g, 126, 139, 3, 'g');
  clearBrushDisk(g, 118, 177, 3, 'g');
  clearBrushDisk(g, 28, 108, 3, 'i');
  clearBrushDisk(g, 188, 31, 3, ',');
  carveRoad(g, 124, 139, 136, 139, 'p', 1); // Sky Rift River bridge guarantee

  // =========================================================================
  // 11. IRONCRAG CITY (Riftbridge Citadel — Sector C, x: 102..152, y: 126..158)
  // =========================================================================
  // West Forge Quarter stone base (preserve river x: 127..133)
  for (let y = 126; y <= 156; y++) {
    for (let x = 102; x <= 126; x++) {
      if (g[y]?.[x] && g[y][x] !== 'w' && g[y][x] !== 'o') g[y][x] = 'c';
    }
  }
  // East Crystal Market Quarter stone base (flatten snow/cliff pocket safely)
  for (let y = 126; y <= 156; y++) {
    for (let x = 134; x <= 152; x++) {
      if (g[y]?.[x] && g[y][x] !== 'w' && g[y][x] !== 'o') g[y][x] = 'g';
    }
  }
  // Round Crystal Fountain stone plaza (center 143, 139)
  for (let y = 132; y <= 147; y++) {
    for (let x = 136; x <= 150; x++) {
      if ((x - 143) ** 2 + (y - 139) ** 2 <= 44 && g[y]?.[x] !== 'w') {
        g[y][x] = 'c';
      }
    }
  }
  // 3 Walkable Stone Arch Bridge decks ('b') spanning Sky Rift River (x: 127..133)
  fillRect(g, 126, 131, 9, 3, 'b'); // North bridge
  fillRect(g, 126, 138, 9, 3, 'b'); // Center bridge (keeps spawn 126,139 walkable!)
  fillRect(g, 126, 147, 9, 3, 'b'); // South bridge
  // Keep 4 exits clearly open & walkable (N snow_peaks, S caldera_lake, W frostbloom, E crystal_mine)
  carveRoad(g, 123, 120, 123, 132, 'p', 1);
  carveRoad(g, 121, 150, 118, 166, 'p', 1);
  carveRoad(g, 96, 139, 108, 139, 'p', 1);
  carveRoad(g, 145, 139, 158, 143, 'c', 1);

  // =========================================================================
  // 12. ORGANIC TRANSITION & FLORA EAST OF OLD MILL CREEK (x: 173..205, y: 197..221)
  // Breaks up the straight rectangular sand edge (x>=174, y>=202) without touching roads,
  // windmill/sluice pickups (x<=171), harbor piers (y>=222), or Ironcrag / Crystal Mine paths.
  // =========================================================================
  for (let y = 199; y <= 221; y++) {
    for (let x = 173; x <= 205; x++) {
      const cur = g[y]?.[x];
      if (cur !== 's' && cur !== '.' && cur !== ',') continue;
      // Keep north-east road corridor (y <= 200) and shoreline pier rim (y >= 221) open
      if (y <= 200) continue;

      // Smooth organic boundary shifting the straight (x=174, y=202) corner into wavy dunes/meadow
      const waveX = Math.round(
        Math.sin(y * 0.43) * 2.4 + Math.cos(y * 0.91 + 0.7) * 1.4
      );
      const waveY = Math.round(
        Math.sin(x * 0.37) * 2.0 + Math.cos(x * 0.83 + 1.3) * 1.2
      );
      const sandWest = 175 + waveX;
      const sandNorth = 203 + waveY;
      const insideSand = x >= sandWest && y >= sandNorth;

      if (cur === 's' && !insideSand) {
        const hash = ((x * 37 + y * 53) & 255) / 255;
        g[y][x] = hash < 0.28 ? ',' : '.';
      } else if (cur !== 's' && insideSand && y >= 202 && x >= 174) {
        // Gentle grass/wildflower tuft spill into the sand edge
        const edgeDist = Math.min(x - sandWest, y - sandNorth);
        const hash = ((x * 19 + y * 41) & 255) / 255;
        if (edgeDist <= 1 && hash < 0.42) g[y][x] = hash < 0.16 ? ',' : '.';
        else g[y][x] = 's';
      } else if (cur === 's' && insideSand) {
        // Break up wide uniform sand flat with occasional wildflower/grass dune tufts
        const hash = ((x * 29 + y * 67 + 11) & 255) / 255;
        if (y <= 209 && hash < 0.09) g[y][x] = ',';
        else if (y <= 214 && hash < 0.035) g[y][x] = '.';
      }
    }
  }

  // Natural clusters of shrubs (H), small oaks (T), pines (P), and wildflower tufts (,)
  // Strictly keeping wide walkable lanes around x=175..177 (south harbor link) and y<=200 (east lane)
  const eastMillProps: Array<[number, number, TileChar]> = [
    [176, 203, 'H'], [177, 203, ','], [180, 202, 'T'], [181, 202, ','],
    [183, 204, 'H'], [184, 204, ','], [188, 203, 'P'], [189, 204, ','],
    [194, 202, 'T'], [195, 203, 'H'], [198, 205, 'P'], [199, 206, ','],
    [179, 208, 'H'], [185, 209, 'T'], [186, 210, ','], [192, 208, 'P'],
    [197, 211, 'H'], [201, 210, 'T'], [182, 214, ','], [188, 215, 'H'],
    [194, 214, 'T'], [199, 215, ','], [174, 211, ','], [175, 212, 'H'],
    [174, 216, 'H'], [184, 218, ','], [191, 218, 'P'], [196, 218, 'H'],
    [178, 198, ','], [182, 197, 'H'], [187, 197, ','], [193, 197, 'T'],
  ];
  for (const [px, py, ch] of eastMillProps) {
    const cur = g[py]?.[px];
    if (cur && (cur === '.' || cur === ',' || cur === 's')) {
      g[py][px] = ch;
    }
  }

  // =========================================================================
  // BUILDINGS (Coordinates auto-shifted to 240×240 continent!)
  // =========================================================================
  const buildings: BuildingDef[] = ([
    // Village Square
    { id: 'apothecary', regionId: 'village_square', x: 35, y: 27, w: 4, h: 3, kind: 'apothecary' },
    { id: 'bakery', regionId: 'village_square', x: 49, y: 27, w: 4, h: 3, kind: 'bakery' },
    { id: 'fountain', regionId: 'village_square', x: 44, y: 31, w: 2, h: 2, kind: 'fountain' },
    // Herb Meadow
    { id: 'greenhouse', regionId: 'herb_meadow', x: 20, y: 27, w: 3, h: 3, kind: 'greenhouse' },
    // Old Mill Creek
    { id: 'windmill', regionId: 'old_mill_creek', x: 73, y: 27, w: 3, h: 3, kind: 'windmill' },
    // Sunbeam Shrine
    { id: 'shrine_arch', regionId: 'sunbeam_shrine', x: 42, y: 3, w: 6, h: 2, kind: 'shrine_arch' },
    // Player Homestead cottage (visual changes with house.level 1..3!)
    { id: 'player_house', regionId: 'player_homestead', x: 11, y: 56, w: 4, h: 3, kind: 'player_house' },
    // Whispering Pinewood
    { id: 'echo_well', regionId: 'whispering_pinewood', x: 54, y: 61, w: 2, h: 2, kind: 'echo_well' },
    // Crownport Royal City Landmarks & Multi-Layered District!
    { id: 'castle_keep', regionId: 'royal_city', x: 93, y: 5, w: 8, h: 5, kind: 'castle_keep' },
    { id: 'clock_tower', regionId: 'royal_city', x: 84, y: 16, w: 4, h: 5, kind: 'clock_tower' },
    { id: 'guild_hall', regionId: 'royal_city', x: 104, y: 16, w: 5, h: 4, kind: 'guild_hall' },
    { id: 'cathedral_facade', regionId: 'royal_city', x: 96, y: 13, w: 5, h: 4, kind: 'cathedral_facade' },
    { id: 'royal_fountain', regionId: 'royal_city', x: 95, y: 29, w: 3, h: 3, kind: 'royal_fountain' },
    // 3 Stone Arch Bridges across the West Canal
    { id: 'stone_bridge_north', regionId: 'royal_city', x: 76, y: 16, w: 4, h: 3, kind: 'stone_arch_bridge' },
    { id: 'stone_bridge_center', regionId: 'royal_city', x: 76, y: 32, w: 4, h: 3, kind: 'stone_arch_bridge' },
    { id: 'stone_bridge_south', regionId: 'royal_city', x: 76, y: 42, w: 4, h: 3, kind: 'stone_arch_bridge' },
    // Half-timbered Tudor houses (terracotta & slate roofs)
    { id: 'tudor_west_1', regionId: 'royal_city', x: 72, y: 11, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    { id: 'tudor_west_2', regionId: 'royal_city', x: 72, y: 22, w: 4, h: 3, kind: 'half_timber_house_slate' },
    { id: 'tudor_west_3', regionId: 'royal_city', x: 72, y: 37, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    { id: 'tudor_canal_1', regionId: 'royal_city', x: 80, y: 22, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    { id: 'tudor_canal_2', regionId: 'royal_city', x: 80, y: 37, w: 4, h: 3, kind: 'half_timber_house_slate' },
    { id: 'tudor_se_1', regionId: 'royal_city', x: 104, y: 41, w: 4, h: 3, kind: 'half_timber_house_slate' },
    { id: 'tudor_se_2', regionId: 'royal_city', x: 98, y: 41, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    // Colorful Grand Market Stalls around Fountain Plaza
    { id: 'stall_r1', regionId: 'royal_city', x: 89, y: 27, w: 3, h: 2, kind: 'market_stall_red' },
    { id: 'stall_b1', regionId: 'royal_city', x: 101, y: 27, w: 3, h: 2, kind: 'market_stall_blue' },
    { id: 'stall_g1', regionId: 'royal_city', x: 89, y: 34, w: 3, h: 2, kind: 'market_stall_gold' },
    { id: 'stall_r2', regionId: 'royal_city', x: 101, y: 34, w: 3, h: 2, kind: 'market_stall_red' },
    // Deep Forest Ranger Cabin
    { id: 'ranger_cabin', regionId: 'deep_forest', x: 91, y: 59, w: 4, h: 3, kind: 'ranger_cabin' },
    // Ironcrag City (Riftbridge Citadel — sky_rift_river has 0,0 offset!)
    // West Forge Quarter (x: 102..120)
    { id: 'ic_forge_foundry', regionId: 'sky_rift_river', x: 108, y: 131, w: 5, h: 4, kind: 'forge_foundry' },
    { id: 'ic_west_house_1', regionId: 'sky_rift_river', x: 115, y: 131, w: 4, h: 3, kind: 'half_timber_house_slate' },
    { id: 'ic_west_house_2', regionId: 'sky_rift_river', x: 108, y: 144, w: 4, h: 3, kind: 'half_timber_house_slate' },
    { id: 'ic_west_house_3', regionId: 'sky_rift_river', x: 115, y: 144, w: 4, h: 3, kind: 'half_timber_house_slate' },
    { id: 'ic_tower_nw', regionId: 'sky_rift_river', x: 102, y: 127, w: 3, h: 3, kind: 'bastion_wall_tower' },
    { id: 'ic_tower_sw', regionId: 'sky_rift_river', x: 102, y: 152, w: 3, h: 3, kind: 'bastion_wall_tower' },
    { id: 'ic_wall_n1', regionId: 'sky_rift_river', x: 109, y: 127, w: 4, h: 2, kind: 'bastion_wall_tower' },
    { id: 'ic_wall_n2', regionId: 'sky_rift_river', x: 115, y: 127, w: 4, h: 2, kind: 'bastion_wall_tower' },
    { id: 'ic_wall_s1', regionId: 'sky_rift_river', x: 109, y: 153, w: 4, h: 2, kind: 'bastion_wall_tower' },
    // 3 Stone Arch Bridges across Sky Rift River (walkable!)
    { id: 'ic_bridge_north', regionId: 'sky_rift_river', x: 126, y: 131, w: 9, h: 3, kind: 'stone_arch_bridge' },
    { id: 'ic_bridge_center', regionId: 'sky_rift_river', x: 126, y: 138, w: 9, h: 3, kind: 'stone_arch_bridge' },
    { id: 'ic_bridge_south', regionId: 'sky_rift_river', x: 126, y: 147, w: 9, h: 3, kind: 'stone_arch_bridge' },
    // East Crystal Market Quarter (x: 135..152)
    { id: 'ic_crystal_fountain', regionId: 'sky_rift_river', x: 142, y: 138, w: 3, h: 3, kind: 'crystal_fountain' },
    { id: 'ic_stall_1', regionId: 'sky_rift_river', x: 137, y: 134, w: 3, h: 2, kind: 'market_stall_blue' },
    { id: 'ic_stall_2', regionId: 'sky_rift_river', x: 147, y: 134, w: 3, h: 2, kind: 'market_stall_red' },
    { id: 'ic_stall_3', regionId: 'sky_rift_river', x: 137, y: 143, w: 3, h: 2, kind: 'market_stall_gold' },
    { id: 'ic_stall_4', regionId: 'sky_rift_river', x: 147, y: 143, w: 3, h: 2, kind: 'market_stall_blue' },
    { id: 'ic_east_house_1', regionId: 'sky_rift_river', x: 137, y: 128, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    { id: 'ic_east_house_2', regionId: 'sky_rift_river', x: 145, y: 128, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    { id: 'ic_east_house_3', regionId: 'sky_rift_river', x: 137, y: 151, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    { id: 'ic_east_house_4', regionId: 'sky_rift_river', x: 145, y: 151, w: 4, h: 3, kind: 'half_timber_house_terracotta' },
    { id: 'ic_wagon_1', regionId: 'sky_rift_river', x: 142, y: 147, w: 3, h: 2, kind: 'merchant_wagon' },
  ] as BuildingDef[]).map((b) => ({ ...b, ...shiftCoord(b.regionId, b.x, b.y) }));

  // =========================================================================
  // CRATES & PLATES
  // =========================================================================
  const crates: CrateDef[] = ([
    { id: 'sq_oven_crate', regionId: 'village_square', x: 50, y: 37, style: 'crate' },
    { id: 'meadow_crate', regionId: 'herb_meadow', x: 13, y: 35, style: 'crate' },
    { id: 'mill_barrel', regionId: 'old_mill_creek', x: 63, y: 37, style: 'barrel' },
    { id: 'rc_crate_1', regionId: 'royal_city', x: 86, y: 44, style: 'crate' },
    { id: 'rc_barrel_1', regionId: 'royal_city', x: 94, y: 44, style: 'barrel' },
  ] as CrateDef[]).map((c) => ({ ...c, ...shiftCoord(c.regionId, c.x, c.y) }));

  const plates: PlateDef[] = ([
    { id: 'sq_oven_plate', regionId: 'village_square', x: 52, y: 37, linkedFlag: 'sq_oven_solved', label: 'Bakery Vent Switch' },
    { id: 'meadow_plate', regionId: 'herb_meadow', x: 16, y: 35, linkedFlag: 'meadow_gate_open', label: 'Garden Gate Switch' },
    { id: 'mill_plate', regionId: 'old_mill_creek', x: 65, y: 37, linkedFlag: 'mill_bridge_open', label: 'Bridge Winch Plate' },
  ] as PlateDef[]).map((p) => ({ ...p, ...shiftCoord(p.regionId, p.x, p.y) }));

  // =========================================================================
  // GATES
  // =========================================================================
  const gates: GateDef[] = ([
    {
      id: 'shrine_gate',
      regionId: 'sunbeam_shrine',
      x: 44,
      y: 17,
      w: 2,
      h: 1,
      openWhenFlag: 'recipe_sunglow_key',
      style: 'iron',
      lockedHint: 'Locked by an ancient clasp. Brew the Sun-Glow Alchemy Key at Old Mill Creek (East).',
    },
    {
      id: 'meadow_gate',
      regionId: 'herb_meadow',
      x: 15,
      y: 32,
      w: 1,
      h: 1,
      openWhenFlag: 'meadow_gate_open',
      style: 'wood',
      lockedHint: 'Push the wooden crate right onto the stone switch to open Tessa’s berry patch.',
    },
    {
      id: 'sunflower_hedge',
      regionId: 'herb_meadow',
      x: 4,
      y: 31,
      w: 2,
      h: 1,
      openWhenFlag: 'recipe_dewdrop_tonic',
      style: 'hedge',
      lockedHint: 'Overgrown sunflowers! Brew the Dewdrop Growth Tonic to coax them aside.',
    },
    {
      id: 'mill_gate',
      regionId: 'old_mill_creek',
      x: 66,
      y: 34,
      w: 1,
      h: 2,
      openWhenFlag: 'mill_bridge_open',
      style: 'wood',
      lockedHint: 'Roll the flour barrel onto the dock switch to lower the bridge gate!',
    },
    {
      id: 'mill_charm_gate',
      regionId: 'old_mill_creek',
      x: 71,
      y: 30,
      w: 1,
      h: 1,
      openWhenFlag: 'recipe_sunglow_key',
      style: 'wood',
      lockedHint: 'Bram keeps a lucky Whisk Charm inside. Brew the Sun-Glow Alchemy Key first!',
    },
  ] as GateDef[]).map((gt) => ({ ...gt, ...shiftCoord(gt.regionId, gt.x, gt.y) }));

  // =========================================================================
  // LANTERNS (Warm golden glow at dusk/night across Village, Forest & City!)
  // =========================================================================
  const lanterns: LanternDef[] = ([
    // Village Square
    { id: 'sq_l1', regionId: 'village_square', x: 40, y: 30, litWhenFlag: 'recipe_hearthfire_salve' },
    { id: 'sq_l2', regionId: 'village_square', x: 48, y: 30, litWhenFlag: 'recipe_hearthfire_salve' },
    { id: 'sq_l3', regionId: 'village_square', x: 43, y: 24, litWhenFlag: 'recipe_sunglow_key' },
    { id: 'sq_l4', regionId: 'village_square', x: 46, y: 24, litWhenFlag: 'recipe_sunglow_key' },
    { id: 'sq_l5', regionId: 'village_square', x: 40, y: 39 },
    { id: 'sq_l6', regionId: 'village_square', x: 48, y: 39 },
    // Herb Meadow
    { id: 'hm_l1', regionId: 'herb_meadow', x: 19, y: 32, litWhenFlag: 'recipe_dewdrop_tonic' },
    { id: 'hm_l2', regionId: 'herb_meadow', x: 9, y: 36 },
    // Old Mill Creek
    { id: 'om_l1', regionId: 'old_mill_creek', x: 70, y: 33, litWhenFlag: 'recipe_sunglow_key' },
    { id: 'om_l2', regionId: 'old_mill_creek', x: 70, y: 36 },
    // Sunbeam Shrine
    { id: 'sh_l1', regionId: 'sunbeam_shrine', x: 39, y: 6, litWhenFlag: 'festival_complete' },
    { id: 'sh_l2', regionId: 'sunbeam_shrine', x: 50, y: 6, litWhenFlag: 'festival_complete' },
    { id: 'sh_l3', regionId: 'sunbeam_shrine', x: 58, y: 7, litWhenFlag: 'recipe_master_rush' },
    // Player Homestead
    { id: 'hs_l1', regionId: 'player_homestead', x: 10, y: 59 },
    // Whispering Pinewood
    { id: 'pw_l1', regionId: 'whispering_pinewood', x: 52, y: 58 },
    { id: 'pw_l2', regionId: 'whispering_pinewood', x: 59, y: 58 },
    // Crownport Royal City Boulevard, Gate & Bridge Lanterns
    { id: 'rc_l1', regionId: 'royal_city', x: 74, y: 32 },
    { id: 'rc_l2', regionId: 'royal_city', x: 74, y: 34 },
    { id: 'rc_l3', regionId: 'royal_city', x: 94, y: 5 },
    { id: 'rc_l4', regionId: 'royal_city', x: 99, y: 5 },
    { id: 'rc_l5', regionId: 'royal_city', x: 80, y: 17 },
    { id: 'rc_l6', regionId: 'royal_city', x: 80, y: 33 },
    { id: 'rc_l7', regionId: 'royal_city', x: 80, y: 43 },
    { id: 'rc_l8', regionId: 'royal_city', x: 94, y: 18 },
    { id: 'rc_l9', regionId: 'royal_city', x: 102, y: 18 },
    { id: 'rc_l10', regionId: 'royal_city', x: 87, y: 47 },
    { id: 'rc_l11', regionId: 'royal_city', x: 92, y: 47 },
    { id: 'rc_l12', regionId: 'royal_city', x: 110, y: 33 },
    // Deep Forest Campfire lantern
    { id: 'df_l1', regionId: 'deep_forest', x: 93, y: 63 },
    { id: 'df_l2', regionId: 'deep_forest', x: 99, y: 63 },
    // Crystal Mine glowing terrace lanterns
    { id: 'cm_l1', regionId: 'crystal_mine', x: 124, y: 17 },
    { id: 'cm_l2', regionId: 'crystal_mine', x: 137, y: 15 },
    { id: 'cm_l3', regionId: 'crystal_mine', x: 143, y: 15 },
    { id: 'cm_l4', regionId: 'crystal_mine', x: 138, y: 31 },
    // Sakura Springs serene stone lanterns
    { id: 'ss_l1', regionId: 'sakura_springs', x: 124, y: 55 },
    { id: 'ss_l2', regionId: 'sakura_springs', x: 131, y: 55 },
    { id: 'ss_l3', regionId: 'sakura_springs', x: 141, y: 55 },
    { id: 'ss_l4', regionId: 'sakura_springs', x: 141, y: 62 },
    { id: 'ss_l5', regionId: 'sakura_springs', x: 138, y: 72 },
    // Sunlit Harbor coastal & pier lanterns
    { id: 'shb_l1', regionId: 'sunlit_harbor', x: 67, y: 80 },
    { id: 'shb_l2', regionId: 'sunlit_harbor', x: 73, y: 80 },
    { id: 'shb_l3', regionId: 'sunlit_harbor', x: 68, y: 92 },
    { id: 'shb_l4', regionId: 'sunlit_harbor', x: 93, y: 80 },
    { id: 'shb_l5', regionId: 'sunlit_harbor', x: 100, y: 80 },
    { id: 'shb_l6', regionId: 'sunlit_harbor', x: 94, y: 93 },
    { id: 'shb_l7', regionId: 'sunlit_harbor', x: 99, y: 93 },
    { id: 'shb_l8', regionId: 'sunlit_harbor', x: 128, y: 85 },
    { id: 'shb_l9', regionId: 'sunlit_harbor', x: 139, y: 85 },
  ] as LanternDef[]).map((l) => ({ ...l, ...shiftCoord(l.regionId, l.x, l.y) })).concat([
    // New Continent Sector Lanterns (already in 240×240 coordinates)
    { id: 'am_l1', regionId: 'amethyst_ridge', x: 62, y: 46 },
    { id: 'sp_l1', regionId: 'snow_peaks', x: 82, y: 100 },
    { id: 'sr_l1', regionId: 'sky_rift_river', x: 125, y: 138 },
    // Ironcrag City street & bridge lanterns
    { id: 'ic_l1', regionId: 'sky_rift_river', x: 113, y: 136 },
    { id: 'ic_l2', regionId: 'sky_rift_river', x: 120, y: 141 },
    { id: 'ic_l3', regionId: 'sky_rift_river', x: 122, y: 131 },
    { id: 'ic_l4', regionId: 'sky_rift_river', x: 135, y: 131 },
    { id: 'ic_l5', regionId: 'sky_rift_river', x: 135, y: 138 },
    { id: 'ic_l6', regionId: 'sky_rift_river', x: 135, y: 147 },
    { id: 'ic_l7', regionId: 'sky_rift_river', x: 140, y: 137 },
    { id: 'ic_l8', regionId: 'sky_rift_river', x: 146, y: 137 },
    { id: 'ic_l9', regionId: 'sky_rift_river', x: 140, y: 142 },
    { id: 'ic_l10', regionId: 'sky_rift_river', x: 146, y: 142 },
    { id: 'ic_l11', regionId: 'sky_rift_river', x: 150, y: 138 },
    { id: 'ic_l12', regionId: 'sky_rift_river', x: 150, y: 141 },
    { id: 'cl_l1', regionId: 'caldera_lake', x: 117, y: 175 },
    { id: 'fg_l1', regionId: 'frostbloom_glade', x: 27, y: 106 },
    { id: 'si_l1', regionId: 'secret_isles', x: 187, y: 30 },
  ]);

  // =========================================================================
  // PICKUPS
  // =========================================================================
  const pickups: PickupDef[] = ([
    // Village Square
    { id: 'sq_sunberry_1', regionId: 'village_square', x: 37, y: 37, kind: 'herb', ingredient: 'sunberry' },
    { id: 'sq_honey_1', regionId: 'village_square', x: 49, y: 38, kind: 'herb', ingredient: 'wild_honey' },
    { id: 'sq_oven_sunberry', regionId: 'village_square', x: 54, y: 34, kind: 'herb', ingredient: 'sunberry', visibleWhenFlag: 'sq_oven_solved' },
    { id: 'sq_oven_coin', regionId: 'village_square', x: 54, y: 37, kind: 'coin', amount: 30, visibleWhenFlag: 'sq_oven_solved' },
    // Herb Meadow
    { id: 'hm_moonleaf_1', regionId: 'herb_meadow', x: 13, y: 29, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'hm_moonleaf_2', regionId: 'herb_meadow', x: 17, y: 29, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'hm_sunberry_1', regionId: 'herb_meadow', x: 8, y: 38, kind: 'herb', ingredient: 'sunberry' },
    { id: 'hm_honey_1', regionId: 'herb_meadow', x: 18, y: 38, kind: 'herb', ingredient: 'wild_honey' },
    { id: 'hm_hourglass_relic', regionId: 'herb_meadow', x: 4, y: 28, kind: 'relic', relic: 'brass_hourglass', visibleWhenFlag: 'recipe_dewdrop_tonic' },
    { id: 'hm_mirror_glass', regionId: 'herb_meadow', x: 22, y: 42, kind: 'material', material: 'glass_shard', amount: 3, visibleWhenFlag: 'meadow_mirror_solved' },
    { id: 'hm_mirror_coin', regionId: 'herb_meadow', x: 21, y: 43, kind: 'coin', amount: 45, visibleWhenFlag: 'meadow_mirror_solved' },
    // Old Mill Creek
    { id: 'om_crystal_1', regionId: 'old_mill_creek', x: 72, y: 33, kind: 'herb', ingredient: 'river_crystal' },
    { id: 'om_spice_1', regionId: 'old_mill_creek', x: 75, y: 35, kind: 'herb', ingredient: 'ember_spice' },
    { id: 'om_spice_2', regionId: 'old_mill_creek', x: 71, y: 36, kind: 'herb', ingredient: 'ember_spice' },
    { id: 'om_crystal_2', regionId: 'old_mill_creek', x: 74, y: 32, kind: 'herb', ingredient: 'river_crystal' },
    { id: 'om_whisk_relic', regionId: 'old_mill_creek', x: 71, y: 28, kind: 'relic', relic: 'whisk_charm', visibleWhenFlag: 'recipe_sunglow_key' },
    { id: 'om_sluice_crystal', regionId: 'old_mill_creek', x: 74, y: 39, kind: 'herb', ingredient: 'river_crystal', visibleWhenFlag: 'mill_sluice_open' },
    { id: 'om_sluice_iron', regionId: 'old_mill_creek', x: 75, y: 39, kind: 'material', material: 'iron_hinge', amount: 3, visibleWhenFlag: 'mill_sluice_open' },
    { id: 'om_sluice_coin', regionId: 'old_mill_creek', x: 74, y: 40, kind: 'coin', amount: 45, visibleWhenFlag: 'mill_sluice_open' },
    // Sunbeam Shrine
    { id: 'sh_star_1', regionId: 'sunbeam_shrine', x: 37, y: 14, kind: 'herb', ingredient: 'star_blossom' },
    { id: 'sh_star_2', regionId: 'sunbeam_shrine', x: 51, y: 14, kind: 'herb', ingredient: 'star_blossom' },
    { id: 'sh_coin_glade', regionId: 'sunbeam_shrine', x: 58, y: 10, kind: 'coin', amount: 50 },
    { id: 'sh_torch_glass', regionId: 'sunbeam_shrine', x: 44, y: 13, kind: 'material', material: 'glass_shard', amount: 2, visibleWhenFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_star', regionId: 'sunbeam_shrine', x: 45, y: 13, kind: 'herb', ingredient: 'star_blossom', visibleWhenFlag: 'shrine_torches_solved' },
    // Player Homestead
    { id: 'hs_toolbox', regionId: 'player_homestead', x: 16, y: 59, kind: 'toolbox', amount: 1 },
    { id: 'hs_sunberry', regionId: 'player_homestead', x: 9, y: 63, kind: 'herb', ingredient: 'sunberry' },
    { id: 'hs_clay_pile', regionId: 'player_homestead', x: 8, y: 60, kind: 'material', material: 'clay', amount: 4 },
    // Whispering Pinewood
    { id: 'pw_honey', regionId: 'whispering_pinewood', x: 48, y: 60, kind: 'herb', ingredient: 'wild_honey' },
    { id: 'pw_moonleaf', regionId: 'whispering_pinewood', x: 63, y: 65, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'pw_chime_coin', regionId: 'whispering_pinewood', x: 55, y: 64, kind: 'coin', amount: 60, visibleWhenFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_iron', regionId: 'whispering_pinewood', x: 54, y: 64, kind: 'material', material: 'iron_hinge', amount: 2, visibleWhenFlag: 'pinewood_chimes_solved' },
    // Royal City bonuses
    { id: 'rc_coin_1', regionId: 'royal_city', x: 91, y: 13, kind: 'coin', amount: 40 },
    { id: 'rc_glass_1', regionId: 'royal_city', x: 108, y: 24, kind: 'material', material: 'glass_shard', amount: 2 },
    { id: 'rc_bread_1', regionId: 'royal_city', x: 84, y: 32, kind: 'bread', amount: 1 },
    // Deep Forest treasures
    { id: 'df_star_1', regionId: 'deep_forest', x: 101, y: 58, kind: 'herb', ingredient: 'star_blossom' },
    { id: 'df_coin_1', regionId: 'deep_forest', x: 106, y: 68, kind: 'coin', amount: 75 },
    { id: 'df_iron_1', regionId: 'deep_forest', x: 100, y: 68, kind: 'material', material: 'iron_hinge', amount: 2 },
    // Crystal Mine bonuses
    { id: 'cm_glass_1', regionId: 'crystal_mine', x: 132, y: 18, kind: 'material', material: 'glass_shard', amount: 3 },
    { id: 'cm_iron_1', regionId: 'crystal_mine', x: 147, y: 22, kind: 'material', material: 'iron_hinge', amount: 3 },
    { id: 'cm_coin_1', regionId: 'crystal_mine', x: 140, y: 26, kind: 'coin', amount: 85 },
    { id: 'cm_crystal_1', regionId: 'crystal_mine', x: 133, y: 24, kind: 'herb', ingredient: 'river_crystal' },
    // Sakura Springs serene picks
    { id: 'ss_star_1', regionId: 'sakura_springs', x: 134, y: 59, kind: 'herb', ingredient: 'star_blossom' },
    { id: 'ss_moon_1', regionId: 'sakura_springs', x: 149, y: 50, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'ss_coin_1', regionId: 'sakura_springs', x: 148, y: 66, kind: 'coin', amount: 70 },
    // Sunlit Harbor coastal loot
    { id: 'shb_coin_1', regionId: 'sunlit_harbor', x: 70, y: 90, kind: 'coin', amount: 65 },
    { id: 'shb_crystal_1', regionId: 'sunlit_harbor', x: 96, y: 91, kind: 'herb', ingredient: 'river_crystal' },
    { id: 'shb_coin_2', regionId: 'sunlit_harbor', x: 136, y: 91, kind: 'coin', amount: 90 },
    { id: 'shb_spice_1', regionId: 'sunlit_harbor', x: 84, y: 82, kind: 'herb', ingredient: 'ember_spice' },
  ] as PickupDef[]).map((pk) => ({ ...pk, ...shiftCoord(pk.regionId, pk.x, pk.y) })).concat([
    // New Biome Continent Pickups
    { id: 'am_star_1', regionId: 'amethyst_ridge', x: 66, y: 49, kind: 'herb', ingredient: 'star_blossom' },
    { id: 'am_coin_1', regionId: 'amethyst_ridge', x: 61, y: 50, kind: 'coin', amount: 75 },
    { id: 'sp_crystal_1', regionId: 'snow_peaks', x: 86, y: 103, kind: 'herb', ingredient: 'river_crystal' },
    { id: 'sp_iron_1', regionId: 'snow_peaks', x: 83, y: 104, kind: 'material', material: 'iron_hinge', amount: 3 },
    { id: 'sr_crystal_1', regionId: 'sky_rift_river', x: 124, y: 141, kind: 'herb', ingredient: 'river_crystal' },
    { id: 'cl_glass_1', regionId: 'caldera_lake', x: 116, y: 179, kind: 'material', material: 'glass_shard', amount: 3 },
    { id: 'fg_moon_1', regionId: 'frostbloom_glade', x: 30, y: 109, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'fg_glass_1', regionId: 'frostbloom_glade', x: 26, y: 109, kind: 'material', material: 'glass_shard', amount: 2 },
    { id: 'si_coin_1', regionId: 'secret_isles', x: 190, y: 31, kind: 'coin', amount: 120 },
    { id: 'si_star_1', regionId: 'secret_isles', x: 186, y: 32, kind: 'herb', ingredient: 'star_blossom' },
  ]);

  // =========================================================================
  // FAST-TRAVEL WAYSTONES (Papan Penunjuk Jalan Pindah Cepat!)
  // =========================================================================
  const waystones: WaystoneDef[] = ([
    { id: 'ws_village', regionId: 'village_square', x: 42, y: 33, spawnX: 43, spawnY: 34 },
    { id: 'ws_homestead', regionId: 'player_homestead', x: 17, y: 61, spawnX: 17, spawnY: 60 },
    { id: 'ws_meadow', regionId: 'herb_meadow', x: 12, y: 34, spawnX: 12, spawnY: 35 },
    { id: 'ws_mill', regionId: 'old_mill_creek', x: 64, y: 33, spawnX: 64, spawnY: 34 },
    { id: 'ws_shrine', regionId: 'sunbeam_shrine', x: 42, y: 16, spawnX: 44, spawnY: 16 },
    { id: 'ws_pinewood', regionId: 'whispering_pinewood', x: 50, y: 63, spawnX: 50, spawnY: 64 },
    { id: 'ws_royal_city', regionId: 'royal_city', x: 92, y: 34, spawnX: 93, spawnY: 35 },
    { id: 'ws_deep_forest', regionId: 'deep_forest', x: 90, y: 64, spawnX: 91, spawnY: 65 },
    { id: 'ws_crystal_mine', regionId: 'crystal_mine', x: 126, y: 17, spawnX: 126, spawnY: 19 },
    { id: 'ws_sakura_springs', regionId: 'sakura_springs', x: 125, y: 58, spawnX: 127, spawnY: 57 },
    { id: 'ws_sunlit_harbor', regionId: 'sunlit_harbor', x: 92, y: 81, spawnX: 96, spawnY: 82 },
  ] as WaystoneDef[]).map((ws) => {
    const pos = shiftCoord(ws.regionId, ws.x, ws.y);
    const sp = shiftCoord(ws.regionId, ws.spawnX, ws.spawnY);
    return { ...ws, x: pos.x, y: pos.y, spawnX: sp.x, spawnY: sp.y };
  }).concat([
    // New Continent Sector Waystones (minimal 1 per sector!)
    { id: 'ws_amethyst_ridge', regionId: 'amethyst_ridge', x: 62, y: 47, spawnX: 64, spawnY: 48 },
    { id: 'ws_snow_peaks', regionId: 'snow_peaks', x: 82, y: 101, spawnX: 84, spawnY: 102 },
    { id: 'ws_sky_rift_river', regionId: 'sky_rift_river', x: 124, y: 138, spawnX: 126, spawnY: 139 },
    { id: 'ws_ironcrag_city', regionId: 'sky_rift_river', x: 141, y: 141, spawnX: 141, spawnY: 142 },
    { id: 'ws_caldera_lake', regionId: 'caldera_lake', x: 116, y: 176, spawnX: 118, spawnY: 177 },
    { id: 'ws_frostbloom_glade', regionId: 'frostbloom_glade', x: 26, y: 107, spawnX: 28, spawnY: 108 },
    { id: 'ws_secret_isles', regionId: 'secret_isles', x: 186, y: 30, spawnX: 188, spawnY: 31 },
  ]);

  // =========================================================================
  // STATIONS & INTERACTABLES
  // =========================================================================
  const shiftedStations: StationDef[] = ([
    // Village Square
    { id: 'village_cauldron', regionId: 'village_square', x: 38, y: 31, kind: 'cauldron', label: 'Brew Potion', recipeId: 'hearthfire_salve' },
    { id: 'sq_signpost', regionId: 'village_square', x: 47, y: 31, kind: 'signpost', label: 'Read Sign' },
    { id: 'sq_notice_board', regionId: 'village_square', x: 40, y: 31, kind: 'notice_board', label: 'Notice Board' },
    // Herb Meadow
    { id: 'meadow_cauldron', regionId: 'herb_meadow', x: 21, y: 31, kind: 'cauldron', label: 'Brew Tonic', recipeId: 'dewdrop_tonic' },
    { id: 'hm_signpost', regionId: 'herb_meadow', x: 22, y: 33, kind: 'signpost', label: 'Read Sign' },
    { id: 'hm_mirror_receptor', regionId: 'herb_meadow', x: 21, y: 41, kind: 'mirror_receptor', label: 'Crystal Receptor' },
    // Old Mill Creek
    { id: 'mill_alembic', regionId: 'old_mill_creek', x: 74, y: 31, kind: 'alembic', label: 'Brew Key', recipeId: 'sunglow_key' },
    { id: 'om_signpost', regionId: 'old_mill_creek', x: 63, y: 33, kind: 'signpost', label: 'Read Sign' },
    // Sunbeam Shrine
    { id: 'shrine_basin', regionId: 'sunbeam_shrine', x: 44, y: 8, kind: 'shrine_basin', label: 'Brew Elixir', recipeId: 'festival_elixir' },
    { id: 'secret_glade_cauldron', regionId: 'sunbeam_shrine', x: 57, y: 9, kind: 'master_cauldron', label: 'Bonus Rush', recipeId: 'master_rush' },
    { id: 'sh_signpost', regionId: 'sunbeam_shrine', x: 41, y: 12, kind: 'signpost', label: 'Read Sign' },
    // Player Homestead
    { id: 'hs_house_door', regionId: 'player_homestead', x: 13, y: 59, kind: 'house_door', label: 'Enter Cottage' },
    { id: 'hs_signpost', regionId: 'player_homestead', x: 15, y: 59, kind: 'house_sign', label: 'Homestead Board' },
    // Whispering Pinewood
    { id: 'pw_campfire', regionId: 'whispering_pinewood', x: 62, y: 63, kind: 'campfire', label: 'Campfire' },
    { id: 'pw_signpost', regionId: 'whispering_pinewood', x: 48, y: 59, kind: 'signpost', label: 'Read Sign' },
    // Crownport Royal City props & stations
    { id: 'rc_notice_board', regionId: 'royal_city', x: 93, y: 26, kind: 'notice_board', label: 'Royal Board' },
    { id: 'rc_banner_1', regionId: 'royal_city', x: 91, y: 11, kind: 'royal_banner', label: 'Banner' },
    { id: 'rc_banner_2', regionId: 'royal_city', x: 102, y: 11, kind: 'royal_banner', label: 'Banner' },
    { id: 'rc_banner_3', regionId: 'royal_city', x: 74, y: 31, kind: 'royal_banner', label: 'West Gate Banner' },
    { id: 'rc_banner_4', regionId: 'royal_city', x: 74, y: 35, kind: 'royal_banner', label: 'West Gate Banner' },
    { id: 'rc_banner_5', regionId: 'royal_city', x: 110, y: 31, kind: 'royal_banner', label: 'East Gate Banner' },
    { id: 'rc_banner_6', regionId: 'royal_city', x: 110, y: 35, kind: 'royal_banner', label: 'East Gate Banner' },
    { id: 'rc_alembic', regionId: 'royal_city', x: 107, y: 21, kind: 'alembic', label: 'Brew Key', recipeId: 'sunglow_key' },
    { id: 'rc_well', regionId: 'royal_city', x: 106, y: 38, kind: 'signpost', label: 'Ancient Well' },
    { id: 'rc_sailboat_1', regionId: 'royal_city', x: 94, y: 49, kind: 'sailboat', label: 'Royal Sloop' },
    // Crownport 4 Corner Market Stall Merchants (Buy & Sell!)
    { id: 'shop_herbs', regionId: 'royal_city', x: 88, y: 27, kind: 'city_shop', label: 'Herbal Stall', shopId: 'city_herbs' },
    { id: 'shop_materials', regionId: 'royal_city', x: 104, y: 27, kind: 'city_shop', label: 'Materials Stall', shopId: 'city_materials' },
    { id: 'shop_seeds', regionId: 'royal_city', x: 88, y: 34, kind: 'city_shop', label: 'Seed Stall', shopId: 'city_seeds' },
    { id: 'shop_bakery', regionId: 'royal_city', x: 104, y: 34, kind: 'city_shop', label: 'Bakery Stall', shopId: 'city_bakery' },
    // Deep Forest
    { id: 'df_campfire', regionId: 'deep_forest', x: 95, y: 67, kind: 'campfire', label: 'Campfire' },
    { id: 'df_signpost', regionId: 'deep_forest', x: 95, y: 62, kind: 'signpost', label: 'Read Sign' },
    // Crystal Mine
    { id: 'cm_mine_arch', regionId: 'crystal_mine', x: 140, y: 12, kind: 'mine_arch', label: 'Crystal Mine' },
    { id: 'sunken_alchemy_ruin_portal', regionId: 'crystal_mine', x: 147, y: 15, kind: 'dungeon_portal', label: 'Sunken Alchemy Ruin' },
    // Sakura Springs
    { id: 'ss_torii', regionId: 'sakura_springs', x: 128, y: 57, kind: 'torii_gate', label: 'Torii Gate' },
    { id: 'ss_hot_spring', regionId: 'sakura_springs', x: 142, y: 59, kind: 'hot_spring', label: 'Hot Spring' },
    // Sunlit Harbor
    { id: 'shb_lighthouse', regionId: 'sunlit_harbor', x: 133, y: 88, kind: 'lighthouse', label: 'Lighthouse' },
    { id: 'shb_sailboat_1', regionId: 'sunlit_harbor', x: 90, y: 92, kind: 'sailboat', label: 'Sailboat' },
    { id: 'shb_sailboat_2', regionId: 'sunlit_harbor', x: 102, y: 92, kind: 'sailboat', label: 'Sailboat' },
  ] as StationDef[]).map((st) => ({ ...st, ...shiftCoord(st.regionId, st.x, st.y) }));

  const stations: StationDef[] = [
    ...waystones.map((ws) => ({
      id: ws.id,
      regionId: ws.regionId,
      x: ws.x,
      y: ws.y,
      kind: 'waystone' as const,
      label: 'Fast Travel',
    })),
    ...CONTINENT_FERRY_DOCKS.map((fd) => ({
      id: fd.id,
      regionId: fd.regionId,
      x: fd.x,
      y: fd.y,
      kind: 'ferry_dock' as const,
      label: 'Ferry Dock',
    })),
    ...shiftedStations,
    // Sector Signposts for new Continent biomes
    {
      id: 'am_signpost',
      regionId: 'amethyst_ridge',
      x: 65,
      y: 46,
      kind: 'signpost',
      label: 'Read Sign',
      signText: ['Amethyst North — Mystic violet ridge leading east to Sunbeam Shrine & south to Ironcrag Peaks.'],
    },
    {
      id: 'fg_signpost',
      regionId: 'frostbloom_glade',
      x: 29,
      y: 106,
      kind: 'signpost',
      label: 'Read Sign',
      signText: ['Frostbloom Glade — Cyan ice springs & alpine route connecting Amberwood (S) and Amethyst North (N).'],
    },
    {
      id: 'sr_signpost',
      regionId: 'sky_rift_river',
      x: 127,
      y: 137,
      kind: 'signpost',
      label: 'Read Sign',
      signText: ['Sky Rift River — Ironcrag City (Riftbridge Citadel). West: Forge Quarter · East: Crystal Market Quarter.'],
    },
    {
      id: 'ic_sign_forge',
      regionId: 'sky_rift_river',
      x: 118,
      y: 137,
      kind: 'signpost',
      label: 'Forge Quarter',
      signText: ['Forge Quarter — Stone foundry & watchtowers. Ask Torin about Tier 2/3 house upgrade materials!'],
    },
    {
      id: 'ic_sign_market',
      regionId: 'sky_rift_river',
      x: 136,
      y: 137,
      kind: 'signpost',
      label: 'Crystal Market Quarter',
      signText: ['Crystal Market Quarter — Fountain plaza & eastern road to Crystal Mine / Sunken Alchemy Ruin!'],
    },
  ];

  // =========================================================================
  // ENVIRONMENTAL PUZZLES
  // =========================================================================
  const puzzles: PuzzleEntity[] = ([
    // Sunbeam Shrine 4-Torch Sequence
    { id: 'sh_torch_1', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 39, y: 9, state: 0, order: 1, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_2', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 49, y: 9, state: 0, order: 2, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_3', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 49, y: 13, state: 0, order: 3, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_4', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 39, y: 13, state: 0, order: 4, linkedFlag: 'shrine_torches_solved' },
    // Herb Meadow Sun Mirror puzzle (beam hits mirror 1 -> South to mirror 2 -> East to receptor)
    { id: 'hm_mirror_1', type: 'sun_mirror', regionId: 'herb_meadow', x: 17, y: 39, state: 1, linkedFlag: 'meadow_mirror_solved' },
    { id: 'hm_mirror_2', type: 'sun_mirror', regionId: 'herb_meadow', x: 17, y: 41, state: 0, linkedFlag: 'meadow_mirror_solved' },
    // Old Mill Creek Sluice Gate Lever
    { id: 'om_sluice_lever', type: 'sluice_gate', regionId: 'old_mill_creek', x: 66, y: 39, state: 0, linkedFlag: 'mill_sluice_open' },
    // Whispering Pinewood 3-Chime Stones
    { id: 'pw_chime_1', type: 'chime_stone', regionId: 'whispering_pinewood', x: 52, y: 62, state: 0, order: 1, linkedFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_2', type: 'chime_stone', regionId: 'whispering_pinewood', x: 55, y: 59, state: 0, order: 2, linkedFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_3', type: 'chime_stone', regionId: 'whispering_pinewood', x: 58, y: 62, state: 0, order: 3, linkedFlag: 'pinewood_chimes_solved' },
  ] as PuzzleEntity[]).map((pz) => ({ ...pz, ...shiftCoord(pz.regionId, pz.x, pz.y) }));

  // =========================================================================
  // HARVESTABLE RESOURCE NODES (respawn every morning!)
  // =========================================================================
  const resources: ResourceNodeDef[] = ([
    // Player Homestead
    { id: 'rn_hs_wood_1', regionId: 'player_homestead', kind: 'tree_stump', x: 9, y: 56, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hs_wood_2', regionId: 'player_homestead', kind: 'tree_stump', x: 19, y: 56, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hs_wood_3', regionId: 'player_homestead', kind: 'pine_log', x: 26, y: 56, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 5 }] },
    { id: 'rn_hs_wood_4', regionId: 'player_homestead', kind: 'tree_stump', x: 10, y: 66, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hs_stone_1', regionId: 'player_homestead', kind: 'stone_rock', x: 18, y: 66, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 4 }, { material: 'clay', amount: 1, chance: 0.5 }] },
    { id: 'rn_hs_stone_2', regionId: 'player_homestead', kind: 'stone_rock', x: 28, y: 57, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 4 }] },
    { id: 'rn_hs_clay_1', regionId: 'player_homestead', kind: 'clay_mound', x: 8, y: 64, requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 3 }] },
    { id: 'rn_hs_clay_2', regionId: 'player_homestead', kind: 'clay_mound', x: 8, y: 58, requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 3 }] },
    // Herb Meadow
    { id: 'rn_hm_wood_1', regionId: 'herb_meadow', kind: 'tree_stump', x: 6, y: 37, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hm_clay_1', regionId: 'herb_meadow', kind: 'clay_mound', x: 9, y: 41, requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 3 }] },
    // Old Mill Creek
    { id: 'rn_om_stone_1', regionId: 'old_mill_creek', kind: 'crystal_rock', x: 62, y: 30, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }, { material: 'glass_shard', amount: 2 }] },
    { id: 'rn_om_stone_2', regionId: 'old_mill_creek', kind: 'crystal_rock', x: 75, y: 37, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }, { material: 'iron_hinge', amount: 1 }] },
    { id: 'rn_om_wood_1', regionId: 'old_mill_creek', kind: 'pine_log', x: 62, y: 39, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 5 }] },
    // Whispering Pinewood
    { id: 'rn_pw_wood_1', regionId: 'whispering_pinewood', kind: 'pine_log', x: 42, y: 58, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    { id: 'rn_pw_wood_2', regionId: 'whispering_pinewood', kind: 'pine_log', x: 47, y: 67, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    { id: 'rn_pw_wood_3', regionId: 'whispering_pinewood', kind: 'pine_log', x: 67, y: 59, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    { id: 'rn_pw_stone_1', regionId: 'whispering_pinewood', kind: 'stone_rock', x: 50, y: 56, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 5 }, { material: 'iron_hinge', amount: 1, chance: 0.6 }] },
    { id: 'rn_pw_stone_2', regionId: 'whispering_pinewood', kind: 'crystal_rock', x: 63, y: 58, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 4 }, { material: 'glass_shard', amount: 2 }] },
    { id: 'rn_pw_clay_1', regionId: 'whispering_pinewood', kind: 'clay_mound', x: 58, y: 67, requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 4 }] },
    // Deep Forest rich rare nodes!
    { id: 'rn_df_wood_1', regionId: 'deep_forest', kind: 'pine_log', x: 87, y: 59, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 7 }] },
    { id: 'rn_df_wood_2', regionId: 'deep_forest', kind: 'pine_log', x: 102, y: 68, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 7 }] },
    { id: 'rn_df_crystal_1', regionId: 'deep_forest', kind: 'crystal_rock', x: 104, y: 66, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'glass_shard', amount: 2 }, { material: 'stone', amount: 4 }] },
    { id: 'rn_df_iron_1', regionId: 'deep_forest', kind: 'stone_rock', x: 87, y: 69, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'iron_hinge', amount: 2 }, { material: 'stone', amount: 5 }] },
  ] as ResourceNodeDef[]).map((rn) => ({ ...rn, ...shiftCoord(rn.regionId, rn.x, rn.y) })).concat([
    // New Biome Continent Resource Nodes
    { id: 'rn_am_crystal_1', regionId: 'amethyst_ridge', kind: 'crystal_rock', x: 68, y: 46, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'glass_shard', amount: 3 }, { material: 'stone', amount: 4 }] },
    { id: 'rn_sp_iron_1', regionId: 'snow_peaks', kind: 'stone_rock', x: 86, y: 100, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'iron_hinge', amount: 2 }, { material: 'stone', amount: 5 }] },
    { id: 'rn_fg_crystal_1', regionId: 'frostbloom_glade', kind: 'crystal_rock', x: 31, y: 107, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'glass_shard', amount: 3 }, { material: 'clay', amount: 2 }] },
    { id: 'rn_fg_wood_1', regionId: 'frostbloom_glade', kind: 'pine_log', x: 25, y: 111, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    // Old Mill Creek east coastal dune boulders & driftwood detail
    { id: 'rn_om_east_rock_1', regionId: 'old_mill_creek', kind: 'stone_rock', x: 181, y: 206, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }, { material: 'clay', amount: 1, chance: 0.5 }] },
    { id: 'rn_om_east_rock_2', regionId: 'old_mill_creek', kind: 'stone_rock', x: 190, y: 211, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }] },
    { id: 'rn_om_east_rock_3', regionId: 'old_mill_creek', kind: 'crystal_rock', x: 196, y: 207, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }, { material: 'glass_shard', amount: 1 }] },
    { id: 'rn_om_east_rock_4', regionId: 'old_mill_creek', kind: 'stone_rock', x: 179, y: 215, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }] },
  ]);

  // =========================================================================
  // 10 LIVING NPCS (5 Core + 5 Royal City & Deep Forest Citizens!)
  // Each moves smoothly along schedule waypoints & wanders nearby with bubbles!
  // =========================================================================
  const npcs: NpcDef[] = [
    {
      id: 'elder_rowan',
      name: 'Elder Rowan',
      role: 'Village Keeper',
      x: 43,
      y: 32,
      sprite: 'elder',
      favoriteGifts: ['star_blossom', 'moonleaf'],
      schedule: [
        { startHour: 6, endHour: 11, regionId: 'village_square', x: 43, y: 32, activity: 'idle', wanderRadius: 2.2 },
        { startHour: 12, endHour: 16, regionId: 'village_square', x: 39, y: 33, activity: 'working', wanderRadius: 2.5 },
        { startHour: 17, endHour: 22, regionId: 'sunbeam_shrine', x: 46, y: 9, activity: 'visiting', wanderRadius: 2.0, requiresFlag: 'recipe_sunglow_key' },
        { startHour: 23, endHour: 5, regionId: 'village_square', x: 43, y: 32, activity: 'idle', wanderRadius: 1.5 },
      ],
    },
    {
      id: 'baker_pip',
      name: 'Baker Pip',
      role: 'Hearth Bakery',
      x: 49,
      y: 32,
      sprite: 'baker',
      favoriteGifts: ['sunberry', 'wild_honey'],
      schedule: [
        { startHour: 6, endHour: 13, regionId: 'village_square', x: 49, y: 32, activity: 'working', wanderRadius: 2.2 },
        { startHour: 14, endHour: 17, regionId: 'player_homestead', x: 18, y: 60, activity: 'visiting', wanderRadius: 2.0 },
        { startHour: 18, endHour: 21, regionId: 'village_square', x: 46, y: 36, activity: 'wandering', wanderRadius: 3.0 },
        { startHour: 22, endHour: 5, regionId: 'village_square', x: 49, y: 32, activity: 'idle', wanderRadius: 1.2 },
      ],
    },
    {
      id: 'gardener_tessa',
      name: 'Gardener Tessa',
      role: 'Botanist',
      x: 19,
      y: 33,
      sprite: 'gardener',
      favoriteGifts: ['moonleaf', 'sunberry'],
      schedule: [
        { startHour: 6, endHour: 13, regionId: 'herb_meadow', x: 19, y: 33, activity: 'working', wanderRadius: 2.6 },
        { startHour: 14, endHour: 18, regionId: 'player_homestead', x: 21, y: 61, activity: 'visiting', wanderRadius: 2.0, minAffinity: 20 },
        { startHour: 19, endHour: 5, regionId: 'herb_meadow', x: 19, y: 33, activity: 'idle', wanderRadius: 1.8 },
      ],
    },
    {
      id: 'miller_bram',
      name: 'Miller Bram',
      role: 'Windmill & Builder',
      x: 71,
      y: 32,
      sprite: 'miller',
      favoriteGifts: ['ember_spice', 'bread', 'river_crystal'],
      schedule: [
        { startHour: 6, endHour: 14, regionId: 'old_mill_creek', x: 71, y: 32, activity: 'working', wanderRadius: 2.0 },
        { startHour: 15, endHour: 18, regionId: 'old_mill_creek', x: 64, y: 35, activity: 'wandering', wanderRadius: 1.8 },
        { startHour: 19, endHour: 5, regionId: 'village_square', x: 45, y: 35, activity: 'visiting', wanderRadius: 2.8 },
      ],
    },
    {
      id: 'kael_explorer',
      name: 'Kael',
      role: 'Pinewood Explorer',
      x: 59,
      y: 62,
      sprite: 'explorer',
      favoriteGifts: ['star_blossom', 'river_crystal', 'bread'],
      schedule: [
        { startHour: 6, endHour: 16, regionId: 'whispering_pinewood', x: 59, y: 62, activity: 'wandering', wanderRadius: 3.5 },
        { startHour: 17, endHour: 22, regionId: 'village_square', x: 41, y: 36, activity: 'visiting', wanderRadius: 2.5 },
        { startHour: 23, endHour: 5, regionId: 'whispering_pinewood', x: 59, y: 62, activity: 'idle', wanderRadius: 1.5 },
      ],
    },
    // NEW: Living Citizens in Crownport Royal City & Deep Forest!
    {
      id: 'guard_aldric',
      name: 'Aldric',
      role: 'Royal Guard',
      x: 88,
      y: 35,
      sprite: 'guard',
      isCitizen: true,
      favoriteGifts: ['bread', 'ember_spice'],
      schedule: [
        { startHour: 6, endHour: 13, regionId: 'royal_city', x: 84, y: 34, activity: 'wandering', wanderRadius: 3.0 },
        { startHour: 14, endHour: 20, regionId: 'royal_city', x: 96, y: 15, activity: 'wandering', wanderRadius: 4.0 },
        { startHour: 21, endHour: 5, regionId: 'royal_city', x: 96, y: 35, activity: 'wandering', wanderRadius: 3.0 },
      ],
    },
    {
      id: 'florist_mira',
      name: 'Mira',
      role: 'Market Florist',
      x: 88,
      y: 32,
      sprite: 'florist',
      isCitizen: true,
      favoriteGifts: ['sunberry', 'moonleaf', 'star_blossom'],
      schedule: [
        { startHour: 6, endHour: 16, regionId: 'royal_city', x: 88, y: 32, activity: 'working', wanderRadius: 2.6 },
        { startHour: 17, endHour: 21, regionId: 'royal_city', x: 95, y: 31, activity: 'wandering', wanderRadius: 3.5 },
        { startHour: 22, endHour: 5, regionId: 'royal_city', x: 88, y: 32, activity: 'idle', wanderRadius: 1.5 },
      ],
    },
    {
      id: 'smith_garrick',
      name: 'Garrick',
      role: 'Guild Blacksmith',
      x: 105,
      y: 23,
      sprite: 'smith',
      isCitizen: true,
      favoriteGifts: ['ember_spice', 'bread'],
      schedule: [
        { startHour: 6, endHour: 15, regionId: 'royal_city', x: 105, y: 23, activity: 'working', wanderRadius: 2.5 },
        { startHour: 16, endHour: 21, regionId: 'royal_city', x: 104, y: 38, activity: 'wandering', wanderRadius: 3.0 },
        { startHour: 22, endHour: 5, regionId: 'royal_city', x: 105, y: 23, activity: 'idle', wanderRadius: 1.2 },
      ],
    },
    {
      id: 'bard_lyra',
      name: 'Lyra',
      role: 'Wandering Bard',
      x: 96,
      y: 31,
      sprite: 'bard',
      isCitizen: true,
      favoriteGifts: ['wild_honey', 'star_blossom'],
      schedule: [
        { startHour: 6, endHour: 11, regionId: 'royal_city', x: 96, y: 31, activity: 'wandering', wanderRadius: 3.8 },
        { startHour: 12, endHour: 16, regionId: 'village_square', x: 45, y: 34, activity: 'wandering', wanderRadius: 3.5 },
        { startHour: 17, endHour: 22, regionId: 'royal_city', x: 95, y: 39, activity: 'wandering', wanderRadius: 3.5 },
        { startHour: 23, endHour: 5, regionId: 'royal_city', x: 96, y: 31, activity: 'idle', wanderRadius: 1.5 },
      ],
    },
    {
      id: 'ranger_soren',
      name: 'Soren',
      role: 'Forest Ranger',
      x: 95,
      y: 63,
      sprite: 'ranger',
      isCitizen: true,
      favoriteGifts: ['bread', 'river_crystal', 'wild_honey'],
      schedule: [
        { startHour: 6, endHour: 15, regionId: 'deep_forest', x: 96, y: 63, activity: 'wandering', wanderRadius: 4.5 },
        { startHour: 16, endHour: 21, regionId: 'deep_forest', x: 95, y: 66, activity: 'idle', wanderRadius: 2.2 },
        { startHour: 22, endHour: 5, regionId: 'deep_forest', x: 93, y: 64, activity: 'idle', wanderRadius: 1.8 },
      ],
    },
    // NEW BIOME NPCS
    {
      id: 'miner_doran',
      name: 'Doran',
      role: 'Crystal Miner',
      x: 138,
      y: 19,
      sprite: 'miner',
      isCitizen: true,
      favoriteGifts: ['bread', 'ember_spice', 'river_crystal'],
      schedule: [
        { startHour: 6, endHour: 17, regionId: 'crystal_mine', x: 138, y: 19, activity: 'working', wanderRadius: 2.8 },
        { startHour: 18, endHour: 22, regionId: 'crystal_mine', x: 129, y: 20, activity: 'wandering', wanderRadius: 2.2 },
        { startHour: 23, endHour: 5, regionId: 'crystal_mine', x: 138, y: 19, activity: 'idle', wanderRadius: 1.4 },
      ],
    },
    {
      id: 'shrine_hana',
      name: 'Hana',
      role: 'Shrine Keeper',
      x: 136,
      y: 58,
      sprite: 'shrine_keeper',
      isCitizen: true,
      favoriteGifts: ['star_blossom', 'moonleaf', 'wild_honey'],
      schedule: [
        { startHour: 6, endHour: 18, regionId: 'sakura_springs', x: 136, y: 58, activity: 'wandering', wanderRadius: 2.5 },
        { startHour: 19, endHour: 5, regionId: 'sakura_springs', x: 139, y: 59, activity: 'idle', wanderRadius: 1.8 },
      ],
    },
    {
      id: 'captain_orin',
      name: 'Orin',
      role: 'Harbor Captain',
      x: 96,
      y: 86,
      sprite: 'captain',
      isCitizen: true,
      favoriteGifts: ['bread', 'ember_spice', 'river_crystal'],
      schedule: [
        { startHour: 6, endHour: 14, regionId: 'sunlit_harbor', x: 96, y: 86, activity: 'working', wanderRadius: 2.0 },
        { startHour: 15, endHour: 20, regionId: 'sunlit_harbor', x: 129, y: 83, activity: 'wandering', wanderRadius: 2.5 },
        { startHour: 21, endHour: 5, regionId: 'sunlit_harbor', x: 96, y: 86, activity: 'idle', wanderRadius: 1.4 },
      ],
    },
    // Static lightweight NPCs in Ironcrag City (0,0 offset on sky_rift_river!)
    {
      id: 'smith_torin',
      name: 'Torin',
      role: 'Ironcrag Blacksmith',
      x: 111,
      y: 136,
      sprite: 'smith',
      isCitizen: true,
      favoriteGifts: ['ember_spice', 'bread'],
      schedule: [
        { startHour: 0, endHour: 23, regionId: 'sky_rift_river', x: 111, y: 136, activity: 'idle', wanderRadius: 0.9 },
      ],
    },
    {
      id: 'merchant_selene',
      name: 'Selene',
      role: 'Crystal Merchant',
      x: 145,
      y: 140,
      sprite: 'merchant',
      isCitizen: true,
      favoriteGifts: ['river_crystal', 'star_blossom'],
      schedule: [
        { startHour: 0, endHour: 23, regionId: 'sky_rift_river', x: 145, y: 140, activity: 'idle', wanderRadius: 0.9 },
      ],
    },
  ];

  const shiftedNpcs: NpcDef[] = npcs.map((npc) => {
    const baseReg = npc.schedule[0]?.regionId ?? 'village_square';
    const basePos = shiftCoord(baseReg, npc.x, npc.y);
    return {
      ...npc,
      x: basePos.x,
      y: basePos.y,
      schedule: npc.schedule.map((s) => ({
        ...s,
        ...shiftCoord(s.regionId, s.x, s.y),
      })),
    };
  });

  const buildOrigin = shiftCoord('player_homestead', 6, 54);

  return {
    width: WORLD_W,
    height: WORLD_H,
    grid: g.map((r) => r.join('')),
    regions: REGIONS,
    buildings,
    crates,
    plates,
    gates,
    lanterns,
    pickups,
    stations,
    resources,
    puzzles,
    npcs: shiftedNpcs,
    waystones,
    buildZone: { x: buildOrigin.x, y: buildOrigin.y, w: 26, h: 18 },
  };
}

export const WORLD_MAP: WorldMapDef = buildOverworld();

// Cozy 12×9 Cottage Interior Map
export const INTERIOR_GRID: string[] = [
  'WWWWWWWWWWWW',
  'WIIIIIIIIIIW',
  'WIIIIIIIIIIW',
  'WIIIRRRRIIIW',
  'WIIIRRRRIIIW',
  'WIIIIIIIIIIW',
  'WIIIIIIIIIIW',
  'WIIIIppIIIIW',
  'WWWWWppWWWWW',
];

export const INTERIOR_EXIT = { x: 5, y: 8, w: 2, h: 1 };
export const INTERIOR_BUILD_ZONE = { x: 1, y: 1, w: 10, h: 6 };

export const REGION_SPAWNS: Record<RegionId, { x: number; y: number }> = CONTINENT_SPAWNS;

// Deterministic 3D stepped elevation helper for HD-2D terrain, buildings, props, and actors
export function getTileHeight(
  tx: number,
  ty: number,
  scope: 'overworld' | 'homestead_int' | 'building_int' | 'dungeon' = 'overworld'
): number {
  if (scope !== 'overworld') return 0;
  return getContinentTileHeight(tx, ty, WORLD_MAP.grid);
}

