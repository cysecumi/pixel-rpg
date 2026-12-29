import type {
  IngredientDef,
  IngredientId,
  NpcDef,
  RecipeDef,
  RecipeId,
  RelicDef,
  RelicId,
  SaveState,
  ZoneDef,
  ZoneId,
} from './types';

export const INGREDIENT_LIST: IngredientId[] = [
  'sunberry',
  'moonleaf',
  'wild_honey',
  'river_crystal',
  'ember_spice',
  'star_blossom',
];

export const INGREDIENTS: Record<IngredientId, IngredientDef> = {
  sunberry: {
    id: 'sunberry',
    name: 'Sunberry',
    color: '#d9483b',
    accent: '#ff8a6b',
    dark: '#7d2018',
    hint: 'Found in Village Square & Herb Meadow',
  },
  moonleaf: {
    id: 'moonleaf',
    name: 'Moonleaf',
    color: '#329666',
    accent: '#7ce3ab',
    dark: '#194d34',
    hint: 'Grows behind the Herb Meadow gate',
  },
  wild_honey: {
    id: 'wild_honey',
    name: 'Wild Honey',
    color: '#e59a24',
    accent: '#ffd866',
    dark: '#7d4d0c',
    hint: 'Found near trees in Village Square',
  },
  river_crystal: {
    id: 'river_crystal',
    name: 'River Crystal',
    color: '#398bc4',
    accent: '#8cd8ff',
    dark: '#174469',
    hint: 'Sparkles across Old Mill Creek bridge',
  },
  ember_spice: {
    id: 'ember_spice',
    name: 'Ember Spice',
    color: '#d96926',
    accent: '#ffb36b',
    dark: '#6e2d08',
    hint: 'Dries near the Old Mill Windmill',
  },
  star_blossom: {
    id: 'star_blossom',
    name: 'Star Blossom',
    color: '#8958c9',
    accent: '#d6b3ff',
    dark: '#41236b',
    hint: 'Blooms at the northern Sunbeam Shrine',
  },
};

export const RELICS: Record<RelicId, RelicDef> = {
  brass_hourglass: {
    id: 'brass_hourglass',
    name: 'Brass Hourglass',
    effect: '+8s brewing time',
    description: 'Warm sand slows the cauldron clock by 8 extra seconds on every brew.',
  },
  whisk_charm: {
    id: 'whisk_charm',
    name: 'Whisk Charm',
    effect: 'Starts with 1 Line Whisk',
    description: 'Every alchemy board begins with one Line Whisk ready to clear a full row.',
  },
};

export const RECIPE_ORDER: RecipeId[] = [
  'hearthfire_salve',
  'dewdrop_tonic',
  'sunglow_key',
  'festival_elixir',
  'master_rush',
];

export const RECIPES: Record<RecipeId, RecipeDef> = {
  hearthfire_salve: {
    id: 'hearthfire_salve',
    name: 'Hearthfire Salve',
    shortTag: 'Bakery Errand',
    description: 'A warming ointment to soothe Baker Pip’s soot-clogged oven and wake the village hearths.',
    rewardLabel: 'Lights Square lanterns & opens bonus path',
    durationSec: 48,
    requiredHerbs: { sunberry: 1, wild_honey: 1 },
    ingredients: ['sunberry', 'wild_honey', 'moonleaf', 'river_crystal'],
    goals: [
      { ingredient: 'sunberry', target: 12 },
      { ingredient: 'wild_honey', target: 12 },
    ],
    starThresholds: [650, 1150, 1650],
    coinReward: 35,
  },
  dewdrop_tonic: {
    id: 'dewdrop_tonic',
    name: 'Dewdrop Growth Tonic',
    shortTag: 'Herb Meadow',
    description: 'Fresh dew and moonleaf coax the sleeping sunflower hedge into bloom.',
    rewardLabel: 'Unlocks Brass Hourglass (+8s timer)',
    durationSec: 52,
    requiredHerbs: { moonleaf: 1, sunberry: 1 },
    ingredients: ['moonleaf', 'sunberry', 'wild_honey', 'river_crystal'],
    goals: [
      { ingredient: 'moonleaf', target: 14 },
      { ingredient: 'sunberry', target: 12 },
    ],
    starThresholds: [800, 1350, 1950],
    coinReward: 45,
  },
  sunglow_key: {
    id: 'sunglow_key',
    name: 'Sun-Glow Alchemy Key',
    shortTag: 'Old Mill Creek',
    description: 'Fuses river crystal and ember spice into the warm key that opens Sunbeam Shrine.',
    rewardLabel: 'Opens Shrine gate & reveals Whisk Charm',
    durationSec: 56,
    requiredHerbs: { river_crystal: 1, ember_spice: 1 },
    ingredients: ['river_crystal', 'ember_spice', 'wild_honey', 'moonleaf', 'sunberry'],
    goals: [
      { ingredient: 'river_crystal', target: 12 },
      { ingredient: 'ember_spice', target: 12 },
      { ingredient: 'wild_honey', target: 9 },
    ],
    starThresholds: [1050, 1750, 2500],
    coinReward: 60,
  },
  festival_elixir: {
    id: 'festival_elixir',
    name: 'Festival Star Elixir',
    shortTag: 'Shrine Climax',
    description: 'The grand Harvest Night brew. Match next to corked jam jars to clear them!',
    rewardLabel: 'Ignites the Harvest Festival Shrine',
    durationSec: 65,
    requiredHerbs: { star_blossom: 1, river_crystal: 1, moonleaf: 1 },
    ingredients: ['star_blossom', 'river_crystal', 'moonleaf', 'wild_honey', 'ember_spice'],
    goals: [
      { ingredient: 'star_blossom', target: 14 },
      { ingredient: 'river_crystal', target: 10 },
      { ingredient: 'moonleaf', target: 10 },
    ],
    lockedCells: [
      { r: 2, c: 2, hp: 1 },
      { r: 2, c: 3, hp: 1 },
      { r: 3, c: 2, hp: 1 },
      { r: 3, c: 3, hp: 1 },
    ],
    starThresholds: [1300, 2100, 3000],
    coinReward: 120,
  },
  master_rush: {
    id: 'master_rush',
    name: 'Master Apothecary Rush',
    shortTag: 'Secret Glade Bonus',
    description: 'An optional high-score sprint with double-sealed jars for brave brewers.',
    rewardLabel: 'Earns Stars & Bonus Coins',
    durationSec: 60,
    requiredHerbs: {},
    ingredients: ['sunberry', 'moonleaf', 'wild_honey', 'river_crystal', 'star_blossom'],
    goals: [
      { ingredient: 'star_blossom', target: 12 },
      { ingredient: 'sunberry', target: 12 },
      { ingredient: 'moonleaf', target: 12 },
    ],
    lockedCells: [
      { r: 1, c: 1, hp: 1 },
      { r: 1, c: 4, hp: 1 },
      { r: 4, c: 1, hp: 1 },
      { r: 4, c: 4, hp: 1 },
    ],
    starThresholds: [1400, 2300, 3400],
    isBonus: true,
    coinReward: 50,
  },
};

export function createInitialSave(): SaveState {
  return {
    version: 1,
    language: 'id',
    zone: 'village_square',
    playerX: 9,
    playerY: 8,
    playerDir: 'up',
    herbs: {
      sunberry: 0,
      moonleaf: 0,
      wild_honey: 0,
      river_crystal: 0,
      ember_spice: 0,
      star_blossom: 0,
    },
    relics: [],
    craftedRecipes: [],
    bestScores: {},
    stars: {},
    coins: 0,
    flags: {},
    collectedPickups: [],
    cratePositions: {},
    muted: false,
    festivalComplete: false,
  };
}

// 20 x 14 tile maps — carefully verified for unobstructed paths and solvable crate puzzles!
export const ZONES: Record<ZoneId, ZoneDef> = {
  village_square: {
    id: 'village_square',
    name: 'Village Square',
    subtitle: 'Heart of Briarbrook',
    width: 20,
    height: 14,
    grid: [
      'TTTTTTTTTppTTTTTTTTT',
      'T,,,,p,,,pp,,,p,,,,T',
      'T,,,,p,,,pp,,,,,,,,T',
      'T,,..p..cccc..p..,,T',
      'T,.p.p.cccccc.p.p.,T',
      'T,.p...cccccc...p.,T',
      'pppppppppppppppppppp',
      'pppppppppppppppppppp',
      'T,...p.cccccc.p...,T',
      'T,,..p..cccc..p..,,T',
      'T,....p..pp..p....,T',
      'T,T,,,,..pp..,,,,T,T',
      'T,,.,.,.,..,,.,.,.,T',
      'TTTTTTTTTTTTTTTTTTTT',
    ],
    buildings: [
      { id: 'apothecary', x: 2, y: 1, w: 4, h: 3, kind: 'apothecary' },
      { id: 'bakery', x: 13, y: 1, w: 4, h: 3, kind: 'bakery' },
      { id: 'fountain', x: 9, y: 6, w: 2, h: 2, kind: 'fountain' },
    ],
    crates: [
      { id: 'sq_oven_crate', x: 14, y: 8, style: 'crate' },
    ],
    plates: [
      {
        id: 'sq_oven_plate',
        x: 16,
        y: 8,
        linkedFlag: 'sq_oven_solved',
        label: 'Bakery Vent Switch',
      },
    ],
    gates: [
      {
        id: 'shrine_gate',
        x: 9,
        y: 2,
        w: 2,
        h: 1,
        openWhenFlag: 'recipe_sunglow_key',
        style: 'iron',
        lockedHint: 'Locked by an ancient clasp. Brew the Sun-Glow Alchemy Key at Old Mill Creek (East).',
      },
    ],
    lanterns: [
      { id: 'sq_l1', x: 7, y: 4, litWhenFlag: 'recipe_hearthfire_salve' },
      { id: 'sq_l2', x: 12, y: 4, litWhenFlag: 'recipe_hearthfire_salve' },
      { id: 'sq_l3', x: 8, y: 2, litWhenFlag: 'recipe_sunglow_key' },
      { id: 'sq_l4', x: 11, y: 2, litWhenFlag: 'recipe_sunglow_key' },
      { id: 'sq_l5', x: 7, y: 9, litWhenFlag: 'festival_complete' },
      { id: 'sq_l6', x: 12, y: 9, litWhenFlag: 'festival_complete' },
    ],
    pickups: [
      { id: 'sq_sunberry_1', x: 4, y: 9, kind: 'herb', ingredient: 'sunberry' },
      { id: 'sq_honey_1', x: 15, y: 9, kind: 'herb', ingredient: 'wild_honey' },
      {
        id: 'sq_oven_sunberry',
        x: 17,
        y: 5,
        kind: 'herb',
        ingredient: 'sunberry',
        visibleWhenFlag: 'sq_oven_solved',
      },
      {
        id: 'sq_oven_coin',
        x: 17,
        y: 8,
        kind: 'coin',
        amount: 25,
        visibleWhenFlag: 'sq_oven_solved',
      },
    ],
    stations: [
      {
        id: 'village_cauldron',
        x: 5,
        y: 5,
        kind: 'cauldron',
        label: 'Brew Potion',
        recipeId: 'hearthfire_salve',
      },
      {
        id: 'sq_signpost',
        x: 11,
        y: 5,
        kind: 'signpost',
        label: 'Read Sign',
        signText: [
          'West: Herb Meadow — Sunberries, Moonleaf & Tessa’s Greenhouse.',
          'East: Old Mill Creek — Flour bridge, River Crystals & Alembic.',
          'North: Sunbeam Shrine — Festival Lantern (needs Sun-Glow Key).',
        ],
      },
    ],
    npcs: [
      { id: 'elder_rowan', name: 'Elder Rowan', role: 'Village Keeper', x: 8, y: 5, sprite: 'elder' },
      { id: 'baker_pip', name: 'Baker Pip', role: 'Hearth Bakery', x: 13, y: 5, sprite: 'baker' },
    ],
    exits: [
      { x: 0, y: 6, w: 1, h: 2, toZone: 'herb_meadow', spawnX: 18, spawnY: 6, spawnDir: 'left' },
      { x: 19, y: 6, w: 1, h: 2, toZone: 'old_mill_creek', spawnX: 1, spawnY: 6, spawnDir: 'right' },
      { x: 9, y: 0, w: 2, h: 1, toZone: 'sunbeam_shrine', spawnX: 9, spawnY: 12, spawnDir: 'up' },
    ],
  },

  herb_meadow: {
    id: 'herb_meadow',
    name: 'Herb Meadow',
    subtitle: 'Tessa’s Sunlit Garden',
    width: 20,
    height: 14,
    grid: [
      'TTTTTTTTTTTTTTTTTTTT',
      'TH,,H.FFFFFFFFFF,,,T',
      'TH,.H.FffffffffF,,,T',
      'TH,.H.FffffffffF,,,T',
      'TH,,,.FffffffffF,,,T',
      'T,,,..FFFFpFFFFF,,,T',
      'T,pppppppppppppppppp',
      'T,pppppppppppppppppp',
      'T,,,..p...f...p,,,,T',
      'T,,...p..fff..p,,,,T',
      'T,,,,.p...f...p,,,,T',
      'T,T,,,...ppp...,,T,T',
      'T,,,,,.,.,,,,.,.,,,T',
      'TTTTTTTTTTTTTTTTTTTT',
    ],
    buildings: [
      { id: 'greenhouse', x: 16, y: 1, w: 3, h: 3, kind: 'greenhouse' },
    ],
    crates: [
      { id: 'meadow_crate', x: 9, y: 7, style: 'crate' },
    ],
    plates: [
      {
        id: 'meadow_plate',
        x: 12,
        y: 7,
        linkedFlag: 'meadow_gate_open',
        label: 'Garden Gate Switch',
      },
    ],
    gates: [
      {
        id: 'meadow_gate',
        x: 10,
        y: 5,
        w: 1,
        h: 1,
        openWhenFlag: 'meadow_gate_open',
        style: 'wood',
        lockedHint: 'Push the wooden crate right onto the stone switch to open Tessa’s berry patch.',
      },
      {
        id: 'sunflower_hedge',
        x: 2,
        y: 4,
        w: 3,
        h: 1,
        openWhenFlag: 'recipe_dewdrop_tonic',
        style: 'hedge',
        lockedHint: 'Overgrown sunflowers! Brew the Dewdrop Growth Tonic to coax them aside.',
      },
    ],
    lanterns: [
      { id: 'hm_l1', x: 14, y: 5, litWhenFlag: 'recipe_dewdrop_tonic' },
      { id: 'hm_l2', x: 6, y: 8, litWhenFlag: 'festival_complete' },
    ],
    pickups: [
      { id: 'hm_moonleaf_1', x: 8, y: 3, kind: 'herb', ingredient: 'moonleaf' },
      { id: 'hm_moonleaf_2', x: 13, y: 3, kind: 'herb', ingredient: 'moonleaf' },
      { id: 'hm_sunberry_1', x: 4, y: 9, kind: 'herb', ingredient: 'sunberry' },
      { id: 'hm_honey_1', x: 15, y: 9, kind: 'herb', ingredient: 'wild_honey' },
      {
        id: 'hm_hourglass_relic',
        x: 3,
        y: 2,
        kind: 'relic',
        relic: 'brass_hourglass',
        visibleWhenFlag: 'recipe_dewdrop_tonic',
      },
    ],
    stations: [
      {
        id: 'meadow_cauldron',
        x: 16,
        y: 5,
        kind: 'cauldron',
        label: 'Brew Tonic',
        recipeId: 'dewdrop_tonic',
      },
      {
        id: 'hm_signpost',
        x: 17,
        y: 7,
        kind: 'signpost',
        label: 'Read Sign',
        signText: [
          'Garden Tip: Push the crate East onto the stone switch to open the berry gate.',
          'Brew Dewdrop Growth Tonic to part the sunflower hedge and claim the Brass Hourglass!',
        ],
      },
    ],
    npcs: [
      { id: 'gardener_tessa', name: 'Gardener Tessa', role: 'Botanist', x: 15, y: 5, sprite: 'gardener' },
    ],
    exits: [
      { x: 19, y: 6, w: 1, h: 2, toZone: 'village_square', spawnX: 1, spawnY: 6, spawnDir: 'right' },
    ],
  },

  old_mill_creek: {
    id: 'old_mill_creek',
    name: 'Old Mill Creek',
    subtitle: 'Bram’s Sparkling Brook',
    width: 20,
    height: 14,
    grid: [
      'TTTTTTTTTwwTTTTTTTTT',
      'T,,,,....ww.FFF,,,,T',
      'T,,,.p...ww.F,F,,,,T',
      'T,,..p...ww.FpF..,.T',
      'T,,..p..dww...p..,.T',
      'T,,,.p..dwwd..p..,.T',
      'ppppppppdbbppppppp,T',
      'ppppppppdbbppppppp,T',
      'T,,,ddd.dwwd..p..,.T',
      'T,,dddd.dwwd..p..,.T',
      'T,,dddd.dww...p..,.T',
      'T,,,,...dww...,,,,TT',
      'T,.,.,,,.ww.,,,.,.,T',
      'TTTTTTTTTwwTTTTTTTTT',
    ],
    buildings: [
      { id: 'windmill', x: 15, y: 1, w: 3, h: 3, kind: 'windmill' },
    ],
    crates: [
      { id: 'mill_barrel', x: 4, y: 9, style: 'barrel' },
    ],
    plates: [
      {
        id: 'mill_plate',
        x: 6,
        y: 9,
        linkedFlag: 'mill_bridge_open',
        label: 'Bridge Winch Plate',
      },
    ],
    gates: [
      {
        id: 'mill_gate',
        x: 8,
        y: 6,
        w: 1,
        h: 2,
        openWhenFlag: 'mill_bridge_open',
        style: 'wood',
        lockedHint: 'Roll the flour barrel onto the dock switch to lower the bridge gate!',
      },
      {
        id: 'mill_charm_gate',
        x: 13,
        y: 3,
        w: 1,
        h: 1,
        openWhenFlag: 'recipe_sunglow_key',
        style: 'wood',
        lockedHint: 'Bram keeps a lucky Whisk Charm inside. Brew the Sun-Glow Alchemy Key first!',
      },
    ],
    lanterns: [
      { id: 'om_l1', x: 11, y: 5, litWhenFlag: 'recipe_sunglow_key' },
      { id: 'om_l2', x: 11, y: 8, litWhenFlag: 'recipe_sunglow_key' },
      { id: 'om_l3', x: 7, y: 5, litWhenFlag: 'festival_complete' },
    ],
    pickups: [
      { id: 'om_crystal_1', x: 14, y: 8, kind: 'herb', ingredient: 'river_crystal' },
      { id: 'om_spice_1', x: 17, y: 9, kind: 'herb', ingredient: 'ember_spice' },
      { id: 'om_spice_2', x: 13, y: 10, kind: 'herb', ingredient: 'ember_spice' },
      { id: 'om_crystal_2', x: 17, y: 5, kind: 'herb', ingredient: 'river_crystal' },
      {
        id: 'om_whisk_relic',
        x: 13,
        y: 2,
        kind: 'relic',
        relic: 'whisk_charm',
        visibleWhenFlag: 'recipe_sunglow_key',
      },
    ],
    stations: [
      {
        id: 'mill_alembic',
        x: 15,
        y: 6,
        kind: 'alembic',
        label: 'Brew Key',
        recipeId: 'sunglow_key',
      },
      {
        id: 'om_signpost',
        x: 5,
        y: 5,
        kind: 'signpost',
        label: 'Read Sign',
        signText: [
          'Dock Winch: Roll the flour barrel East onto the stone switch to open the bridge gate.',
          'Gather River Crystal & Ember Spice on the far bank to brew the Sun-Glow Alchemy Key.',
        ],
      },
    ],
    npcs: [
      { id: 'miller_bram', name: 'Miller Bram', role: 'Windmill Keeper', x: 14, y: 5, sprite: 'miller' },
    ],
    exits: [
      { x: 0, y: 6, w: 1, h: 2, toZone: 'village_square', spawnX: 18, spawnY: 6, spawnDir: 'left' },
    ],
  },

  sunbeam_shrine: {
    id: 'sunbeam_shrine',
    name: 'Sunbeam Shrine',
    subtitle: 'Lantern Terrace & Secret Glade',
    width: 20,
    height: 14,
    grid: [
      'TTTTTTTTTTTTTTTTTTTT',
      'TTSSSSSS====SSSSPPPT',
      'TS,,cccc====ccccP,,T',
      'TS,cccccccccccccP,,T',
      'TS,cccccccccccc=p,,T',
      'TS,cccccccccccccP,,T',
      'TS,,cccc====ccccPPPT',
      'TS,,,..p====p..,,,,T',
      'T,,,,..p.pp.p..,,,,T',
      'T,,,...p.pp.p..,,,,T',
      'T,,....pppppp..,,,,T',
      'T,.,...,,pp,,..,,.,T',
      'T,.,.,,..pp..,,.,.,T',
      'TTTTTTTTTppTTTTTTTTT',
    ],
    buildings: [
      { id: 'shrine_arch', x: 8, y: 1, w: 4, h: 2, kind: 'shrine_arch' },
    ],
    crates: [],
    plates: [],
    gates: [],
    lanterns: [
      { id: 'sh_l1', x: 6, y: 3, litWhenFlag: 'festival_complete' },
      { id: 'sh_l2', x: 13, y: 3, litWhenFlag: 'festival_complete' },
      { id: 'sh_l3', x: 6, y: 6, litWhenFlag: 'festival_complete' },
      { id: 'sh_l4', x: 13, y: 6, litWhenFlag: 'festival_complete' },
      { id: 'sh_l5', x: 16, y: 2, litWhenFlag: 'recipe_master_rush' },
      { id: 'sh_l6', x: 18, y: 5, litWhenFlag: 'recipe_master_rush' },
    ],
    pickups: [
      { id: 'sh_star_1', x: 4, y: 8, kind: 'herb', ingredient: 'star_blossom' },
      { id: 'sh_star_2', x: 13, y: 8, kind: 'herb', ingredient: 'star_blossom' },
      { id: 'sh_coin_glade', x: 18, y: 2, kind: 'coin', amount: 40 },
    ],
    stations: [
      {
        id: 'shrine_basin',
        x: 9,
        y: 4,
        kind: 'shrine_basin',
        label: 'Brew Elixir',
        recipeId: 'festival_elixir',
      },
      {
        id: 'secret_glade_cauldron',
        x: 17,
        y: 4,
        kind: 'master_cauldron',
        label: 'Bonus Rush',
        recipeId: 'master_rush',
      },
      {
        id: 'sh_signpost',
        x: 7,
        y: 8,
        kind: 'signpost',
        label: 'Read Sign',
        signText: [
          'Harvest Night Shrine: Brew Festival Star Elixir in the center basin to ignite the lanterns.',
          'East Pine Gap: A Secret Glade holds the Master Apothecary Rush for extra stars!',
        ],
      },
    ],
    npcs: [
      { id: 'shrine_elder', name: 'Elder Rowan', role: 'Harvest Host', x: 11, y: 4, sprite: 'elder' },
    ],
    exits: [
      { x: 9, y: 13, w: 2, h: 1, toZone: 'village_square', spawnX: 9, spawnY: 1, spawnDir: 'down' },
    ],
  },
};

export function getNpcDialog(npc: NpcDef, state: SaveState): {
  lines: string[];
  actionLabel?: string;
  onCompleteAction?: 'open_recipe_book' | 'launch_recipe' | 'show_victory';
  recipeId?: RecipeId;
} {
  if (npc.id === 'elder_rowan') {
    if (state.festivalComplete) {
      return {
        lines: [
          'Look at those warm lanterns glowing over Briarbrook! Harvest Night is saved thanks to you.',
          'Feel free to roam, collect relics, or replay the Secret Glade bonus cauldron for 3 stars!',
        ],
      };
    }
    if (!state.craftedRecipes.includes('hearthfire_salve')) {
      return {
        lines: [
          'Evening approaches, young apothecary! Our village hearths need a fresh batch of Hearthfire Salve.',
          'Gather a Sunberry and Wild Honey right here in the square, then brew at your cauldron beside the cottage!',
        ],
      };
    }
    if (!state.craftedRecipes.includes('sunglow_key')) {
      return {
        lines: [
          'Lovely scent! The square lanterns are already glowing warm.',
          'Next, visit Herb Meadow (West) for a time-slowing relic, and Old Mill Creek (East) to brew the Sun-Glow Alchemy Key.',
        ],
      };
    }
    return {
      lines: [
        'You forged the Sun-Glow Alchemy Key! The northern gate to Sunbeam Shrine stands wide open.',
        'Head north and brew the Festival Star Elixir before dusk settles!',
      ],
    };
  }

  if (npc.id === 'baker_pip') {
    if (state.flags.sq_oven_solved) {
      return {
        lines: [
          'Whew, the flue is clear and the loaves are golden again! Take the coins and fresh Sunberry by my wall.',
        ],
      };
    }
    return {
      lines: [
        'Oh crumbs! My bakery vent switch is right over there on the east stone plate.',
        'Could you shove that wooden crate onto the plate for me? There’s a shiny reward in it for you!',
      ],
    };
  }

  if (npc.id === 'gardener_tessa') {
    if (state.craftedRecipes.includes('dewdrop_tonic')) {
      return {
        lines: [
          'The sunflower hedge parted right on cue! Did you grab my grandfather’s Brass Hourglass from the alcove?',
          'It slows the brewing timer by 8 full seconds—handy for tricky recipes!',
        ],
      };
    }
    if (state.flags.meadow_gate_open) {
      return {
        lines: [
          'Nice push! The berry gate is open now. Grab a Moonleaf inside and brew Dewdrop Growth Tonic at my cauldron!',
        ],
      };
    }
    return {
      lines: [
        'Welcome to Herb Meadow! Push the garden crate right onto the stone switch to pop open the berry patch gate.',
        'Once you have Moonleaf and a Sunberry, brew Dewdrop Growth Tonic to reveal a secret relic behind the sunflowers!',
      ],
    };
  }

  if (npc.id === 'miller_bram') {
    if (state.craftedRecipes.includes('sunglow_key')) {
      return {
        lines: [
          'A gleaming Sun-Glow Key! The shrine gate north of the square will swing open at your touch.',
          'And I unlocked my Whisk Charm just north of me—it puts a free Line Whisk on every alchemy board!',
        ],
      };
    }
    return {
      lines: [
        'Fine work clearing the creek bridge! Grab River Crystal and Ember Spice along the bank.',
        'Use my Millside Alembic to brew the Sun-Glow Alchemy Key and light up the Harvest Shrine.',
      ],
    };
  }

  if (npc.id === 'shrine_elder') {
    if (state.festivalComplete) {
      return {
        lines: [
          'What a radiant Harvest Night! Try the Master Apothecary Rush tucked in the pine gap to the east for extra stars.',
        ],
      };
    }
    return {
      lines: [
        'Gather a Star Blossom nearby—alongside River Crystal and Moonleaf—then brew the Festival Star Elixir in the basin.',
        'Match next to corked jam jars to crack them open before the timer runs out!',
      ],
    };
  }

  return { lines: ['Lovely weather for brewing in Briarbrook!'] };
}

export function getActiveObjective(state: SaveState): string {
  if (state.festivalComplete) {
    return 'Harvest Night lit! Explore or replay Bonus Rush';
  }
  if (!state.craftedRecipes.includes('hearthfire_salve')) {
    const hasBerry = state.herbs.sunberry >= 1;
    const hasHoney = state.herbs.wild_honey >= 1;
    if (hasBerry && hasHoney) return 'Brew Hearthfire Salve at the cauldron';
    const need: string[] = [];
    if (!hasBerry) need.push('Sunberry');
    if (!hasHoney) need.push('Wild Honey');
    return `Gather ${need.join(' & ')} in Village Square`;
  }
  if (!state.craftedRecipes.includes('sunglow_key')) {
    const hasCrystal = state.herbs.river_crystal >= 1;
    const hasSpice = state.herbs.ember_spice >= 1;
    if (hasCrystal && hasSpice) return 'Brew Sun-Glow Key at Old Mill Creek';
    if (!state.craftedRecipes.includes('dewdrop_tonic')) {
      return 'Visit Herb Meadow (W) or Old Mill Creek (E)';
    }
    return 'Gather River Crystal & Ember Spice (East)';
  }
  if (state.zone !== 'sunbeam_shrine') {
    return 'Head north to Sunbeam Shrine';
  }
  const hasStar = state.herbs.star_blossom >= 1;
  if (!hasStar) return 'Gather Star Blossom at the shrine';
  return 'Brew Festival Star Elixir in the basin';
}

export function hasIngredientsForRecipe(state: SaveState, recipeId: RecipeId): boolean {
  const recipe = RECIPES[recipeId];
  return Object.entries(recipe.requiredHerbs).every(([id, count]) => {
    return (state.herbs[id as IngredientId] ?? 0) >= (count ?? 0);
  });
}

export function isRecipeUnlocked(state: SaveState, recipeId: RecipeId): boolean {
  if (state.craftedRecipes.includes(recipeId)) return true;
  if (recipeId === 'master_rush') {
    return state.craftedRecipes.includes('hearthfire_salve') || state.zone === 'sunbeam_shrine';
  }
  return hasIngredientsForRecipe(state, recipeId);
}
