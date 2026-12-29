export type Language = 'id' | 'en' | 'ja-ro';

export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'DIALOG'
  | 'MATCH3'
  | 'SATCHEL'
  | 'PAUSED'
  | 'VICTORY';

export type RegionId =
  | 'village_square'
  | 'player_homestead'
  | 'herb_meadow'
  | 'old_mill_creek'
  | 'sunbeam_shrine'
  | 'whispering_pinewood'
  | 'homestead_int';

// Legacy alias kept for v1 save migration compatibility
export type ZoneId =
  | 'village_square'
  | 'herb_meadow'
  | 'old_mill_creek'
  | 'sunbeam_shrine';

export type MapScope = 'overworld' | 'homestead_int';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type IngredientId =
  | 'sunberry'
  | 'moonleaf'
  | 'wild_honey'
  | 'river_crystal'
  | 'ember_spice'
  | 'star_blossom';

export type MaterialId =
  | 'wood'
  | 'stone'
  | 'clay'
  | 'glass_shard'
  | 'iron_hinge';

export type ToolId = 'hand' | 'axe' | 'pickaxe' | 'watering_can';

export type FurnitureId =
  | 'wooden_bed'
  | 'alchemy_table'
  | 'herb_rack'
  | 'bakery_oven'
  | 'garden_lantern'
  | 'planter_box'
  | 'stone_path'
  | 'wood_fence'
  | 'crystal_prism'
  | 'cozy_rug';

export type RecipeId =
  | 'hearthfire_salve'
  | 'dewdrop_tonic'
  | 'sunglow_key'
  | 'festival_elixir'
  | 'master_rush';

export type RelicId = 'brass_hourglass' | 'whisk_charm';

export type TileChar =
  | '.' // grass
  | ',' // wildflower grass
  | 'p' // dirt path
  | 'c' // cobblestone
  | 'w' // water (solid)
  | 'b' // wooden bridge
  | 'T' // oak tree (solid)
  | 'P' // pine tree (solid)
  | 'H' // hedge (solid)
  | 'S' // stone ruin wall (solid)
  | 'F' // wooden fence (solid)
  | 'd' // wooden dock
  | 'f' // tilled soil
  | '=' // stone steps
  | 'I' // interior wood floor
  | 'W' // interior wood wall (solid)
  | 'R' // rug / mat
  | 'm' // mossy forest floor (pinewood)
  | 'k'; // dry channel bed (becomes walkable when sluice drains or bridge appears)

export interface IngredientDef {
  id: IngredientId;
  name: string;
  color: string;
  accent: string;
  dark: string;
  hint: string;
}

export interface MaterialDef {
  id: MaterialId;
  color: string;
  accent: string;
  dark: string;
  price: number;
}

export interface FurnitureDef {
  id: FurnitureId;
  category: 'furniture' | 'garden' | 'decor';
  allowedScopes: Array<'homestead_ext' | 'homestead_int'>;
  walkable?: boolean;
  blocksPlacement?: boolean;
  cost: Partial<Record<MaterialId | IngredientId, number>>;
  coinCost?: number;
  lightRadius?: number;
  buff?: {
    bonusBrewSeconds?: number;
    scoreBonusPct?: number;
    doubleHarvestPct?: number;
  };
  unlockByFlag?: string;
}

export interface PlacedItem {
  instanceId: string;
  furnitureId: FurnitureId;
  x: number;
  y: number;
  rotation: 0 | 1 | 2 | 3;
  mapScope: 'homestead_ext' | 'homestead_int';
}

export interface CropPlot {
  x: number;
  y: number;
  seedId: IngredientId | null;
  growthStage: 0 | 1 | 2 | 3; // 3 = ready to harvest
  watered: boolean;
}

export interface ResourceNodeDef {
  id: string;
  regionId: RegionId;
  kind: 'tree_stump' | 'pine_log' | 'stone_rock' | 'crystal_rock' | 'clay_mound';
  x: number;
  y: number;
  drops: Array<{ material: MaterialId; amount: number; chance?: number }>;
  requiredTool: ToolId;
  maxHp: number;
}

export interface NpcScheduleSlot {
  startHour: number;
  endHour: number;
  regionId: RegionId;
  x: number;
  y: number;
  activity: 'idle' | 'working' | 'wandering' | 'visiting';
  requiresFlag?: string;
  minAffinity?: number;
}

export interface NpcRelationState {
  npcId: string;
  affinity: number; // 0..100
  talkedToday: boolean;
  giftedToday: boolean;
}

export type PuzzleType =
  | 'crate_plate'
  | 'torch_sequence'
  | 'sun_mirror'
  | 'sluice_gate'
  | 'chime_stone';

export interface PuzzleEntity {
  id: string;
  type: PuzzleType;
  regionId: RegionId;
  x: number;
  y: number;
  state: number; // 0/1 lit/active, or rotation 0..3 for mirror
  order?: number; // 1..4 for torch_sequence / chime_stone
  linkedFlag: string;
}

export interface HouseBuffs {
  bonusBrewSeconds: number;
  scoreBonusPct: number;
  startingWhisk: number;
  doubleHarvestChance: number;
}

export interface HouseState {
  level: 1 | 2 | 3;
  exteriorPlaced: PlacedItem[];
  interiorPlaced: PlacedItem[];
  crops: CropPlot[];
  activeBuffs: HouseBuffs;
}

export interface WorldTimeState {
  day: number;
  hour: number; // 0..23
  minute: number; // 0..59
  paused: boolean;
}

export interface RelicDef {
  id: RelicId;
  name: string;
  effect: string;
  description: string;
}

export interface RecipeGoal {
  ingredient: IngredientId;
  target: number;
}

export interface RecipeDef {
  id: RecipeId;
  name: string;
  shortTag: string;
  description: string;
  rewardLabel: string;
  durationSec: number;
  requiredHerbs: Partial<Record<IngredientId, number>>;
  ingredients: IngredientId[];
  goals: RecipeGoal[];
  lockedCells?: Array<{ r: number; c: number; hp: number }>;
  starThresholds: [number, number, number];
  isBonus?: boolean;
  coinReward: number;
}

export interface CrateDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  style: 'crate' | 'barrel';
}

export interface PlateDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  linkedFlag: string;
  label: string;
}

export interface GateDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  w: number;
  h: number;
  openWhenFlag: string;
  style: 'wood' | 'iron' | 'hedge';
  lockedHint: string;
}

export interface LanternDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  litWhenFlag?: string; // undefined = always lit at dusk/night
}

export interface PickupDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  kind: 'herb' | 'relic' | 'coin' | 'material' | 'bread' | 'toolbox';
  ingredient?: IngredientId;
  material?: MaterialId;
  relic?: RelicId;
  amount?: number;
  visibleWhenFlag?: string;
}

export interface StationDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  kind:
    | 'cauldron'
    | 'alembic'
    | 'shrine_basin'
    | 'master_cauldron'
    | 'signpost'
    | 'notice_board'
    | 'house_door'
    | 'house_exit'
    | 'house_sign'
    | 'campfire'
    | 'mirror_receptor';
  label: string;
  recipeId?: RecipeId;
  signText?: string[];
}

export interface BuildingDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  w: number;
  h: number;
  kind:
    | 'apothecary'
    | 'bakery'
    | 'greenhouse'
    | 'windmill'
    | 'fountain'
    | 'shrine_arch'
    | 'player_house'
    | 'echo_well'
    | 'mirror_pedestal';
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  sprite: 'elder' | 'baker' | 'gardener' | 'miller' | 'explorer';
  favoriteGifts: Array<IngredientId | 'bread'>;
  schedule: NpcScheduleSlot[];
}

export interface RegionBounds {
  id: RegionId;
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  subtitle: string;
}

export interface WorldMapDef {
  width: number;
  height: number;
  grid: string[];
  regions: RegionBounds[];
  buildings: BuildingDef[];
  crates: CrateDef[];
  plates: PlateDef[];
  gates: GateDef[];
  lanterns: LanternDef[];
  pickups: PickupDef[];
  stations: StationDef[];
  resources: ResourceNodeDef[];
  puzzles: PuzzleEntity[];
  npcs: NpcDef[];
  buildZone: { x: number; y: number; w: number; h: number };
}

export interface DialogChoice {
  label: string;
  tone?: 'default' | 'primary' | 'amber' | 'green';
  onSelect: () => void;
}

export interface DialogPayload {
  speaker: string;
  role?: string;
  npcId?: string;
  lines: string[];
  affinity?: number;
  choices?: DialogChoice[];
  actionLabel?: string;
  onCompleteAction?: 'open_recipe_book' | 'launch_recipe' | 'show_victory';
  recipeId?: RecipeId;
}

export interface ToastItem {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warn';
}

export interface QuestDef {
  id: string;
  category: 'main' | 'side';
  giverNpcId?: string;
  isComplete: (state: SaveState) => boolean;
  progressText?: (state: SaveState, lang: Language) => string;
}

export interface SaveStateV1 {
  version: 1;
  language: Language;
  zone: ZoneId;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  herbs: Record<IngredientId, number>;
  relics: RelicId[];
  craftedRecipes: RecipeId[];
  bestScores: Partial<Record<RecipeId, number>>;
  stars: Partial<Record<RecipeId, number>>;
  coins: number;
  flags: Record<string, boolean>;
  collectedPickups: string[];
  cratePositions: Record<string, { x: number; y: number }>;
  muted: boolean;
  festivalComplete: boolean;
}

export interface SaveState {
  version: 2;
  language: Language;
  mapScope: MapScope;
  zone: RegionId;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  // Saved outdoor position when stepping inside the cottage
  overworldReturnX: number;
  overworldReturnY: number;
  herbs: Record<IngredientId, number>;
  materials: Record<MaterialId, number>;
  seeds: Record<IngredientId, number>;
  bread: number;
  stamina: number;
  maxStamina: number;
  activeTool: ToolId;
  relics: RelicId[];
  craftedRecipes: RecipeId[];
  bestScores: Partial<Record<RecipeId, number>>;
  stars: Partial<Record<RecipeId, number>>;
  coins: number;
  flags: Record<string, boolean>;
  collectedPickups: string[];
  cratePositions: Record<string, { x: number; y: number }>;
  harvestedNodes: Record<string, number>; // nodeId -> remaining HP (0 = depleted until next day)
  puzzleStates: Record<string, number>; // puzzleId -> state
  torchOrderBuffer: number[]; // tracks sequence pressed in sunbeam shrine
  chimeOrderBuffer: number[]; // tracks sequence pressed in pinewood
  npcRelations: Record<string, NpcRelationState>;
  worldTime: WorldTimeState;
  house: HouseState;
  muted: boolean;
  festivalComplete: boolean;
}

// Match-3 types
export type SpecialType = 'none' | 'row_whisk' | 'col_whisk' | 'star_essence';

export interface Match3Cell {
  id: number;
  ingredient: IngredientId;
  special: SpecialType;
  jarHp: number; // 0 = clean, 1..2 = corked jam jar blocker
  clearing?: boolean;
  isNew?: boolean;
}

export interface Match3Result {
  recipeId: RecipeId;
  won: boolean;
  score: number;
  stars: number;
  timeRemaining: number;
  goalsProgress: Record<IngredientId, number>;
}
