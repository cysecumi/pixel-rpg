import {
  computeHouseBuffs,
  createDefaultCityShopStocks,
  createDefaultRelations,
  createInitialSave,
  generateMerchantEvent,
} from './data';
import type { RegionId, SaveState, SaveStateV1, SaveStateV2, ZoneId } from './types';
import { REGION_SPAWNS } from './worldMap';

const STORAGE_KEY_V3 = 'hearth_and_mortar_save_v3';
const STORAGE_KEY_V2 = 'hearth_and_mortar_save_v2';
const STORAGE_KEY_V1 = 'hearth_and_mortar_save_v1';

const V1_ZONE_MAP: Record<ZoneId, RegionId> = {
  village_square: 'village_square',
  herb_meadow: 'herb_meadow',
  old_mill_creek: 'old_mill_creek',
  sunbeam_shrine: 'sunbeam_shrine',
};

function migrateV2ToV3(v2: SaveStateV2): SaveState {
  const base = createInitialSave();
  const validLang =
    v2.language === 'id' || v2.language === 'en' || v2.language === 'ja-ro'
      ? v2.language
      : base.language;
  const targetRegion: RegionId = v2.zone && v2.zone in REGION_SPAWNS ? v2.zone : 'village_square';
  const spawn = REGION_SPAWNS[targetRegion] ?? REGION_SPAWNS.village_square;

  const unlockedSet = new Set<RegionId>(['village_square', 'player_homestead', 'royal_city']);
  unlockedSet.add(targetRegion === 'homestead_int' ? 'player_homestead' : targetRegion);

  const day = v2.worldTime?.day ?? 1;
  const hour = v2.worldTime?.hour ?? 9;

  const migrated: SaveState = {
    ...base,
    version: 3,
    language: validLang,
    mapScope: 'overworld',
    zone: targetRegion === 'homestead_int' ? 'player_homestead' : targetRegion,
    playerX: spawn.x,
    playerY: spawn.y,
    playerDir: v2.playerDir ?? 'down',
    overworldReturnX: 13,
    overworldReturnY: 60,
    herbs: { ...base.herbs, ...(v2.herbs ?? {}) },
    materials: { ...base.materials, ...(v2.materials ?? {}) },
    seeds: { ...base.seeds, ...(v2.seeds ?? {}) },
    bread: typeof v2.bread === 'number' ? v2.bread : base.bread,
    stamina: typeof v2.stamina === 'number' ? v2.stamina : base.stamina,
    maxStamina: typeof v2.maxStamina === 'number' ? v2.maxStamina : base.maxStamina,
    activeTool: v2.activeTool ?? 'hand',
    relics: Array.isArray(v2.relics) ? v2.relics : [],
    craftedRecipes: Array.isArray(v2.craftedRecipes) ? v2.craftedRecipes : [],
    bestScores: { ...(v2.bestScores ?? {}) },
    stars: { ...(v2.stars ?? {}) },
    coins: typeof v2.coins === 'number' ? v2.coins : base.coins,
    flags: { ...base.flags, ...(v2.flags ?? {}) },
    collectedPickups: Array.isArray(v2.collectedPickups) ? v2.collectedPickups : [],
    cratePositions: {}, // Clean reset to fit 120×80 Grand Realm layout
    harvestedNodes: {},
    puzzleStates: { ...base.puzzleStates, ...(v2.puzzleStates ?? {}) },
    torchOrderBuffer: Array.isArray(v2.torchOrderBuffer) ? v2.torchOrderBuffer : [],
    chimeOrderBuffer: Array.isArray(v2.chimeOrderBuffer) ? v2.chimeOrderBuffer : [],
    npcRelations: {
      ...createDefaultRelations(),
      ...(v2.npcRelations ?? {}),
    },
    worldTime: {
      day,
      hour,
      minute: v2.worldTime?.minute ?? 0,
      paused: false,
    },
    house: {
      level: v2.house?.level === 2 || v2.house?.level === 3 ? v2.house.level : 1,
      exteriorPlaced: Array.isArray(v2.house?.exteriorPlaced)
        ? v2.house.exteriorPlaced.map((p) => ({ ...p, x: Math.min(30, Math.max(6, p.x + 3)), y: Math.min(70, Math.max(54, p.y + 25)) }))
        : base.house.exteriorPlaced,
      interiorPlaced: Array.isArray(v2.house?.interiorPlaced)
        ? v2.house.interiorPlaced
        : base.house.interiorPlaced,
      crops: base.house.crops,
      activeBuffs: base.house.activeBuffs,
    },
    unlockedWaystones: Array.from(unlockedSet),
    merchant: generateMerchantEvent(day, hour),
    muted: Boolean(v2.muted),
    festivalComplete: Boolean(v2.festivalComplete),
  };
  migrated.house.activeBuffs = computeHouseBuffs(migrated);
  return migrated;
}

function migrateV1ToV3(v1: SaveStateV1): SaveState {
  const base = createInitialSave();
  const region = V1_ZONE_MAP[v1.zone] ?? 'village_square';
  const spawn = REGION_SPAWNS[region];
  const validLang =
    v1.language === 'id' || v1.language === 'en' || v1.language === 'ja-ro'
      ? v1.language
      : base.language;

  const migrated: SaveState = {
    ...base,
    version: 3,
    language: validLang,
    zone: region,
    playerX: spawn.x,
    playerY: spawn.y,
    herbs: { ...base.herbs, ...(v1.herbs ?? {}) },
    relics: Array.isArray(v1.relics) ? v1.relics : [],
    craftedRecipes: Array.isArray(v1.craftedRecipes) ? v1.craftedRecipes : [],
    bestScores: { ...(v1.bestScores ?? {}) },
    stars: { ...(v1.stars ?? {}) },
    coins: typeof v1.coins === 'number' ? Math.max(base.coins, v1.coins) : base.coins,
    flags: { ...base.flags, ...(v1.flags ?? {}) },
    collectedPickups: Array.isArray(v1.collectedPickups) ? v1.collectedPickups : [],
    muted: Boolean(v1.muted),
    festivalComplete: Boolean(v1.festivalComplete),
  };
  migrated.house.activeBuffs = computeHouseBuffs(migrated);
  return migrated;
}

export function hasSavedGame(): boolean {
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<SaveState>;
      if (parsed.version === 3 && typeof parsed.zone === 'string') return true;
    }
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<SaveStateV2>;
      if (parsed.version === 2 && typeof parsed.zone === 'string') return true;
    }
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<SaveStateV1>;
      if (parsed.version === 1 && typeof parsed.zone === 'string') return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function loadSave(): SaveState | null {
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<SaveState>;
      if (parsed.version === 3 && typeof parsed.zone === 'string') {
        const base = createInitialSave();
        const validLang =
          parsed.language === 'id' || parsed.language === 'en' || parsed.language === 'ja-ro'
            ? parsed.language
            : base.language;
        const day = parsed.worldTime?.day ?? 1;
        const hour = parsed.worldTime?.hour ?? 9;
        const merged: SaveState = {
          ...base,
          ...parsed,
          version: 3,
          language: validLang,
          mapScope: parsed.mapScope === 'homestead_int' ? 'homestead_int' : 'overworld',
          herbs: { ...base.herbs, ...(parsed.herbs ?? {}) },
          materials: { ...base.materials, ...(parsed.materials ?? {}) },
          seeds: { ...base.seeds, ...(parsed.seeds ?? {}) },
          flags: { ...base.flags, ...(parsed.flags ?? {}) },
          bestScores: { ...(parsed.bestScores ?? {}) },
          stars: { ...(parsed.stars ?? {}) },
          cratePositions: { ...(parsed.cratePositions ?? {}) },
          harvestedNodes: { ...(parsed.harvestedNodes ?? {}) },
          puzzleStates: { ...base.puzzleStates, ...(parsed.puzzleStates ?? {}) },
          torchOrderBuffer: Array.isArray(parsed.torchOrderBuffer) ? parsed.torchOrderBuffer : [],
          chimeOrderBuffer: Array.isArray(parsed.chimeOrderBuffer) ? parsed.chimeOrderBuffer : [],
          npcRelations: {
            ...createDefaultRelations(),
            ...(parsed.npcRelations ?? {}),
          },
          worldTime: {
            ...base.worldTime,
            ...(parsed.worldTime ?? {}),
          },
          house: {
            level: parsed.house?.level === 2 || parsed.house?.level === 3 ? parsed.house.level : 1,
            exteriorPlaced: Array.isArray(parsed.house?.exteriorPlaced)
              ? parsed.house.exteriorPlaced
              : base.house.exteriorPlaced,
            interiorPlaced: Array.isArray(parsed.house?.interiorPlaced)
              ? parsed.house.interiorPlaced
              : base.house.interiorPlaced,
            crops: Array.isArray(parsed.house?.crops) ? parsed.house.crops : base.house.crops,
            activeBuffs: base.house.activeBuffs,
          },
          unlockedWaystones:
            Array.isArray(parsed.unlockedWaystones) && parsed.unlockedWaystones.length > 0
              ? parsed.unlockedWaystones
              : base.unlockedWaystones,
          merchant:
            parsed.merchant && parsed.merchant.day === day
              ? { ...parsed.merchant, active: hour >= parsed.merchant.startHour && hour < parsed.merchant.endHour }
              : generateMerchantEvent(day, hour),
          cityShopStocks: (() => {
            const defaults = createDefaultCityShopStocks();
            const saved = parsed.cityShopStocks;
            if (!saved) return defaults;
            return {
              city_herbs: { ...defaults.city_herbs, ...(saved.city_herbs ?? {}) },
              city_materials: { ...defaults.city_materials, ...(saved.city_materials ?? {}) },
              city_seeds: { ...defaults.city_seeds, ...(saved.city_seeds ?? {}) },
              city_bakery: { ...defaults.city_bakery, ...(saved.city_bakery ?? {}) },
            };
          })(),
          relics: Array.isArray(parsed.relics) ? parsed.relics : [],
          craftedRecipes: Array.isArray(parsed.craftedRecipes) ? parsed.craftedRecipes : [],
          collectedPickups: Array.isArray(parsed.collectedPickups) ? parsed.collectedPickups : [],
        };
        merged.house.activeBuffs = computeHouseBuffs(merged);
        return merged;
      }
    }

    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<SaveStateV2>;
      if (parsed.version === 2 && parsed.zone) {
        const migrated = migrateV2ToV3(parsed as SaveStateV2);
        writeSave(migrated);
        return migrated;
      }
    }

    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<SaveStateV1>;
      if (parsed.version === 1 && parsed.zone) {
        const migrated = migrateV1ToV3(parsed as SaveStateV1);
        writeSave(migrated);
        return migrated;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function writeSave(state: SaveState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY_V3);
    window.localStorage.removeItem(STORAGE_KEY_V2);
    window.localStorage.removeItem(STORAGE_KEY_V1);
  } catch {
    // Ignore storage errors
  }
}
