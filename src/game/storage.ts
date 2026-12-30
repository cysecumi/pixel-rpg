import {
  computeHouseBuffs,
  createDefaultCityShopStocks,
  createDefaultRelations,
  createInitialSave,
  generateMerchantEvent,
} from './data';
import { getBuildingInterior } from './buildingInteriors';
import type {
  RegionId,
  SaveState,
  SaveStateV1,
  SaveStateV2,
  SaveStateV3,
  ZoneId,
} from './types';
import { CONTINENT_H, CONTINENT_W, shiftCoord } from './worldChunks';
import { REGION_SPAWNS } from './worldMap';

const STORAGE_KEY_V4 = 'hearth_and_mortar_save_v4';
const STORAGE_KEY_V3 = 'hearth_and_mortar_save_v3';
const STORAGE_KEY_V2 = 'hearth_and_mortar_save_v2';
const STORAGE_KEY_V1 = 'hearth_and_mortar_save_v1';

const V1_ZONE_MAP: Record<ZoneId, RegionId> = {
  village_square: 'village_square',
  herb_meadow: 'herb_meadow',
  old_mill_creek: 'old_mill_creek',
  sunbeam_shrine: 'sunbeam_shrine',
};

function clampOverworldPos(x: number, y: number, fallback: { x: number; y: number }) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return fallback;
  return {
    x: Math.max(1, Math.min(CONTINENT_W - 2, x)),
    y: Math.max(1, Math.min(CONTINENT_H - 2, y)),
  };
}

function migrateV3ToV4(v3: Partial<SaveStateV3>): SaveState {
  const base = createInitialSave();
  const validLang =
    v3.language === 'id' || v3.language === 'en' || v3.language === 'ja-ro'
      ? v3.language
      : base.language;
  const targetRegion: RegionId =
    v3.zone && v3.zone in REGION_SPAWNS ? v3.zone : 'village_square';
  const fallbackSpawn = REGION_SPAWNS[targetRegion] ?? REGION_SPAWNS.village_square;
  const validScope =
    v3.mapScope === 'homestead_int'
      ? 'homestead_int'
      : v3.mapScope === 'building_int' && getBuildingInterior(v3.activeBuildingId)
      ? 'building_int'
      : v3.mapScope === 'dungeon' && v3.activeDungeonRoomId
      ? 'dungeon'
      : 'overworld';

  const shiftedPlayer =
    validScope === 'overworld'
      ? typeof v3.playerX === 'number' && typeof v3.playerY === 'number'
        ? clampOverworldPos(
            shiftCoord(targetRegion, v3.playerX, v3.playerY).x,
            shiftCoord(targetRegion, v3.playerX, v3.playerY).y,
            fallbackSpawn
          )
        : fallbackSpawn
      : {
          x: typeof v3.playerX === 'number' ? v3.playerX : 5.5,
          y: typeof v3.playerY === 'number' ? v3.playerY : 6.2,
        };

  const retZone: RegionId =
    v3.overworldReturnZone && v3.overworldReturnZone in REGION_SPAWNS
      ? v3.overworldReturnZone
      : 'player_homestead';
  const retFallback = shiftCoord('player_homestead', 13, 60);
  const shiftedReturn =
    typeof v3.overworldReturnX === 'number' && typeof v3.overworldReturnY === 'number'
      ? clampOverworldPos(
          shiftCoord(retZone, v3.overworldReturnX, v3.overworldReturnY).x,
          shiftCoord(retZone, v3.overworldReturnX, v3.overworldReturnY).y,
          retFallback
        )
      : retFallback;

  const day = v3.worldTime?.day ?? 1;
  const hour = v3.worldTime?.hour ?? 9;
  const merchantRegion: RegionId =
    v3.merchant?.regionId && v3.merchant.regionId in REGION_SPAWNS
      ? v3.merchant.regionId
      : 'village_square';
  const shiftedMerchant =
    v3.merchant && v3.merchant.day === day
      ? {
          ...v3.merchant,
          ...shiftCoord(merchantRegion, v3.merchant.x, v3.merchant.y),
          active: hour >= v3.merchant.startHour && hour < v3.merchant.endHour,
        }
      : generateMerchantEvent(day, hour);

  const defaults = createDefaultCityShopStocks();
  const savedShops = v3.cityShopStocks;

  const migrated: SaveState = {
    ...base,
    version: 4,
    language: validLang,
    mapScope: validScope,
    zone: targetRegion,
    activeBuildingId: validScope === 'building_int' ? v3.activeBuildingId : undefined,
    activeDungeonRoomId: validScope === 'dungeon' ? v3.activeDungeonRoomId : undefined,
    overworldReturnZone: v3.overworldReturnZone,
    playerX: shiftedPlayer.x,
    playerY: shiftedPlayer.y,
    playerDir: v3.playerDir ?? 'down',
    overworldReturnX: shiftedReturn.x,
    overworldReturnY: shiftedReturn.y,
    herbs: { ...base.herbs, ...(v3.herbs ?? {}) },
    materials: { ...base.materials, ...(v3.materials ?? {}) },
    seeds: { ...base.seeds, ...(v3.seeds ?? {}) },
    bread: typeof v3.bread === 'number' ? v3.bread : base.bread,
    stamina: typeof v3.stamina === 'number' ? v3.stamina : base.stamina,
    maxStamina: typeof v3.maxStamina === 'number' ? v3.maxStamina : base.maxStamina,
    activeTool: v3.activeTool ?? 'hand',
    relics: Array.isArray(v3.relics) ? v3.relics : [],
    craftedRecipes: Array.isArray(v3.craftedRecipes) ? v3.craftedRecipes : [],
    bestScores: { ...(v3.bestScores ?? {}) },
    stars: { ...(v3.stars ?? {}) },
    coins: typeof v3.coins === 'number' ? v3.coins : base.coins,
    flags: { ...base.flags, ...(v3.flags ?? {}) },
    collectedPickups: Array.isArray(v3.collectedPickups) ? v3.collectedPickups : [],
    cratePositions: {}, // Clean reset to fit 240×240 Multi-Sector Continent layout
    harvestedNodes: {},
    puzzleStates: { ...base.puzzleStates, ...(v3.puzzleStates ?? {}) },
    torchOrderBuffer: Array.isArray(v3.torchOrderBuffer) ? v3.torchOrderBuffer : [],
    chimeOrderBuffer: Array.isArray(v3.chimeOrderBuffer) ? v3.chimeOrderBuffer : [],
    npcRelations: {
      ...createDefaultRelations(),
      ...(v3.npcRelations ?? {}),
    },
    worldTime: {
      day,
      hour,
      minute: v3.worldTime?.minute ?? 0,
      paused: false,
    },
    house: {
      level: v3.house?.level === 2 || v3.house?.level === 3 ? v3.house.level : 1,
      exteriorPlaced: Array.isArray(v3.house?.exteriorPlaced)
        ? v3.house.exteriorPlaced.map((p) => {
            const shifted = shiftCoord('player_homestead', p.x, p.y);
            return { ...p, x: shifted.x, y: shifted.y };
          })
        : base.house.exteriorPlaced,
      interiorPlaced: Array.isArray(v3.house?.interiorPlaced)
        ? v3.house.interiorPlaced
        : base.house.interiorPlaced,
      crops: Array.isArray(v3.house?.crops)
        ? v3.house.crops.map((c) => {
            const shifted = shiftCoord('player_homestead', c.x, c.y);
            return { ...c, x: shifted.x, y: shifted.y };
          })
        : base.house.crops,
      activeBuffs: base.house.activeBuffs,
    },
    unlockedWaystones:
      Array.isArray(v3.unlockedWaystones) && v3.unlockedWaystones.length > 0
        ? v3.unlockedWaystones
        : base.unlockedWaystones,
    merchant: shiftedMerchant,
    cityShopStocks: savedShops
      ? {
          city_herbs: { ...defaults.city_herbs, ...(savedShops.city_herbs ?? {}) },
          city_materials: { ...defaults.city_materials, ...(savedShops.city_materials ?? {}) },
          city_seeds: { ...defaults.city_seeds, ...(savedShops.city_seeds ?? {}) },
          city_bakery: { ...defaults.city_bakery, ...(savedShops.city_bakery ?? {}) },
        }
      : defaults,
    muted: Boolean(v3.muted),
    festivalComplete: Boolean(v3.festivalComplete),
    mapMarkers: Array.isArray(v3.mapMarkers) ? v3.mapMarkers : [],
    houseTier: v3.houseTier === 2 || v3.houseTier === 3 ? v3.houseTier : 1,
  };
  migrated.house.activeBuffs = computeHouseBuffs(migrated);
  return migrated;
}

function migrateV2ToV4(v2: SaveStateV2): SaveState {
  const validLang =
    v2.language === 'id' || v2.language === 'en' || v2.language === 'ja-ro'
      ? v2.language
      : 'id';
  const targetRegion: RegionId = v2.zone && v2.zone in REGION_SPAWNS ? v2.zone : 'village_square';
  const unlockedSet = new Set<RegionId>(['village_square', 'player_homestead', 'royal_city']);
  unlockedSet.add(targetRegion === 'homestead_int' ? 'player_homestead' : targetRegion);

  const intermediateV3: Partial<SaveStateV3> = {
    version: 3,
    language: validLang,
    mapScope: 'overworld',
    zone: targetRegion === 'homestead_int' ? 'player_homestead' : targetRegion,
    playerDir: v2.playerDir ?? 'down',
    overworldReturnX: 13,
    overworldReturnY: 60,
    herbs: v2.herbs,
    materials: v2.materials,
    seeds: v2.seeds,
    bread: v2.bread,
    stamina: v2.stamina,
    maxStamina: v2.maxStamina,
    activeTool: v2.activeTool,
    relics: v2.relics,
    craftedRecipes: v2.craftedRecipes,
    bestScores: v2.bestScores,
    stars: v2.stars,
    coins: v2.coins,
    flags: v2.flags,
    collectedPickups: v2.collectedPickups,
    puzzleStates: v2.puzzleStates,
    torchOrderBuffer: v2.torchOrderBuffer,
    chimeOrderBuffer: v2.chimeOrderBuffer,
    npcRelations: v2.npcRelations,
    worldTime: v2.worldTime,
    house: v2.house
      ? {
          ...v2.house,
          exteriorPlaced: Array.isArray(v2.house.exteriorPlaced)
            ? v2.house.exteriorPlaced.map((p) => ({
                ...p,
                x: Math.min(30, Math.max(6, p.x + 3)),
                y: Math.min(70, Math.max(54, p.y + 25)),
              }))
            : [],
        }
      : undefined,
    unlockedWaystones: Array.from(unlockedSet),
    muted: v2.muted,
    festivalComplete: v2.festivalComplete,
  };
  return migrateV3ToV4(intermediateV3);
}

function migrateV1ToV4(v1: SaveStateV1): SaveState {
  const base = createInitialSave();
  const region = V1_ZONE_MAP[v1.zone] ?? 'village_square';
  const spawn = REGION_SPAWNS[region];
  const validLang =
    v1.language === 'id' || v1.language === 'en' || v1.language === 'ja-ro'
      ? v1.language
      : base.language;

  const migrated: SaveState = {
    ...base,
    version: 4,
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
    houseTier: 1,
  };
  migrated.house.activeBuffs = computeHouseBuffs(migrated);
  return migrated;
}

export function hasSavedGame(): boolean {
  try {
    const rawV4 = window.localStorage.getItem(STORAGE_KEY_V4);
    if (rawV4) {
      const parsed = JSON.parse(rawV4) as Partial<SaveState>;
      if (parsed.version === 4 && typeof parsed.zone === 'string') return true;
    }
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<SaveStateV3>;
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
    const rawV4 = window.localStorage.getItem(STORAGE_KEY_V4);
    if (rawV4) {
      const parsed = JSON.parse(rawV4) as Partial<SaveState>;
      if (parsed.version === 4 && typeof parsed.zone === 'string') {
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
          version: 4,
          language: validLang,
          mapScope:
            parsed.mapScope === 'homestead_int'
              ? 'homestead_int'
              : parsed.mapScope === 'building_int' && getBuildingInterior(parsed.activeBuildingId)
              ? 'building_int'
              : parsed.mapScope === 'dungeon' && parsed.activeDungeonRoomId
              ? 'dungeon'
              : 'overworld',
          activeBuildingId:
            parsed.mapScope === 'building_int' && getBuildingInterior(parsed.activeBuildingId)
              ? parsed.activeBuildingId
              : undefined,
          activeDungeonRoomId:
            parsed.mapScope === 'dungeon' && parsed.activeDungeonRoomId
              ? parsed.activeDungeonRoomId
              : undefined,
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
          mapMarkers: Array.isArray(parsed.mapMarkers) ? parsed.mapMarkers : [],
          houseTier: parsed.houseTier === 2 || parsed.houseTier === 3 ? parsed.houseTier : 1,
        };
        merged.house.activeBuffs = computeHouseBuffs(merged);
        return merged;
      }
    }

    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as Partial<SaveStateV3>;
      if (parsed.version === 3 && typeof parsed.zone === 'string') {
        const migrated = migrateV3ToV4(parsed);
        writeSave(migrated);
        return migrated;
      }
    }

    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<SaveStateV2>;
      if (parsed.version === 2 && parsed.zone) {
        const migrated = migrateV2ToV4(parsed as SaveStateV2);
        writeSave(migrated);
        return migrated;
      }
    }

    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<SaveStateV1>;
      if (parsed.version === 1 && parsed.zone) {
        const migrated = migrateV1ToV4(parsed as SaveStateV1);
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
    window.localStorage.setItem(STORAGE_KEY_V4, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY_V4);
    window.localStorage.removeItem(STORAGE_KEY_V3);
    window.localStorage.removeItem(STORAGE_KEY_V2);
    window.localStorage.removeItem(STORAGE_KEY_V1);
  } catch {
    // Ignore storage errors
  }
}
