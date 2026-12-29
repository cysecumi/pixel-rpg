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

export const WORLD_W = 160;
export const WORLD_H = 100;

export const INT_W = 12;
export const INT_H = 9;

// 160×100 Grand HD-2D Realm layout connecting Village, Forest, Crownport Royal City, and 3 new biomes:
// [Sunbeam Shrine:    x 28..60,  y  0..21]  [Royal City:       x 78..119, y  0..54]  [Crystal Mine:   x 120..159, y  0..42]
// [Herb Meadow:       x  0..27,  y 22..48]  [Village Square:   x 28..60,  y 22..48]  [Old Mill Creek: x  61..77,  y 22..48]
// [Player Homestead:  x  0..34,  y 49..79]  [Whispering Pines: x 35..77,  y 49..79]  [Deep Forest:    x  78..119, y 55..79]  [Sakura Springs: x 120..159, y 43..79]
// [Sunlit Harbor & Lighthouse: x 0..159, y 80..99]
export const REGIONS: RegionBounds[] = [
  { id: 'sunbeam_shrine', x: 28, y: 0, w: 33, h: 22, name: 'Sunbeam Shrine', subtitle: 'Lantern Terrace & Secret Glade' },
  { id: 'herb_meadow', x: 0, y: 22, w: 28, h: 27, name: 'Herb Meadow', subtitle: 'Tessa’s Sunlit Garden' },
  { id: 'village_square', x: 28, y: 22, w: 33, h: 27, name: 'Village Square', subtitle: 'Heart of Briarbrook' },
  { id: 'old_mill_creek', x: 61, y: 22, w: 17, h: 27, name: 'Old Mill Creek', subtitle: 'Bram’s Sparkling Brook' },
  { id: 'player_homestead', x: 0, y: 49, w: 35, h: 31, name: 'Player Homestead', subtitle: 'Your Cozy Apothecary Plot' },
  { id: 'whispering_pinewood', x: 35, y: 49, w: 43, h: 31, name: 'Whispering Pinewood', subtitle: 'Echo Well & Ancient Pines' },
  { id: 'royal_city', x: 78, y: 0, w: 42, h: 55, name: 'Crownport City', subtitle: 'Royal Keep & Grand Market' },
  { id: 'deep_forest', x: 78, y: 55, w: 42, h: 25, name: 'Deep Forest', subtitle: 'Elder Pines & Ranger Camp' },
  { id: 'crystal_mine', x: 120, y: 0, w: 40, h: 43, name: 'Crystal Mine', subtitle: 'Highland Peaks & Ore Terrace' },
  { id: 'sakura_springs', x: 120, y: 43, w: 40, h: 37, name: 'Sakura Springs', subtitle: 'Cherry Blossoms & Hot Springs' },
  { id: 'sunlit_harbor', x: 0, y: 80, w: 160, h: 20, name: 'Sunlit Harbor', subtitle: 'South Pier & Lighthouse Beacon' },
];

export function getRegionAt(tx: number, ty: number): RegionId {
  for (const r of REGIONS) {
    if (tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) {
      return r.id;
    }
  }
  return 'village_square';
}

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
  return REGIONS.find((r) => r.id === id) ?? REGIONS[2];
}

function makeGrid(w: number, h: number, fill: TileChar = '.'): TileChar[][] {
  return Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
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

function buildOverworld(): WorldMapDef {
  const g = makeGrid(WORLD_W, WORLD_H, '.');

  // Subtle wildflowers across open meadows
  for (let y = 1; y < WORLD_H - 1; y++) {
    for (let x = 1; x < WORLD_W - 1; x++) {
      if (((x * 17 + y * 31) % 8) === 0) g[y][x] = ',';
    }
  }

  // Soft forest borders around outer perimeter of the 160×100 realm (south edge will be ocean!)
  strokeRect(g, 0, 0, WORLD_W, 80, 'T');
  fillRect(g, 0, 0, 1, WORLD_H, 'T');
  fillRect(g, WORLD_W - 1, 0, 1, WORLD_H, 'T');
  // Upper-left mountain woods framing Sunbeam Shrine
  fillRect(g, 0, 0, 28, 22, 'T');
  fillRect(g, 26, 0, 2, 22, 'P');
  // Woodland buffer between Shrine and Royal City north ridge
  fillRect(g, 61, 0, 17, 22, 'P');

  // =========================================================================
  // FOREST BIOMES (Whispering Pinewood + Deep Forest)
  // =========================================================================
  fillRect(g, 35, 49, 43, 30, 'm');
  fillRect(g, 78, 55, 41, 24, 'm');

  // Lush scattered pines framing clearings (keeping wide roads & clearings open)
  const pineCoords: Array<[number, number]> = [
    // Whispering Pinewood
    [37, 51], [38, 51], [37, 52], [41, 50], [49, 50], [53, 51], [60, 51], [64, 51],
    [38, 60], [39, 60], [41, 69], [42, 70], [48, 72], [53, 73], [59, 73], [65, 72],
    [40, 74], [46, 75], [56, 75], [68, 74], [73, 72], [75, 70], [74, 58],
    [48, 57], [60, 56], [65, 58], [73, 53],
    // Deep Forest majestic groves
    [80, 57], [81, 57], [82, 58], [86, 56], [91, 56], [103, 56], [107, 57], [112, 57],
    [114, 59], [115, 62], [115, 66], [114, 71], [111, 74], [106, 75], [101, 74],
    [92, 74], [85, 73], [81, 72], [80, 68], [83, 62], [88, 70], [104, 62], [109, 61],
    [108, 70], [103, 71], [86, 68], [111, 67],
  ];
  for (const [px, py] of pineCoords) {
    if (g[py]?.[px]) g[py][px] = 'P';
  }

  // =========================================================================
  // GRAND CONNECTED ROADS (Wide 2–3 tile highways across the 120×80 realm)
  // =========================================================================
  // 1. East-West Royal Highway (Herb Meadow <-> Village Square <-> Old Mill Creek <-> Crownport City)
  fillRect(g, 3, 34, 113, 2, 'p');
  // 2. North-South Shrine Road (Sunbeam Shrine <-> Village Square <-> Homestead/Pinewood junction)
  fillRect(g, 44, 6, 2, 50, 'p');
  // 3. Homestead Access Road (Village South -> Homestead Cottage & Garden)
  fillRect(g, 15, 55, 31, 2, 'p');
  fillRect(g, 15, 55, 2, 10, 'p');
  fillRect(g, 10, 60, 13, 2, 'p');
  // 4. Pinewood & Deep Forest Grand Trail
  fillRect(g, 45, 55, 2, 11, 'p');
  fillRect(g, 45, 64, 64, 2, 'p');
  // 5. Royal City North-South Avenue (Castle Keep -> Grand Market -> Deep Forest Camp!)
  fillRect(g, 96, 11, 2, 56, 'u');
  // 6. Old Mill Creek East Bank Shortcut (Mill Bridge <-> Pinewood Trail)
  fillRect(g, 70, 35, 2, 30, 'p');

  // Subtle decorative natural region borders (wide highway gaps left fully open)
  fillRect(g, 27, 22, 1, 12, 'T');
  fillRect(g, 27, 36, 1, 13, 'T');
  fillRect(g, 60, 22, 1, 12, 'T');
  fillRect(g, 60, 36, 1, 13, 'T');
  fillRect(g, 28, 22, 16, 1, 'T');
  fillRect(g, 46, 22, 15, 1, 'T');
  fillRect(g, 34, 58, 1, 20, 'P');
  // Royal City West Stone Wall with wide Highway Gate (y=33..36)
  fillRect(g, 78, 4, 1, 30, 'S');
  fillRect(g, 78, 36, 1, 19, 'S');
  fillRect(g, 78, 33, 1, 4, 'u');
  // Royal City South Stone Wall with Avenue Gate (x=95..98)
  fillRect(g, 78, 54, 17, 1, 'S');
  fillRect(g, 99, 54, 19, 1, 'S');
  fillRect(g, 95, 54, 4, 1, 'u');

  // =========================================================================
  // 1. SUNBEAM SHRINE (North: x=28..60, y=0..21)
  // =========================================================================
  fillRect(g, 34, 4, 21, 13, '.');
  fillRect(g, 36, 5, 17, 10, 'c');
  strokeRect(g, 33, 3, 23, 15, 'S');
  fillRect(g, 43, 17, 4, 5, 'p');
  fillRect(g, 43, 3, 4, 3, '=');
  fillRect(g, 43, 11, 4, 1, '=');
  fillRect(g, 35, 6, 2, 2, 'w');
  fillRect(g, 52, 6, 2, 2, 'w');
  // Secret Glade east of shrine
  fillRect(g, 55, 9, 1, 2, 'p');
  fillRect(g, 56, 5, 4, 10, '.');
  fillRect(g, 56, 9, 3, 2, 'p');

  // =========================================================================
  // 2. HERB MEADOW (West: x=0..27, y=22..48)
  // =========================================================================
  strokeRect(g, 9, 27, 11, 6, 'F');
  fillRect(g, 10, 28, 9, 4, 'f');
  g[32][15] = 'p'; // gate slot
  // Sunflower hedge alcove hiding Brass Hourglass
  strokeRect(g, 3, 27, 4, 5, 'H');
  fillRect(g, 4, 28, 2, 3, ',');
  g[31][4] = '.';
  g[31][5] = '.';
  // Garden beds & open Sun Mirror puzzle lawn
  fillRect(g, 10, 38, 5, 4, 'f');
  fillRect(g, 16, 37, 8, 7, '.');

  // =========================================================================
  // 3. VILLAGE SQUARE (Center: x=28..60, y=22..48)
  // =========================================================================
  fillRect(g, 38, 29, 14, 12, 'c');
  fillRect(g, 39, 28, 12, 14, 'c');
  fillRect(g, 35, 29, 3, 2, 'p');
  fillRect(g, 52, 29, 3, 2, 'p');
  fillRect(g, 53, 36, 2, 2, 'p');

  // =========================================================================
  // 4. OLD MILL CREEK (Bridge District: x=61..77, y=22..48)
  // =========================================================================
  fillRect(g, 67, 22, 2, 27, 'w');
  // Grand wooden bridge on East-West Royal Highway
  fillRect(g, 67, 34, 2, 2, 'b');
  // Wooden docks flanking west & east riverbanks
  fillRect(g, 65, 33, 2, 7, 'd');
  fillRect(g, 69, 33, 2, 4, 'd');
  // Lower crystal bank channel controlled by Sluice Gate Lever at (66,39)
  fillRect(g, 69, 38, 4, 2, 'w');
  fillRect(g, 73, 37, 4, 5, ',');
  // Fenced enclosure north-east for Whisk Charm
  strokeRect(g, 70, 27, 4, 4, 'F');
  g[28][71] = '.';
  g[28][72] = '.';
  g[30][71] = 'p';

  // =========================================================================
  // 5. PLAYER HOMESTEAD (South-West: x=0..34, y=49..79)
  // =========================================================================
  fillRect(g, 4, 52, 2, 22, 'w');
  fillRect(g, 6, 61, 1, 2, 'd');
  fillRect(g, 22, 60, 8, 4, 'f');
  fillRect(g, 11, 59, 5, 2, 'c');

  // =========================================================================
  // 6. WHISPERING PINEWOOD (South-Center: x=35..77, y=49..79)
  // =========================================================================
  fillRect(g, 50, 58, 11, 8, '.');
  fillRect(g, 52, 60, 7, 4, 'c');
  fillRect(g, 60, 62, 6, 4, '.');

  // =========================================================================
  // 7. CROWNPORT ROYAL CITY (East: x=78..119, y=0..54)
  // =========================================================================
  // Expansive cream-marble city district pavement
  fillRect(g, 82, 10, 31, 41, 'u');
  // Royal Castle Garden greens framing Keep north
  fillRect(g, 82, 4, 31, 8, '.');
  fillRect(g, 85, 6, 4, 4, 'w'); // West reflecting pool
  fillRect(g, 104, 6, 4, 4, 'w'); // East reflecting pool
  fillRect(g, 94, 11, 6, 6, 'c'); // Castle Forecourt cobble
  // Market Plaza wide boulevards
  fillRect(g, 80, 33, 35, 4, 'u');
  fillRect(g, 93, 25, 8, 22, 'u');
  // Decorative flowerbeds flanking the Royal Fountain
  fillRect(g, 88, 27, 3, 2, ',');
  fillRect(g, 103, 27, 3, 2, ',');
  fillRect(g, 88, 41, 3, 2, ',');
  fillRect(g, 103, 41, 3, 2, ',');
  // Decorative hedges bordering city gardens
  fillRect(g, 83, 12, 8, 1, 'H');
  fillRect(g, 103, 12, 8, 1, 'H');
  // Keep east road into city market open
  fillRect(g, 77, 34, 6, 2, 'u');
  fillRect(g, 96, 52, 2, 6, 'u');

  // =========================================================================
  // 8. DEEP FOREST EXPANSION (South-East: x=78..119, y=55..79)
  // =========================================================================
  // Ranger Camp & Traveling Merchant Clearing
  fillRect(g, 90, 61, 12, 8, '.');
  fillRect(g, 92, 63, 7, 5, 'p');
  // Ancient Forest Pond
  fillRect(g, 105, 63, 5, 4, 'w');
  // Secret northern grove glade
  fillRect(g, 99, 57, 4, 3, ',');

  // Final guarantee that primary highways & gates stay unobstructed
  fillRect(g, 44, 21, 2, 3, 'p');
  fillRect(g, 67, 34, 2, 2, 'b');
  fillRect(g, 27, 34, 2, 2, 'p');
  fillRect(g, 60, 34, 2, 2, 'p');
  fillRect(g, 77, 34, 4, 2, 'u');
  fillRect(g, 96, 53, 2, 3, 'u');

  // =========================================================================
  // 9. HIGHLAND PEAKS & CRYSTAL MINE (NE: x=120..159, y=0..42)
  // =========================================================================
  fillRect(g, 120, 0, 40, 43, 'q');
  // Rocky outer cliff rim framing the plateau
  fillRect(g, 120, 0, 40, 3, 'K');
  fillRect(g, 156, 0, 4, 43, 'K');
  fillRect(g, 120, 3, 2, 13, 'K');
  fillRect(g, 120, 23, 2, 20, 'K');
  // Dramatic cliff rock outcrops around mine mouth
  const mineRocks: Array<[number, number]> = [
    [130, 8], [131, 8], [132, 7], [148, 7], [149, 8], [150, 8],
    [125, 29], [126, 29], [150, 28], [151, 28], [145, 36], [132, 35],
    [135, 10], [145, 10],
  ];
  for (const [rx, ry] of mineRocks) {
    if (g[ry]?.[rx]) g[ry][rx] = 'K';
  }
  // Mine quarry road + stairs from Crownport City (east wall opening at y=18..20)
  fillRect(g, 114, 18, 6, 3, 'u');
  fillRect(g, 119, 18, 3, 3, '=');
  fillRect(g, 122, 18, 22, 3, 'c');
  fillRect(g, 139, 13, 3, 29, 'c');
  // Clear north entrance plaza for Mine Arch
  fillRect(g, 137, 11, 7, 4, 'q');

  // =========================================================================
  // 10. SAKURA GROVE & HOT SPRINGS (SE East: x=120..159, y=43..79)
  // =========================================================================
  fillRect(g, 120, 43, 40, 37, '.');
  for (let y = 44; y < 79; y++) {
    for (let x = 121; x < 158; x++) {
      if (((x * 13 + y * 29) % 5) === 0) g[y][x] = ',';
    }
  }
  // Stepped stone stair linking Crystal Mine down to Sakura Springs
  fillRect(g, 139, 41, 3, 4, '=');
  // Wide terrace paving paths
  fillRect(g, 120, 56, 26, 3, 't');
  fillRect(g, 139, 45, 3, 35, 't');
  // Connect from Deep Forest east edge cleanly (y=63..65)
  fillRect(g, 116, 63, 24, 3, 't');
  // Outer right & corner forest framing
  fillRect(g, 157, 43, 3, 37, 'A');
  // Lush Sakura Cherry-Blossom groves
  const sakuraCoords: Array<[number, number]> = [
    [122, 46], [125, 45], [129, 47], [133, 46], [146, 46], [151, 47], [154, 49],
    [123, 52], [131, 52], [148, 53], [153, 55], [123, 69], [127, 72], [132, 70],
    [147, 71], [152, 68], [155, 74], [135, 74], [126, 61], [153, 62],
    [134, 53], [145, 67], [128, 76], [151, 75],
  ];
  for (const [ax, ay] of sakuraCoords) {
    if (g[ay]?.[ax]) g[ay][ax] = 'A';
  }
  // Steaming turquoise Hot Spring mineral pool (surrounded by stone rim)
  fillRect(g, 143, 56, 8, 6, 'h');
  fillRect(g, 142, 57, 1, 4, 't');
  fillRect(g, 143, 55, 8, 1, 't');
  fillRect(g, 143, 62, 8, 1, 't');
  fillRect(g, 151, 57, 1, 4, 't');
  // Ensure open shore for Torii & Waystone
  fillRect(g, 124, 55, 6, 5, 't');

  // =========================================================================
  // 11. SUNLIT HARBOR & LIGHTHOUSE (South Coast: x=0..159, y=80..99)
  // =========================================================================
  // Golden sandy shoreline transition along y=79..85
  fillRect(g, 0, 79, WORLD_W, 7, 's');
  // Deep turquoise ocean across the southern bay
  fillRect(g, 0, 86, WORLD_W, 14, 'o');
  // Rocky coastal headlands framing west edge
  fillRect(g, 0, 79, 28, 6, 'K');
  fillRect(g, 0, 84, 24, 3, 's');
  // Small coastal pines overlooking west bay
  fillRect(g, 32, 79, 3, 2, 'P');
  fillRect(g, 37, 80, 2, 1, 'P');
  // Scenic coastal boardwalk road connecting south coast east-to-west
  fillRect(g, 42, 81, 108, 3, 'd');
  // Wide north-south roads opening down through the old south forest wall (y=78..82)
  fillRect(g, 69, 65, 3, 18, 'p');
  fillRect(g, 95, 65, 3, 18, 'p');
  fillRect(g, 139, 75, 3, 8, 't');
  // Three wooden harbor piers jutting out into the sunlit ocean!
  fillRect(g, 68, 84, 5, 11, 'd'); // West Fishing Pier
  fillRect(g, 94, 84, 6, 12, 'd'); // Grand Central Harbor Pier
  fillRect(g, 130, 84, 8, 9, 'd'); // Lighthouse Causeway & Island Pier
  // Lighthouse rocky islet foundation
  fillRect(g, 128, 86, 12, 8, 's');
  fillRect(g, 131, 86, 6, 5, 'c');
  // Keep piers and lighthouse walkway clear of ocean
  fillRect(g, 130, 83, 6, 4, 'd');

  // =========================================================================
  // BUILDINGS
  // =========================================================================
  const buildings: BuildingDef[] = [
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
    // Crownport Royal City Landmarks!
    { id: 'castle_keep', regionId: 'royal_city', x: 93, y: 5, w: 8, h: 5, kind: 'castle_keep' },
    { id: 'clock_tower', regionId: 'royal_city', x: 84, y: 16, w: 4, h: 5, kind: 'clock_tower' },
    { id: 'guild_hall', regionId: 'royal_city', x: 105, y: 16, w: 5, h: 4, kind: 'guild_hall' },
    { id: 'royal_fountain', regionId: 'royal_city', x: 95, y: 26, w: 3, h: 3, kind: 'royal_fountain' },
    // Colorful Grand Market Stalls
    { id: 'stall_r1', regionId: 'royal_city', x: 86, y: 30, w: 3, h: 2, kind: 'market_stall_red' },
    { id: 'stall_b1', regionId: 'royal_city', x: 104, y: 30, w: 3, h: 2, kind: 'market_stall_blue' },
    { id: 'stall_g1', regionId: 'royal_city', x: 86, y: 42, w: 3, h: 2, kind: 'market_stall_gold' },
    { id: 'stall_r2', regionId: 'royal_city', x: 104, y: 42, w: 3, h: 2, kind: 'market_stall_red' },
    // Deep Forest Ranger Cabin
    { id: 'ranger_cabin', regionId: 'deep_forest', x: 91, y: 59, w: 4, h: 3, kind: 'ranger_cabin' },
  ];

  // =========================================================================
  // CRATES & PLATES
  // =========================================================================
  const crates: CrateDef[] = [
    { id: 'sq_oven_crate', regionId: 'village_square', x: 50, y: 37, style: 'crate' },
    { id: 'meadow_crate', regionId: 'herb_meadow', x: 13, y: 35, style: 'crate' },
    { id: 'mill_barrel', regionId: 'old_mill_creek', x: 63, y: 37, style: 'barrel' },
  ];

  const plates: PlateDef[] = [
    { id: 'sq_oven_plate', regionId: 'village_square', x: 52, y: 37, linkedFlag: 'sq_oven_solved', label: 'Bakery Vent Switch' },
    { id: 'meadow_plate', regionId: 'herb_meadow', x: 16, y: 35, linkedFlag: 'meadow_gate_open', label: 'Garden Gate Switch' },
    { id: 'mill_plate', regionId: 'old_mill_creek', x: 65, y: 37, linkedFlag: 'mill_bridge_open', label: 'Bridge Winch Plate' },
  ];

  // =========================================================================
  // GATES
  // =========================================================================
  const gates: GateDef[] = [
    {
      id: 'shrine_gate',
      regionId: 'village_square',
      x: 44,
      y: 22,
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
  ];

  // =========================================================================
  // LANTERNS (Warm golden glow at dusk/night across Village, Forest & City!)
  // =========================================================================
  const lanterns: LanternDef[] = [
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
    // Crownport Royal City Boulevard Lanterns
    { id: 'rc_l1', regionId: 'royal_city', x: 82, y: 32 },
    { id: 'rc_l2', regionId: 'royal_city', x: 82, y: 37 },
    { id: 'rc_l3', regionId: 'royal_city', x: 93, y: 15 },
    { id: 'rc_l4', regionId: 'royal_city', x: 100, y: 15 },
    { id: 'rc_l5', regionId: 'royal_city', x: 92, y: 25 },
    { id: 'rc_l6', regionId: 'royal_city', x: 101, y: 25 },
    { id: 'rc_l7', regionId: 'royal_city', x: 92, y: 40 },
    { id: 'rc_l8', regionId: 'royal_city', x: 101, y: 40 },
    { id: 'rc_l9', regionId: 'royal_city', x: 94, y: 52 },
    { id: 'rc_l10', regionId: 'royal_city', x: 99, y: 52 },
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
  ];

  // =========================================================================
  // PICKUPS
  // =========================================================================
  const pickups: PickupDef[] = [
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
  ];

  // =========================================================================
  // FAST-TRAVEL WAYSTONES (Papan Penunjuk Jalan Pindah Cepat!)
  // =========================================================================
  const waystones: WaystoneDef[] = [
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
  ];

  // =========================================================================
  // STATIONS & INTERACTABLES
  // =========================================================================
  const stations: StationDef[] = [
    // Fast-travel signposts at every region
    ...waystones.map((ws) => ({
      id: ws.id,
      regionId: ws.regionId,
      x: ws.x,
      y: ws.y,
      kind: 'waystone' as const,
      label: 'Fast Travel',
    })),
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
    // Crownport Royal City props
    { id: 'rc_notice_board', regionId: 'royal_city', x: 90, y: 24, kind: 'notice_board', label: 'Royal Board' },
    { id: 'rc_banner_1', regionId: 'royal_city', x: 91, y: 12, kind: 'royal_banner', label: 'Banner' },
    { id: 'rc_banner_2', regionId: 'royal_city', x: 102, y: 12, kind: 'royal_banner', label: 'Banner' },
    { id: 'rc_banner_3', regionId: 'royal_city', x: 80, y: 32, kind: 'royal_banner', label: 'Banner' },
    { id: 'rc_banner_4', regionId: 'royal_city', x: 80, y: 37, kind: 'royal_banner', label: 'Banner' },
    { id: 'rc_alembic', regionId: 'royal_city', x: 106, y: 21, kind: 'alembic', label: 'Brew Key', recipeId: 'sunglow_key' },
    // Crownport 4 Corner Market Stall Merchants (Buy & Sell!)
    { id: 'shop_herbs', regionId: 'royal_city', x: 87, y: 32, kind: 'city_shop', label: 'Herbal Stall', shopId: 'city_herbs' },
    { id: 'shop_materials', regionId: 'royal_city', x: 105, y: 32, kind: 'city_shop', label: 'Materials Stall', shopId: 'city_materials' },
    { id: 'shop_seeds', regionId: 'royal_city', x: 87, y: 44, kind: 'city_shop', label: 'Seed Stall', shopId: 'city_seeds' },
    { id: 'shop_bakery', regionId: 'royal_city', x: 105, y: 44, kind: 'city_shop', label: 'Bakery Stall', shopId: 'city_bakery' },
    // Deep Forest
    { id: 'df_campfire', regionId: 'deep_forest', x: 95, y: 67, kind: 'campfire', label: 'Campfire' },
    { id: 'df_signpost', regionId: 'deep_forest', x: 93, y: 62, kind: 'signpost', label: 'Read Sign' },
    // Crystal Mine
    { id: 'cm_mine_arch', regionId: 'crystal_mine', x: 140, y: 12, kind: 'mine_arch', label: 'Crystal Mine' },
    // Sakura Springs
    { id: 'ss_torii', regionId: 'sakura_springs', x: 128, y: 57, kind: 'torii_gate', label: 'Torii Gate' },
    { id: 'ss_hot_spring', regionId: 'sakura_springs', x: 142, y: 59, kind: 'hot_spring', label: 'Hot Spring' },
    // Sunlit Harbor
    { id: 'shb_lighthouse', regionId: 'sunlit_harbor', x: 133, y: 88, kind: 'lighthouse', label: 'Lighthouse' },
    { id: 'shb_sailboat_1', regionId: 'sunlit_harbor', x: 66, y: 92, kind: 'sailboat', label: 'Sailboat' },
    { id: 'shb_sailboat_2', regionId: 'sunlit_harbor', x: 102, y: 92, kind: 'sailboat', label: 'Sailboat' },
  ];

  // =========================================================================
  // ENVIRONMENTAL PUZZLES
  // =========================================================================
  const puzzles: PuzzleEntity[] = [
    // Sunbeam Shrine 4-Torch Sequence
    { id: 'sh_torch_1', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 39, y: 9, state: 0, order: 1, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_2', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 49, y: 9, state: 0, order: 2, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_3', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 49, y: 13, state: 0, order: 3, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_4', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 39, y: 13, state: 0, order: 4, linkedFlag: 'shrine_torches_solved' },
    // Herb Meadow Sun Mirror puzzle (beam hits mirror 1 at 17,39 -> South to mirror 2 at 17,41 -> East to receptor at 21,41)
    { id: 'hm_mirror_1', type: 'sun_mirror', regionId: 'herb_meadow', x: 17, y: 39, state: 1, linkedFlag: 'meadow_mirror_solved' },
    { id: 'hm_mirror_2', type: 'sun_mirror', regionId: 'herb_meadow', x: 17, y: 41, state: 0, linkedFlag: 'meadow_mirror_solved' },
    // Old Mill Creek Sluice Gate Lever
    { id: 'om_sluice_lever', type: 'sluice_gate', regionId: 'old_mill_creek', x: 66, y: 39, state: 0, linkedFlag: 'mill_sluice_open' },
    // Whispering Pinewood 3-Chime Stones
    { id: 'pw_chime_1', type: 'chime_stone', regionId: 'whispering_pinewood', x: 52, y: 62, state: 0, order: 1, linkedFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_2', type: 'chime_stone', regionId: 'whispering_pinewood', x: 55, y: 59, state: 0, order: 2, linkedFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_3', type: 'chime_stone', regionId: 'whispering_pinewood', x: 58, y: 62, state: 0, order: 3, linkedFlag: 'pinewood_chimes_solved' },
  ];

  // =========================================================================
  // HARVESTABLE RESOURCE NODES (respawn every morning!)
  // =========================================================================
  const resources: ResourceNodeDef[] = [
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
  ];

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
  ];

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
    npcs,
    waystones,
    buildZone: { x: 6, y: 54, w: 26, h: 18 },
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

export const REGION_SPAWNS: Record<RegionId, { x: number; y: number }> = {
  village_square: { x: 44, y: 36 },
  player_homestead: { x: 13, y: 60 },
  herb_meadow: { x: 12, y: 35 },
  old_mill_creek: { x: 64, y: 35 },
  sunbeam_shrine: { x: 44, y: 16 },
  whispering_pinewood: { x: 50, y: 64 },
  royal_city: { x: 93, y: 35 },
  deep_forest: { x: 91, y: 65 },
  crystal_mine: { x: 126, y: 19 },
  sakura_springs: { x: 127, y: 57 },
  sunlit_harbor: { x: 96, y: 82 },
  homestead_int: { x: 5.5, y: 6 },
};

// Deterministic 3D stepped elevation helper for HD-2D terrain, buildings, props, and actors
export function getTileHeight(
  tx: number,
  ty: number,
  scope: 'overworld' | 'homestead_int' = 'overworld'
): number {
  if (scope === 'homestead_int') return 0;
  const rx = Math.max(0, Math.min(WORLD_W - 1, Math.round(tx)));
  const ry = Math.max(0, Math.min(WORLD_H - 1, Math.round(ty)));
  const ch = WORLD_MAP.grid[ry]?.[rx] ?? '.';

  if (ch === 'o') return -0.35;
  if (ch === 'w' || ch === 'k') return -0.22;
  if (ch === 'h') return 0.34;
  if (ch === 'd') return 0.32;
  if (ch === 'b') return 0.3;
  if (ch === 's') return 0.08;
  if (ch === 'K') return 1.45;

  // Crystal Mine high plateau (NE)
  if (rx >= 120 && ry <= 42) {
    if (ch === '=') return rx <= 120 ? 0.72 : 0.88;
    return 1.05;
  }
  // Sakura Springs tranquil terrace (SE East)
  if (rx >= 120 && ry >= 43 && ry <= 79) {
    if (ry <= 44 && ch === '=') return 0.82;
    return 0.62;
  }
  // Crownport Royal City raised marble terrace
  if (rx >= 78 && rx <= 119 && ry <= 54) {
    return 0.52;
  }
  // Sunbeam Shrine raised stone terrace
  if (rx >= 28 && rx <= 60 && ry <= 21) {
    return 0.5;
  }
  // Coastal headland cliffs on far SW
  if (rx < 28 && ry >= 79 && ry <= 84) {
    return 0.4;
  }
  return 0.2;
}

