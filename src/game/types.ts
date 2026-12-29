export type Language = 'id' | 'en' | 'ja-ro';

export type GameScreen =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'DIALOG'
  | 'MATCH3'
  | 'SATCHEL'
  | 'PAUSED'
  | 'VICTORY';

export type ZoneId =
  | 'village_square'
  | 'herb_meadow'
  | 'old_mill_creek'
  | 'sunbeam_shrine';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type IngredientId =
  | 'sunberry'
  | 'moonleaf'
  | 'wild_honey'
  | 'river_crystal'
  | 'ember_spice'
  | 'star_blossom';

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
  | '='; // stone steps

export interface IngredientDef {
  id: IngredientId;
  name: string;
  color: string;
  accent: string;
  dark: string;
  hint: string;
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
  x: number;
  y: number;
  style: 'crate' | 'barrel';
}

export interface PlateDef {
  id: string;
  x: number;
  y: number;
  linkedFlag: string;
  label: string;
}

export interface GateDef {
  id: string;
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
  x: number;
  y: number;
  litWhenFlag?: string;
}

export interface PickupDef {
  id: string;
  x: number;
  y: number;
  kind: 'herb' | 'relic' | 'coin';
  ingredient?: IngredientId;
  relic?: RelicId;
  amount?: number;
  visibleWhenFlag?: string;
}

export interface StationDef {
  id: string;
  x: number;
  y: number;
  kind: 'cauldron' | 'alembic' | 'shrine_basin' | 'master_cauldron' | 'signpost';
  label: string;
  recipeId?: RecipeId;
  signText?: string[];
}

export interface BuildingDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'apothecary' | 'bakery' | 'greenhouse' | 'windmill' | 'fountain' | 'shrine_arch';
}

export interface ExitDef {
  x: number;
  y: number;
  w: number;
  h: number;
  toZone: ZoneId;
  spawnX: number;
  spawnY: number;
  spawnDir: Direction;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  sprite: 'elder' | 'baker' | 'gardener' | 'miller';
}

export interface ZoneDef {
  id: ZoneId;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  grid: string[]; // height strings of length width
  buildings: BuildingDef[];
  crates: CrateDef[];
  plates: PlateDef[];
  gates: GateDef[];
  lanterns: LanternDef[];
  pickups: PickupDef[];
  stations: StationDef[];
  npcs: NpcDef[];
  exits: ExitDef[];
}

export interface DialogPayload {
  speaker: string;
  role?: string;
  lines: string[];
  actionLabel?: string;
  onCompleteAction?: 'open_recipe_book' | 'launch_recipe' | 'show_victory';
  recipeId?: RecipeId;
}

export interface ToastItem {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'warn';
}

export interface SaveState {
  version: number;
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
