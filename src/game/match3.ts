import type { IngredientId, Match3Cell, RecipeDef, SpecialType } from './types';

export const BOARD_SIZE = 6;

let nextCellId = 1;

function randomIngredient(pool: IngredientId[]): IngredientId {
  return pool[Math.floor(Math.random() * pool.length)];
}

export function createCell(
  ingredient: IngredientId,
  special: SpecialType = 'none',
  jarHp = 0,
  isNew = false
): Match3Cell {
  return { id: nextCellId++, ingredient, special, jarHp, isNew };
}

export function cloneGrid(grid: Match3Cell[][]): Match3Cell[][] {
  return grid.map((row) => row.map((cell) => ({ ...cell })));
}

export interface Coord {
  r: number;
  c: number;
}

export interface MatchGroup {
  cells: Coord[];
  ingredient: IngredientId;
  orientation: 'h' | 'v' | 'lt';
}

export function findMatches(grid: Match3Cell[][]): MatchGroup[] {
  const groups: MatchGroup[] = [];
  const usedH: boolean[][] = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(false));
  const usedV: boolean[][] = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(false));

  // Horizontal runs
  for (let r = 0; r < BOARD_SIZE; r++) {
    let c = 0;
    while (c < BOARD_SIZE) {
      const start = grid[r][c];
      if (!start || start.jarHp > 0 || start.special === 'star_essence') {
        c++;
        continue;
      }
      let end = c + 1;
      while (
        end < BOARD_SIZE &&
        grid[r][end].jarHp === 0 &&
        grid[r][end].special !== 'star_essence' &&
        grid[r][end].ingredient === start.ingredient
      ) {
        end++;
      }
      if (end - c >= 3) {
        const cells: Coord[] = [];
        for (let k = c; k < end; k++) {
          cells.push({ r, c: k });
          usedH[r][k] = true;
        }
        groups.push({ cells, ingredient: start.ingredient, orientation: 'h' });
      }
      c = end;
    }
  }

  // Vertical runs
  for (let c = 0; c < BOARD_SIZE; c++) {
    let r = 0;
    while (r < BOARD_SIZE) {
      const start = grid[r][c];
      if (!start || start.jarHp > 0 || start.special === 'star_essence') {
        r++;
        continue;
      }
      let end = r + 1;
      while (
        end < BOARD_SIZE &&
        grid[end][c].jarHp === 0 &&
        grid[end][c].special !== 'star_essence' &&
        grid[end][c].ingredient === start.ingredient
      ) {
        end++;
      }
      if (end - r >= 3) {
        const cells: Coord[] = [];
        for (let k = r; k < end; k++) {
          cells.push({ r: k, c });
          usedV[k][c] = true;
        }
        groups.push({ cells, ingredient: start.ingredient, orientation: 'v' });
      }
      r = end;
    }
  }

  // Merge intersecting runs of same ingredient (L/T shapes)
  const merged: MatchGroup[] = [];
  const consumed = new Set<number>();

  for (let i = 0; i < groups.length; i++) {
    if (consumed.has(i)) continue;
    const base = groups[i];
    const map = new Map<string, Coord>();
    base.cells.forEach((pt) => map.set(`${pt.r},${pt.c}`, pt));
    let isLT = false;

    for (let j = i + 1; j < groups.length; j++) {
      if (consumed.has(j)) continue;
      const other = groups[j];
      if (other.ingredient !== base.ingredient) continue;
      const overlaps = other.cells.some((pt) => map.has(`${pt.r},${pt.c}`));
      if (overlaps) {
        consumed.add(j);
        isLT = true;
        other.cells.forEach((pt) => map.set(`${pt.r},${pt.c}`, pt));
      }
    }
    merged.push({
      cells: Array.from(map.values()),
      ingredient: base.ingredient,
      orientation: isLT ? 'lt' : base.orientation,
    });
  }

  void usedH;
  void usedV;
  return merged;
}

export function findValidMove(grid: Match3Cell[][]): [Coord, Coord] | null {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const a = grid[r][c];
      if (a.jarHp > 0) continue;
      const neighbors: Coord[] = [
        { r, c: c + 1 },
        { r: r + 1, c },
      ];
      for (const bCoord of neighbors) {
        if (bCoord.r >= BOARD_SIZE || bCoord.c >= BOARD_SIZE) continue;
        const b = grid[bCoord.r][bCoord.c];
        if (b.jarHp > 0) continue;
        // Swapping star essence or two specials is always valid!
        if (
          a.special === 'star_essence' ||
          b.special === 'star_essence' ||
          (a.special !== 'none' && b.special !== 'none')
        ) {
          return [{ r, c }, bCoord];
        }
        const test = cloneGrid(grid);
        test[r][c] = b;
        test[bCoord.r][bCoord.c] = a;
        if (findMatches(test).length > 0) {
          return [{ r, c }, bCoord];
        }
      }
    }
  }
  return null;
}

export function createInitialBoard(recipe: RecipeDef, startWithWhisk: boolean): Match3Cell[][] {
  const lockedMap = new Map<string, number>();
  (recipe.lockedCells ?? []).forEach(({ r, c, hp }) => lockedMap.set(`${r},${c}`, hp));

  for (let attempt = 0; attempt < 25; attempt++) {
    const grid: Match3Cell[][] = Array.from({ length: BOARD_SIZE }, (_, r) =>
      Array.from({ length: BOARD_SIZE }, (_, c) => {
        const ing = randomIngredient(recipe.ingredients);
        const hp = lockedMap.get(`${r},${c}`) ?? 0;
        return createCell(ing, 'none', hp, false);
      })
    );

    // Fix any vertical or horizontal initial matches cleanly
    let safety = 0;
    while (findMatches(grid).length > 0 && safety < 40) {
      const m = findMatches(grid);
      for (const g of m) {
        const pick = g.cells[Math.floor(g.cells.length / 2)];
        const alt = recipe.ingredients.filter((i) => i !== grid[pick.r][pick.c].ingredient);
        grid[pick.r][pick.c] = createCell(randomIngredient(alt), 'none', grid[pick.r][pick.c].jarHp);
      }
      safety++;
    }

    if (startWithWhisk) {
      // Place Whisk Charm on a non-locked tile near the center
      const candidates: Coord[] = [];
      for (let r = 1; r <= 4; r++) {
        for (let c = 1; c <= 4; c++) {
          if (grid[r][c].jarHp === 0) candidates.push({ r, c });
        }
      }
      if (candidates.length > 0) {
        const spot = candidates[Math.floor(Math.random() * candidates.length)];
        grid[spot.r][spot.c].special = 'row_whisk';
      }
    }

    if (findValidMove(grid)) {
      return grid;
    }
  }

  // Guaranteed fallback board with forced matchable pair
  return Array.from({ length: BOARD_SIZE }, (_, r) =>
    Array.from({ length: BOARD_SIZE }, (_, c) =>
      createCell(
        recipe.ingredients[(r * 2 + c) % recipe.ingredients.length],
        'none',
        lockedMap.get(`${r},${c}`) ?? 0
      )
    )
  );
}

export function shuffleBoard(grid: Match3Cell[][], pool: IngredientId[]): Match3Cell[][] {
  const next = cloneGrid(grid);
  const unlockedCoords: Coord[] = [];
  const ingredients: IngredientId[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (next[r][c].jarHp === 0 && next[r][c].special === 'none') {
        unlockedCoords.push({ r, c });
        ingredients.push(next[r][c].ingredient);
      }
    }
  }

  for (let attempt = 0; attempt < 20; attempt++) {
    // Fisher-Yates shuffle
    for (let i = ingredients.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ingredients[i], ingredients[j]] = [ingredients[j], ingredients[i]];
    }
    unlockedCoords.forEach((pt, idx) => {
      next[pt.r][pt.c].ingredient = ingredients[idx];
    });
    if (findMatches(next).length === 0 && findValidMove(next)) {
      return next;
    }
  }

  // Force one guaranteed swap if still deadlocked
  if (unlockedCoords.length >= 4) {
    const ing = pool[0];
    next[0][0].ingredient = ing;
    next[0][1].ingredient = ing;
    if (next[1][2]) next[1][2].ingredient = ing;
  }
  return next;
}

export interface ResolutionResult {
  clearedCoords: Set<string>;
  damagedJars: Coord[];
  spawnSpecials: Array<{ r: number; c: number; ingredient: IngredientId; special: SpecialType }>;
  collected: Partial<Record<IngredientId, number>>;
  triggeredSpecial: boolean;
}

function addLineCoords(r: number, c: number, kind: 'row' | 'col', set: Set<string>) {
  if (kind === 'row') {
    for (let k = 0; k < BOARD_SIZE; k++) set.add(`${r},${k}`);
  } else {
    for (let k = 0; k < BOARD_SIZE; k++) set.add(`${k},${c}`);
  }
}

export function resolveMatchWave(
  grid: Match3Cell[][],
  groups: MatchGroup[],
  focusCoords: Coord[] = []
): ResolutionResult {
  const clearedCoords = new Set<string>();
  const spawnSpecials: Array<{ r: number; c: number; ingredient: IngredientId; special: SpecialType }> = [];
  let triggeredSpecial = false;

  for (const group of groups) {
    group.cells.forEach((pt) => clearedCoords.add(`${pt.r},${pt.c}`));
    if (group.cells.length >= 5) {
      const anchor =
        group.cells.find((pt) => focusCoords.some((f) => f.r === pt.r && f.c === pt.c)) ??
        group.cells[Math.floor(group.cells.length / 2)];
      spawnSpecials.push({
        r: anchor.r,
        c: anchor.c,
        ingredient: group.ingredient,
        special: 'star_essence',
      });
    } else if (group.cells.length === 4) {
      const anchor =
        group.cells.find((pt) => focusCoords.some((f) => f.r === pt.r && f.c === pt.c)) ??
        group.cells[Math.floor(group.cells.length / 2)];
      spawnSpecials.push({
        r: anchor.r,
        c: anchor.c,
        ingredient: group.ingredient,
        special: group.orientation === 'v' ? 'col_whisk' : 'row_whisk',
      });
    } else if (group.orientation === 'lt') {
      // L/T blast splashes adjacent neighbors!
      const anchor = group.cells[0];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = anchor.r + dr;
          const nc = anchor.c + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            clearedCoords.add(`${nr},${nc}`);
          }
        }
      }
      triggeredSpecial = true;
    }
  }

  return expandSpecialsAndJars(grid, clearedCoords, spawnSpecials, triggeredSpecial);
}

export function expandSpecialsAndJars(
  grid: Match3Cell[][],
  initialCleared: Set<string>,
  spawnSpecials: Array<{ r: number; c: number; ingredient: IngredientId; special: SpecialType }> = [],
  alreadyTriggeredSpecial = false
): ResolutionResult {
  const clearedCoords = new Set<string>(initialCleared);
  const processedSpecials = new Set<string>();
  let triggeredSpecial = alreadyTriggeredSpecial;

  // Chain-detonate any Line Whisk or Star Essence caught in the clear wave
  let changed = true;
  while (changed) {
    changed = false;
    for (const key of Array.from(clearedCoords)) {
      if (processedSpecials.has(key)) continue;
      const [r, c] = key.split(',').map(Number);
      const cell = grid[r]?.[c];
      if (!cell || cell.jarHp > 0) continue;
      if (cell.special === 'row_whisk') {
        processedSpecials.add(key);
        addLineCoords(r, c, 'row', clearedCoords);
        triggeredSpecial = true;
        changed = true;
      } else if (cell.special === 'col_whisk') {
        processedSpecials.add(key);
        addLineCoords(r, c, 'col', clearedCoords);
        triggeredSpecial = true;
        changed = true;
      }
    }
  }

  // Damage Corked Jam Jars adjacent to cleared clean tiles (or directly hit by a whisk beam!)
  const damagedJarSet = new Set<string>();
  const finalCleared = new Set<string>();

  for (const key of clearedCoords) {
    const [r, c] = key.split(',').map(Number);
    const cell = grid[r]?.[c];
    if (!cell) continue;
    if (cell.jarHp > 0) {
      damagedJarSet.add(key);
    } else {
      finalCleared.add(key);
      // Check orthogonal neighbors for corked jars
      const dirs = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];
      for (const [nr, nc] of dirs) {
        if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && grid[nr][nc].jarHp > 0) {
          damagedJarSet.add(`${nr},${nc}`);
        }
      }
    }
  }

  const collected: Partial<Record<IngredientId, number>> = {};
  for (const key of finalCleared) {
    const [r, c] = key.split(',').map(Number);
    const ing = grid[r][c].ingredient;
    collected[ing] = (collected[ing] ?? 0) + 1;
  }

  const damagedJars = Array.from(damagedJarSet).map((key) => {
    const [r, c] = key.split(',').map(Number);
    return { r, c };
  });

  return {
    clearedCoords: finalCleared,
    damagedJars,
    spawnSpecials,
    collected,
    triggeredSpecial,
  };
}

export function applyClearAndGravity(
  grid: Match3Cell[][],
  res: ResolutionResult,
  pool: IngredientId[]
): Match3Cell[][] {
  const next = cloneGrid(grid);

  // Damage jars
  for (const jar of res.damagedJars) {
    next[jar.r][jar.c].jarHp = Math.max(0, next[jar.r][jar.c].jarHp - 1);
  }

  const spawnMap = new Map<string, { ingredient: IngredientId; special: SpecialType }>();
  res.spawnSpecials.forEach((s) => spawnMap.set(`${s.r},${s.c}`, s));

  // Clear cells (keeping spawned specials in place)
  const holes: Array<Array<Match3Cell | null>> = next.map((row, r) =>
    row.map((cell, c) => {
      const key = `${r},${c}`;
      const spawned = spawnMap.get(key);
      if (spawned) {
        return createCell(spawned.ingredient, spawned.special, 0, true);
      }
      if (res.clearedCoords.has(key)) {
        return null;
      }
      return { ...cell, clearing: false, isNew: false };
    })
  );

  // Gravity drop per column (jam jars stay anchored in place like cozy blockers!)
  for (let c = 0; c < BOARD_SIZE; c++) {
    const anchored = new Set<number>();
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (holes[r][c]?.jarHp && holes[r][c]!.jarHp > 0) {
        anchored.add(r);
      }
    }

    // Collect non-anchored non-null tiles bottom-to-top
    const falling: Match3Cell[] = [];
    for (let r = BOARD_SIZE - 1; r >= 0; r--) {
      if (!anchored.has(r) && holes[r][c] !== null) {
        falling.push(holes[r][c]!);
      }
    }

    let idx = 0;
    for (let r = BOARD_SIZE - 1; r >= 0; r--) {
      if (anchored.has(r)) continue;
      if (idx < falling.length) {
        const moved = falling[idx++];
        holes[r][c] = { ...moved, isNew: moved.isNew };
      } else {
        holes[r][c] = createCell(randomIngredient(pool), 'none', 0, true);
      }
    }
  }

  return holes as Match3Cell[][];
}

export function pickBestStirRow(grid: Match3Cell[][], needed: IngredientId[]): number {
  let bestRow = 0;
  let bestScore = -1;
  for (let r = 0; r < BOARD_SIZE; r++) {
    let score = 0;
    for (let c = 0; c < BOARD_SIZE; c++) {
      const cell = grid[r][c];
      if (cell.jarHp > 0) score += 3;
      else if (needed.includes(cell.ingredient)) score += 2;
      else score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestRow = r;
    }
  }
  return bestRow;
}

export function computeStars(score: number, thresholds: [number, number, number]): number {
  if (score >= thresholds[2]) return 3;
  if (score >= thresholds[1]) return 2;
  if (score >= thresholds[0]) return 1;
  return 1; // Winning always earns at least 1 cozy star
}
