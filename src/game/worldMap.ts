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
  WorldMapDef,
} from './types';

export const WORLD_W = 66;
export const WORLD_H = 46;

export const INT_W = 12;
export const INT_H = 9;

// Region layout across the 66×46 seamless valley:
// [Sunbeam Shrine:    x 21..44, y  0..13]
// [Herb Meadow:       x  0..21, y 14..28] [Village Square: x 22..44, y 14..28] [Old Mill Creek: x 45..65, y 14..28]
// [Player Homestead:  x  0..28, y 29..45] [Whispering Pinewood:                x 29..65, y 29..45]
export const REGIONS: RegionBounds[] = [
  { id: 'sunbeam_shrine', x: 20, y: 0, w: 26, h: 14, name: 'Sunbeam Shrine', subtitle: 'Lantern Terrace & Secret Glade' },
  { id: 'herb_meadow', x: 0, y: 14, w: 22, h: 15, name: 'Herb Meadow', subtitle: 'Tessa’s Sunlit Garden' },
  { id: 'village_square', x: 22, y: 14, w: 23, h: 15, name: 'Village Square', subtitle: 'Heart of Briarbrook' },
  { id: 'old_mill_creek', x: 45, y: 14, w: 21, h: 15, name: 'Old Mill Creek', subtitle: 'Bram’s Sparkling Brook' },
  { id: 'player_homestead', x: 0, y: 29, w: 29, h: 17, name: 'Player Homestead', subtitle: 'Your Cozy Apothecary Plot' },
  { id: 'whispering_pinewood', x: 29, y: 29, w: 37, h: 17, name: 'Whispering Pinewood', subtitle: 'Echo Well & Ancient Pines' },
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

  // Scatter subtle wildflower patches across meadows
  for (let y = 1; y < WORLD_H - 1; y++) {
    for (let x = 1; x < WORLD_W - 1; x++) {
      if (((x * 17 + y * 31) % 7) === 0) {
        g[y][x] = ',';
      }
    }
  }

  // Soft forest borders around outer perimeter of the valley
  strokeRect(g, 0, 0, WORLD_W, WORLD_H, 'T');
  // Upper-left & upper-right pine mountains framing Sunbeam Shrine
  fillRect(g, 0, 0, 20, 14, 'T');
  fillRect(g, 18, 0, 2, 14, 'P');
  fillRect(g, 46, 0, 20, 14, 'P');

  // Whispering Pinewood mossy floor
  fillRect(g, 29, 29, 36, 16, 'm');
  // Sprinkle dense pines in pinewood corners/edges while keeping wide walkable clearings
  const pineCoords: Array<[number, number]> = [
    [31, 31], [32, 31], [31, 32], [35, 30], [38, 30], [43, 30], [48, 30], [52, 30],
    [60, 31], [61, 31], [62, 32], [63, 34], [63, 38], [62, 41], [61, 42],
    [32, 42], [33, 43], [36, 42], [41, 43], [46, 42], [53, 43], [57, 42],
    [39, 36], [40, 36], [48, 34], [56, 35],
  ];
  for (const [px, py] of pineCoords) {
    g[py][px] = 'P';
  }

  // =========================================================================
  // MAIN ROADS connecting all 6 seamless regions
  // =========================================================================
  // East-West grand village road (Herb Meadow <-> Village Square <-> Old Mill Creek)
  fillRect(g, 2, 20, 62, 2, 'p');
  // North-South main road (Sunbeam Shrine <-> Village Square <-> Homestead/Pinewood junction)
  fillRect(g, 32, 3, 2, 28, 'p');
  // Village Square cobblestone plaza
  fillRect(g, 28, 17, 10, 8, 'c');
  fillRect(g, 29, 16, 8, 10, 'c');
  // South-West road from Village Square down to Player Homestead
  fillRect(g, 14, 29, 20, 2, 'p');
  fillRect(g, 14, 30, 2, 8, 'p');
  // Branch path into Homestead cottage front & garden
  fillRect(g, 9, 35, 11, 2, 'p');
  // South-East road from Village Square into Whispering Pinewood
  fillRect(g, 34, 29, 2, 7, 'p');
  fillRect(g, 34, 35, 22, 2, 'p');
  // Trail looping north from Pinewood back up to Old Mill Creek (east bank shortcut!)
  fillRect(g, 55, 21, 2, 16, 'p');

  // Subtle decorative dividing trees between regions (with wide roads left clear)
  fillRect(g, 21, 14, 1, 6, 'T');
  fillRect(g, 21, 22, 1, 7, 'T');
  fillRect(g, 44, 14, 1, 6, 'T');
  fillRect(g, 44, 22, 1, 7, 'T');
  // North wall between Square and Shrine (gate gap at x=32..33, y=14)
  fillRect(g, 20, 14, 12, 1, 'T');
  fillRect(g, 34, 14, 12, 1, 'T');
  // Soft divider between Homestead & Pinewood
  fillRect(g, 28, 32, 1, 13, 'P');

  // =========================================================================
  // 1. SUNBEAM SHRINE (North: x=20..45, y=0..13)
  // =========================================================================
  fillRect(g, 23, 2, 18, 9, '.');
  fillRect(g, 25, 2, 14, 7, 'c');
  strokeRect(g, 22, 1, 20, 11, 'S');
  // Keep southern entrance open into the shrine
  fillRect(g, 31, 11, 4, 2, 'p');
  fillRect(g, 31, 1, 4, 2, '=');
  fillRect(g, 31, 6, 4, 1, '=');
  // Mirror pond decorative accents flanking the shrine
  fillRect(g, 24, 3, 2, 2, 'w');
  fillRect(g, 38, 3, 2, 2, 'w');
  // Secret Glade east of shrine (pine gap at x=41, y=5)
  fillRect(g, 41, 5, 1, 1, 'p');
  fillRect(g, 42, 2, 4, 8, '.');
  fillRect(g, 42, 5, 3, 2, 'p');
  fillRect(g, 41, 2, 1, 3, 'P');
  fillRect(g, 41, 6, 1, 5, 'P');

  // =========================================================================
  // 2. HERB MEADOW (West: x=0..21, y=14..28)
  // =========================================================================
  // Fenced Moonleaf berry patch (gate at x=12, y=19)
  strokeRect(g, 7, 15, 10, 5, 'F');
  fillRect(g, 8, 16, 8, 3, 'f');
  g[19][12] = 'p'; // gate slot
  // Sunflower hedge alcove on west side hiding Brass Hourglass
  strokeRect(g, 2, 15, 4, 4, 'H');
  fillRect(g, 3, 16, 2, 2, ',');
  g[18][3] = '.';
  g[18][4] = '.'; // hedge gate covers (3,18) & (4,18)
  // Garden beds south of road
  fillRect(g, 8, 23, 5, 3, 'f');
  // Open sunlit lawn for Sun Mirror puzzle (east-south of meadow road: y=23..26, x=14..19)
  fillRect(g, 13, 22, 7, 6, '.');

  // =========================================================================
  // 3. VILLAGE SQUARE (Center: x=22..44, y=14..28)
  // =========================================================================
  // Already has cobblestone plaza, Fountain, Apothecary, Hearth Bakery, Notice Board!
  fillRect(g, 23, 15, 4, 1, 'p'); // entry to apothecary
  fillRect(g, 39, 15, 4, 1, 'p'); // entry to bakery
  // Baker Pip oven alcove fence on east side of plaza
  fillRect(g, 41, 22, 2, 1, 'p');

  // =========================================================================
  // 4. OLD MILL CREEK (East: x=45..65, y=14..28)
  // =========================================================================
  // Winding sparkling river splitting west dock & east mill bank
  fillRect(g, 52, 14, 2, 15, 'w');
  // Main wooden bridge on east-west road
  fillRect(g, 52, 20, 2, 2, 'b');
  // Wooden docks flanking west bank
  fillRect(g, 50, 19, 2, 7, 'd');
  fillRect(g, 54, 19, 2, 4, 'd');
  // Lower crystal cave channel controlled by Sluice Gate!
  // Water channel at x=54..57, y=24..25 blocks the sparkling crystal island (x=58..61, y=24..27) until lever flipped
  fillRect(g, 54, 24, 4, 2, 'w');
  // Stepping bridge tiles overlaid dynamically when flag 'mill_sluice_open' is true
  fillRect(g, 58, 23, 5, 4, ',');
  // Fenced enclosure north-east for Whisk Charm
  strokeRect(g, 55, 15, 4, 3, 'F');
  g[16][56] = '.';
  g[16][57] = '.';
  g[17][56] = 'p'; // gate slot

  // =========================================================================
  // 5. PLAYER HOMESTEAD (South-West: x=0..28, y=29..45)
  // =========================================================================
  // Gentle watering brook along west edge of homestead
  fillRect(g, 2, 30, 2, 13, 'w');
  fillRect(g, 4, 36, 1, 2, 'd'); // small water-fetching dock
  // Starter garden tilled soil plot (8×4) ready for planting seeds!
  fillRect(g, 18, 35, 8, 4, 'f');
  // Cozy cobble apron in front of cottage door
  fillRect(g, 8, 34, 4, 2, 'c');

  // =========================================================================
  // 6. WHISPERING PINEWOOD (South-East: x=29..65, y=29..45)
  // =========================================================================
  // Stone echo clearing around the well
  fillRect(g, 42, 34, 8, 6, '.');
  fillRect(g, 44, 36, 4, 3, 'c');
  // Pinewood campfire clearing
  fillRect(g, 50, 38, 6, 4, '.');

  // Ensure key entrances & roads are clear of accidental trees
  fillRect(g, 32, 14, 2, 1, 'p');
  fillRect(g, 32, 12, 2, 2, 'p');
  fillRect(g, 52, 20, 2, 2, 'b');
  fillRect(g, 14, 28, 2, 3, 'p');
  fillRect(g, 32, 28, 2, 3, 'p');
  fillRect(g, 21, 20, 1, 2, 'p');
  fillRect(g, 44, 20, 1, 2, 'p');
  fillRect(g, 55, 28, 2, 3, 'p');

  // =========================================================================
  // BUILDINGS
  // =========================================================================
  const buildings: BuildingDef[] = [
    // Village Square
    { id: 'apothecary', regionId: 'village_square', x: 24, y: 15, w: 4, h: 3, kind: 'apothecary' },
    { id: 'bakery', regionId: 'village_square', x: 37, y: 15, w: 4, h: 3, kind: 'bakery' },
    { id: 'fountain', regionId: 'village_square', x: 32, y: 20, w: 2, h: 2, kind: 'fountain' },
    // Herb Meadow
    { id: 'greenhouse', regionId: 'herb_meadow', x: 17, y: 15, w: 3, h: 3, kind: 'greenhouse' },
    // Old Mill Creek
    { id: 'windmill', regionId: 'old_mill_creek', x: 59, y: 15, w: 3, h: 3, kind: 'windmill' },
    // Sunbeam Shrine
    { id: 'shrine_arch', regionId: 'sunbeam_shrine', x: 30, y: 1, w: 6, h: 2, kind: 'shrine_arch' },
    // Player Homestead cottage (visual changes with house.level 1..3!)
    { id: 'player_house', regionId: 'player_homestead', x: 8, y: 31, w: 4, h: 3, kind: 'player_house' },
    // Whispering Pinewood
    { id: 'echo_well', regionId: 'whispering_pinewood', x: 45, y: 36, w: 2, h: 2, kind: 'echo_well' },
  ];

  // =========================================================================
  // CRATES & PLATES (classic Sokoban errands)
  // =========================================================================
  const crates: CrateDef[] = [
    { id: 'sq_oven_crate', regionId: 'village_square', x: 38, y: 23, style: 'crate' },
    { id: 'meadow_crate', regionId: 'herb_meadow', x: 10, y: 21, style: 'crate' },
    { id: 'mill_barrel', regionId: 'old_mill_creek', x: 48, y: 23, style: 'barrel' },
  ];

  const plates: PlateDef[] = [
    { id: 'sq_oven_plate', regionId: 'village_square', x: 40, y: 23, linkedFlag: 'sq_oven_solved', label: 'Bakery Vent Switch' },
    { id: 'meadow_plate', regionId: 'herb_meadow', x: 13, y: 21, linkedFlag: 'meadow_gate_open', label: 'Garden Gate Switch' },
    { id: 'mill_plate', regionId: 'old_mill_creek', x: 50, y: 23, linkedFlag: 'mill_bridge_open', label: 'Bridge Winch Plate' },
  ];

  // =========================================================================
  // GATES
  // =========================================================================
  const gates: GateDef[] = [
    {
      id: 'shrine_gate',
      regionId: 'village_square',
      x: 32,
      y: 14,
      w: 2,
      h: 1,
      openWhenFlag: 'recipe_sunglow_key',
      style: 'iron',
      lockedHint: 'Locked by an ancient clasp. Brew the Sun-Glow Alchemy Key at Old Mill Creek (East).',
    },
    {
      id: 'meadow_gate',
      regionId: 'herb_meadow',
      x: 12,
      y: 19,
      w: 1,
      h: 1,
      openWhenFlag: 'meadow_gate_open',
      style: 'wood',
      lockedHint: 'Push the wooden crate right onto the stone switch to open Tessa’s berry patch.',
    },
    {
      id: 'sunflower_hedge',
      regionId: 'herb_meadow',
      x: 3,
      y: 18,
      w: 2,
      h: 1,
      openWhenFlag: 'recipe_dewdrop_tonic',
      style: 'hedge',
      lockedHint: 'Overgrown sunflowers! Brew the Dewdrop Growth Tonic to coax them aside.',
    },
    {
      id: 'mill_gate',
      regionId: 'old_mill_creek',
      x: 51,
      y: 20,
      w: 1,
      h: 2,
      openWhenFlag: 'mill_bridge_open',
      style: 'wood',
      lockedHint: 'Roll the flour barrel onto the dock switch to lower the bridge gate!',
    },
    {
      id: 'mill_charm_gate',
      regionId: 'old_mill_creek',
      x: 56,
      y: 17,
      w: 1,
      h: 1,
      openWhenFlag: 'recipe_sunglow_key',
      style: 'wood',
      lockedHint: 'Bram keeps a lucky Whisk Charm inside. Brew the Sun-Glow Alchemy Key first!',
    },
  ];

  // =========================================================================
  // LANTERNS (lit dynamically at dusk/night, or triggered by progression flags!)
  // =========================================================================
  const lanterns: LanternDef[] = [
    // Village Square
    { id: 'sq_l1', regionId: 'village_square', x: 29, y: 17, litWhenFlag: 'recipe_hearthfire_salve' },
    { id: 'sq_l2', regionId: 'village_square', x: 36, y: 17, litWhenFlag: 'recipe_hearthfire_salve' },
    { id: 'sq_l3', regionId: 'village_square', x: 31, y: 15, litWhenFlag: 'recipe_sunglow_key' },
    { id: 'sq_l4', regionId: 'village_square', x: 34, y: 15, litWhenFlag: 'recipe_sunglow_key' },
    { id: 'sq_l5', regionId: 'village_square', x: 29, y: 24 },
    { id: 'sq_l6', regionId: 'village_square', x: 36, y: 24 },
    // Herb Meadow
    { id: 'hm_l1', regionId: 'herb_meadow', x: 16, y: 19, litWhenFlag: 'recipe_dewdrop_tonic' },
    { id: 'hm_l2', regionId: 'herb_meadow', x: 6, y: 22 },
    // Old Mill Creek
    { id: 'om_l1', regionId: 'old_mill_creek', x: 55, y: 19, litWhenFlag: 'recipe_sunglow_key' },
    { id: 'om_l2', regionId: 'old_mill_creek', x: 55, y: 22 },
    // Sunbeam Shrine
    { id: 'sh_l1', regionId: 'sunbeam_shrine', x: 27, y: 3, litWhenFlag: 'festival_complete' },
    { id: 'sh_l2', regionId: 'sunbeam_shrine', x: 36, y: 3, litWhenFlag: 'festival_complete' },
    { id: 'sh_l3', regionId: 'sunbeam_shrine', x: 43, y: 3, litWhenFlag: 'recipe_master_rush' },
    // Player Homestead starter porch lantern (always warm at night!)
    { id: 'hs_l1', regionId: 'player_homestead', x: 7, y: 34 },
    // Whispering Pinewood
    { id: 'pw_l1', regionId: 'whispering_pinewood', x: 43, y: 34 },
    { id: 'pw_l2', regionId: 'whispering_pinewood', x: 50, y: 34 },
  ];

  // =========================================================================
  // PICKUPS (herbs, relics, coins, starter toolbox, materials)
  // =========================================================================
  const pickups: PickupDef[] = [
    // Village Square
    { id: 'sq_sunberry_1', regionId: 'village_square', x: 26, y: 23, kind: 'herb', ingredient: 'sunberry' },
    { id: 'sq_honey_1', regionId: 'village_square', x: 37, y: 24, kind: 'herb', ingredient: 'wild_honey' },
    { id: 'sq_oven_sunberry', regionId: 'village_square', x: 42, y: 20, kind: 'herb', ingredient: 'sunberry', visibleWhenFlag: 'sq_oven_solved' },
    { id: 'sq_oven_coin', regionId: 'village_square', x: 42, y: 23, kind: 'coin', amount: 30, visibleWhenFlag: 'sq_oven_solved' },

    // Herb Meadow
    { id: 'hm_moonleaf_1', regionId: 'herb_meadow', x: 10, y: 17, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'hm_moonleaf_2', regionId: 'herb_meadow', x: 14, y: 17, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'hm_sunberry_1', regionId: 'herb_meadow', x: 6, y: 24, kind: 'herb', ingredient: 'sunberry' },
    { id: 'hm_honey_1', regionId: 'herb_meadow', x: 15, y: 23, kind: 'herb', ingredient: 'wild_honey' },
    { id: 'hm_hourglass_relic', regionId: 'herb_meadow', x: 3, y: 16, kind: 'relic', relic: 'brass_hourglass', visibleWhenFlag: 'recipe_dewdrop_tonic' },
    { id: 'hm_mirror_glass', regionId: 'herb_meadow', x: 19, y: 26, kind: 'material', material: 'glass_shard', amount: 3, visibleWhenFlag: 'meadow_mirror_solved' },
    { id: 'hm_mirror_coin', regionId: 'herb_meadow', x: 18, y: 27, kind: 'coin', amount: 45, visibleWhenFlag: 'meadow_mirror_solved' },

    // Old Mill Creek
    { id: 'om_crystal_1', regionId: 'old_mill_creek', x: 58, y: 20, kind: 'herb', ingredient: 'river_crystal' },
    { id: 'om_spice_1', regionId: 'old_mill_creek', x: 61, y: 21, kind: 'herb', ingredient: 'ember_spice' },
    { id: 'om_spice_2', regionId: 'old_mill_creek', x: 57, y: 22, kind: 'herb', ingredient: 'ember_spice' },
    { id: 'om_crystal_2', regionId: 'old_mill_creek', x: 60, y: 19, kind: 'herb', ingredient: 'river_crystal' },
    { id: 'om_whisk_relic', regionId: 'old_mill_creek', x: 56, y: 16, kind: 'relic', relic: 'whisk_charm', visibleWhenFlag: 'recipe_sunglow_key' },
    { id: 'om_sluice_crystal', regionId: 'old_mill_creek', x: 60, y: 25, kind: 'herb', ingredient: 'river_crystal', visibleWhenFlag: 'mill_sluice_open' },
    { id: 'om_sluice_iron', regionId: 'old_mill_creek', x: 61, y: 25, kind: 'material', material: 'iron_hinge', amount: 3, visibleWhenFlag: 'mill_sluice_open' },
    { id: 'om_sluice_coin', regionId: 'old_mill_creek', x: 59, y: 26, kind: 'coin', amount: 45, visibleWhenFlag: 'mill_sluice_open' },

    // Sunbeam Shrine
    { id: 'sh_star_1', regionId: 'sunbeam_shrine', x: 26, y: 9, kind: 'herb', ingredient: 'star_blossom' },
    { id: 'sh_star_2', regionId: 'sunbeam_shrine', x: 37, y: 9, kind: 'herb', ingredient: 'star_blossom' },
    { id: 'sh_coin_glade', regionId: 'sunbeam_shrine', x: 44, y: 3, kind: 'coin', amount: 50 },
    { id: 'sh_torch_glass', regionId: 'sunbeam_shrine', x: 32, y: 8, kind: 'material', material: 'glass_shard', amount: 2, visibleWhenFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_star', regionId: 'sunbeam_shrine', x: 33, y: 8, kind: 'herb', ingredient: 'star_blossom', visibleWhenFlag: 'shrine_torches_solved' },

    // Player Homestead (Grandpa's toolbox gives starter wood/stone/clay + seeds!)
    { id: 'hs_toolbox', regionId: 'player_homestead', x: 13, y: 34, kind: 'toolbox', amount: 1 },
    { id: 'hs_sunberry', regionId: 'player_homestead', x: 6, y: 38, kind: 'herb', ingredient: 'sunberry' },
    { id: 'hs_clay_pile', regionId: 'player_homestead', x: 5, y: 35, kind: 'material', material: 'clay', amount: 4 },

    // Whispering Pinewood
    { id: 'pw_honey', regionId: 'whispering_pinewood', x: 38, y: 34, kind: 'herb', ingredient: 'wild_honey' },
    { id: 'pw_moonleaf', regionId: 'whispering_pinewood', x: 52, y: 39, kind: 'herb', ingredient: 'moonleaf' },
    { id: 'pw_chime_coin', regionId: 'whispering_pinewood', x: 46, y: 39, kind: 'coin', amount: 60, visibleWhenFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_iron', regionId: 'whispering_pinewood', x: 45, y: 39, kind: 'material', material: 'iron_hinge', amount: 2, visibleWhenFlag: 'pinewood_chimes_solved' },
  ];

  // =========================================================================
  // STATIONS & INTERACTABLES
  // =========================================================================
  const stations: StationDef[] = [
    // Village Square
    { id: 'village_cauldron', regionId: 'village_square', x: 27, y: 18, kind: 'cauldron', label: 'Brew Potion', recipeId: 'hearthfire_salve' },
    { id: 'sq_signpost', regionId: 'village_square', x: 35, y: 18, kind: 'signpost', label: 'Read Sign' },
    { id: 'sq_notice_board', regionId: 'village_square', x: 30, y: 18, kind: 'notice_board', label: 'Notice Board' },
    // Herb Meadow
    { id: 'meadow_cauldron', regionId: 'herb_meadow', x: 18, y: 18, kind: 'cauldron', label: 'Brew Tonic', recipeId: 'dewdrop_tonic' },
    { id: 'hm_signpost', regionId: 'herb_meadow', x: 19, y: 20, kind: 'signpost', label: 'Read Sign' },
    { id: 'hm_mirror_receptor', regionId: 'herb_meadow', x: 18, y: 25, kind: 'mirror_receptor', label: 'Crystal Receptor' },
    // Old Mill Creek
    { id: 'mill_alembic', regionId: 'old_mill_creek', x: 60, y: 18, kind: 'alembic', label: 'Brew Key', recipeId: 'sunglow_key' },
    { id: 'om_signpost', regionId: 'old_mill_creek', x: 48, y: 19, kind: 'signpost', label: 'Read Sign' },
    // Sunbeam Shrine
    { id: 'shrine_basin', regionId: 'sunbeam_shrine', x: 32, y: 4, kind: 'shrine_basin', label: 'Brew Elixir', recipeId: 'festival_elixir' },
    { id: 'secret_glade_cauldron', regionId: 'sunbeam_shrine', x: 43, y: 5, kind: 'master_cauldron', label: 'Bonus Rush', recipeId: 'master_rush' },
    { id: 'sh_signpost', regionId: 'sunbeam_shrine', x: 29, y: 7, kind: 'signpost', label: 'Read Sign' },
    // Player Homestead cottage door & upgrade sign
    { id: 'hs_house_door', regionId: 'player_homestead', x: 10, y: 34, kind: 'house_door', label: 'Enter Cottage' },
    { id: 'hs_signpost', regionId: 'player_homestead', x: 12, y: 34, kind: 'house_sign', label: 'Homestead Board' },
    // Whispering Pinewood
    { id: 'pw_campfire', regionId: 'whispering_pinewood', x: 52, y: 38, kind: 'campfire', label: 'Campfire' },
    { id: 'pw_signpost', regionId: 'whispering_pinewood', x: 37, y: 34, kind: 'signpost', label: 'Read Sign' },
  ];

  // =========================================================================
  // NEW ENVIRONMENTAL PUZZLES (FR-05)
  // =========================================================================
  const puzzles: PuzzleEntity[] = [
    // 1. Sunbeam Shrine 4-Torch Sequence (order: 1 -> 2 -> 3 -> 4 clockwise starting NW!)
    { id: 'sh_torch_1', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 28, y: 5, state: 0, order: 1, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_2', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 37, y: 5, state: 0, order: 2, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_3', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 37, y: 8, state: 0, order: 3, linkedFlag: 'shrine_torches_solved' },
    { id: 'sh_torch_4', type: 'torch_sequence', regionId: 'sunbeam_shrine', x: 28, y: 8, state: 0, order: 4, linkedFlag: 'shrine_torches_solved' },

    // 2. Herb Meadow Sun Mirror puzzle (Sun beam starts from west hitting mirror 1 -> bends South to mirror 2 -> bends East to receptor at 18,25)
    // state: 0=N, 1=E, 2=S, 3=W (mirror reflects incoming beam towards its facing direction!)
    { id: 'hm_mirror_1', type: 'sun_mirror', regionId: 'herb_meadow', x: 14, y: 23, state: 1, linkedFlag: 'meadow_mirror_solved' }, // target: 2 (South)
    { id: 'hm_mirror_2', type: 'sun_mirror', regionId: 'herb_meadow', x: 14, y: 25, state: 0, linkedFlag: 'meadow_mirror_solved' }, // target: 1 (East -> hits receptor 18,25)

    // 3. Old Mill Creek Sluice Gate Lever (lowers side channel water at x=54..57, y=24..25 into stepping bridge!)
    { id: 'om_sluice_lever', type: 'sluice_gate', regionId: 'old_mill_creek', x: 51, y: 25, state: 0, linkedFlag: 'mill_sluice_open' },

    // 4. Whispering Pinewood 3-Chime Melody Stones (order 1 -> 2 -> 3)
    { id: 'pw_chime_1', type: 'chime_stone', regionId: 'whispering_pinewood', x: 43, y: 37, state: 0, order: 1, linkedFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_2', type: 'chime_stone', regionId: 'whispering_pinewood', x: 46, y: 35, state: 0, order: 2, linkedFlag: 'pinewood_chimes_solved' },
    { id: 'pw_chime_3', type: 'chime_stone', regionId: 'whispering_pinewood', x: 49, y: 37, state: 0, order: 3, linkedFlag: 'pinewood_chimes_solved' },
  ];

  // =========================================================================
  // HARVESTABLE RESOURCE NODES (Wood, Stone, Clay, Crystal, Iron) — respawn daily!
  // =========================================================================
  const resources: ResourceNodeDef[] = [
    // Player Homestead clearing nodes
    { id: 'rn_hs_wood_1', regionId: 'player_homestead', kind: 'tree_stump', x: 6, y: 32, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hs_wood_2', regionId: 'player_homestead', kind: 'tree_stump', x: 16, y: 32, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hs_wood_3', regionId: 'player_homestead', kind: 'pine_log', x: 22, y: 32, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 5 }] },
    { id: 'rn_hs_wood_4', regionId: 'player_homestead', kind: 'tree_stump', x: 7, y: 40, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hs_stone_1', regionId: 'player_homestead', kind: 'stone_rock', x: 15, y: 40, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 4 }, { material: 'clay', amount: 1, chance: 0.5 }] },
    { id: 'rn_hs_stone_2', regionId: 'player_homestead', kind: 'stone_rock', x: 25, y: 32, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 4 }] },
    { id: 'rn_hs_clay_1', regionId: 'player_homestead', kind: 'clay_mound', x: 5, y: 39, requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 3 }] },
    { id: 'rn_hs_clay_2', regionId: 'player_homestead', x: 5, y: 33, kind: 'clay_mound', requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 3 }] },

    // Herb Meadow nodes
    { id: 'rn_hm_wood_1', regionId: 'herb_meadow', kind: 'tree_stump', x: 4, y: 23, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 4 }] },
    { id: 'rn_hm_clay_1', regionId: 'herb_meadow', kind: 'clay_mound', x: 7, y: 26, requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 3 }] },

    // Old Mill Creek nodes (iron hinge & glass shard bonus!)
    { id: 'rn_om_stone_1', regionId: 'old_mill_creek', kind: 'crystal_rock', x: 47, y: 17, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }, { material: 'glass_shard', amount: 2 }] },
    { id: 'rn_om_stone_2', regionId: 'old_mill_creek', kind: 'crystal_rock', x: 62, y: 23, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 3 }, { material: 'iron_hinge', amount: 1 }] },
    { id: 'rn_om_wood_1', regionId: 'old_mill_creek', kind: 'pine_log', x: 47, y: 25, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 5 }] },

    // Whispering Pinewood rich timber & ore nodes
    { id: 'rn_pw_wood_1', regionId: 'whispering_pinewood', kind: 'pine_log', x: 34, y: 33, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    { id: 'rn_pw_wood_2', regionId: 'whispering_pinewood', kind: 'pine_log', x: 38, y: 39, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    { id: 'rn_pw_wood_3', regionId: 'whispering_pinewood', kind: 'pine_log', x: 58, y: 33, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    { id: 'rn_pw_wood_4', regionId: 'whispering_pinewood', kind: 'pine_log', x: 59, y: 39, requiredTool: 'axe', maxHp: 2, drops: [{ material: 'wood', amount: 6 }] },
    { id: 'rn_pw_stone_1', regionId: 'whispering_pinewood', kind: 'stone_rock', x: 41, y: 33, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 5 }, { material: 'iron_hinge', amount: 1, chance: 0.6 }] },
    { id: 'rn_pw_stone_2', regionId: 'whispering_pinewood', kind: 'crystal_rock', x: 54, y: 34, requiredTool: 'pickaxe', maxHp: 2, drops: [{ material: 'stone', amount: 4 }, { material: 'glass_shard', amount: 2 }] },
    { id: 'rn_pw_clay_1', regionId: 'whispering_pinewood', kind: 'clay_mound', x: 49, y: 41, requiredTool: 'pickaxe', maxHp: 1, drops: [{ material: 'clay', amount: 4 }] },
  ];

  // =========================================================================
  // NPCS WITH DAILY SCHEDULES & FAVORITE GIFTS (FR-03)
  // =========================================================================
  const npcs: NpcDef[] = [
    {
      id: 'elder_rowan',
      name: 'Elder Rowan',
      role: 'Village Keeper',
      x: 31,
      y: 19,
      sprite: 'elder',
      favoriteGifts: ['star_blossom', 'moonleaf'],
      schedule: [
        { startHour: 6, endHour: 11, regionId: 'village_square', x: 31, y: 19, activity: 'idle' },
        { startHour: 12, endHour: 16, regionId: 'village_square', x: 26, y: 19, activity: 'working' },
        { startHour: 17, endHour: 23, regionId: 'sunbeam_shrine', x: 34, y: 4, activity: 'visiting', requiresFlag: 'recipe_sunglow_key' },
        { startHour: 0, endHour: 5, regionId: 'village_square', x: 31, y: 19, activity: 'idle' },
      ],
    },
    {
      id: 'baker_pip',
      name: 'Baker Pip',
      role: 'Hearth Bakery',
      x: 37,
      y: 19,
      sprite: 'baker',
      favoriteGifts: ['sunberry', 'wild_honey'],
      schedule: [
        { startHour: 6, endHour: 14, regionId: 'village_square', x: 37, y: 19, activity: 'working' },
        { startHour: 15, endHour: 18, regionId: 'player_homestead', x: 14, y: 35, activity: 'visiting' },
        { startHour: 19, endHour: 5, regionId: 'village_square', x: 37, y: 19, activity: 'idle' },
      ],
    },
    {
      id: 'gardener_tessa',
      name: 'Gardener Tessa',
      role: 'Botanist',
      x: 16,
      y: 19,
      sprite: 'gardener',
      favoriteGifts: ['moonleaf', 'sunberry'],
      schedule: [
        { startHour: 6, endHour: 14, regionId: 'herb_meadow', x: 16, y: 19, activity: 'working' },
        { startHour: 15, endHour: 18, regionId: 'player_homestead', x: 17, y: 36, activity: 'visiting', minAffinity: 20 },
        { startHour: 19, endHour: 5, regionId: 'herb_meadow', x: 16, y: 19, activity: 'idle' },
      ],
    },
    {
      id: 'miller_bram',
      name: 'Miller Bram',
      role: 'Windmill & Builder',
      x: 57,
      y: 19,
      sprite: 'miller',
      favoriteGifts: ['ember_spice', 'bread', 'river_crystal'],
      schedule: [
        { startHour: 6, endHour: 15, regionId: 'old_mill_creek', x: 57, y: 19, activity: 'working' },
        { startHour: 16, endHour: 19, regionId: 'old_mill_creek', x: 51, y: 22, activity: 'idle' },
        { startHour: 20, endHour: 5, regionId: 'village_square', x: 34, y: 22, activity: 'visiting' },
      ],
    },
    {
      id: 'kael_explorer',
      name: 'Kael',
      role: 'Pinewood Explorer',
      x: 50,
      y: 36,
      sprite: 'explorer',
      favoriteGifts: ['star_blossom', 'river_crystal', 'bread'],
      schedule: [
        { startHour: 6, endHour: 17, regionId: 'whispering_pinewood', x: 50, y: 36, activity: 'wandering' },
        { startHour: 18, endHour: 23, regionId: 'village_square', x: 30, y: 22, activity: 'visiting' },
        { startHour: 0, endHour: 5, regionId: 'whispering_pinewood', x: 50, y: 36, activity: 'idle' },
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
    // Outdoor buildable lawn on Player Homestead
    buildZone: { x: 4, y: 31, w: 23, h: 12 },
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
  village_square: { x: 32, y: 23 },
  player_homestead: { x: 10, y: 35 },
  herb_meadow: { x: 14, y: 20 },
  old_mill_creek: { x: 56, y: 20 },
  sunbeam_shrine: { x: 32, y: 9 },
  whispering_pinewood: { x: 48, y: 35 },
  homestead_int: { x: 5.5, y: 6 },
};
