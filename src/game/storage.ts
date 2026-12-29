import { createInitialSave } from './data';
import type { SaveState } from './types';

const STORAGE_KEY = 'hearth_and_mortar_save_v1';

export function hasSavedGame(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return parsed.version === 1 && typeof parsed.zone === 'string';
  } catch {
    return false;
  }
}

export function loadSave(): SaveState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    if (parsed.version !== 1 || !parsed.zone) return null;
    const base = createInitialSave();
    const validLang =
      parsed.language === 'id' || parsed.language === 'en' || parsed.language === 'ja-ro'
        ? parsed.language
        : base.language;
    return {
      ...base,
      ...parsed,
      language: validLang,
      herbs: { ...base.herbs, ...(parsed.herbs ?? {}) },
      flags: { ...base.flags, ...(parsed.flags ?? {}) },
      bestScores: { ...(parsed.bestScores ?? {}) },
      stars: { ...(parsed.stars ?? {}) },
      cratePositions: { ...(parsed.cratePositions ?? {}) },
      relics: Array.isArray(parsed.relics) ? parsed.relics : [],
      craftedRecipes: Array.isArray(parsed.craftedRecipes) ? parsed.craftedRecipes : [],
      collectedPickups: Array.isArray(parsed.collectedPickups) ? parsed.collectedPickups : [],
    };
  } catch {
    return null;
  }
}

export function writeSave(state: SaveState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or restricted iframe fallback — gameplay continues cleanly.
  }
}

export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
