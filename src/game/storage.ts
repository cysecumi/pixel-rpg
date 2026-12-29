import { computeHouseBuffs, createDefaultRelations, createInitialSave } from './data';
import type { SaveState, SaveStateV1, ZoneId } from './types';

const STORAGE_KEY_V2 = 'hearth_and_mortar_save_v2';
const STORAGE_KEY_V1 = 'hearth_and_mortar_save_v1';

// Offset mapping from legacy 20×14 zones into the seamless 66×46 open-world map
const V1_ZONE_OFFSETS: Record<ZoneId, { ox: number; oy: number }> = {
  village_square: { ox: 22, oy: 14 },
  herb_meadow: { ox: 0, oy: 14 },
  old_mill_creek: { ox: 45, oy: 14 },
  sunbeam_shrine: { ox: 22, oy: 0 },
};

function migrateV1ToV2(v1: SaveStateV1): SaveState {
  const base = createInitialSave();
  const offset = V1_ZONE_OFFSETS[v1.zone] ?? { ox: 22, oy: 14 };
  const validLang =
    v1.language === 'id' || v1.language === 'en' || v1.language === 'ja-ro'
      ? v1.language
      : base.language;

  const migrated: SaveState = {
    ...base,
    version: 2,
    language: validLang,
    mapScope: 'overworld',
    zone: v1.zone,
    playerX: Math.max(2, Math.min(63, v1.playerX + offset.ox)),
    playerY: Math.max(2, Math.min(43, v1.playerY + offset.oy)),
    playerDir: v1.playerDir ?? 'up',
    herbs: { ...base.herbs, ...(v1.herbs ?? {}) },
    relics: Array.isArray(v1.relics) ? v1.relics : [],
    craftedRecipes: Array.isArray(v1.craftedRecipes) ? v1.craftedRecipes : [],
    bestScores: { ...(v1.bestScores ?? {}) },
    stars: { ...(v1.stars ?? {}) },
    coins: typeof v1.coins === 'number' ? Math.max(base.coins, v1.coins) : base.coins,
    flags: { ...base.flags, ...(v1.flags ?? {}) },
    collectedPickups: Array.isArray(v1.collectedPickups) ? v1.collectedPickups : [],
    cratePositions: {}, // Reset crate positions to match new seamless layout cleanly
    muted: Boolean(v1.muted),
    festivalComplete: Boolean(v1.festivalComplete),
  };
  migrated.house.activeBuffs = computeHouseBuffs(migrated);
  return migrated;
}

export function hasSavedGame(): boolean {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<SaveState>;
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
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<SaveState>;
      if (parsed.version === 2 && typeof parsed.zone === 'string') {
        const base = createInitialSave();
        const validLang =
          parsed.language === 'id' || parsed.language === 'en' || parsed.language === 'ja-ro'
            ? parsed.language
            : base.language;
        const merged: SaveState = {
          ...base,
          ...parsed,
          version: 2,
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
            level: (parsed.house?.level === 2 || parsed.house?.level === 3 ? parsed.house.level : 1),
            exteriorPlaced: Array.isArray(parsed.house?.exteriorPlaced)
              ? parsed.house.exteriorPlaced
              : base.house.exteriorPlaced,
            interiorPlaced: Array.isArray(parsed.house?.interiorPlaced)
              ? parsed.house.interiorPlaced
              : base.house.interiorPlaced,
            crops: Array.isArray(parsed.house?.crops) ? parsed.house.crops : base.house.crops,
            activeBuffs: base.house.activeBuffs,
          },
          relics: Array.isArray(parsed.relics) ? parsed.relics : [],
          craftedRecipes: Array.isArray(parsed.craftedRecipes) ? parsed.craftedRecipes : [],
          collectedPickups: Array.isArray(parsed.collectedPickups) ? parsed.collectedPickups : [],
        };
        merged.house.activeBuffs = computeHouseBuffs(merged);
        return merged;
      }
    }

    // Attempt automatic migration from v1 save
    const rawV1 = window.localStorage.getItem(STORAGE_KEY_V1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<SaveStateV1>;
      if (parsed.version === 1 && parsed.zone) {
        const migrated = migrateV1ToV2(parsed as SaveStateV1);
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
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
  } catch {
    // Storage quota or restricted iframe fallback — gameplay continues cleanly.
  }
}

export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY_V2);
    window.localStorage.removeItem(STORAGE_KEY_V1);
  } catch {
    // Ignore storage errors.
  }
}
