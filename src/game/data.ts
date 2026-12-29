import type {
  FurnitureDef,
  FurnitureId,
  HouseBuffs,
  IngredientDef,
  IngredientId,
  MaterialDef,
  MaterialId,
  NpcDef,
  NpcRelationState,
  QuestDef,
  RecipeDef,
  RecipeId,
  RelicDef,
  RelicId,
  SaveState,
  ToolId,
} from './types';
import { WORLD_MAP } from './worldMap';

export const INGREDIENT_LIST: IngredientId[] = [
  'sunberry',
  'moonleaf',
  'wild_honey',
  'river_crystal',
  'ember_spice',
  'star_blossom',
];

export const MATERIAL_LIST: MaterialId[] = [
  'wood',
  'stone',
  'clay',
  'glass_shard',
  'iron_hinge',
];

export const TOOL_LIST: ToolId[] = ['hand', 'axe', 'pickaxe', 'watering_can'];

export const FURNITURE_LIST: FurnitureId[] = [
  'wooden_bed',
  'alchemy_table',
  'herb_rack',
  'bakery_oven',
  'planter_box',
  'garden_lantern',
  'crystal_prism',
  'stone_path',
  'wood_fence',
  'cozy_rug',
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
    hint: 'Found near trees in Village Square & Pinewood',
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

export const MATERIALS: Record<MaterialId, MaterialDef> = {
  wood: { id: 'wood', color: '#9c6639', accent: '#d19a66', dark: '#4d2f18', price: 8 },
  stone: { id: 'stone', color: '#8f9499', accent: '#c9cfd4', dark: '#464a4f', price: 10 },
  clay: { id: 'clay', color: '#b86a4b', accent: '#e09a7c', dark: '#61321f', price: 12 },
  glass_shard: { id: 'glass_shard', color: '#6ec0d9', accent: '#ccf5ff', dark: '#296578', price: 22 },
  iron_hinge: { id: 'iron_hinge', color: '#566270', accent: '#a8b6c7', dark: '#262d36', price: 28 },
};

export const FURNITURE: Record<FurnitureId, FurnitureDef> = {
  wooden_bed: {
    id: 'wooden_bed',
    category: 'furniture',
    allowedScopes: ['homestead_int'],
    blocksPlacement: true,
    cost: { wood: 10, clay: 3 },
  },
  alchemy_table: {
    id: 'alchemy_table',
    category: 'furniture',
    allowedScopes: ['homestead_int', 'homestead_ext'],
    blocksPlacement: true,
    cost: { wood: 12, stone: 8, river_crystal: 1 },
  },
  herb_rack: {
    id: 'herb_rack',
    category: 'furniture',
    allowedScopes: ['homestead_int', 'homestead_ext'],
    blocksPlacement: true,
    cost: { wood: 8, glass_shard: 2 },
    buff: { bonusBrewSeconds: 4 },
  },
  bakery_oven: {
    id: 'bakery_oven',
    category: 'furniture',
    allowedScopes: ['homestead_int', 'homestead_ext'],
    blocksPlacement: true,
    cost: { stone: 12, clay: 6, ember_spice: 1 },
  },
  planter_box: {
    id: 'planter_box',
    category: 'garden',
    allowedScopes: ['homestead_ext'],
    walkable: true,
    cost: { wood: 5, clay: 2 },
  },
  garden_lantern: {
    id: 'garden_lantern',
    category: 'decor',
    allowedScopes: ['homestead_ext', 'homestead_int'],
    blocksPlacement: true,
    lightRadius: 46,
    cost: { wood: 4, iron_hinge: 1 },
  },
  crystal_prism: {
    id: 'crystal_prism',
    category: 'decor',
    allowedScopes: ['homestead_ext', 'homestead_int'],
    blocksPlacement: true,
    lightRadius: 34,
    cost: { stone: 6, river_crystal: 2, glass_shard: 2 },
    buff: { scoreBonusPct: 10 },
  },
  stone_path: {
    id: 'stone_path',
    category: 'decor',
    allowedScopes: ['homestead_ext'],
    walkable: true,
    cost: { stone: 2 },
  },
  wood_fence: {
    id: 'wood_fence',
    category: 'decor',
    allowedScopes: ['homestead_ext'],
    blocksPlacement: true,
    cost: { wood: 2 },
  },
  cozy_rug: {
    id: 'cozy_rug',
    category: 'decor',
    allowedScopes: ['homestead_int'],
    walkable: true,
    cost: { wood: 3, clay: 2 },
  },
};

export const HOUSE_UPGRADES: Record<
  2 | 3,
  {
    cost: Partial<Record<MaterialId, number>>;
    coins: number;
    bonusBrewSeconds: number;
    doubleHarvestChance: number;
  }
> = {
  2: {
    cost: { wood: 18, stone: 12, clay: 6 },
    coins: 80,
    bonusBrewSeconds: 2,
    doubleHarvestChance: 0.15,
  },
  3: {
    cost: { wood: 28, stone: 20, clay: 10, glass_shard: 4, iron_hinge: 3 },
    coins: 160,
    bonusBrewSeconds: 4,
    doubleHarvestChance: 0.3,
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
    coinReward: 40,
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
    coinReward: 50,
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
    coinReward: 65,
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
    coinReward: 55,
  },
};

export function createDefaultRelations(): Record<string, NpcRelationState> {
  const rels: Record<string, NpcRelationState> = {};
  for (const npc of WORLD_MAP.npcs) {
    rels[npc.id] = {
      npcId: npc.id,
      affinity: 10,
      talkedToday: false,
      giftedToday: false,
    };
  }
  return rels;
}

export function createInitialSave(): SaveState {
  return {
    version: 2,
    language: 'id',
    mapScope: 'overworld',
    zone: 'village_square',
    playerX: 32,
    playerY: 23,
    playerDir: 'up',
    overworldReturnX: 10,
    overworldReturnY: 35,
    herbs: {
      sunberry: 0,
      moonleaf: 0,
      wild_honey: 0,
      river_crystal: 0,
      ember_spice: 0,
      star_blossom: 0,
    },
    materials: {
      wood: 6,
      stone: 4,
      clay: 2,
      glass_shard: 0,
      iron_hinge: 0,
    },
    seeds: {
      sunberry: 2,
      moonleaf: 1,
      wild_honey: 0,
      river_crystal: 0,
      ember_spice: 0,
      star_blossom: 0,
    },
    bread: 1,
    stamina: 100,
    maxStamina: 100,
    activeTool: 'hand',
    relics: [],
    craftedRecipes: [],
    bestScores: {},
    stars: {},
    coins: 25,
    flags: {},
    collectedPickups: [],
    cratePositions: {},
    harvestedNodes: {},
    puzzleStates: {
      hm_mirror_1: 1,
      hm_mirror_2: 0,
      om_sluice_lever: 0,
    },
    torchOrderBuffer: [],
    chimeOrderBuffer: [],
    npcRelations: createDefaultRelations(),
    worldTime: {
      day: 1,
      hour: 8,
      minute: 0,
      paused: false,
    },
    house: {
      level: 1,
      exteriorPlaced: [
        {
          instanceId: 'init_lantern',
          furnitureId: 'garden_lantern',
          x: 11,
          y: 34,
          rotation: 0,
          mapScope: 'homestead_ext',
        },
      ],
      interiorPlaced: [
        {
          instanceId: 'init_bed',
          furnitureId: 'wooden_bed',
          x: 2,
          y: 2,
          rotation: 0,
          mapScope: 'homestead_int',
        },
        {
          instanceId: 'init_table',
          furnitureId: 'alchemy_table',
          x: 8,
          y: 2,
          rotation: 0,
          mapScope: 'homestead_int',
        },
      ],
      crops: [
        { x: 19, y: 36, seedId: 'sunberry', growthStage: 1, watered: false },
        { x: 20, y: 36, seedId: 'moonleaf', growthStage: 0, watered: false },
      ],
      activeBuffs: {
        bonusBrewSeconds: 0,
        scoreBonusPct: 0,
        startingWhisk: 0,
        doubleHarvestChance: 0,
      },
    },
    muted: false,
    festivalComplete: false,
  };
}

export function computeHouseBuffs(save: SaveState): HouseBuffs {
  const placed = [...save.house.exteriorPlaced, ...save.house.interiorPlaced];
  let bonusBrewSeconds = save.house.level === 2 ? 2 : save.house.level === 3 ? 4 : 0;
  let scoreBonusPct = 0;
  let doubleHarvestChance = save.house.level === 2 ? 0.15 : save.house.level === 3 ? 0.3 : 0;
  let herbRacks = 0;
  let prisms = 0;

  for (const item of placed) {
    const def = FURNITURE[item.furnitureId];
    if (!def?.buff) continue;
    if (item.furnitureId === 'herb_rack' && herbRacks < 2) {
      bonusBrewSeconds += def.buff.bonusBrewSeconds ?? 0;
      herbRacks++;
    } else if (item.furnitureId === 'crystal_prism' && prisms < 2) {
      scoreBonusPct += def.buff.scoreBonusPct ?? 0;
      prisms++;
    }
  }

  return {
    bonusBrewSeconds,
    scoreBonusPct,
    startingWhisk: save.relics.includes('whisk_charm') ? 1 : 0,
    doubleHarvestChance,
  };
}

export function getTotalBrewBonusSeconds(save: SaveState): number {
  const hourglass = save.relics.includes('brass_hourglass') ? 8 : 0;
  return hourglass + computeHouseBuffs(save).bonusBrewSeconds;
}

export function getNpcPositionAtHour(
  npc: NpcDef,
  save: SaveState
): { x: number; y: number; regionId: string; activity: string } {
  const h = save.worldTime.hour;
  const rel = save.npcRelations[npc.id]?.affinity ?? 0;
  for (const slot of npc.schedule) {
    const inRange =
      slot.startHour <= slot.endHour
        ? h >= slot.startHour && h <= slot.endHour
        : h >= slot.startHour || h <= slot.endHour;
    if (!inRange) continue;
    if (slot.requiresFlag) {
      const ok = slot.requiresFlag.startsWith('recipe_')
        ? save.craftedRecipes.includes(slot.requiresFlag.replace('recipe_', '') as RecipeId)
        : Boolean(save.flags[slot.requiresFlag]);
      if (!ok) continue;
    }
    if (slot.minAffinity && rel < slot.minAffinity) continue;
    return { x: slot.x, y: slot.y, regionId: slot.regionId, activity: slot.activity };
  }
  return { x: npc.x, y: npc.y, regionId: npc.schedule[0]?.regionId ?? 'village_square', activity: 'idle' };
}

export function getAffinityHearts(affinity: number): number {
  return Math.max(0, Math.min(5, Math.floor(affinity / 20)));
}

export function canAffordFurniture(save: SaveState, id: FurnitureId): boolean {
  const def = FURNITURE[id];
  if (def.coinCost && save.coins < def.coinCost) return false;
  for (const [k, qty] of Object.entries(def.cost)) {
    const need = qty ?? 0;
    if (k in save.materials) {
      if ((save.materials[k as MaterialId] ?? 0) < need) return false;
    } else if (k in save.herbs) {
      if ((save.herbs[k as IngredientId] ?? 0) < need) return false;
    }
  }
  return true;
}

export function deductFurnitureCost(save: SaveState, id: FurnitureId): SaveState {
  const def = FURNITURE[id];
  const materials = { ...save.materials };
  const herbs = { ...save.herbs };
  let coins = save.coins - (def.coinCost ?? 0);
  if (coins < 0) coins = 0;

  for (const [k, qty] of Object.entries(def.cost)) {
    const need = qty ?? 0;
    if (k in materials) {
      materials[k as MaterialId] = Math.max(0, materials[k as MaterialId] - need);
    } else if (k in herbs) {
      herbs[k as IngredientId] = Math.max(0, herbs[k as IngredientId] - need);
    }
  }

  return { ...save, materials, herbs, coins };
}

export function canAffordHouseUpgrade(save: SaveState, nextLv: 2 | 3): { ok: boolean; coinCost: number } {
  const upg = HOUSE_UPGRADES[nextLv];
  const bramAff = save.npcRelations.miller_bram?.affinity ?? 0;
  const discount = bramAff >= 60 ? 0.8 : 1;
  const coinCost = Math.round(upg.coins * discount);
  if (save.coins < coinCost) return { ok: false, coinCost };
  for (const [mat, amt] of Object.entries(upg.cost) as Array<[MaterialId, number]>) {
    if ((save.materials[mat] ?? 0) < amt) return { ok: false, coinCost };
  }
  return { ok: true, coinCost };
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

export const QUESTS: QuestDef[] = [
  {
    id: 'mq_hearthfire',
    category: 'main',
    giverNpcId: 'elder_rowan',
    isComplete: (s) => s.craftedRecipes.includes('hearthfire_salve'),
  },
  {
    id: 'mq_sunglow',
    category: 'main',
    giverNpcId: 'miller_bram',
    isComplete: (s) => s.craftedRecipes.includes('sunglow_key'),
  },
  {
    id: 'mq_festival',
    category: 'main',
    giverNpcId: 'elder_rowan',
    isComplete: (s) => s.festivalComplete,
  },
  {
    id: 'sq_oven',
    category: 'side',
    giverNpcId: 'baker_pip',
    isComplete: (s) => Boolean(s.flags.sq_oven_solved),
  },
  {
    id: 'sq_meadow_mirror',
    category: 'side',
    giverNpcId: 'gardener_tessa',
    isComplete: (s) => Boolean(s.flags.meadow_mirror_solved),
  },
  {
    id: 'sq_mill_sluice',
    category: 'side',
    giverNpcId: 'miller_bram',
    isComplete: (s) => Boolean(s.flags.mill_sluice_open),
  },
  {
    id: 'sq_shrine_torches',
    category: 'side',
    giverNpcId: 'elder_rowan',
    isComplete: (s) => Boolean(s.flags.shrine_torches_solved),
  },
  {
    id: 'sq_pinewood_chimes',
    category: 'side',
    giverNpcId: 'kael_explorer',
    isComplete: (s) => Boolean(s.flags.pinewood_chimes_solved),
  },
  {
    id: 'sq_homestead_build',
    category: 'side',
    giverNpcId: 'miller_bram',
    isComplete: (s) => s.house.level >= 2,
    progressText: (s) => `Lv.${s.house.level}/2`,
  },
];

export function formatClock(hour: number, minute: number): string {
  const hh = String(Math.floor(hour) % 24).padStart(2, '0');
  const mm = String(Math.floor(minute) % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getTimePhase(hour: number): 'morning' | 'day' | 'dusk' | 'night' {
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}
