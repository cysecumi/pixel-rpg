export type Language = 'id' | 'en' | 'ja-ro';

export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'DIALOG'
  | 'MATCH3'
  | 'SATCHEL'
  | 'FAST_TRAVEL'
  | 'WORLD_MAP'
  | 'FERRY'
  | 'MERCHANT'
  | 'CITY_SHOP'
  | 'PAUSED'
  | 'VICTORY';

export type RegionId =
  | 'village_square'
  | 'player_homestead'
  | 'herb_meadow'
  | 'old_mill_creek'
  | 'sunbeam_shrine'
  | 'whispering_pinewood'
  | 'royal_city'
  | 'deep_forest'
  | 'sunlit_harbor'
  | 'crystal_mine'
  | 'sakura_springs'
  | 'amethyst_ridge'
  | 'snow_peaks'
  | 'sky_rift_river'
  | 'caldera_lake'
  | 'frostbloom_glade'
  | 'secret_isles'
  | 'homestead_int';

export type SectorId =
  | 'sector_heartland'
  | 'sector_amethyst'
  | 'sector_highlands'
  | 'sector_amberwood'
  | 'sector_frostbloom'
  | 'sector_archipelago';

export interface ChunkCoord {
  cx: number;
  cy: number;
}

export interface SectorDef {
  id: SectorId;
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  regions: RegionId[];
  ambientHex: string;
  fogHex: string;
  ferryHub?: { x: number; y: number };
  waystoneRegion: RegionId;
}

// Legacy alias kept for v1 save migration compatibility
export type ZoneId =
  | 'village_square'
  | 'herb_meadow'
  | 'old_mill_creek'
  | 'sunbeam_shrine';

export type MapScope = 'overworld' | 'homestead_int' | 'building_int' | 'dungeon';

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
  | 'u' // royal city cream/marble paving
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
  | 'm' // mossy forest floor (pinewood/deep forest)
  | 'k' // dry channel bed
  | 's' // coastal beach sand
  | 'o' // deep ocean water (solid)
  | 'K' // highland cliff rock (solid)
  | 'h' // hot spring mineral water (solid)
  | 'A' // sakura cherry-blossom tree (solid)
  | 'q' // crystal mine quartz stone floor
  | 't' // sakura terrace wood/stone paving
  | 'v' // amethyst north violet turf
  | 'g' // ironcrag highland grey rock floor
  | 'n' // mountain peak snow
  | 'i' // frostbloom cyan ice turf
  | 'r'; // amberwood autumn red-orange turf

export type NpcSpriteRole =
  | 'elder'
  | 'baker'
  | 'gardener'
  | 'miller'
  | 'explorer'
  | 'guard'
  | 'florist'
  | 'smith'
  | 'bard'
  | 'ranger'
  | 'merchant'
  | 'captain'
  | 'miner'
  | 'shrine_keeper';

export type EmoteType = 'heart' | 'music' | 'spark' | 'question' | 'coin' | 'leaf';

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
  stackable?: boolean;
  stackHeight?: number;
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
  yLevel?: number;
  mapScope: 'homestead_ext' | 'homestead_int';
}

export interface CropPlot {
  x: number;
  y: number;
  seedId: IngredientId | null;
  growthStage: 0 | 1 | 2 | 3;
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
  wanderRadius?: number;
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
  state: number;
  order?: number;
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

export interface MerchantStockItem {
  id: string;
  kind: 'herb' | 'material' | 'seed' | 'bread' | 'coins_bundle';
  itemId?: IngredientId | MaterialId;
  amount: number;
  price: number;
  stock: number;
  rare?: boolean;
}

export interface MerchantEventState {
  day: number;
  active: boolean;
  regionId: RegionId;
  x: number;
  y: number;
  startHour: number;
  endHour: number;
  stock: MerchantStockItem[];
}

export type CityShopId = 'city_herbs' | 'city_materials' | 'city_seeds' | 'city_bakery';

export interface CityShopItem {
  id: string;
  kind: 'herb' | 'material' | 'seed' | 'bread';
  itemId?: IngredientId | MaterialId;
  amount: number;
  price: number;
  dailyStock: number;
}

export interface CityShopDef {
  id: CityShopId;
  x: number;
  y: number;
  stallBuildingId: string;
  keeperRole: NpcSpriteRole;
  accentColor: string;
  buyItems: CityShopItem[];
  acceptsHerbs: IngredientId[];
  acceptsMaterials: MaterialId[];
}

export interface WaystoneDef {
  id: string;
  regionId: RegionId;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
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

export interface BossModeConfig {
  name: string;
  maxHp: number;
  shieldElement: IngredientId;
  turnAttackInterval: number;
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
  bossMode?: BossModeConfig;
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
  litWhenFlag?: string;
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
    | 'mirror_receptor'
    | 'waystone'
    | 'royal_banner'
    | 'city_shop'
    | 'hot_spring'
    | 'lighthouse'
    | 'mine_arch'
    | 'torii_gate'
    | 'sailboat'
    | 'ferry_dock'
    | 'dungeon_portal';
  label: string;
  recipeId?: RecipeId;
  shopId?: CityShopId;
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
    | 'mirror_pedestal'
    | 'castle_keep'
    | 'clock_tower'
    | 'guild_hall'
    | 'royal_fountain'
    | 'market_stall_red'
    | 'market_stall_blue'
    | 'market_stall_gold'
    | 'ranger_cabin'
    | 'half_timber_house_terracotta'
    | 'half_timber_house_slate'
    | 'stone_arch_bridge'
    | 'cathedral_facade'
    | 'forge_foundry'
    | 'crystal_fountain'
    | 'bastion_wall_tower'
    | 'merchant_wagon';
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  sprite: NpcSpriteRole;
  favoriteGifts: Array<IngredientId | 'bread'>;
  schedule: NpcScheduleSlot[];
  ambientLines?: Record<Language, string[]>;
  isCitizen?: boolean; // extra ambient city/forest NPC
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
  waystones: WaystoneDef[];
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

export type MapMarkerIcon = 'star' | 'home' | 'quest' | 'danger' | 'herb' | 'fish';

export interface MapMarker {
  id: string;
  x: number;
  y: number;
  label: string;
  icon: MapMarkerIcon;
  color: string;
}

export interface SaveStateV2 {
  version: 2;
  language: Language;
  mapScope: MapScope;
  zone: RegionId;
  playerX: number;
  playerY: number;
  playerDir: Direction;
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
  harvestedNodes: Record<string, number>;
  puzzleStates: Record<string, number>;
  torchOrderBuffer: number[];
  chimeOrderBuffer: number[];
  npcRelations: Record<string, NpcRelationState>;
  worldTime: WorldTimeState;
  house: HouseState;
  muted: boolean;
  festivalComplete: boolean;
}

export interface SaveStateV3 {
  version: 3;
  language: Language;
  mapScope: MapScope;
  zone: RegionId;
  activeBuildingId?: string;
  activeDungeonRoomId?: string;
  overworldReturnZone?: RegionId;
  playerX: number;
  playerY: number;
  playerDir: Direction;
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
  harvestedNodes: Record<string, number>;
  puzzleStates: Record<string, number>;
  torchOrderBuffer: number[];
  chimeOrderBuffer: number[];
  npcRelations: Record<string, NpcRelationState>;
  worldTime: WorldTimeState;
  house: HouseState;
  unlockedWaystones: RegionId[];
  merchant: MerchantEventState;
  cityShopStocks: Record<CityShopId, Record<string, number>>;
  muted: boolean;
  festivalComplete: boolean;
  mapMarkers?: MapMarker[];
  houseTier?: 1 | 2 | 3;
}

export interface SaveState extends Omit<SaveStateV3, 'version'> {
  version: 4;
  mapMarkers: MapMarker[];
  houseTier?: 1 | 2 | 3;
}

// Match-3 types
export type SpecialType = 'none' | 'row_whisk' | 'col_whisk' | 'star_essence';

export interface Match3Cell {
  id: number;
  ingredient: IngredientId;
  special: SpecialType;
  jarHp: number;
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
  isBoss?: boolean;
  bossDefeated?: boolean;
}
